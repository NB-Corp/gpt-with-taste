import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {loadRecipe} from '../../src/build.mjs';
import {render} from './build.mjs';
import {parse as parseToml} from '../../vendor/recipe-switch/src/vendor/smol-toml/index.js';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

test('Grok renderer emits clean rules, sub.md, and valid taste-worker.toml persona', async () => {
  const {meta, texts} = await loadRecipe(repo, ['grok']);
  const files = await render({meta, texts});
  assert.deepEqual([...files.keys()].sort(), [
    'personas/sub.md',
    'personas/taste-worker.toml',
    'rules/gpt-with-taste.md',
  ]);

  const rule = files.get('rules/gpt-with-taste.md');
  assert.equal(rule, texts.main);
  assert.doesNotMatch(rule, /<!--\s*Generated from|<!--\s*recipe-switch:/i);

  assert.equal(files.get('personas/sub.md'), texts.sub);

  const persona = parseToml(files.get('personas/taste-worker.toml'));
  assert.equal(persona.name, 'taste-worker');
  assert.ok(typeof persona.description === 'string' && persona.description.length > 0);
  assert.equal(persona.instructions_file, 'sub.md');
  assert.ok(files.has(`personas/${persona.instructions_file}`));
});

test('bundled switch CLI dry-runs, installs and uninstalls Grok Build cleanly in an isolated sandbox', async t => {
  const home = await fs.mkdtemp(path.join(os.tmpdir(), 'gwt-grok-switch-'));
  t.after(() => fs.rm(home, {recursive: true, force: true}));
  const env = {
    ...process.env,
    HOME: home,
    USERPROFILE: home,
    RECIPE_SWITCH_HOME: path.join(home, 'state'),
    RECIPE_SWITCH_GWT: path.join(home, 'missing-checkout'),
    GROK_HOME: path.join(home, 'grok-home'),
  };
  const runSwitch = args => {
    const result = spawnSync(process.execPath, [path.join(repo, 'scripts/switch.mjs'), ...args], {
      cwd: home,
      env,
      encoding: 'utf8',
      maxBuffer: 4 * 1024 * 1024,
    });
    assert.equal(result.status, 0, result.stderr || result.error?.message);
    return result.stdout;
  };

  // Seed an unrelated user Grok rule to confirm coexistence.
  const peerRule = path.join(env.GROK_HOME, 'rules/peer-rule.md');
  await fs.mkdir(path.dirname(peerRule), {recursive: true});
  await fs.writeFile(peerRule, '# Peer Grok Rule\n');

  const preview = runSwitch(['install', 'grok', 'gpt-with-taste']);
  assert.match(preview, /Dry run\. Re-run with --yes/);
  const managedRule = path.join(env.GROK_HOME, 'rules/recipe-switch.md');
  await assert.rejects(fs.access(managedRule), {code: 'ENOENT'});

  runSwitch(['install', 'grok', 'gpt-with-taste', '--yes']);
  const installed = await fs.readFile(managedRule, 'utf8');
  assert.match(installed, /Own the result the user is trying to achieve/);
  assert.equal(await fs.readFile(peerRule, 'utf8'), '# Peer Grok Rule\n');

  const status = JSON.parse(runSwitch(['status', '--json']));
  const grokStatus = status.targets.find(item => item.harness === 'grok');
  assert.ok(grokStatus?.live?.length > 0, 'grok target should report active live rule');
  assert.equal(grokStatus?.managed?.installed, true, 'grok target should report managed installation');

  runSwitch(['uninstall', 'grok', '--yes']);
  await assert.rejects(fs.access(managedRule), {code: 'ENOENT'});
  assert.equal(await fs.readFile(peerRule, 'utf8'), '# Peer Grok Rule\n');
});
