#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath, pathToFileURL} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const RECEIPT = '.gpt-with-taste/cursor-receipt.json';
const MANAGED_FILES = new Map([
  ['rules/gpt-with-taste.mdc', 'dist/cursor/rules/gpt-with-taste.mdc'],
  ['agents/taste-worker.md', 'dist/cursor/agents/taste-worker.md'],
]);

const HELP = `GPT with Taste (Cursor) — Node.js 22+
  node scripts/install-cursor.mjs [--home ABSOLUTE_CURSOR_HOME] [--dry-run]
  node scripts/install-cursor.mjs --project REPO_DIR [--dry-run]
  node scripts/install-cursor.mjs --check [--home ABSOLUTE_CURSOR_HOME | --project REPO_DIR]
  node scripts/install-cursor.mjs --restore [--home ABSOLUTE_CURSOR_HOME | --project REPO_DIR] [--dry-run]
  --home PATH         Install into a Cursor home directory (default: CURSOR_HOME or ~/.cursor).
  --project REPO_DIR  Install into <REPO_DIR>/.cursor for Git-committed & Cursor Cloud Agent use.
  --replace-managed   Explicitly replace existing unmanaged files at the managed target paths.
  --dry-run           Preview planned changes without writing files or receipts.
  --check             Verify managed files against the saved receipt (read-only).
  --restore           Restore pre-install bytes (or remove newly created files).
Recovery receipt: ${RECEIPT} in this clone. Keep it until you restore.
`;

function fail(message) { throw new Error(message); }
function equal(a, b) { return a === null ? b === null : b !== null && a.equals(b); }
function decode(bytes) { return bytes === null ? '' : new TextDecoder('utf-8', {fatal: true, ignoreBOM: true}).decode(bytes); }
function encode(bytes) { return bytes === null ? null : bytes.toString('base64'); }
function unpack(value) { return value === null ? null : Buffer.from(value, 'base64'); }
function json(value) { return Buffer.from(JSON.stringify(value, null, 2) + '\n'); }

async function read(file) {
  try {
    const stat = await fs.lstat(file);
    if (!stat.isFile() || stat.isSymbolicLink()) fail(`Not a regular file: ${file}`);
    return await fs.readFile(file);
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

async function write(file, bytes) {
  if (bytes === null) {
    await fs.unlink(file).catch(error => { if (error.code !== 'ENOENT') throw error; });
    return;
  }
  await fs.mkdir(path.dirname(file), {recursive: true});
  const temp = `${file}.gpt-with-taste-${process.pid}.tmp`;
  try {
    await fs.writeFile(temp, bytes, {flag: 'wx', mode: 0o600});
    await fs.rename(temp, file);
  } finally {
    await fs.unlink(temp).catch(error => { if (error.code !== 'ENOENT') throw error; });
  }
}

async function cas(file, before, after) {
  if (!equal(await read(file), before)) fail(`Changed during operation; no overwrite: ${file}`);
  if (!equal(before, after)) await write(file, after);
}

function parse(args) {
  const options = {mode: 'install', home: null, project: null, dryRun: false, replace: false, help: false};
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--home' || arg === '--project') {
      if (!args[i + 1] || args[i + 1].startsWith('--')) fail(`${arg} requires a value`);
      options[arg.slice(2)] = args[++i];
    } else if (arg === '--help' || arg === '-h') {
      options.help = true;
    } else if (arg === '--check' || arg === '--restore') {
      if (options.mode !== 'install') fail('Choose only one of --check and --restore');
      options.mode = arg.slice(2);
    } else if (arg === '--dry-run') {
      options.dryRun = true;
    } else if (arg === '--replace-managed') {
      options.replace = true;
    } else {
      fail(`Unknown argument: ${arg}`);
    }
  }
  if (options.help) return options;
  if (options.home && options.project) fail('Choose either --home or --project, not both');
  if (options.mode !== 'install' && options.replace) fail('--replace-managed is an install option');
  if (options.mode === 'check' && options.dryRun) fail('--dry-run cannot be combined with --check');

  if (options.project) {
    const projectRoot = path.resolve(options.project);
    options.scope = 'project';
    options.targetRoot = path.join(projectRoot, '.cursor');
  } else {
    const rawHome = options.home || process.env.CURSOR_HOME || path.join(os.homedir(), '.cursor');
    if (!path.isAbsolute(rawHome)) fail('--home / CURSOR_HOME must be an absolute directory');
    options.scope = 'home';
    options.targetRoot = path.resolve(rawHome);
  }
  return options;
}

async function loadStore(receiptPath) {
  const bytes = await read(receiptPath);
  if (bytes === null) return {bytes: null, store: {version: 1, targets: {}}};
  let store;
  try { store = JSON.parse(decode(bytes)); }
  catch { fail('Unreadable Cursor recovery receipt; keep it for manual recovery'); }
  if (store?.version !== 1 || !store.targets || typeof store.targets !== 'object' || Array.isArray(store.targets)) {
    fail('Unsupported Cursor recovery receipt format; keep it for manual recovery');
  }
  return {bytes, store};
}

function validateReceipt(receipt, targetRoot) {
  if (!receipt) return null;
  if (receipt.targetRoot !== targetRoot ||
      !['applying', 'applied', 'restoring', 'restored'].includes(receipt.status) ||
      !Array.isArray(receipt.files) ||
      receipt.files.some(entry => !MANAGED_FILES.has(entry.path)) ||
      new Set(receipt.files.map(entry => entry.path)).size !== receipt.files.length) {
    fail('Cursor receipt entry has an unsupported format; keep it for manual recovery');
  }
  return receipt.status === 'restored' ? null : receipt;
}

async function inspect(targetRoot, receipt, recovery = false) {
  const inspected = [];
  for (const entry of receipt.files) {
    const file = path.join(targetRoot, entry.path);
    const bytes = await read(file);
    const matchesAfter = equal(bytes, unpack(entry.after));
    const matchesRecovery = recovery && (
      equal(bytes, unpack(entry.before)) ||
      (Object.hasOwn(entry, 'previous') && equal(bytes, unpack(entry.previous)))
    );
    if (!matchesAfter && !matchesRecovery) {
      fail(`Managed file has drifted; no overwrite: ${file}`);
    }
    inspected.push({file, bytes, entry});
  }
  return inspected;
}

export async function run(args = process.argv.slice(2), root = ROOT) {
  if (Number(process.versions.node.split('.')[0]) < 22) fail('Node.js 22 or newer is required');
  const options = parse(args);
  if (options.help) { console.log(HELP); return; }

  const receiptPath = path.join(root, RECEIPT);
  const {bytes: storeBytes, store} = await loadStore(receiptPath);
  const active = validateReceipt(store.targets[options.targetRoot], options.targetRoot);

  if (options.mode === 'check') {
    if (!active) fail(`No active Cursor installation receipt for: ${options.targetRoot}`);
    if (active.status !== 'applied') fail('Previous Cursor installation was interrupted; run --restore');
    await inspect(options.targetRoot, active);
    console.log(`Checked Cursor ${active.scope} installation: ${options.targetRoot}`);
    return;
  }

  if (options.mode === 'restore') {
    if (!active) fail(`No active Cursor installation receipt for: ${options.targetRoot}`);
    const recovery = active.status !== 'applied';
    const inspected = await inspect(options.targetRoot, active, recovery);
    if (options.dryRun) {
      console.log(`Would restore managed Cursor files (${active.files.map(entry => entry.path).join(', ')}): ${options.targetRoot}`);
      return;
    }
    const pendingStore = {...store, targets: {...store.targets, [options.targetRoot]: {...active, status: 'restoring'}}};
    const pendingBytes = json(pendingStore);
    await cas(receiptPath, storeBytes, pendingBytes);
    for (const item of inspected) {
      await cas(item.file, item.bytes, unpack(item.entry.before));
    }
    const restoredStore = {...store, targets: {...store.targets, [options.targetRoot]: {...active, status: 'restored'}}};
    await cas(receiptPath, pendingBytes, json(restoredStore));
    console.log(`Restored managed Cursor installation: ${options.targetRoot}`);
    return;
  }

  if (active && active.status !== 'applied') {
    fail('Previous Cursor operation was interrupted; run --restore before installing again');
  }
  if (active) await inspect(options.targetRoot, active);

  const planned = [];
  for (const [targetRel, sourceRel] of MANAGED_FILES) {
    const sourceBytes = await read(path.join(root, sourceRel));
    if (!sourceBytes?.length) {
      fail(`Missing or empty built Cursor artifact: ${sourceRel}. Run node scripts/build.mjs --target cursor first.`);
    }
    const file = path.join(options.targetRoot, targetRel);
    const before = await read(file);
    const prior = active?.files.find(entry => entry.path === targetRel);
    if (prior && !equal(before, unpack(prior.after))) {
      fail(`Managed file changed during planning; no overwrite: ${file}`);
    }
    if (!prior && before !== null && !equal(before, sourceBytes) && !options.replace) {
      fail(`Unknown managed target already exists: ${file}. Review it, then use --replace-managed to preserve and replace it.`);
    }
    planned.push({path: targetRel, file, before, after: sourceBytes});
  }

  if (options.dryRun) {
    console.log(`Would install Cursor ${options.scope} files: ${options.targetRoot}\nManaged files: ${planned.map(item => item.path).join(', ')}`);
    return;
  }

  if (active && planned.every(item => equal(item.before, item.after))) {
    console.log(`Already installed; original recovery receipt retained: ${options.targetRoot}`);
    return;
  }

  const nextReceipt = {
    status: 'applying',
    scope: options.scope,
    targetRoot: options.targetRoot,
    files: planned.map(item => {
      const prior = active?.files.find(entry => entry.path === item.path);
      return {
        path: item.path,
        before: prior ? prior.before : encode(item.before),
        after: encode(item.after),
        previous: encode(item.before),
      };
    }),
  };
  const pendingStore = {...store, targets: {...store.targets, [options.targetRoot]: nextReceipt}};
  const pendingBytes = json(pendingStore);
  await cas(receiptPath, storeBytes, pendingBytes);

  try {
    for (const item of planned) await cas(item.file, item.before, item.after);
    for (const item of planned) {
      if (!equal(await read(item.file), item.after)) fail(`Installed file changed: ${item.file}`);
    }
    const appliedReceipt = {
      ...nextReceipt,
      status: 'applied',
      files: nextReceipt.files.map(({previous: _previous, ...entry}) => entry),
    };
    const appliedStore = {...store, targets: {...store.targets, [options.targetRoot]: appliedReceipt}};
    await cas(receiptPath, pendingBytes, json(appliedStore));
  } catch (error) {
    throw new Error(`${error.message}\nRecovery receipt retained. Run --restore with the same target.`);
  }

  const restoreFlag = options.scope === 'project'
    ? `--project ${JSON.stringify(path.dirname(options.targetRoot))}`
    : `--home ${JSON.stringify(options.targetRoot)}`;
  console.log(`Installed Cursor ${options.scope} rules + subagent: ${options.targetRoot}\nRecovery: node scripts/install-cursor.mjs --restore ${restoreFlag}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  run().catch(error => {
    console.error(`GPT with Taste (Cursor): ${error.message}`);
    process.exitCode = 1;
  });
}
