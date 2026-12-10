// Tests for seat.mjs: the seat-start line and its refusals, on a stub .factory.
// Run: node --test harness/scripts/seat.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { tempDir } from './test-tmp.mjs';
import { seatStart } from './seat.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const seat = (...args) => spawnSync(process.execPath, [path.join(HERE, 'seat.mjs'), ...args], { encoding: 'utf8' });
// A folder that is not a git repository, so readSettings reads its own .factory.
const project = (factory) => {
  const d = tempDir('seat-');
  if (factory !== undefined) fs.writeFileSync(path.join(d, '.factory'), factory);
  return d;
};
const FACTORY = `# Project

## Models

| Seat | Provider | Model | Reasoning: default | Reasoning: highest |
|---|---|---|---|---|
| junior | a | m1 | low | medium |
| junior | b | m2 | low | medium |
| junior | c | m3 | high | high |
`;
// Each test gets its own folder: tempDir removes a folder when its test ends.
const at = (...args) => seat(...args, '--dir', project(FACTORY));

test('the first row is printed', () => {
  const r = at('junior');
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout, 'Seat start: junior, row 1 of 3, a m1, reasoning low\n');
});

test('a row down without a reason is refused, and the next row needs --why', () => {
  const r = at('junior', '--down', 'a');
  assert.equal(r.status, 1);
  assert.equal(r.stderr, 'row 2 is not the first: say why with --why "<reason>"\n');
  const ok = at('junior', '--down', 'a', '--why', 'a cannot edit files');
  assert.equal(ok.status, 0, ok.stderr);
  assert.equal(ok.stdout, 'Seat start: junior, row 2 of 3, b m2, reasoning low, reason: a cannot edit files\n');
});

test('a --down of provider/model takes the same next row', () => {
  const r = at('junior', '--down', 'a/m1', '--why', 'm1 is out');
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /row 2 of 3, b m2/);
});

test('a reasoning that is not the default needs --why', () => {
  const r = at('junior', '--reasoning', 'medium');
  assert.equal(r.status, 1);
  assert.equal(r.stderr, 'reasoning medium is not the row\'s default low: say why with --why "<reason>"\n');
  const ok = at('junior', '--reasoning', 'medium', '--why', 'a hard bug');
  assert.equal(ok.status, 0, ok.stderr);
  assert.equal(ok.stdout, 'Seat start: junior, row 1 of 3, a m1, reasoning medium, reason: a hard bug\n');
});

test('a reasoning above the highest of the row is refused', () => {
  const r = at('junior', '--reasoning', 'high', '--why', 'x');
  assert.equal(r.status, 1);
  assert.match(r.stderr, /reasoning high is above the highest of row 1 \(medium\)/);
});

test('every row down with a reason prints the no-row line', () => {
  const r = at('junior', '--down', 'a', '--down', 'b', '--down', 'c', '--why', 'nothing can run');
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout, "Seat start: junior, no row, this session's own model, reason: every row is down: nothing can run\n");
  assert.equal(at('junior', '--down', 'a', '--down', 'b', '--down', 'c').status, 1);
});

test('no .factory prints the no-.factory line', () => {
  const r = seat('junior', '--dir', project());
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout, "Seat start: junior, no row, this session's own model, reason: no .factory in the main checkout\n");
});

test('a seat with no rows prints the has-no-row line', () => {
  const r = at('mid');
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout, "Seat start: mid, no row, this session's own model, reason: .factory has no row for mid\n");
});

test('a seat outside the four is refused', () => {
  const r = at('boss');
  assert.equal(r.status, 1);
  assert.match(r.stderr, /usage:/);
});

test('a row with empty reasoning cells prints reasoning default', () => {
  const r = seat('junior', '--dir', project('## Models\n\n| Seat | Provider | Model | Reasoning: default | Reasoning: highest |\n|---|---|---|---|---|\n| junior | a | m1 | | |\n'));
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout, 'Seat start: junior, row 1 of 1, a m1, reasoning default\n');
});

test('a --dir that is not a folder exits 2 before any .factory is read', () => {
  const r = seat('junior', '--dir', path.join(tempDir('seat-'), 'missing'));
  assert.equal(r.status, 2);
  assert.match(r.stderr, /--dir .* is not a folder/);
});

test('a .factory that is still a folder exits 2 and names the move', () => {
  const d = tempDir('seat-');
  fs.mkdirSync(path.join(d, '.factory'));
  const r = seat('junior', '--dir', d);
  assert.equal(r.status, 2);
  assert.match(r.stderr, /old state folder: run harness\/scripts\/setup.mjs --move-state/);
});

test('seatStart gives the line, or the refusal, for the same rows', () => {
  assert.deepEqual(seatStart(FACTORY, 'junior', {}), { line: 'Seat start: junior, row 1 of 3, a m1, reasoning low' });
  assert.deepEqual(seatStart(FACTORY, 'junior', { down: ['a'] }), { refusal: 'row 2 is not the first: say why with --why "<reason>"' });
  assert.deepEqual(seatStart(FACTORY, 'junior', { down: ['a'], why: 'x' }), { line: 'Seat start: junior, row 2 of 3, b m2, reasoning low, reason: x' });
  assert.deepEqual(seatStart(FACTORY, 'junior', { reasoning: 'high', why: 'x' }), { refusal: 'reasoning high is above the highest of row 1 (medium)' });
  assert.deepEqual(seatStart(FACTORY, 'junior', { down: ['a', 'b', 'c'] }), { refusal: 'every row is down: say why with --why "<reason>"' });
  assert.deepEqual(seatStart(null, 'junior', {}), { line: "Seat start: junior, no row, this session's own model, reason: no .factory in the main checkout" });
});
