import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {compile, loadRecipe, TARGETS, TEXT_KEYS} from '../src/build.mjs';
import {run} from './build.mjs';
import {run as install} from './install.mjs';
import {pluginBundle, resolveCodexCommand, MARKET_ROOT} from '../src/codex-plugin.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
async function fixture(t) {
  const scratch = path.join(repo, '.tmp/build-test');
  await fs.mkdir(scratch, {recursive: true});
  const root = await fs.mkdtemp(path.join(scratch, 'case-'));
  t.after(() => fs.rm(root, {recursive: true, force: true}));
  for (const dir of ['recipe', 'adapters', 'src', 'vendor'])
    await fs.cp(path.join(repo, dir), path.join(root, dir), {
      recursive: true,
      filter: src => !path.basename(src).startsWith('.fixture')
    });
  await fs.copyFile(path.join(repo, 'LICENSE'), path.join(root, 'LICENSE'));
  return root;
}
const content = (map, file) => map.get(file).toString();

test('author package is complete, host-neutral and position-specific', async () => {
  const {meta, texts} = await loadRecipe(repo);
  assert.equal(meta.version, '2.2.0');
  assert.equal(meta.compatibility.kiki.version, '2.2.0');
  assert.deepEqual(Object.keys(texts), TEXT_KEYS);
  for (const text of Object.values(texts)) {
    assert.doesNotMatch(text, /current Codex|@variant/);
    assert.match(text, /user's (?:latest language|chosen persona|explicit persona)/);
  }
  assert.match(texts.main, /Own the result the user is trying to achieve/);
  assert.match(texts.main, /Even after a review or tests pass/);
  assert.match(texts.main, /documentation, metrics, or behavior were redefined/);
  assert.match(texts.sub, /parent owns cross-task coordination/);
  assert.match(texts.sub, /leaf status/);
  assert.doesNotMatch(texts.independent, /parent|assigned to you|delegated agent|you are a subagent/i);
  assert.match(texts.independent, /actual controller/);
  for (const key of ['main', 'sub']) {
    assert.match(texts[key], /falsifiable/);
    assert.match(texts[key], /ISO 24495-1:2023/);
    assert.match(texts[key], /entry points, data meaning, and conditions/);
    assert.match(texts[key], /Nonessential hash verification is prohibited/);
  }
});

test('native TOML owns identity and text sources; JSON keeps output filenames', async t => {
  const root = await fixture(t), before = await loadRecipe(root, ['codex']);
  const {parse, stringify} = await import('../vendor/recipe-switch/src/vendor/smol-toml/index.js');
  const file = path.join(root, 'recipe/recipe.toml'), native = parse(await fs.readFile(file, 'utf8'));
  native.id = 'native-source';
  native.name = 'Native source';
  native.version = '3.0.0';
  native.description = 'Identity from TOML';
  native.prompts.main.system.file = 'main-source.md';
  await fs.rename(path.join(root, 'recipe/main.md'), path.join(root, 'recipe/main-source.md'));
  await fs.writeFile(file, stringify(native));
  const selected = await loadRecipe(root, ['codex']);
  for (const key of ['id', 'name', 'version', 'description']) assert.equal(selected.meta[key], native[key]);
  assert.equal(selected.meta.texts.main, 'main.md');
  assert.deepEqual(selected.texts, before.texts);
  assert.equal(content(await compile(root, ['codex']), 'dist/codex/main.md'), before.texts.main);
});

test('compile is deterministic and each generated file has a source manifest', async () => {
  const first = await compile(repo), second = await compile(repo, [...TARGETS].reverse());
  assert.deepEqual(first, second);
  assert.deepEqual([...first.keys()], [...first.keys()].sort());
  for (const target of TARGETS) {
    const manifestPath = `dist/${target}/build-manifest.json`;
    const manifest = JSON.parse(content(first, manifestPath));
    assert.equal(manifest.recipe.manifest, 'recipe/manifest.json');
    assert.deepEqual(Object.keys(manifest.sources), TEXT_KEYS);
    assert.deepEqual(manifest.files, [...first.keys()].filter(file => file.startsWith(`dist/${target}/`) ||
      (target === 'codex' && file.startsWith('prompts/'))));
    for (const file of manifest.files) assert.ok(first.has(file), file);
  }
  for (const name of ['main', 'sub', 'user-steer', 'sub-steer', 'agent-steer'])
    assert.equal(first.get(`prompts/${name}.md`), first.get(`dist/codex/${name}.md`));
});

test('check detects manual and source drift, remains read-only and respects selected targets', async t => {
  const root = await fixture(t);
  await run([], root);
  await run(['--check'], root);
  const source = path.join(root, 'recipe/main.md'), before = await fs.readFile(source);
  const output = path.join(root, 'dist/kiki/main.md');
  await fs.appendFile(output, '\nMANUAL DRIFT\n');
  await assert.rejects(run(['--check', '--target', 'kiki'], root), /dist\/kiki\/main.md/);
  await run(['--check', '--target', 'codex'], root);
  assert.deepEqual(await fs.readFile(source), before);
  assert.match(await fs.readFile(output, 'utf8'), /MANUAL DRIFT/);
  await run(['--target', 'kiki'], root);
  await fs.appendFile(source, '\nSOURCE CHANGE\n');
  await assert.rejects(run(['--check'], root), /prompts\/main.md/);
  await run(['--target', 'codex'], root);
  await run(['--check', '--target', 'codex'], root);
  await assert.rejects(run(['--check', '--target', 'kiki'], root), /dist\/kiki\/main.md/);
  await run(['--target', 'kiki'], root);
  if (TARGETS.some(target => !['codex', 'kiki'].includes(target)))
    await assert.rejects(run(['--check'], root), /Generated files have drifted/);
  await run([], root);
  await run(['--check'], root);
});

test('one source edit reaches every implemented target and only its corresponding Markdown projections', async t => {
  const root = await fixture(t);
  const before = await compile(root);
  await fs.appendFile(path.join(root, 'recipe/main.md'), '\nONE SOURCE CHANGE\n');
  const after = await compile(root);
  for (const target of TARGETS) {
    const changed = [...after.keys()].filter(file => file.startsWith(`dist/${target}/`) &&
      !Buffer.from(before.get(file)).equals(Buffer.from(after.get(file))));
    assert.ok(changed.length, target);
    for (const file of changed) assert.match(content(after, file), /ONE SOURCE CHANGE/);
    if (target === 'codex' || target === 'kiki')
      assert.ok(changed.every(file => file.endsWith('main.md')), changed.join(', '));
    if (target === 'cursor')
      assert.deepEqual(changed, ['dist/cursor/rules/gpt-with-taste.mdc', 'dist/cursor/user-rules.md']);
    if (target === 'grok')
      assert.deepEqual(changed, ['dist/grok/rules/gpt-with-taste.md']);
  }
  assert.match(content(after, 'prompts/main.md'), /ONE SOURCE CHANGE/);
  assert.equal(after.get('prompts/sub.md'), before.get('prompts/sub.md'));
});

test('Kiki schema v1 keeps whole-branch isolation, all Steers and the five compatibility aliases', async () => {
  const files = await compile(repo, ['kiki']);
  const packages = [...files.keys()].filter(file => file.endsWith('.toml'));
  // Assert the declared branch contracts without adding a parser dependency to Node-only tests.
  const section = (text, name) => {
    const start = text.indexOf(`[${name}]\n`);
    assert.notEqual(start, -1, name);
    return text.slice(start + name.length + 3).split('\n[')[0];
  };
  for (const file of packages) {
    const text = content(files, file), base = path.posix.dirname(file);
    assert.match(text, /schema_version = 1\n/);
    assert.ok(text.includes(`version = "2.2.0"`));
    const common = section(text, 'prompts'), main = section(text, 'prompts.main');
    const independent = section(text, 'prompts.independent');
    const readSlot = (body, key) => {
      const match = body.match(new RegExp(`^${key} = \\{ file = "([^"]+)" \\}`, 'm'));
      assert.ok(match, `${file}: ${key}`);
      return content(files, `${base}/${match[1]}`);
    };
    assert.match(readSlot(common, 'system'), /Own the complete result assigned to you/);
    assert.match(readSlot(main, 'system'), /Own the result the user is trying to achieve/);
    assert.match(readSlot(independent, 'system'), /Turn the user's intent/);
    assert.match(readSlot(common, 'steering'), /parent's goal/);
    assert.match(readSlot(main, 'steering'), /user's goal/);
    assert.match(section(text, 'prompts.steering_sources.agent'), /^mode = "inherit"/);
    for (const source of ['agent', 'task']) {
      const steer = section(text, `prompts.main.steering_sources.${source}`);
      assert.match(steer, /^mode = "custom"/);
      const match = steer.match(/custom = \{ steering = \{ (file|text) = ("(?:\\.|[^"\\])*") \}/);
      assert.ok(match);
      const body = match[1] === 'file' ? content(files, `${base}/${JSON.parse(match[2])}`) : JSON.parse(match[2]);
      assert.match(body, /Evaluate this result against the goal, contract, and actual artifact/);
      assert.match(steer, /steering_on_turn = true, steering_on_input = true, steering_interval_steps = 0/);
      assert.match(section(text, `prompts.independent.steering_sources.${source}`), /^mode = "off"/);
    }
    if (file.includes('/sol-astra/')) {
      const threadSteer = section(text, 'prompts.main.steering_sources.thread');
      assert.match(threadSteer, /^mode = "custom"/);
      assert.match(threadSteer, /steering = \{ file = "sol-astra-thread-steering\.md" \}/);
      assert.match(content(files, `${base}/sol-astra-thread-steering.md`), /This message comes from a peer thread/);
    }
    assert.match(independent, /steering = "off"/);
    assert.match(independent, /steering_on_turn = false/);
    assert.match(independent, /steering_on_input = false/);
    for (const [, reference] of text.matchAll(/file = "([^"]+)"/g)) assert.ok(files.has(`${base}/${reference}`), reference);
  }
  const mapping = JSON.parse(content(files, 'dist/kiki/sol-astra/mapping.json'));
  assert.equal(mapping.models['axon/gpt-6.3-astra'], 'astra.toml');
  assert.deepEqual(mapping, {schema: 1, models: {
    'axon/gpt-6.2-sol': 'sol.toml',
    'axon/gpt-6.3-astra': 'astra.toml',
    'axon/gpt-6.2-astra': 'astra.toml',
    'axon-for-test/gpt-6-astra': 'astra.toml',
    'axon/gpt-6-astra-text-recovery': 'astra.toml',
  }});
  assert.match(content(files, 'dist/kiki/sol-astra/sol.toml'), /id = "gpt-6.1-sol-behavior"\nname = "GPT-6.2 Sol — 工作方式"/);
  assert.match(content(files, 'dist/kiki/sol-astra/astra.toml'), /id = "gpt-6-astra-behavior"\nname = "GPT-6.2 \/ 6.3 Astra — 工作方式"/);
});

test('Sol selects its Main section, inline agent/task Steer and main-only guidance without changing other exports', async t => {
  const root = await fixture(t), selected = await compile(root), {meta, texts, kikiPackages} = await loadRecipe(root);
  const sol = kikiPackages.find(({pack}) => pack.file === 'sol.toml');
  const main = content(selected, 'dist/kiki/sol-astra/gpt-6.1-sol-main.md');
  const heading = '## Collaborate around real dependencies', next = '## When the task involves research';
  assert.equal(main.slice(0, main.indexOf(heading)), texts.main.slice(0, texts.main.indexOf(heading)));
  assert.equal(main.slice(main.indexOf(next)), texts.main.slice(texts.main.indexOf(next)));
  assert.equal(main.slice(main.indexOf(heading), main.indexOf(next)),
    await fs.readFile(path.join(root, 'recipe/sol/main-collaboration.md'), 'utf8') + '\n');
  const manifest = content(selected, 'dist/kiki/sol-astra/sol.toml');
  const steers = [...manifest.matchAll(/custom = \{ steering = \{ text = ("(?:\\.|[^"\\])*") \}/g)];
  assert.equal(steers.length, 2);
  for (const [, text] of steers) assert.equal(JSON.parse(text), sol.texts.agentSteer);
  const fields = manifest.split('[prompts.main.fields]\n')[1].split('\n[')[0];
  for (const [key, value] of Object.entries(sol.mainFields))
    assert.equal(JSON.parse(fields.split('\n').find(line => line.startsWith(`${JSON.stringify(key)} = `)).split(' = ').slice(1).join(' = ')), value);
  assert.doesNotMatch(manifest, /\[prompts(?:\.independent)?\.fields\]/);
  assertCleanContext(manifest);
  const provenance = JSON.parse(content(selected, 'dist/kiki/build-manifest.json')).packages['sol-astra/sol.toml'];
  assert.deepEqual(provenance.textOverrides, {
    main: {file: 'recipe/sol/main-collaboration.md', section: 'Collaborate around real dependencies'},
    agentSteer: {file: 'recipe/sol/agent-steer.md'},
  });
  assert.deepEqual(Object.keys(sol.mainFields), ['tool.agent-send.guidance', 'tool.thread-send.guidance']);
  assert.deepEqual(provenance.mainFields, {
    'tool.agent-send.guidance': 'recipe/sol/agent-send-guidance.md',
    'tool.thread-send.guidance': 'recipe/sol/thread-send-guidance.md',
  });
  assert.deepEqual(provenance.threadSteering, {
    file: 'recipe/sol/thread-steering.md',
    output: 'sol-astra-thread-steering.md',
  });
  for (const pack of meta.compatibility.kiki.packages) {
    delete pack.textOverrides;
    delete pack.mainFields;
    delete pack.parentSteering;
    delete pack.threadSteering;
  }
  await fs.writeFile(path.join(root, 'recipe/manifest.json'), JSON.stringify(meta));
  const baseline = await compile(root);
  const extraFiles = new Set([
    'dist/kiki/sol-astra/sol-review-parent-steering.md',
    'dist/kiki/sol-astra/sol-astra-thread-steering.md',
  ]);
  assert.deepEqual([...selected.keys()].filter(k => !extraFiles.has(k)), [...baseline.keys()]);
  assert.deepEqual([...baseline.keys()].filter(file => selected.get(file).toString() !== baseline.get(file).toString()), [
    'dist/kiki/build-manifest.json', 'dist/kiki/sol-astra/astra.toml', 'dist/kiki/sol-astra/gpt-6.1-sol-main.md', 'dist/kiki/sol-astra/sol.toml',
  ]);
});

test('Sol author edits stay package-local and selected harnesses do not load Sol sources', async t => {
  const root = await fixture(t), before = await compile(root);
  for (const file of ['main-collaboration.md', 'agent-steer.md', 'agent-send-guidance.md', 'thread-send-guidance.md', 'thread-steering.md'])
    await fs.appendFile(path.join(root, 'recipe/sol', file), '\nSOL LOCAL CHANGE\n');
  const after = await compile(root);
  const changed = [...after.keys()].filter(file => after.get(file).toString() !== before.get(file).toString());
  assert.deepEqual(changed, [
    'dist/kiki/sol-astra/astra.toml',
    'dist/kiki/sol-astra/gpt-6.1-sol-main.md',
    'dist/kiki/sol-astra/sol-astra-thread-steering.md',
    'dist/kiki/sol-astra/sol.toml',
  ]);
  for (const file of changed) assert.match(content(after, file), /SOL LOCAL CHANGE/);
  const manifestPath = path.join(root, 'recipe/manifest.json'), {meta} = await loadRecipe(root);
  const override = meta.compatibility.kiki.packages[0].textOverrides.main;
  override.section = 'Missing section';
  await fs.writeFile(manifestPath, JSON.stringify(meta));
  await assert.rejects(compile(root, ['kiki']), /expected one Main section/);
  override.file = '../escape.md';
  await fs.writeFile(manifestPath, JSON.stringify(meta));
  await assert.rejects(compile(root, ['kiki']), /Invalid author Markdown path/);
  await compile(root, ['codex']);
});

test('Sol section composition accepts CRLF and rejects an ambiguous heading or mismatched fragment', async t => {
  const root = await fixture(t), source = path.join(root, 'recipe/main.md');
  const shared = (await fs.readFile(source, 'utf8')).replaceAll('\n', '\r\n');
  await fs.writeFile(source, shared);
  const files = await compile(root, ['kiki']), {texts} = await loadRecipe(root, ['kiki']);
  const main = content(files, 'dist/kiki/sol-astra/gpt-6.1-sol-main.md');
  const heading = '## Collaborate around real dependencies', next = '## When the task involves research';
  assert.equal(main.slice(0, main.indexOf(heading)), shared.slice(0, shared.indexOf(heading)));
  assert.equal(main.slice(main.indexOf(next)), texts.main.slice(texts.main.indexOf(next)));
  assert.match(texts.main, /\r\n/);
  assert.match(texts.main, /When authorized to carry a research question/);
  await fs.appendFile(source, `\r\n${heading}\r\n`);
  await assert.rejects(compile(root, ['kiki']), /expected one Main section/);
  await fs.writeFile(source, shared);
  await fs.writeFile(path.join(root, 'recipe/sol/main-collaboration.md'), '## Different heading\n');
  await assert.rejects(compile(root, ['kiki']), /replacement must start with/);
});

test('selected target does not import another adapter; invalid targets and unsafe paths fail', async t => {
  const root = await fixture(t);
  await fs.rm(path.join(root, 'adapters/kiki'), {recursive: true});
  await compile(root, ['codex']);
  await assert.rejects(compile(root, ['unknown']), /Unknown build target/);
  await assert.rejects(run(['--target'], root), /requires an id/);
  await assert.rejects(run(['--typo'], root), /Unknown argument/);
  const unsafe = await fixture(t);
  await fs.writeFile(path.join(unsafe, 'adapters/codex/build.mjs'), 'export async function render() { return new Map([["../escape.md", "escape"]]); }');
  await assert.rejects(compile(unsafe, ['codex']), /invalid or reserved output path/);
});

test('generated compatibility prompts install, check and restore through the existing installer and plugin bundle', async t => {
  const root = await fixture(t);
  await run(['--target', 'codex'], root);
  for (const dir of ['hooks', 'plugin']) await fs.cp(path.join(repo, dir), path.join(root, dir), {recursive: true});
  const bundle = await pluginBundle(root);
  for (const name of ['user', 'sub', 'agent']) assert.deepEqual(
    bundle.get(`${MARKET_ROOT}/plugins/gpt-with-taste/prompts/${name}-steer.md`),
    await fs.readFile(path.join(root, `prompts/${name}-steer.md`)));
  const home = path.join(root, 'isolated-home');
  const services = {sourceIdentity: async () => ({kind: 'unknown'})};
  const call = args => install(['--home', home, ...args], root, services);
  await call(['--skip-update-check']);
  assert.deepEqual(await fs.readFile(path.join(home, 'prompts/gpt-with-taste/main.md')),
    await fs.readFile(path.join(root, 'prompts/main.md')));
  await call(['--check']);
  await call(['--restore']);
  await assert.rejects(fs.access(path.join(home, 'config.toml')), {code: 'ENOENT'});
});

const authorTrace = /<!--\s*Generated from recipe\/|<!--\s*recipe-switch:|recipe\/manifest\.json|adapters\/[\w-]+\/build\.mjs|Edit recipe\/|node scripts\/build\.mjs|source gpt-with-taste \d+\.\d+\.\d+/;
const assertCleanContext = value => assert.doesNotMatch(JSON.stringify(value) ?? '', authorTrace);

function assertBehaviorExports(files, {meta, texts, kikiPackages = []}) {
  for (const target of ['codex', 'kiki', 'pi', 'omp'])
    for (const key of TEXT_KEYS)
      assert.equal(content(files, `dist/${target}/${meta.texts[key]}`), texts[key]);
  for (const name of ['main', 'sub', 'user-steer', 'sub-steer', 'agent-steer']) {
    const key = TEXT_KEYS.find(key => meta.texts[key] === `${name}.md`);
    assert.equal(content(files, `prompts/${name}.md`), texts[key]);
  }
  const legacy = 'dist/kiki/sol-astra/';
  for (const pack of meta.compatibility.kiki.packages) {
    const selected = kikiPackages.find(item => item.pack.file === pack.file)?.texts ?? texts;
    for (const key of ['main', 'independent']) assert.equal(content(files, legacy + pack[key]), selected[key]);
  }
  for (const [key, name] of Object.entries({sub: 'sol-astra-sub.md', userSteer: 'sol-astra-main-steering.md',
    subSteer: 'sol-astra-sub-steering.md', agentSteer: 'sol-astra-main-agent-steering.md'}))
    assert.equal(content(files, legacy + name), texts[key]);
  for (const key of ['main', 'independent']) assert.equal(content(files, `dist/claude/${meta.texts[key]}`), texts[key]);
  for (const directory of ['plugin', 'prompt-only']) {
    const prefix = `dist/claude/${directory}/`;
    const agent = content(files, prefix + 'agents/taste-worker.md');
    assert.equal(agent.slice(agent.indexOf('\n---\n') + 6), texts.sub);
    assert.equal(content(files, prefix + 'texts/sub.md'), texts.sub);
  }
  for (const key of ['userSteer', 'subSteer', 'agentSteer'])
    assert.equal(content(files, `dist/claude/plugin/texts/${meta.texts[key]}`), texts[key]);
  const cursorRule = content(files, 'dist/cursor/rules/gpt-with-taste.mdc');
  assert.equal(cursorRule.slice(cursorRule.indexOf('\n---\n\n') + 6), texts.main);
  const cursorAgent = content(files, 'dist/cursor/agents/taste-worker.md');
  assert.equal(cursorAgent.slice(cursorAgent.indexOf('\n---\n\n') + 6), texts.sub);
  assert.equal(content(files, 'dist/cursor/user-rules.md'), texts.main);
  assert.equal(content(files, 'dist/grok/rules/gpt-with-taste.md'), texts.main);
  assert.equal(content(files, 'dist/grok/personas/sub.md'), texts.sub);
  assert.deepEqual(JSON.parse(content(files, 'dist/dsh/texts.json')), texts);
}

test('model-facing exports contain only complete behavior; provenance stays in sidecars', async () => {
  const recipe = await loadRecipe(repo), files = await compile(repo);
  assertBehaviorExports(files, recipe);
  for (const [file, bytes] of files)
    if (((file.endsWith('.md') || file.endsWith('.mdc')) && !file.endsWith('/PROVENANCE.md')) || file === 'dist/dsh/texts.json')
      assertCleanContext(bytes.toString());
  for (const target of TARGETS) assert.match(content(files, `dist/${target}/build-manifest.json`), /recipe\/manifest\.json/);
});

test('behavior sources are exported verbatim, including whitespace and literal user comments', async t => {
  const root = await fixture(t), {meta} = await loadRecipe(root), texts = {};
  // Exercise the six standalone sources without opting into section composition.
  const {parse, stringify} = await import('../vendor/recipe-switch/src/vendor/smol-toml/index.js');
  const nativeFile = path.join(root, 'recipe/recipe.toml');
  const native = parse(await fs.readFile(nativeFile, 'utf8'));
  native.options.research.default = false;
  await fs.writeFile(nativeFile, stringify(native));
  for (const pack of meta.compatibility.kiki.packages) delete pack.textOverrides;
  await fs.writeFile(path.join(root, 'recipe/manifest.json'), JSON.stringify(meta));
  for (const key of TEXT_KEYS) {
    texts[key] = ` \t\r\n# User-owned ${key}\r\n\r\nKeep this literal: <!-- Generated from my example. -->\r\n  tail\t \r\n\r\n`;
    await fs.writeFile(path.join(root, 'recipe', meta.texts[key]), texts[key]);
  }
  assert.deepEqual((await loadRecipe(root)).texts, texts);
  assertBehaviorExports(await compile(root), {meta, texts});
});

test('actual generated callbacks and simulated provider payloads keep author metadata out of model context', async t => {
  const root = await fixture(t), {texts} = await loadRecipe(root), files = await run([], root);
  const {pathToFileURL} = await import('node:url');
  const moduleAt = relative => import(pathToFileURL(path.join(root, relative)).href);
  const wrapped = (key, tag = 'gpt-with-taste') => `<${tag}>\n${texts[key].trim()}\n</${tag}>`;

  const {handleHook} = await import('../hooks/steer.mjs');
  for (const [event, route, key] of [
    [{hook_event_name: 'UserPromptSubmit'}, 'user', 'userSteer'],
    [{hook_event_name: 'SubagentStart', agent_id: 'child'}, 'sub', 'subSteer'],
    [{hook_event_name: 'PostToolUse', tool_name: 'wait_agent',
      tool_response: {timed_out: false, status: {child: {completed: 'done'}}}}, 'agent', 'agentSteer'],
  ]) {
    const output = handleHook(event, path.join(root, 'prompts'));
    assert.equal(output.hookSpecificOutput.additionalContext, wrapped(key, `gpt-with-taste-${route}-steer`));
    assertCleanContext(output);
  }

  const claude = await moduleAt('dist/claude/plugin/scripts/hook.mjs');
  for (const [event, expected] of [
    [{hook_event_name: 'UserPromptSubmit'}, texts.userSteer],
    [{hook_event_name: 'SubagentStart', agent_type: 'Explore'}, `${texts.sub}\n\n${texts.subSteer}`],
    [{hook_event_name: 'PostToolUse', tool_name: 'Agent', tool_response: {status: 'completed'}}, texts.agentSteer],
  ]) {
    const output = await claude.route(event);
    assert.equal(output.hookSpecificOutput.additionalContext, expected);
    assertCleanContext(output);
  }
  const promptOnly = await moduleAt('dist/claude/prompt-only/scripts/hook.mjs');
  const child = await promptOnly.route({hook_event_name: 'SubagentStart', agent_type: 'Explore'}, {mode: 'prompts'});
  assert.equal(child.hookSpecificOutput.additionalContext, texts.sub);
  assertCleanContext(child);

  // Exercise the emitted runtimes with native callback-shaped inputs, without a model/provider.
  for (const target of ['pi', 'omp']) {
    const runtime = await moduleAt(`dist/${target}/runtime.mjs`);
    for (const role of ['main', 'sub', 'independent']) {
      const callbacks = new Map();
      const api = {on: (name, callback) => callbacks.set(name, callback), registerCommand() {}};
      runtime.createTasteExtension({role, completedResultTypes: ['fixture:completed']})(api);
      const ctx = {model: {provider: 'openai', id: 'gpt-fixture'},
        agent: {kind: role === 'sub' ? 'sub' : 'main'}, sessionManager: {getBranch: () => []}};
      const system = {role: 'system', content: 'HOST', sections: {host: 'HOST'}};
      const user = {role: 'user', content: 'Continue', timestamp: 1};
      const result = target === 'pi'
        ? {role: 'custom', customType: 'fixture:completed', content: 'Result', timestamp: 2}
        : {role: 'custom', customType: 'async-result', attribution: 'agent', content: 'Result', timestamp: 2,
          details: {jobs: [{type: 'task', status: 'completed'}]}};
      let projected;
      if (target === 'pi') {
        projected = callbacks.get('context_with_system')({messages: [system, user, result]}, ctx);
        assert.equal(projected.messages[0].sections.gpt_with_taste, wrapped(role));
      } else {
        const prepared = callbacks.get('before_agent_start')({systemPrompt: ['HOST']}, ctx);
        assert.deepEqual(prepared.systemPrompt, ['HOST', wrapped(role)]);
        assertCleanContext(prepared);
        projected = callbacks.get('context')({messages: [system, user, result]}, ctx);
        const completed = callbacks.get('tool_result')({toolName: 'task', isError: false,
          details: {results: [{exitCode: 0}]}}, ctx);
        assert.deepEqual(completed, role === 'main' ? {additionalContext: texts.agentSteer.trim()} : undefined);
        assertCleanContext(completed);
      }
      const steers = projected.messages.filter(message => message.customType === 'gpt-with-taste:steer');
      const expected = role === 'independent' ? [] : role === 'sub' ? [['sub', 'subSteer']] : [['user', 'userSteer'], ['agent', 'agentSteer']];
      assert.deepEqual(steers.map(message => message.content), expected.map(([route, key]) => wrapped(key, `gpt-with-taste-${route}-steer`)));
      assertCleanContext(projected);
      const payload = callbacks.get('before_provider_request')({payload: {model: 'gpt-fixture', instructions: 'HOST', input: []}}, ctx);
      assert.equal(payload.instructions, `HOST\n\n${wrapped(role)}`);
      assertCleanContext(payload);
    }
  }

  // Minimal SDK boundary stub: run the generated DSH callbacks, retaining their own message construction.
  const sdk = path.join(root, 'dist/dsh/node_modules/@deepseek-ai/dsh-llm');
  await fs.mkdir(sdk, {recursive: true});
  await fs.writeFile(path.join(sdk, 'package.json'), JSON.stringify({type: 'module', exports: './index.mjs'}));
  await fs.writeFile(path.join(sdk, 'index.mjs'), 'export const createUserMessage = value => value;\n');
  const dsh = await moduleAt('dist/dsh/index.mjs');
  for (const role of ['main', 'sub', 'independent']) {
    let section, callback;
    await dsh.apply({systemPrompt: {section: value => { section = value; }},
      on: (_event, value) => { callback = value; }}, {rootRole: role === 'independent' ? 'independent' : 'main'});
    const agent = {session: {header: {origin: role === 'sub' ? 'subagent' : 'main'}}};
    assert.equal(section.text({agent}), texts[role]);
    const input = [{source: {kind: 'user'}, content: [{type: 'text', text: 'Continue'}]},
      {source: {kind: 'subagent-report'}, content: [{type: 'text', text: 'Result'}]}];
    const output = await callback({agent}, async () => ({kind: 'enter', messages: input}));
    const added = output.messages.filter(message => message.source.kind === 'plugin:gpt-with-taste');
    const expected = role === 'independent' ? [] : role === 'sub' ? [texts.subSteer, texts.subSteer] : [texts.userSteer, texts.agentSteer];
    assert.deepEqual(added.map(message => message.content[0].text), expected);
    assertCleanContext({system: section.text({agent}), messages: output.messages});
  }
  assertBehaviorExports(files, await loadRecipe(root));
});

test('resolveCodexCommand resolves Windows npm .cmd shims and .exe binaries without shell:true', async t => {
  const scratch = path.join(repo, '.tmp/codex-resolve-test');
  await fs.mkdir(scratch, {recursive: true});
  const base = await fs.mkdtemp(path.join(scratch, 'case-'));
  t.after(() => fs.rm(base, {recursive: true, force: true}));

  // Non-win32 returns executable unchanged.
  assert.deepEqual(resolveCodexCommand('codex', {platform: 'linux'}), {command: 'codex', prefixArgs: []});

  // Explicit JS script uses node execPath.
  assert.deepEqual(
    resolveCodexCommand('C:/tools/codex.js', {platform: 'win32', execPath: 'C:/node/node.exe'}),
    {command: 'C:/node/node.exe', prefixArgs: ['C:/tools/codex.js']},
  );

  // npm .cmd shim with codex.js fallback (no native .exe yet).
  const npmBin = path.join(base, 'npm-bin');
  const codexPkg = path.join(npmBin, 'node_modules/@openai/codex');
  const codexJs = path.join(codexPkg, 'bin/codex.js');
  const codexCmd = path.join(npmBin, 'codex.cmd');
  await fs.mkdir(path.dirname(codexJs), {recursive: true});
  await fs.writeFile(path.join(codexPkg, 'package.json'), JSON.stringify({name: '@openai/codex', version: '0.172.0'}));
  await fs.writeFile(codexJs, '// fake codex shim\n');
  await fs.writeFile(codexCmd, '@echo off\n');

  assert.deepEqual(
    resolveCodexCommand(codexCmd, {platform: 'win32', execPath: '/fake/node', arch: 'x64'}),
    {command: '/fake/node', prefixArgs: [codexJs]},
  );
  assert.deepEqual(
    resolveCodexCommand('codex', {platform: 'win32', env: {PATH: npmBin}, execPath: '/fake/node', arch: 'x64'}),
    {command: '/fake/node', prefixArgs: [codexJs]},
  );

  // When native platform package @openai/codex-win32-x64 provides codex.exe, prefer it directly.
  const nativePkg = path.join(npmBin, 'node_modules/@openai/codex-win32-x64');
  const nativeExe = path.join(nativePkg, 'vendor/x86_64-pc-windows-msvc/bin/codex.exe');
  await fs.mkdir(path.dirname(nativeExe), {recursive: true});
  await fs.writeFile(path.join(nativePkg, 'package.json'), JSON.stringify({name: '@openai/codex-win32-x64', version: '0.172.0'}));
  await fs.writeFile(nativeExe, 'fake-exe');

  assert.deepEqual(
    resolveCodexCommand(codexCmd, {platform: 'win32', execPath: '/fake/node', arch: 'x64'}),
    {command: nativeExe, prefixArgs: []},
  );
  assert.deepEqual(
    resolveCodexCommand('codex', {platform: 'win32', env: {PATH: npmBin}, execPath: '/fake/node', arch: 'x64'}),
    {command: nativeExe, prefixArgs: []},
  );

  // Direct codex.exe in PATH wins over npm .cmd shim.
  const exeDir = path.join(base, 'direct-exe');
  const directExe = path.join(exeDir, 'codex.exe');
  await fs.mkdir(exeDir, {recursive: true});
  await fs.writeFile(directExe, 'direct-exe');
  assert.deepEqual(
    resolveCodexCommand('codex', {platform: 'win32', env: {PATH: `${npmBin};${exeDir}`}, execPath: '/fake/node', arch: 'x64'}),
    {command: directExe, prefixArgs: []},
  );

  // Missing binary falls back cleanly to original executable string.
  assert.deepEqual(
    resolveCodexCommand('missing-codex', {platform: 'win32', env: {PATH: path.join(base, 'empty')}, execPath: '/fake/node'}),
    {command: 'missing-codex', prefixArgs: []},
  );
});

test('skills/gpt-with-taste/SKILL.md and .claude-plugin/marketplace.json stay synced with recipe', async () => {
  const {meta, texts} = await loadRecipe(repo, ['codex']);
  const skill = (await fs.readFile(path.join(repo, 'skills/gpt-with-taste/SKILL.md'), 'utf8')).replaceAll('\r\n', '\n');
  assert.match(skill, /^---\nname: gpt-with-taste\ndescription: .+\nlicense: MIT\nmetadata:\n  author: NB-Corp\n  version: "([^"]+)"\n  homepage: https:\/\/nb-corp\.github\.io\/gpt-with-taste\/\n---\n\n/);
  const versionMatch = skill.match(/\n  version: "([^"]+)"\n/);
  assert.equal(versionMatch?.[1], meta.version);
  const bodyStart = skill.indexOf('\n---\n\n') + 6;
  assert.equal(skill.slice(bodyStart), texts.main.replaceAll('\r\n', '\n'));

  const claudeMkt = JSON.parse(await fs.readFile(path.join(repo, '.claude-plugin/marketplace.json'), 'utf8'));
  assert.equal(claudeMkt.name, 'gpt-with-taste');
  assert.equal(claudeMkt.plugins.length, 1);
  assert.equal(claudeMkt.plugins[0].name, 'gpt-with-taste');
  assert.equal(claudeMkt.plugins[0].version, meta.version);
  assert.equal(claudeMkt.plugins[0].source, './dist/claude/plugin');
});

