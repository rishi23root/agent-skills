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
  assert.equal(add(f, '--placement', 'subagent', '--type', 'feature', '--tokens', '5', '--effort', 'low', '--seat-line', SEAT).status, 0);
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

// The seat-run rows of the new checks: a feature row on a subagent, with a line.
const seatRow = (f, ...extra) => add(f, '--placement', 'subagent', '--type', 'feature', '--tokens', '5', '--effort', 'low', ...extra);
const refusedWith = (r, text) => { assert.equal(r.status, 1, r.stdout + r.stderr); assert.match(r.stderr, text); };

test('--tokens refuses an empty, blank, bare, zero or malformed value', () => {
  for (const v of ['', '   ', '0', '1.5', 'abc', '-3']) {
    const f = log();
    refusedWith(add(f, '--tokens', v), /--tokens takes the count the harness returned, a whole number above 0/);
    assert.equal(fs.existsSync(f), false);
  }
  const f = log();
  refusedWith(add(f, '--tokens'), /--tokens takes the count/);
});

test('--seat-line refuses a blank, malformed or 401-character line', () => {
  const withReason = SEAT + ', reason: ';
  const long = withReason + 'x'.repeat(401 - withReason.length);
  assert.equal(long.length, 401);
  for (const v of ['   ', 'Seat start: boss, row 1 of 4, claudeAgent m, reasoning low', 'Seat start: junior, row 0 of 4, claudeAgent m, reasoning low', 'Seat start: junior, row 5 of 4, claudeAgent m, reasoning low', long]) {
    refusedWith(seatRow(log(), '--seat-line', v), /--seat-line takes the seat-start line as harness\/scripts\/seat.mjs prints it/);
  }
  // 400 characters is the most allowed.
  const max = withReason + 'x'.repeat(400 - withReason.length);
  assert.equal(max.length, 400);
  assert.equal(seatRow(log(), '--seat-line', max).status, 0);
});

test('a row after the first with no reason is refused', () => {
  refusedWith(seatRow(log(), '--seat-line', 'Seat start: junior, row 2 of 4, claudeAgent m, reasoning low'), /--seat-line takes the seat-start line/);
});

test('a line naming another provider, model or effort than the row logs is refused', () => {
  refusedWith(seatRow(log(), '--seat-line', 'Seat start: junior, row 1 of 4, codex m, reasoning low'), /--seat-line names openai but the row logs anthropic/);
  refusedWith(seatRow(log(), '--seat-line', 'Seat start: junior, row 1 of 4, claudeAgent other, reasoning low'), /--seat-line names other but the row logs m/);
  refusedWith(seatRow(log(), '--seat-line', 'Seat start: junior, row 1 of 4, claudeAgent m, reasoning high'), /--seat-line names high but the row logs low/);
});

test('a claudeAgent line is accepted for --provider anthropic, and a default reasoning matches any effort', () => {
  const f = log();
  assert.equal(seatRow(f, '--seat-line', 'Seat start: junior, row 1 of 4, claudeAgent m, reasoning low').status, 0);
  assert.equal(seatRow(log(), '--seat-line', 'Seat start: junior, row 1 of 4, claudeAgent m, reasoning default').status, 0);
  assert.equal(lines(f)[0].provider, 'anthropic');
});

test('a no-row line is accepted with no cross-check', () => {
  const f = log();
  const line = "Seat start: junior, no row, this session's own model, reason: no .factory in the main checkout";
  assert.equal(seatRow(f, '--seat-line', line).status, 0);
  assert.equal(lines(f)[0].seatLine, line);
});

test('a council voice needs no seat-start line, and a spec row with a plan mode on a subagent does', () => {
  const f = log();
  const council = ['add', '--type', 'spec', '--size', 'small', '--level', 'mid', '--placement', 'subagent',
    '--provider', 'anthropic', '--model', 'm', '--effort', 'medium', '--status', 'DONE', '--ticket', 't1', '--tokens', '5'];
  assert.equal(runlog(f, ...council).status, 0);
  refusedWith(add(log(), '--type', 'spec', '--mode', 'plan', '--placement', 'subagent', '--tokens', '5'), /a seat run needs --seat-line/);
});

test('smoke refuses a tokens mark', () => {
  const f = log();
  refusedWith(runlog(f, 'smoke', '--provider', 'cursor', '--model', 'm', '--result', 'pass', '--cannot', 'tokens'), /tokens marks a run row, not a smoke test/);
  assert.equal(fs.existsSync(f), false);
});

test('audit does not list a DONE row that has the tokens mark', () => {
  const f = log();
  assert.equal(add(f, '--cannot', 'tokens').status, 0);
  const r = runlog(f, 'audit');
  assert.equal(r.status, 0, r.stdout);
  assert.match(r.stdout, /0 with weak evidence/);
  const g = log();
  assert.equal(add(g, '--tokens', '5').status, 0);
  assert.equal(runlog(g, 'audit').status, 0);
});
