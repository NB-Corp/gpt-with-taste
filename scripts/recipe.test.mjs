import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {loadRecipe, TEXT_KEYS} from '../src/build.mjs';
import {readRecipeToml, optionValues, evaluate, sixTexts} from '../vendor/recipe-switch/src/recipe-toml.mjs';
import {loadSource} from '../vendor/recipe-switch/src/sources.mjs';
import {parse} from '../vendor/recipe-switch/src/vendor/smol-toml/index.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = file => fs.readFile(path.join(root, file), 'utf8');
async function choice(selection = {}) {
  const recipe = await readRecipeToml(path.join(root, 'recipe/recipe.toml'));
  const result = await evaluate(recipe, optionValues(recipe.options, selection).values);
  return {...result, recipe, six: sixTexts(result.manifest, result.texts)};
}

test('native recipe defaults reconstruct the six committed texts byte for byte', async () => {
  const {recipe, six} = await choice(), {meta, texts} = await loadRecipe(root);
  assert.deepEqual(recipe.options.map(({id, default: on}) => [id, on]), [['research', true], ['steer', true]]);
  assert.deepEqual(texts, six);
  for (const key of TEXT_KEYS) assert.equal(six[key], await read(`dist/kiki/${meta.texts[key]}`), key);
  for (const key of ['id', 'name', 'version', 'description']) assert.equal(recipe.raw[key], meta[key]);
});

test('research off removes exactly the dedicated sections in all three positions', async () => {
  const on = await choice(), off = await choice({research: false});
  for (const key of ['main', 'sub', 'independent']) {
    assert.equal(off.six[key], await read(`recipe/${key}.md`), key);
    const fragment = (await read(`recipe/research-${key}.md`)).trimEnd();
    const heading = key === 'independent' ? '### Research' : '## When the task involves research';
    assert.ok(on.six[key].includes(fragment), key);
    assert.ok(!off.six[key].includes(heading), key);
    assert.equal(on.six[key].replace(fragment + (key === 'independent' ? '\n' : '\n\n'), ''),
      key === 'independent' ? off.six[key] + '\n' : off.six[key]);
  }
  for (const key of ['userSteer', 'subSteer', 'agentSteer']) assert.equal(off.six[key], on.six[key]);
});

test('steer off declares empty reminder slots and keeps Independent steering off', async () => {
  const on = await choice(), off = await choice({steer: false});
  for (const key of ['main', 'sub', 'independent']) assert.equal(off.six[key], on.six[key]);
  for (const key of ['userSteer', 'subSteer', 'agentSteer']) assert.equal(off.six[key], '');
  const prompts = off.manifest.prompts;
  assert.deepEqual(prompts.steering, {text: ''});
  assert.deepEqual(prompts.main.steering, {text: ''});
  for (const source of ['agent', 'task']) {
    assert.deepEqual(prompts.main.steering_sources[source].custom.steering, {text: ''});
    assert.equal(prompts.independent.steering_sources[source].mode, 'off');
  }
  assert.equal(prompts.independent.steering, 'off');
});

test('materialized recipe preserves native branch settings and contains no option syntax', async () => {
  for (const selection of [{}, {research: false, steer: false}]) {
    const result = await choice(selection), materialized = JSON.parse(JSON.stringify(parse(result.toml)));
    assert.deepEqual(materialized, result.manifest);
    assert.equal(materialized.options, undefined);
    assert.doesNotMatch(result.toml, /\b(?:when|unless)\s*=/);
    assert.equal(materialized.schema_version, 1);
    assert.equal(materialized.prompts.steering_sources.agent.mode, 'inherit');
    assert.equal(materialized.prompts.main.steering_sources.agent.mode, 'custom');
    assert.equal(materialized.prompts.main.steering_sources.task.mode, 'custom');
    assert.equal(materialized.prompts.main.steering_on_turn, true);
    assert.equal(materialized.prompts.independent.steering_on_turn, false);
    for (const [, file] of result.toml.matchAll(/file = "([^"]+)"/g)) assert.ok(result.files.has(file), file);
  }
});

test('vendored loader uses committed default artifacts and renders option variants with the same adapters', async () => {
  const [recipe] = await loadSource(root), defaults = await recipe.artifacts('codex');
  assert.equal(recipe.kind, 'author-repo');
  assert.equal(defaults.get('main.md').toString(), await read('dist/codex/main.md'));
  const variant = await recipe.withOptions({research: false, steer: false});
  for (const target of ['codex', 'kiki', 'claude', 'pi', 'omp', 'dsh']) {
    const files = await variant.artifacts(target);
    const selected = target === 'dsh' ? JSON.parse(files.get('texts.json')) : null;
    assert.equal(selected?.main ?? files.get('main.md').toString(), await read('recipe/main.md'), target);
    if (target === 'dsh') {
      for (const key of ['userSteer', 'subSteer', 'agentSteer']) assert.equal(selected[key], '');
    } else if (target !== 'claude') {
      for (const file of ['user-steer.md', 'sub-steer.md', 'agent-steer.md']) assert.equal(files.get(file).toString(), '');
    }
  }
});
