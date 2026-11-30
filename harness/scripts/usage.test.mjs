// Tests for usage.mjs, and for the run log fields it feeds. Every record here is
// built by hand. Run: node --test harness/scripts/usage.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SECRET = 'SECRET-TEXT';
const dir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'usage-'));
const run = (script, args, env = {}) => spawnSync(process.execPath, [path.join(HERE, script), ...args], { encoding: 'utf8', env: { ...process.env, ...env } });
const usage = (...args) => run('usage.mjs', args);

const at = (min) => `2026-01-01T10:${String(min).padStart(2, '0')}:00.000Z`;
const user = (min, content) => ({ type: 'user', timestamp: at(min), message: { role: 'user', content } });
// One line of one reply. A reply with several blocks is stored on several lines
// that share an id and each carry the usage.
const reply = (min, id, [uncached, write, read, output], block = { type: 'text', text: SECRET }, model = 'claude-test-1') => ({
  type: 'assistant', timestamp: at(min),
  message: { id, model, content: [block], usage: { input_tokens: uncached, cache_creation_input_tokens: write, cache_read_input_tokens: read, output_tokens: output } },
});
const worker = { type: 'tool_use', name: 'mcp__t3-code__delegate_task', input: { task: SECRET } };

// Hand count:
//   reply a: context 10+100+0   = 110, output 5
//   reply b: context  2+ 50+100 = 152, output 20, three lines, starts a worker
//   reply c: context  3+  0+152 = 155, output 7
// input 417 = read 252 + write 150 + uncached 15; output 32; tokens 449.
const SESSION = [
  user(0, `<command-name>/factory</command-name> ${SECRET}`),
  reply(1, 'a', [10, 100, 0, 5]),
  reply(2, 'b', [2, 50, 100, 1]),
  reply(2, 'b', [2, 50, 100, 20], worker),
  reply(2, 'b', [2, 50, 100, 20]),
  reply(9, 'c', [3, 0, 152, 7]),
  reply(9, 'x', [0, 0, 0, 0], { type: 'text', text: SECRET }, '<synthetic>'),
];

const write = (d, name, lines) => {
  const f = path.join(d, name);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, lines.map((l) => (typeof l === 'string' ? l : JSON.stringify(l))).join('\n') + '\n');
  return f;
};
// The table's row for one session, as { column: value }.
const rowOf = (stdout, name) => {
  const lines = stdout.split('\n').map((l) => l.split(' | '));
  const cells = lines.find((c) => c[0] === name);
  assert.ok(cells, `no row for ${name} in:\n${stdout}`);
  return Object.fromEntries(lines[0].map((h, i) => [h, cells[i]]));
};

test('totals match a hand count and a reply on three lines counts once', () => {
  const r = usage(write(dir(), 'one.jsonl', SESSION));
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(rowOf(r.stdout, 'one'), {
    session: 'one', model: 'claude-test-1', replies: '3', 'first turn': '110', 'first worker': '152', end: '155', peak: '155',
    input: '417', 'cache read': '252', 'cache write': '150', uncached: '15', output: '32',
  });
});

test('--row prints the flags that runlog takes', () => {
  const r = usage(write(dir(), 'one.jsonl', SESSION), '--row');
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout, '--provider anthropic --model claude-test-1 --tokens 449 --minutes 9 --replies 3 --first-turn 110 --first-worker 152 --end-context 155\n');
});

test('--row leaves out first-worker when no worker started', () => {
  const r = usage(write(dir(), 'solo.jsonl', [user(0, 'hi'), reply(1, 'a', [1, 0, 0, 1])]), '--row');
  assert.doesNotMatch(r.stdout, /first-worker/);
});

test('--row takes one record, not a folder of several', () => {
  const d = dir();
  write(d, 'one.jsonl', SESSION);
  write(d, 'two.jsonl', SESSION);
  const r = usage(d, '--row');
  assert.notEqual(r.status, 0);
  assert.equal(r.stdout, '');
});

test('it prints no message text', () => {
  const f = write(dir(), 'one.jsonl', SESSION);
  for (const r of [usage(f), usage(f, '--row'), usage(f, '--command', 'factory')]) assert.doesNotMatch(r.stdout + r.stderr, new RegExp(SECRET));
});

test('an unreadable record exits non-zero without printing its content', () => {
  const d = dir();
  for (const target of [path.join(d, 'missing.jsonl'), write(d, 'broken.jsonl', [`not json ${SECRET}`]), dir()]) {
    const r = usage(target);
    assert.notEqual(r.status, 0, target);
    assert.doesNotMatch(r.stdout + r.stderr, new RegExp(SECRET));
  }
});

test('a half-written line is skipped and reported', () => {
  const r = usage(write(dir(), 'live.jsonl', [...SESSION, `{"type":"assistant","message":"${SECRET}`]));
  assert.equal(r.status, 0, r.stderr);
  assert.equal(rowOf(r.stdout, 'live').replies, '3');
  assert.match(r.stderr, /1 line\(s\) skipped/);
});

test("another provider's record is unknown, not zero", () => {
  const f = write(dir(), 'other.jsonl', [{ type: 'event_msg', payload: { type: 'token_count', total: 900 } }]);
  const r = usage(f);
  assert.equal(r.status, 0, r.stderr);
  const row = rowOf(r.stdout, 'other');
  for (const [k, v] of Object.entries(row)) if (k !== 'session') assert.equal(v, 'unknown', k);
  const asRow = usage(f, '--row');
  assert.equal(asRow.stdout, '');
  assert.match(asRow.stderr, /unknown/);
});

test('a folder is read with its subfolders, and ends with the medians', () => {
  const d = dir();
  write(d, 'one.jsonl', SESSION);
  write(d, 'one/subagents/two.jsonl', [user(0, 'brief'), reply(1, 'a', [200, 0, 0, 1])]);
  const r = usage(d);
  assert.equal(r.status, 0, r.stderr);
  rowOf(r.stdout, 'two');
  assert.match(r.stdout, /median of 2 session\(s\): first turn 155 \| first worker 152 \(1\) \| end 178 \| replies 2 \| input 309/);
});

test('replies copied into a fork are not spent again', () => {
  const copied = (l) => ({ ...l, forkedFrom: { sessionId: 's', messageUuid: 'u' } });
  // SESSION's replies, copied, then one reply of the fork's own, 30 minutes on.
  const f = write(dir(), 'fork.jsonl', [...SESSION.slice(0, -1).map(copied), user(39, 'go on'), reply(40, 'd', [1, 4, 200, 6])]);
  const row = rowOf(usage(f).stdout, 'fork');
  assert.deepEqual([row.replies, row['first turn'], row['first worker'], row.end], ['4', '110', '152', '205']);
  assert.deepEqual([row.input, row['cache read'], row['cache write'], row.uncached, row.output], ['205', '200', '4', '1', '6']);
  assert.match(usage(f, '--row').stdout, /--tokens 211 --minutes 1 --replies 4 /);
});

test('--command keeps only sessions that began with that command, --until by start time', () => {
  const d = dir();
  write(d, 'slash.jsonl', SESSION);
  write(d, 'plain.jsonl', [user(0, '/agent-skills:factory do it'), reply(1, 'a', [1, 0, 0, 1])]);
  write(d, 'word.jsonl', [user(0, 'run /factory later'), reply(1, 'a', [1, 0, 0, 1])]);
  write(d, 'late.jsonl', [{ ...user(0, '/factory'), timestamp: '2026-02-01T00:00:00.000Z' }, { ...reply(1, 'a', [1, 0, 0, 1]), timestamp: '2026-02-01T00:01:00.000Z' }]);
  const r = usage(d, '--command', 'factory', '--until', '2026-01-02');
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /^slash \|/m);
  assert.match(r.stdout, /^plain \|/m);
  assert.doesNotMatch(r.stdout, /^(word|late) \|/m);
});

const log = () => path.join(dir(), 'log.jsonl');
const runlog = (file, ...args) => run('runlog.mjs', args, { AGENT_RUNLOG: file });
const add = (file, ...extra) => runlog(file, 'add', '--type', 'bug', '--size', 'small', '--seat', 'mid', '--placement', 'here',
  '--provider', 'anthropic', '--model', 'm', '--effort', 'medium', '--status', 'DONE', '--ticket', 't1', ...extra);
const lines = (file) => fs.readFileSync(file, 'utf8').trim().split('\n').map(JSON.parse);

test('runlog writes one name per provider', () => {
  const f = log();
  const names = ['claude', 'claudeAgent', 'Anthropic', 'codex', 'OpenAI', 'antigravity', 'google', 'cursor'];
  for (const p of names) assert.equal(add(f, '--provider', p).status, 0);
  assert.deepEqual(lines(f).map((r) => r.provider), ['anthropic', 'anthropic', 'anthropic', 'openai', 'openai', 'google', 'google', 'cursor']);
});

test('summary gives the medians of the measured rows, and a dash for none', () => {
  const f = log();
  add(f, '--first-turn', '100', '--first-worker', '300', '--end-context', '500', '--replies', '4');
  add(f);
  add(f, '--model', 'n');
  const out = runlog(f, 'summary').stdout;
  assert.match(out, /median first turn \| median at first worker \| median end \| median replies/);
  assert.match(out, /bug \| m .*\| 100 \| 300 \| 500 \| 4 \|/);
  assert.match(out, /bug \| n .*\| - \| - \| - \| - \| - \|/);
});

test('close takes the measurements when it closes one row, and refuses for several', () => {
  const f = log();
  add(f);
  const r = runlog(f, 'close', '--ticket', 't1', '--outcome', 'merged', '--tokens', '449', '--minutes', '9', '--replies', '3');
  assert.equal(r.status, 0, r.stderr);
  assert.match(runlog(f, 'summary').stdout, /\| 449 \|.*\| 3 \|/);
  const g = log();
  add(g);
  add(g);
  assert.notEqual(runlog(g, 'close', '--ticket', 't1', '--outcome', 'merged', '--tokens', '449').status, 0);
  assert.equal(lines(g).length, 2);
});
