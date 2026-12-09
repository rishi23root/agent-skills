// Tests for repoFor and addOnFor in scripts/lib.mjs: the three install layouts
// (linked, copied, plugin) and the core-only layout, each built in a temp folder.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { repoFor, addOnFor } from './lib.mjs';

const real = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const base = fs.mkdtempSync(path.join(os.tmpdir(), 'locations-'));
const root = path.join(base, 'repo');
const plugin = path.join(base, 'plugin');
const script = path.join(root, 'scripts', 'install.mjs');
after(() => fs.rmSync(base, { recursive: true, force: true }));

// Remove every local.md under a folder: the real checkout may hold ignored ones.
function dropLocalNotes(dir) {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    if (fs.lstatSync(p).isDirectory()) dropLocalNotes(p);
    else if (name === 'local.md') fs.rmSync(p);
  }
}
const install = (...a) => spawnSync(process.execPath, [script, ...a], { encoding: 'utf8' });

before(() => {
  for (const d of ['scripts', 'skills', 'harness/skills', 'harness/scripts', '.claude/agents', '.claude-plugin']) {
    fs.mkdirSync(path.dirname(path.join(root, d)), { recursive: true });
    fs.cpSync(path.join(real, d), path.join(root, d), { recursive: true });
  }
  dropLocalNotes(root);
  // The plugin copy is taken before any installer run writes local.md into root.
  fs.cpSync(root, plugin, { recursive: true });
  for (const [name, args] of [
    ['linked', ['--target', path.join(base, 'linked'), '--harness']],
    ['copied', ['--target', path.join(base, 'copied'), '--harness', '--copy']],
    ['core', ['--target', path.join(base, 'core')]],
  ]) {
    const r = install(...args);
    assert.equal(r.status, 0, `${name} install failed: ${r.stderr || r.stdout}`);
  }
});

const same = (a, b) => assert.equal(fs.realpathSync(a), fs.realpathSync(b));

function checkLayout({ factory, setup, expectBy, repoDir }) {
  const f = repoFor(factory);
  const s = repoFor(setup);
  assert.ok(f, 'repoFor finds the repository from the core skill');
  assert.ok(s, 'repoFor finds the repository from the setup skill');
  same(f.dir, repoDir);
  same(s.dir, repoDir);
  assert.equal(f.by, expectBy);
  assert.equal(s.by, expectBy);
  for (const r of [f, s]) {
    assert.ok(fs.existsSync(path.join(r.dir, 'harness', 'scripts', 'setup.mjs')));
    assert.ok(fs.existsSync(path.join(r.dir, 'harness', 'scripts', 'runlog.mjs')));
  }
  const run = addOnFor(factory, 'runlog');
  assert.ok(run, 'addOnFor finds the run log');
  assert.ok(fs.existsSync(path.join(run, 'SKILL.md')));
}

test('linked layout: the repository and add-ons are found through local.md', () => {
  checkLayout({
    factory: path.join(base, 'linked', 'factory'),
    setup: path.join(base, 'linked', 'factory-setup'),
    expectBy: 'local.md',
    repoDir: root,
  });
});

test('copied layout: the repository and add-ons are found through local.md', () => {
  checkLayout({
    factory: path.join(base, 'copied', 'factory'),
    setup: path.join(base, 'copied', 'factory-setup'),
    expectBy: 'local.md',
    repoDir: root,
  });
});

test('plugin layout: the repository and add-ons are found by walking up', () => {
  checkLayout({
    factory: path.join(plugin, 'skills', 'factory'),
    setup: path.join(plugin, 'harness', 'skills', 'factory-setup'),
    expectBy: 'plugin',
    repoDir: plugin,
  });
});

test('core-only layout: the add-on is not found, the repository still is', () => {
  const factory = path.join(base, 'core', 'factory');
  assert.equal(addOnFor(factory, 'runlog'), null);
  same(repoFor(factory).dir, root);
});

test('the old rule missed factory-setup in a plugin', () => {
  const setup = path.join(plugin, 'harness', 'skills', 'factory-setup');
  assert.equal(fs.existsSync(path.join(setup, '..', '..', 'scripts', 'lib.mjs')), false);
  same(repoFor(setup).dir, plugin);
});

test('addOnFor takes only a plain skill name', () => {
  const factory = path.join(base, 'linked', 'factory');
  assert.ok(addOnFor(factory, 'runlog'));
  for (const name of ['../runlog', 'run/log', '', 'Runlog', '-x']) assert.equal(addOnFor(factory, name), null, name);
});
