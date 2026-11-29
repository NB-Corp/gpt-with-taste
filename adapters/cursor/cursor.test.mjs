import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {loadRecipe} from '../../src/build.mjs';
import {render} from './build.mjs';
import {run as installCursor} from '../../scripts/install-cursor.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const exists = file => fs.access(file).then(() => true, () => false);

async function makeFixture(t) {
  const scratch = path.join(repo, '.tmp/cursor-test');
  await fs.mkdir(scratch, {recursive: true});
  const base = await fs.mkdtemp(path.join(scratch, 'case-'));
  t.after(() => fs.rm(base, {recursive: true, force: true}));
  const root = path.join(base, 'clone');
  const cursorHome = path.join(base, 'Cursor Home');
  const projectDir = path.join(base, 'My Project');
  await fs.mkdir(cursorHome, {recursive: true});
  await fs.mkdir(projectDir, {recursive: true});

  const {meta, texts} = await loadRecipe(repo, ['cursor']);
  const files = await render({meta, texts});
  for (const [rel, body] of files) {
    const dest = path.join(root, 'dist/cursor', rel);
    await fs.mkdir(path.dirname(dest), {recursive: true});
    await fs.writeFile(dest, body);
  }
  return {base, root, cursorHome, projectDir, meta, texts, files};
}

test('Cursor renderer emits valid .mdc rule, taste-worker agent, plugin manifest and clean user-rules.md', async () => {
  const {meta, texts} = await loadRecipe(repo, ['cursor']);
  const files = await render({meta, texts});
  assert.deepEqual([...files.keys()].sort(), [
    '.cursor-plugin/plugin.json',
    'agents/taste-worker.md',
    'rules/gpt-with-taste.mdc',
    'user-rules.md',
  ]);

  const rule = files.get('rules/gpt-with-taste.mdc');
  assert.match(rule, /^---\ndescription: .+\nalwaysApply: true\n---\n\n/);
  assert.equal(rule.slice(rule.indexOf('\n---\n\n') + 6), texts.main);
  assert.doesNotMatch(rule, /<!--\s*Generated from|<!--\s*recipe-switch:/i);

  const agent = files.get('agents/taste-worker.md');
  assert.match(agent, /^---\nname: taste-worker\ndescription: .+\n---\n\n/);
  assert.equal(agent.slice(agent.indexOf('\n---\n\n') + 6), texts.sub);

  assert.equal(files.get('user-rules.md'), texts.main);

  const manifest = JSON.parse(files.get('.cursor-plugin/plugin.json'));
  assert.equal(manifest.name, meta.id);
  assert.equal(manifest.version, meta.version);
  assert.equal(manifest.rules, './rules');
  assert.equal(manifest.agents, './agents');
  assert.equal(manifest.license, 'MIT');
});

test('repo-root .cursor-plugin manifests stay synced with recipe version and built dist/cursor paths', async () => {
  const {meta} = await loadRecipe(repo, ['cursor']);
  const plugin = JSON.parse(await fs.readFile(path.join(repo, '.cursor-plugin/plugin.json'), 'utf8'));
  const marketplace = JSON.parse(await fs.readFile(path.join(repo, '.cursor-plugin/marketplace.json'), 'utf8'));
  const distPlugin = JSON.parse(await fs.readFile(path.join(repo, 'dist/cursor/.cursor-plugin/plugin.json'), 'utf8'));

  assert.equal(plugin.name, meta.id);
  assert.equal(plugin.version, meta.version);
  assert.equal(distPlugin.version, meta.version);
  assert.equal(plugin.rules, './dist/cursor/rules');
  assert.equal(plugin.agents, './dist/cursor/agents');
  assert.equal(await exists(path.join(repo, plugin.rules, 'gpt-with-taste.mdc')), true);
  assert.equal(await exists(path.join(repo, plugin.agents, 'taste-worker.md')), true);

  assert.equal(marketplace.metadata.version, meta.version);
  assert.equal(marketplace.plugins.length, 1);
  assert.equal(marketplace.plugins[0].name, meta.id);
  assert.equal(marketplace.plugins[0].version, meta.version);
  assert.equal(marketplace.plugins[0].source, './dist/cursor');
  assert.equal(await exists(path.join(repo, marketplace.plugins[0].source, '.cursor-plugin/plugin.json')), true);
});

test('install-cursor.mjs installs, checks, detects drift, preserves peer files and restores for --home and --project', async t => {
  const {root, cursorHome, projectDir, files} = await makeFixture(t);
  const receiptPath = path.join(root, '.gpt-with-taste/cursor-receipt.json');

  // Seed unrelated peer rule and agent in home.
  const peerRule = path.join(cursorHome, 'rules/user-custom.mdc');
  const peerAgent = path.join(cursorHome, 'agents/custom-helper.md');
  await fs.mkdir(path.dirname(peerRule), {recursive: true});
  await fs.mkdir(path.dirname(peerAgent), {recursive: true});
  await fs.writeFile(peerRule, '---\nalwaysApply: false\n---\n\nKEEP ME\n');
  await fs.writeFile(peerAgent, '---\nname: custom-helper\n---\n\nKEEP AGENT\n');

  // Dry run writes nothing.
  await installCursor(['--home', cursorHome, '--dry-run'], root);
  assert.equal(await exists(receiptPath), false);
  assert.equal(await exists(path.join(cursorHome, 'rules/gpt-with-taste.mdc')), false);

  // Real home install + idempotent re-run + check.
  await installCursor(['--home', cursorHome], root);
  assert.equal(await fs.readFile(path.join(cursorHome, 'rules/gpt-with-taste.mdc'), 'utf8'), files.get('rules/gpt-with-taste.mdc'));
  assert.equal(await fs.readFile(path.join(cursorHome, 'agents/taste-worker.md'), 'utf8'), files.get('agents/taste-worker.md'));
  const firstReceipt = await fs.readFile(receiptPath, 'utf8');
  await installCursor(['--home', cursorHome], root);
  assert.equal(await fs.readFile(receiptPath, 'utf8'), firstReceipt);
  await installCursor(['--home', cursorHome, '--check'], root);

  // Project install coexists in the same receipt store and does not write any receipt into the project repo.
  await installCursor(['--project', projectDir], root);
  assert.equal(await fs.readFile(path.join(projectDir, '.cursor/rules/gpt-with-taste.mdc'), 'utf8'), files.get('rules/gpt-with-taste.mdc'));
  assert.equal(await fs.readFile(path.join(projectDir, '.cursor/agents/taste-worker.md'), 'utf8'), files.get('agents/taste-worker.md'));
  assert.equal(await exists(path.join(projectDir, '.cursor/cursor-receipt.json')), false);
  await installCursor(['--project', projectDir, '--check'], root);

  // Manual drift stops --check, update, and --restore before modifying user edits.
  const installedRule = path.join(cursorHome, 'rules/gpt-with-taste.mdc');
  await fs.writeFile(installedRule, 'USER MANUAL EDIT\n');
  await assert.rejects(installCursor(['--home', cursorHome, '--check'], root), /drifted/);
  await assert.rejects(installCursor(['--home', cursorHome], root), /drifted/);
  await assert.rejects(installCursor(['--home', cursorHome, '--restore'], root), /drifted/);

  // Reconcile back to installed bytes, dry-run restore, then restore both targets cleanly.
  await fs.writeFile(installedRule, files.get('rules/gpt-with-taste.mdc'));
  await installCursor(['--home', cursorHome, '--restore', '--dry-run'], root);
  assert.equal(await exists(installedRule), true);

  await installCursor(['--home', cursorHome, '--restore'], root);
  assert.equal(await exists(installedRule), false);
  assert.equal(await exists(path.join(cursorHome, 'agents/taste-worker.md')), false);
  assert.equal(await fs.readFile(peerRule, 'utf8'), '---\nalwaysApply: false\n---\n\nKEEP ME\n');
  assert.equal(await fs.readFile(peerAgent, 'utf8'), '---\nname: custom-helper\n---\n\nKEEP AGENT\n');

  // Project install remains active and valid until restored independently.
  await installCursor(['--project', projectDir, '--check'], root);
  await installCursor(['--project', projectDir, '--restore'], root);
  assert.equal(await exists(path.join(projectDir, '.cursor/rules/gpt-with-taste.mdc')), false);
});

test('install-cursor.mjs requires --replace-managed for pre-existing unmanaged files and restores exact original bytes', async t => {
  const {root, cursorHome} = await makeFixture(t);
  const existingRule = path.join(cursorHome, 'rules/gpt-with-taste.mdc');
  const priorBytes = Buffer.from('---\nalwaysApply: true\n---\n\nEXISTING USER RULE\n');
  await fs.mkdir(path.dirname(existingRule), {recursive: true});
  await fs.writeFile(existingRule, priorBytes);

  await assert.rejects(installCursor(['--home', cursorHome], root), /Unknown managed target already exists/);
  await assert.rejects(installCursor(['--home', cursorHome, '--project', root], root), /Choose either --home or --project/);

  await installCursor(['--home', cursorHome, '--replace-managed'], root);
  await installCursor(['--home', cursorHome, '--check'], root);
  await installCursor(['--home', cursorHome, '--restore'], root);
  assert.deepEqual(await fs.readFile(existingRule), priorBytes);
});
