// Tests for usage.mjs, and for the run log fields it feeds. Every record here is
// built by hand. Run: node --test harness/scripts/usage.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { tempDir } from './test-tmp.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SECRET = 'SECRET-TEXT';
const dir = () => tempDir('usage-');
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

test('--help gives the detail the runlog skill sends an agent to, and reads no record', () => {
  const r = usage('--help');
  assert.equal(r.status, 0, r.stderr);
  for (const text of ['~/.claude/projects/', 'subagents/', 'cache reads', 'wall clock', 'firstWorker stays empty',
    'never in tokens or minutes', 'numbers so far', 'close takes the same flags', '--command <name>', '--until <time>', 'Unknown is not zero']) {
    assert.ok(r.stdout.includes(text), `help says ${text}`);
  }
  const skill = fs.readFileSync(path.join(HERE, '..', 'skills', 'runlog', 'SKILL.md'), 'utf8');
  assert.match(skill, /usage\.mjs <the run's record> --row/);
  assert.match(skill, /`--help`/, 'the skill sends the agent to the help');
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
// A row needs a token count or the mark `--cannot tokens`: unless the test
// passes one of those itself, the row gets `--tokens 1`.
const hasTokenMark = (extra) => extra.some((x, i) => x === '--tokens' || x === '--failed-start' || (x === '--cannot' && /(^|,)tokens(,|$)/.test(extra[i + 1] ?? '')));
const add = (file, ...extra) => runlog(file, 'add', '--type', 'bug', '--size', 'small', '--level', 'mid', '--mode', 'build', '--placement', 'here',
  '--provider', 'anthropic', '--model', 'm', '--effort', 'medium', '--status', 'DONE', '--ticket', 't1', ...(hasTokenMark(extra) ? [] : ['--tokens', '1']), ...extra);
const lines = (file) => fs.readFileSync(file, 'utf8').trim().split('\n').map(JSON.parse);

test('runlog writes level and mode, and still lists an old row by its seat', () => {
  const f = log();
  fs.writeFileSync(f, `${JSON.stringify({ t: '2026-01-01T00:00:00.000Z', type: 'bug', size: 'small', seat: '10x', model: 'm', status: 'DONE', outcome: 'pending' })}\n`);
  assert.equal(add(f).status, 0);
  assert.deepEqual([lines(f)[1].level, lines(f)[1].mode, 'seat' in lines(f)[1]], ['mid', 'build', false]);
  assert.notEqual(add(f, '--level', 'wizard').status, 0);
  assert.equal(add(f, '--level', '10x').status, 0);
  assert.notEqual(add(f, '--mode', 'ship').status, 0);
  assert.match(runlog(f, 'audit').stdout, /bug\/10x /);
});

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
  add(f, '--model', 'n', '--cannot', 'tokens');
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

// The health record, on a stub log.
const start = (f, ...extra) => add(f, '--provider', 'cursor', ...extra);
const failed = (f, ...extra) => start(f, '--status', 'BLOCKED', '--failed-start', ...extra);
// The state in each line of `health`, keyed by "provider | model".
const states = (f, ...args) => {
  const r = runlog(f, 'health', ...args);
  assert.equal(r.status, 0, r.stderr);
  return Object.fromEntries(r.stdout.trim().split('\n').slice(2).map((l) => l.split(' | ')).map(([p, m, state]) => [`${p} ${m}`, state]));
};

test('health: three failed starts in a row mark a provider down, and one pass clears it', () => {
  const f = log();
  failed(f);
  failed(f);
  assert.equal(states(f)['cursor (any)'], 'ok');
  assert.equal(failed(f).status, 0);
  assert.equal(states(f)['cursor (any)'], 'down');
  assert.equal(states(f)['cursor m'], 'down');
  assert.match(runlog(f, 'health').stdout, /^cursor \| m \| down \| \d{4}-[\dT:.-]+Z \| line 3, run, t1$/m);
  // A run that started but did not pass does not bring it back.
  start(f, '--status', 'BLOCKED');
  assert.equal(states(f)['cursor m'], 'down');
  start(f);
  assert.equal(states(f)['cursor (any)'], 'ok');
  assert.equal(states(f)['cursor m'], 'ok');
});

test('health: a run that started breaks the row of failed starts, and a plain BLOCKED row is not one', () => {
  const f = log();
  failed(f);
  failed(f);
  start(f, '--status', 'BLOCKED');
  failed(f);
  assert.equal(states(f)['cursor m'], 'ok');
  const g = log();
  for (let i = 0; i < 3; i++) start(g, '--status', 'BLOCKED');
  assert.equal(states(g)['cursor m'], 'ok');
});

test('health: failed starts across models mark the provider down, not each model', () => {
  const f = log();
  for (const m of ['x', 'y', 'z']) failed(f, '--model', m);
  const s = states(f);
  assert.equal(s['cursor (any)'], 'down');
  assert.equal(s['cursor x'], 'ok');
});

test('health: a provider with no rows is ok', () => {
  for (const f of [log(), (() => { const g = log(); add(g); return g; })()]) {
    assert.deepEqual(states(f, '--provider', 'cursor'), { 'cursor (any)': 'ok' });
    assert.deepEqual(states(f, '--provider', 'cursor', '--model', 'm'), { 'cursor (any)': 'ok', 'cursor m': 'ok' });
  }
});

test('health: a smoke test counts, and its line is not a run row', () => {
  const f = log();
  const smoke = (...args) => runlog(f, 'smoke', '--provider', 'cursor', '--model', 'm', ...args);
  for (let i = 0; i < 3; i++) assert.equal(smoke('--result', 'fail').status, 0);
  assert.equal(states(f)['cursor m'], 'down');
  assert.equal(smoke('--result', 'pass').status, 0);
  assert.equal(states(f)['cursor m'], 'ok');
  assert.match(runlog(f, 'summary').stdout, /^no rows in /);
  assert.match(runlog(f, 'audit').stdout, /^0 run row\(s\)/);
});

test('health: a limit stays through a passing run, and a passing smoke test drops it', () => {
  const f = log();
  start(f, '--cannot', 'network,code-host');
  start(f);
  assert.equal(states(f)['cursor m'], 'limited: code-host, network');
  assert.equal(states(f)['cursor (any)'], 'limited: code-host, network');
  runlog(f, 'smoke', '--provider', 'cursor', '--model', 'm', '--result', 'pass', '--cannot', 'network');
  assert.equal(states(f)['cursor m'], 'limited: network');
  runlog(f, 'smoke', '--provider', 'cursor', '--model', 'm', '--result', 'pass');
  assert.equal(states(f)['cursor m'], 'ok');
});

test('health: old provider names count as one, and lines it cannot use are passed over', () => {
  const f = log();
  const old = (provider) => JSON.stringify({ t: at(1), provider, model: 'm', status: 'BLOCKED', failedStart: true });
  fs.writeFileSync(f, [old('codex'), 'not json', '{"date":"2026-01-01"}', 'null', old('openai'), old('Codex')].join('\n') + '\n');
  assert.equal(states(f)['openai m'], 'down');
  assert.deepEqual(states(f, '--provider', 'codex'), { 'openai (any)': 'down', 'openai m': 'down' });
});

test('add and smoke refuse a mark that makes no sense', () => {
  const f = log();
  const bad = [
    start(f, '--failed-start'),
    failed(f, '--cannot', 'network'),
    start(f, '--cannot', 'sandbox'),
    start(f, '--cannot'),
    failed(f, '--failed-start', 'yes'),
    runlog(f, 'smoke', '--provider', 'cursor', '--model', 'm', '--result', 'maybe'),
    runlog(f, 'smoke', '--provider', 'cursor', '--model', 'm', '--result', 'fail', '--cannot', 'network'),
    runlog(f, 'health', '--model', 'm'),
  ];
  for (const r of bad) assert.equal(r.status, 1, r.stdout);
  assert.equal(fs.existsSync(f), false);
});
