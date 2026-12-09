// Tests for harness/scripts/context.mjs. The provider commands are stubs, so
// no model runs and nothing is spent.
//
//   node --test harness/scripts/context.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ROOT } from '../../scripts/lib.mjs';
import { budgetFor, readPage, readToml, seatModel } from './context.mjs';
import { tempDir } from './test-tmp.mjs';

const SCRIPT = path.join(ROOT, 'harness', 'scripts', 'context.mjs');
// Each stub records its arguments and reports a count: less when a switch is
// passed, and CLAUDE_TOKENS or CODEX_TOKENS when set.
const STUB = `#!/usr/bin/env node
const fs = require('fs');
const a = process.argv.slice(2);
const claude = process.argv[1].endsWith('claude');
fs.appendFileSync(process.env.CALLS, JSON.stringify({ cmd: claude ? 'claude' : 'codex', a, cwd: process.cwd() }) + '\\n');
const off = a.includes('--settings') || a.includes('-c') ? 100 : 0;
const n = Number(process.env[claude ? 'CLAUDE_TOKENS' : 'CODEX_TOKENS'] || 1000) - off;
fs.writeSync(1, claude
  ? JSON.stringify({ usage: { input_tokens: 2, cache_creation_input_tokens: 3, cache_read_input_tokens: n - 5 } })
  : '{"type":"turn.started"}\\n' + JSON.stringify({ type: 'turn.completed', usage: { input_tokens: n, cached_input_tokens: 7 } }) + '\\n');
`;
const FACTORY = '## Models\n\n| Seat | Provider | Model | Reasoning: default | Reasoning: highest |\n|---|---|---|---|---|\n| junior | claudeAgent | small-claude | low | high |\n| junior | codex | small-codex | high | high |\n\n## Councils\n\n| Provider | Model | Reasoning: default | Reasoning: highest |\n|---|---|---|---|\n| claudeAgent | big-claude | high | high |\n| cursor | default | | |\n';

function world(env = {}) {
  const tmp = tempDir('context-test-');
  const [proj, bin] = ['proj', 'bin'].map((d) => path.join(tmp, d));
  for (const d of [proj, bin]) fs.mkdirSync(d);
  fs.writeFileSync(path.join(proj, '.factory'), FACTORY);
  for (const cmd of ['claude', 'codex']) fs.writeFileSync(path.join(bin, cmd), STUB, { mode: 0o755 });
  const calls = path.join(tmp, 'calls');
  const out = path.join(tmp, 'out');
  const run = (...a) => {
    const fd = fs.openSync(out, 'w');
    const r = spawnSync(process.execPath, [SCRIPT, '--project', proj, ...a], {
      env: { PATH: [bin, path.dirname(process.execPath)].join(path.delimiter), CALLS: calls, ...env }, stdio: ['ignore', fd, 'ignore'],
    });
    fs.closeSync(fd);
    return { code: r.status, out: fs.readFileSync(out, 'utf8') };
  };
  const made = () => fs.readFileSync(calls, 'utf8').trim().split('\n').map(JSON.parse);
  return { proj, run, made };
}
const skip = process.platform === 'win32';

test('it measures each provider in the project, on the junior model, cached tokens included', { skip }, () => {
  const w = world();
  const r = w.run();
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /\| thread \| claude \| small-claude \| 1000 \| \d+ \| ok \|/);
  assert.match(r.out, /\| thread \| codex \| small-codex \| 1000 \| \d+ \| ok \|/);
  for (const call of w.made()) assert.equal(fs.realpathSync(call.cwd), fs.realpathSync(w.proj));
});

test('a first turn over its budget is said, and the script exits 1', { skip }, () => {
  const r = world({ CLAUDE_TOKENS: '999999' }).run('--provider', 'claude');
  assert.equal(r.code, 1);
  assert.match(r.out, /\| 999999 \| \d+ \| over \|/);
});

test('a seat is started by its name, on its own model and budget', { skip }, () => {
  const w = world();
  fs.mkdirSync(path.join(w.proj, '.claude', 'agents'), { recursive: true }); fs.writeFileSync(path.join(w.proj, '.claude', 'agents', 'review-voice.md'), '---\nname: review-voice\n---\n');
  const r = w.run('--provider', 'claude', '--agent', 'review-voice');
  assert.match(r.out, new RegExp(`\\| review-voice \\| claude \\| big-claude \\| 1000 \\| ${budgetFor('review-voice', 'claude')} \\|`));
  assert.ok(w.made()[0].a.join(' ').includes('--agent review-voice'));
});

test('a seat with no definition file is not measured, and nothing runs', { skip }, () => {
  const w = world();
  const r = w.run('--provider', 'claude', '--agent', 'junior');
  assert.equal(r.code, 2, r.out);
  assert.match(r.out, /\| junior \| claude \| .* \| no \.claude\/agents\/junior\.md: .* \| not measured \|/);
  assert.throws(() => w.made());
});

test('--attribute turns one item off at a time, in an empty folder, and prints each saving', { skip }, () => {
  const w = world();
  const r = w.run('--provider', 'codex', '--attribute');
  assert.equal(r.code, 0, r.out);
  const items = readPage('codex').items;
  for (const { id } of items) assert.ok(r.out.includes(`| ${id} | 900 | 100 |`), id);
  const made = w.made();
  assert.equal(made.length, items.length + 1);
  for (const call of made) assert.notEqual(call.cwd, fs.realpathSync(w.proj));
});

test('a provider with no way to measure it, or a run that reports nothing, is not given a number', { skip }, () => {
  assert.equal(world().run('--provider', 'cursor').code, 2);
  const r = world({ CLAUDE_TOKENS: '0' }).run('--provider', 'claude');
  assert.equal(r.code, 2);
  assert.match(r.out, /not measured/);
});

test('--attribute with no model stops, and leaves no temporary folder behind', { skip }, () => {
  const tmp = tempDir('context-tmpdir-');
  const w = world({ TMPDIR: tmp });
  fs.rmSync(path.join(w.proj, '.factory'));
  const r = w.run('--provider', 'claude', '--attribute');
  assert.notEqual(r.code, 0, r.out);
  assert.deepEqual(fs.readdirSync(tmp).filter((n) => n.startsWith('context-')), []);
});

test('every provider page has a list or says there is no known way, with a date', () => {
  for (const p of ['claude', 'codex']) assert.ok(readPage(p).items.length, p);
  for (const p of ['cursor', 'antigravity']) assert.match(readPage(p).none, /^No known way\. Checked \d+ \w+ \d{4}\./, p);
});

test('seat models come from .factory; a blank or default model is none', () => {
  const { proj } = world();
  assert.deepEqual(seatModel(proj, 'codex', 'junior'), { model: 'small-codex', effort: 'high' });
  assert.equal(seatModel(proj, 'cursor', 'review-voice'), null);
  assert.equal(seatModel(proj, 'codex', 'review-voice'), null);
});

test('from a worktree, a seat model comes from the main checkout\'s .factory', () => {
  const { proj } = world();
  const tree = path.join(tempDir('context-tree-'), 'tree');
  const git = (cwd, ...args) => {
    const r = spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.test', '-c', 'commit.gpgsign=false', ...args], { cwd, encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
  };
  git(proj, 'init', '-q', '-b', 'main');
  git(proj, 'add', '.factory');
  git(proj, 'commit', '-qm', 'main');
  git(proj, 'worktree', 'add', '-q', '-b', 'other', tree);
  fs.writeFileSync(path.join(tree, '.factory'), FACTORY.replace('small-codex', 'branch-codex'));
  git(tree, 'commit', '-qam', 'branch');
  assert.equal(seatModel(tree, 'codex', 'junior').model, 'small-codex');
});

test('seat models: a backticked model, a seat name in another case; a reasoning value not allowed is an error with its row', () => {
  const proj = tempDir('context-rows-');
  const write = (md) => fs.writeFileSync(path.join(proj, '.factory'), md);
  write('## Models\n\n| Seat | Provider | Model | Reasoning: default | Reasoning: highest |\n|---|---|---|---|---|\n| Junior | codex | `small-codex` | high | high |\n');
  assert.deepEqual(seatModel(proj, 'codex', 'junior'), { model: 'small-codex', effort: 'high' });
  write('## Models\n\n| Seat | Provider | Model | Reasoning: default | Reasoning: highest |\n|---|---|---|---|---|\n| junior | codex | small-codex | huge | high |\n');
  assert.throws(() => seatModel(proj, 'codex', 'junior'), /of seat "junior" needs both reasoning cells/);
});

test('a TOML key is read with its table, and text inside a string or array is not a key', () => {
  const { keys, headers } = readToml('a = 1\nlist = [\n  "[x]",\n]\ns = """\nb = 2\n"""\n[t.u] # c\nv = "w" # d\n');
  assert.deepEqual([...keys.keys()], ['a', 'list', 's', 't.u.v']);
  assert.equal(keys.get('t.u.v'), '"w"');
  assert.deepEqual([...headers.keys()], ['t.u']);
});
