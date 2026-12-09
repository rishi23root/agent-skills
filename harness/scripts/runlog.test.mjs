// Tests for runlog.mjs: the token mark and the seat-start line on a row.
// Run: node --test harness/scripts/runlog.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { tempDir } from './test-tmp.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const runlog = (file, ...args) => spawnSync(process.execPath, [path.join(HERE, 'runlog.mjs'), ...args], { encoding: 'utf8', env: { ...process.env, AGENT_RUNLOG: file } });
const log = () => path.join(tempDir('runlog-'), 'log.jsonl');
const add = (file, ...extra) => runlog(file, 'add', '--type', 'bug', '--size', 'small', '--level', 'mid', '--mode', 'build', '--placement', 'here',
  '--provider', 'anthropic', '--model', 'm', '--effort', 'medium', '--status', 'DONE', '--ticket', 't1', ...extra);
const lines = (file) => fs.readFileSync(file, 'utf8').trim().split('\n').map(JSON.parse);
const SEAT = 'Seat start: junior, row 1 of 4, claudeAgent m, reasoning low';

test('a row needs a token count or the mark', () => {
  const f = log();
  const r = add(f);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /give --tokens <the count the harness returned>, or --cannot tokens/);
  assert.equal(fs.existsSync(f), false);
});

test('--cannot tokens is written as the mark', () => {
  const f = log();
  assert.equal(add(f, '--cannot', 'tokens').status, 0);
  assert.deepEqual(lines(f)[0].cannot, ['tokens']);
});

test('--tokens is written as the count', () => {
  const f = log();
  assert.equal(add(f, '--tokens', '1200').status, 0);
  assert.equal(lines(f)[0].tokens, 1200);
});

test('a row with both --tokens and --cannot tokens is refused', () => {
  const f = log();
  const r = add(f, '--tokens', '1200', '--cannot', 'tokens');
  assert.equal(r.status, 1);
  assert.match(r.stderr, /contradict each other/);
});

test('a failed start needs neither', () => {
  const f = log();
  assert.equal(add(f, '--failed-start', '--status', 'BLOCKED').status, 0);
});

test('a subagent feature row needs a seat-start line', () => {
  const f = log();
  const r = add(f, '--placement', 'subagent', '--type', 'feature', '--tokens', '5');
  assert.equal(r.status, 1);
  assert.match(r.stderr, /a seat run needs --seat-line/);
  assert.equal(fs.existsSync(f), false);
});

test('a --seat-line that is not a seat-start line is refused', () => {
  const f = log();
  const r = add(f, '--placement', 'subagent', '--type', 'feature', '--tokens', '5', '--seat-line', 'nope');
  assert.equal(r.status, 1);
  assert.match(r.stderr, /--seat-line takes the seat-start line/);
});

test('a --seat-line is stored in the row as seatLine', () => {
  const f = log();
  assert.equal(add(f, '--placement', 'subagent', '--type', 'feature', '--tokens', '5', '--seat-line', SEAT).status, 0);
  assert.equal(lines(f)[0].seatLine, SEAT);
});

test('a review subagent row needs no seat-start line', () => {
  const f = log();
  assert.equal(add(f, '--placement', 'subagent', '--type', 'review', '--tokens', '5').status, 0);
  assert.equal(lines(f)[0].seatLine, null);
});

test('health ignores the tokens mark', () => {
  const f = log();
  assert.equal(add(f, '--provider', 'cursor', '--cannot', 'tokens').status, 0);
  const r = runlog(f, 'health', '--provider', 'cursor');
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /^cursor \| \(any\) \| ok \|/m);
});
