import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {readRecipeToml, optionValues, evaluate, sixTexts} from '../vendor/recipe-switch/src/recipe-toml.mjs';

// Add a target only after its adapter is ready; unselected adapters are not loaded.
export const TARGETS = ['codex', 'kiki', 'claude', 'cursor', 'grok', 'pi', 'omp', 'dsh'];
export const TEXT_KEYS = ['main', 'sub', 'independent', 'userSteer', 'subSteer', 'agentSteer'];
const json = value => JSON.stringify(value, null, 2) + '\n';

function relativePath(value) {
  return typeof value === 'string' && value.length > 0 &&
    !value.includes('\\') && !value.includes(':') &&
    !value.split('/').some(part => part === '' || part === '.' || part === '..');
}

function replaceSection(text, section, replacement, source) {
  const headings = [...text.matchAll(/^## ([^\r\n]+)\r?$/gm)];
  const matches = headings.filter(match => match[1] === section);
  if (matches.length !== 1) throw new Error(`${source}: expected one Main section "${section}"`);
  if (replacement.split(/\r?\n/, 1)[0] !== `## ${section}`)
    throw new Error(`${source}: replacement must start with "## ${section}"`);
  const start = matches[0].index, end = headings[headings.indexOf(matches[0]) + 1]?.index ?? text.length;
  const separator = replacement.endsWith('\n\n') ? '' : replacement.endsWith('\n') ? '\n' : '\n\n';
  return text.slice(0, start) + replacement + separator + text.slice(end);
}

export async function loadRecipe(root, targets = TARGETS) {
  // recipe.toml owns identity and behavior; manifest.json retains export names and legacy packages.
  const meta = JSON.parse(await fs.readFile(path.join(root, 'recipe/manifest.json'), 'utf8'));
  if (meta.schemaVersion !== 1) throw new Error('recipe/manifest.json requires schemaVersion 1');
  const recipe = await readRecipeToml(path.join(root, 'recipe/recipe.toml'));
  if (recipe.raw.schema_version !== 1 || !recipe.raw.name || !recipe.raw.version)
    throw new Error('recipe/recipe.toml requires schema_version 1, name and version');
  for (const key of ['id', 'name', 'version', 'description']) meta[key] = recipe.raw[key];
  const evaluated = await evaluate(recipe, optionValues(recipe.options).values);
  const texts = sixTexts(evaluated.manifest, evaluated.texts);
  const readAuthor = async file => {
    if (!relativePath(file) || !file.endsWith('.md')) throw new Error(`Invalid author Markdown path: ${file}`);
    const source = `recipe/${file}`, text = await fs.readFile(path.join(root, source), 'utf8');
    if (!text.trim()) throw new Error(`Empty author source: ${source}`);
    return text;
  };
  if (!meta.texts || Object.keys(meta.texts).length !== TEXT_KEYS.length ||
      TEXT_KEYS.some(key => !relativePath(meta.texts[key]) || !meta.texts[key].endsWith('.md')))
    throw new Error(`recipe/manifest.json texts must name Markdown files for ${TEXT_KEYS.join(', ')}`);
  for (const key of TEXT_KEYS)
    if (typeof texts[key] !== 'string') throw new Error(`recipe/recipe.toml must declare the ${key} text slot`);
  const kikiPackages = [];
  if (targets.includes('kiki')) for (const pack of meta.compatibility.kiki.packages) {
    const selected = {...texts}, sources = {textOverrides: {}, mainFields: {}}, mainFields = {};
    let parentSteering, threadSteering;
    for (const [key, override] of Object.entries(pack.textOverrides ?? {})) {
      if (!['main', 'agentSteer'].includes(key) || !override ||
          Object.keys(override).some(key => !['file', 'section'].includes(key)) ||
          (override.section !== undefined && (key !== 'main' || typeof override.section !== 'string' || !override.section)))
        throw new Error(`${pack.file}: invalid text override ${key}`);
      const text = await readAuthor(override.file);
      selected[key] = override.section
        ? replaceSection(texts[key], override.section, text, `recipe/${override.file}`) : text;
      sources.textOverrides[key] = {...override, file: `recipe/${override.file}`};
    }
    for (const [field, file] of Object.entries(pack.mainFields ?? {})) {
      mainFields[field] = await readAuthor(file);
      sources.mainFields[field] = `recipe/${file}`;
    }
    if (pack.parentSteering) {
      const ps = pack.parentSteering;
      if (!ps.option || !ps.name || !ps.description || !ps.output || !relativePath(ps.output) || !ps.output.endsWith('.md'))
        throw new Error(`${pack.file}: invalid parentSteering`);
      parentSteering = {...ps, text: await readAuthor(ps.file)};
      sources.parentSteering = {option: ps.option, file: `recipe/${ps.file}`, output: ps.output};
    }
    if (pack.threadSteering) {
      const ts = pack.threadSteering;
      if (!ts.file || !ts.output || !relativePath(ts.output) || !ts.output.endsWith('.md'))
        throw new Error(`${pack.file}: invalid threadSteering`);
      threadSteering = {...ts, text: await readAuthor(ts.file)};
      sources.threadSteering = {file: `recipe/${ts.file}`, output: ts.output};
    }
    kikiPackages.push({pack, texts: selected, mainFields, parentSteering, threadSteering, sources});
  }
  return {meta, texts, kikiPackages};
}

export function markdown(meta, texts, target, key) {
  // Keep the adapter interface stable; provenance belongs in build-manifest.json.
  return texts[key];
}

export async function compile(root, targets = TARGETS) {
  if (!Array.isArray(targets) || !targets.length) throw new Error('Select at least one build target');
  for (const target of targets) if (!TARGETS.includes(target)) throw new Error(`Unknown build target: ${target}`);
  const recipe = await loadRecipe(root, targets);
  const outputs = new Map();
  for (const target of [...new Set(targets)].sort()) {
    const adapter = `adapters/${target}/build.mjs`;
    const {render} = await import(pathToFileURL(path.join(root, adapter)).href);
    const files = await render({root, ...recipe});
    if (!(files instanceof Map)) throw new Error(`${adapter} must return a Map`);
    for (const [relative, bytes] of files) {
      if (!relativePath(relative) || relative === 'build-manifest.json')
        throw new Error(`${adapter} returned an invalid or reserved output path: ${relative}`);
      if (typeof bytes !== 'string' && !Buffer.isBuffer(bytes))
        throw new Error(`${adapter} output must be string or Buffer: ${relative}`);
      outputs.set(`dist/${target}/${relative}`, bytes);
    }
    // Keep the existing installer, plugin sources and recovery receipt format unchanged.
    if (target === 'codex') for (const name of ['main', 'sub', 'user-steer', 'sub-steer', 'agent-steer']) {
      const source = `dist/codex/${name}.md`;
      if (!outputs.has(source)) throw new Error(`${adapter} is missing the compatibility source ${name}.md`);
      outputs.set(`prompts/${name}.md`, outputs.get(source));
    }
    const manifestPath = `dist/${target}/build-manifest.json`;
    const filesForTarget = [...outputs.keys()].filter(file => file.startsWith(`dist/${target}/`) ||
      (target === 'codex' && file.startsWith('prompts/')));
    outputs.set(manifestPath, json({
      schemaVersion: 1,
      recipe: {id: recipe.meta.id, version: recipe.meta.version, manifest: 'recipe/manifest.json'},
      target,
      adapter,
      sources: Object.fromEntries(TEXT_KEYS.map(key => [key, `recipe/${recipe.meta.texts[key]}`])),
      ...(target === 'kiki' ? {packages: Object.fromEntries(recipe.kikiPackages
        .filter(({pack}) => pack.textOverrides || pack.mainFields || pack.parentSteering || pack.threadSteering)
        .map(({pack, sources}) => [`sol-astra/${pack.file}`, sources]))} : {}),
      files: [...filesForTarget, manifestPath].sort(),
    }));
  }
  return new Map([...outputs].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0));
}
