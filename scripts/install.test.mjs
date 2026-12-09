// Tests for scripts/install.mjs: the seat files that --project places.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const real = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// A copy of the parts the installer reads, so its local.md writes never touch this checkout.
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'install-repo-'));
for (const d of ['scripts', 'skills', 'harness/skills', '.claude/agents']) {
  fs.mkdirSync(path.dirname(path.join(root, d)), { recursive: true });
  fs.cpSync(path.join(real, d), path.join(root, d), { recursive: true });
}
const made = [root];
after(() => { for (const d of made) fs.rmSync(d, { recursive: true, force: true }); });
const script = path.join(root, 'scripts', 'install.mjs');
const seats = fs.readdirSync(path.join(root, '.claude', 'agents')).filter((f) => f.endsWith('.md'));
const run = (...a) => spawnSync(process.execPath, [script, ...a], { encoding: 'utf8' });
const tmp = () => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'install-test-')); made.push(d); return d; };

test('the repository has the two seat files', () => {
  assert.deepEqual(seats.sort(), ['junior.md', 'review-voice.md']);
});

test('--project links the seat files into <project>/.claude/agents, and --remove takes them out', () => {
  const p = tmp();
  const r = run('--project', p);
  assert.equal(r.status, 0, r.stderr);
  for (const f of seats) {
    const dest = path.join(p, '.claude', 'agents', f);
    assert.ok(fs.lstatSync(dest).isSymbolicLink(), f);
    assert.equal(fs.readFileSync(dest, 'utf8'), fs.readFileSync(path.join(root, '.claude', 'agents', f), 'utf8'));
  }
  assert.equal(run('--project', p).status, 0, 'a second run succeeds');
  assert.equal(run('--project', p, '--remove').status, 0);
  for (const f of seats) assert.ok(!fs.existsSync(path.join(p, '.claude', 'agents', f)), f);
});

test('--project --copy writes real files that --remove takes out', () => {
  const p = tmp();
  assert.equal(run('--project', p, '--copy').status, 0);
  for (const f of seats) assert.ok(fs.lstatSync(path.join(p, '.claude', 'agents', f)).isFile(), f);
  assert.equal(run('--project', p, '--copy').status, 0, 'a copy is replaced on a second run');
  assert.equal(run('--project', p, '--remove').status, 0);
  for (const f of seats) assert.ok(!fs.existsSync(path.join(p, '.claude', 'agents', f)), f);
});

test('--project refuses to overwrite a seat file it did not install', () => {
  const p = tmp();
  fs.mkdirSync(path.join(p, '.claude', 'agents'), { recursive: true });
  const own = path.join(p, '.claude', 'agents', 'junior.md');
  fs.writeFileSync(own, 'mine\n');
  const r = run('--project', p);
  assert.notEqual(r.status, 0);
  assert.equal(fs.readFileSync(own, 'utf8'), 'mine\n');
  assert.equal(run('--project', p, '--remove').status, 0);
  assert.equal(fs.readFileSync(own, 'utf8'), 'mine\n', '--remove leaves it alone');
});

test('--target puts no seat files anywhere', () => {
  const t = tmp();
  assert.equal(run('--target', path.join(t, 'skills')).status, 0);
  assert.ok(!fs.existsSync(path.join(t, 'agents')) && !fs.existsSync(path.join(t, '.claude')));
  run('--target', path.join(t, 'skills'), '--remove');
});
