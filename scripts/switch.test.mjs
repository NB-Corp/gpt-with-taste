import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';

const root = fileURLToPath(new URL('../', import.meta.url));
async function sandbox(t) {
  const home = await fs.mkdtemp(path.join(os.tmpdir(), 'gwt-switch-'));
  t.after(() => fs.rm(home, {recursive: true, force: true}));
  const env = {...process.env, HOME: home, USERPROFILE: home,
    RECIPE_SWITCH_HOME: path.join(home, 'state'), RECIPE_SWITCH_GWT: path.join(home, 'missing-checkout')};
  for (const key of ['CODEX_HOME', 'KIKI_HOME', 'CLAUDE_CONFIG_DIR', 'PI_CODING_AGENT_DIR',
    'OMP_CODING_AGENT_DIR', 'GROK_HOME', 'OPENCODE_CONFIG_DIR', 'DSH_HOME', 'XDG_CONFIG_HOME',
    'KIMI_CODE_HOME', 'HERMES_HOME', 'OPENCLAW_STATE_DIR', 'LOCALAPPDATA', 'APPDATA']) env[key] = path.join(home, key);
  for (const key of ['OPENCLAW_HOME', 'OPENCLAW_CONFIG_PATH']) delete env[key];
  const invoke = args => spawnSync(process.execPath, [path.join(root, 'scripts/switch.mjs'), ...args],
    {cwd: home, env, encoding: 'utf8', maxBuffer: 4 * 1024 * 1024});
  const run = args => {
    const result = invoke(args);
    assert.equal(result.status, 0, result.stderr || result.error?.message);
    return result.stdout;
  };
  return {home, env, invoke, run};
}

test('bundled CLI lists this recipe and its options from any cwd with no separate checkout', async t => {
  const {env, invoke, run} = await sandbox(t);
  await fs.mkdir(env.RECIPE_SWITCH_HOME, {recursive: true});
  await fs.writeFile(path.join(env.RECIPE_SWITCH_HOME, 'config.json'), JSON.stringify({gwt: '/missing', sources: []}));
  const recipes = run(['recipes']);
  assert.match(recipes, /gpt-with-taste@2\.0\.0.*GPT with Taste/);
  assert.match(recipes, /\[x\] research\s+Research guidance/);
  assert.match(recipes, /\[x\] steer\s+Per-turn reminders/);
  const status = JSON.parse(run(['status', '--json']));
  assert.equal(status.stateHome, env.RECIPE_SWITCH_HOME.replaceAll('\\', '/'));
  for (const target of status.targets) assert.ok(target.home.startsWith(env.HOME.replaceAll('\\', '/')), target.home);
  const ui = invoke(['ui', '--no-open']);
  assert.equal(ui.status, 1);
  assert.match(ui.stderr, /web UI ships with the full recipe-switch checkout/);
  for (const omitted of ['ui', 'tests', 'scripts', '.tmp'])
    await assert.rejects(fs.access(path.join(root, 'vendor/recipe-switch', omitted)), {code: 'ENOENT'});
});

test('bundled CLI installs Pi, persists options, previews research removal and restores a fake home', async t => {
  const {env, run} = await sandbox(t);
  run(['install', 'pi', 'gpt-with-taste', '--with', 'research', '--yes']);
  const snapshotFile = path.join(env.PI_CODING_AGENT_DIR, 'extensions/recipe-switch/recipe.json');
  const before = await fs.readFile(snapshotFile, 'utf8');
  assert.match(JSON.parse(before).texts.main, /## When the task involves research/);
  const preview = run(['switch', 'pi', 'gpt-with-taste', '--without', 'research']);
  assert.match(preview, /MODIFY .*recipe\.json/);
  assert.match(preview, /Dry run\. Re-run with --yes/);
  assert.equal(await fs.readFile(snapshotFile, 'utf8'), before);
  run(['switch', 'pi', 'gpt-with-taste', '--without', 'research,steer', '--yes']);
  const off = JSON.parse(await fs.readFile(snapshotFile, 'utf8')).texts;
  assert.doesNotMatch(off.main, /## When the task involves research/);
  assert.doesNotMatch(off.sub, /## When the task involves research/);
  assert.doesNotMatch(off.independent, /### Research/);
  for (const key of ['userSteer', 'subSteer', 'agentSteer']) assert.equal(off[key], '');
  run(['switch', 'pi', 'gpt-with-taste', '--yes']);
  assert.deepEqual(JSON.parse(await fs.readFile(snapshotFile, 'utf8')).texts, off);
  run(['rollback', 'pi', '--yes']);
  assert.equal(await fs.readFile(snapshotFile, 'utf8'), before);
  run(['uninstall', 'pi', '--yes']);
  await assert.rejects(fs.access(snapshotFile), {code: 'ENOENT'});
});
