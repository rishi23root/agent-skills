// Tests for wait.mjs, with a stub `gh` on the path.
// Run: node --test harness/scripts/wait.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { tempDir } from './test-tmp.mjs';

const SCRIPT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'wait.mjs');

// An issue's `reads` is its labels at each read in turn; the last one stays.
// Every call is logged, so a test can see that nothing but labels was read.
const STUB = `#!/usr/bin/env node
const fs = require('node:fs');
const args = process.argv.slice(2);
const world = JSON.parse(fs.readFileSync(process.env.STUB_WORLD, 'utf8'));
fs.appendFileSync(process.env.STUB_WORLD + '.log', args.join(' ') + '\\n');
const url = args.find((a) => a.startsWith('repos/{owner}/{repo}/issues/'));
if (args[0] !== 'api' || !url) process.exit(1);
const [number, events] = url.split('/issues/')[1].split('/');
const issue = world[number];
if (!issue) process.exit(1);
if (events) {
  process.stdout.write((issue.events || []).map(([at, name]) => at + '\\t' + name).join('\\n'));
} else {
  const count = process.env.STUB_WORLD + '.' + number;
  const n = fs.existsSync(count) ? Number(fs.readFileSync(count, 'utf8')) : 0;
  fs.writeFileSync(count, String(n + 1));
  const read = issue.reads[Math.min(n, issue.reads.length - 1)];
  if (read === 'fail') process.exit(1);
  const closed = read.includes('closed');
  process.stdout.write(JSON.stringify({ state: closed ? 'closed' : 'open', labels: read.filter((l) => l !== 'closed').map((name) => ({ name })) }));
}
`;

const ago = (minutes) => new Date(Date.now() - minutes * 60000).toISOString();

function wait(world, args, files = {}) {
  const dir = tempDir('wait-');
  for (const [file, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    fs.writeFileSync(path.join(dir, file), text);
  }
  fs.writeFileSync(path.join(dir, 'gh'), STUB, { mode: 0o755 });
  fs.writeFileSync(path.join(dir, 'world.json'), JSON.stringify(world));
  const r = spawnSync(process.execPath, [SCRIPT, ...args, '--every', '0.01'], {
    cwd: dir, encoding: 'utf8',
    env: { ...process.env, PATH: `${dir}${path.delimiter}${process.env.PATH}`, STUB_WORLD: path.join(dir, 'world.json'), GIT_CEILING_DIRECTORIES: path.dirname(dir) },
  });
  let out = null;
  try { out = JSON.parse(r.stdout); } catch { /* a usage error prints none */ }
  const log = path.join(dir, 'world.json.log');
  return { status: r.status, out, stderr: r.stderr, calls: fs.existsSync(log) ? fs.readFileSync(log, 'utf8').trim().split('\n') : [] };
}

const working = (minutes, label = 'in-progress') => ({ reads: [[label]], events: [[ago(minutes), label]] });

test('returns the issue and its new label when a label changes', () => {
  const r = wait({ 7: { reads: [['in-progress', 'enhancement'], ['in-progress'], ['at-gate']], events: [[ago(1), 'in-progress']] } }, ['7', '--max', '30']);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.out.result, 'changed');
  assert.deepEqual(r.out.items, [{ number: 7, state: 'at-gate', was: 'in-progress' }]);
  assert.deepEqual(r.out.next, ['7=at-gate']);
});

test('a label that changed before the wait started returns at once', () => {
  const r = wait({ 7: { reads: [['blocked']] } }, ['#7=in-progress']);
  assert.deepEqual(r.out.items, [{ number: 7, state: 'blocked', was: 'in-progress' }]);
  assert.equal(r.calls.length, 1);
});

test('returns stalled when a working label is held longer than the set time, and not again at once', () => {
  const world = { 7: working(31, 'under-review') };
  const r = wait(world, ['7=under-review', '--max', '30']);
  assert.equal(r.out.result, 'stalled', r.stderr);
  assert.deepEqual(r.out.items, [{ number: 7, state: 'under-review', minutes: 31 }]);
  assert.match(r.out.next[0], /^7=under-review@\d{4}-/);
  const again = wait(world, [...r.out.next, '--max', '0.05']);
  assert.equal(again.out.result, 'timeout', again.stderr);
  assert.deepEqual(again.out.next, r.out.next);
});

test('a label held for less than the set time, or that is not a working one, is no stall', () => {
  for (const world of [{ 7: working(29) }, { 7: working(90, 'at-gate') }, { 7: working(90, 'blocked') }]) {
    const r = wait(world, ['7', '--max', '0.05']);
    assert.equal(r.out.result, 'timeout', r.stderr);
    assert.deepEqual(r.out.items, []);
  }
});

test('one wait covers several issues and PRs, and names the one that moved', () => {
  const world = {
    7: working(1),
    8: { reads: [['under-review'], ['under-review'], ['changes-asked']], events: [[ago(1), 'under-review']] },
    9: { reads: [['at-gate'], ['at-gate'], ['at-gate']] },
  };
  const r = wait(world, ['7=in-progress', '8=under-review', '9=at-gate', '--max', '30']);
  assert.deepEqual(r.out.items, [{ number: 8, state: 'changes-asked', was: 'under-review' }]);
  assert.deepEqual(r.out.next, ['7=in-progress', '8=changes-asked', '9=at-gate']);
  // It reads labels and nothing else: no thread, no write, no merge.
  for (const call of r.calls) assert.match(call, /^api (--paginate )?repos\/\{owner\}\/\{repo\}\/issues\/\d+/);
});

test('a closed issue or merged PR is a change, and is not waited on again', () => {
  const r = wait({ 7: { reads: [['at-gate', 'closed']] }, 8: working(1) }, ['7=at-gate', '8']);
  assert.deepEqual(r.out.items, [{ number: 7, state: 'closed', was: 'at-gate' }]);
  assert.deepEqual(r.out.next, ['8=in-progress']);
});

test('a PR already merged when it is first passed returns at once', () => {
  const r = wait({ 9: { reads: [['at-gate', 'closed']] } }, ['9', '--max', '30']);
  assert.deepEqual(r.out.items, [{ number: 9, state: 'closed' }]);
  assert.deepEqual(r.out.next, []);
});

test('the profile renames the labels, and the project\'s own policy copy sets the time', () => {
  const files = {
    'docs/agents/factory.md': '## Tracker\n\n| Default | Used here |\n|---|---|\n| `in-progress` | `doing` |\n\n## Policy\n\n- **fleet.md:** docs/fleet.md\n',
    'docs/fleet.md': '## Limits\n\n| Limit | Value |\n|---|---|\n| Minutes on one working label before it is stalled | 5 |\n',
  };
  const r = wait({ 7: working(6, 'doing') }, ['7=in-progress'], files);
  assert.equal(r.out.result, 'stalled', r.stderr);
  assert.equal(r.out.items[0].state, 'in-progress');
});

test('one failed read is retried; labels that cannot be read end the wait', () => {
  const once = wait({ 7: { reads: ['fail', ['blocked']] } }, ['7=in-progress', '--max', '30']);
  assert.equal(once.out.result, 'changed', once.stderr);
  const never = wait({}, ['7', '--max', '30']);
  assert.equal(never.status, 2);
  assert.equal(never.out.result, 'error');
});

test('wrong arguments are refused', () => {
  for (const args of [[], ['seven'], ['7=in progress'], ['7', '--max', '0'], ['7', '--max', 'Infinity'], ['7=in-progress@9999-99-99T99:99:99Z']]) {
    assert.equal(wait({}, args).status, 2, args.join(' '));
  }
});
