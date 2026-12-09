// Tests for harness/scripts/setup-test.mjs, at its command line. Each test builds
// a throwaway project with a bare `origin`, and puts a stub `gh` first on PATH
// that answers from a table, so nothing here touches the real account.
// HOME and AGENT_RUNLOG point into the throwaway folder.
//
//   node --test harness/scripts/setup-test.test.mjs
//
// Output goes through files, as in setup.test.mjs, so the tests also read
// correctly inside Codex's sandbox.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { ROOT } from '../../scripts/lib.mjs';
import { tempDir } from './test-tmp.mjs';

const SCRIPT = path.join(ROOT, 'harness', 'scripts', 'setup-test.mjs');
const SHA = 'd1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0';
const PATCH = '0123456789abcdef0123456789abcdef01234567';
const PR_URL = 'https://github.com/octo/demo/pull/5';
const ISSUE = 'An issue for the test, linked from the PR';
const VERDICT = 'A review verdict for the head commit';
const LABEL = 'The at-gate label';
const RUNS = 'Build and review rows in the run log, with tokens';
const MODEL = 'The builder ran on the first model row for its seat';
const BASE = "Setup's files on main";
const CHECKS = [ISSUE, VERDICT, LABEL, RUNS, MODEL, BASE];

const FACTORY = `# Factory settings for this project

## Models

| Seat | Provider | Model | Reasoning: default | Reasoning: highest |
|---|---|---|---|---|
| junior | claudeAgent | claude-haiku-5-5 | low | medium |
| junior | cursor | grok-4.7 | low | medium |

## Switches

| Switch | Value |
|---|---|
| File issues | draft |
| Start work | ask |
`;
const PROFILE = '# Factory profile\n\n| Default | Used here |\n|---|---|\n| `at-gate` | `at-gate` |\n';
const FILES = {
  '.factory': FACTORY,
  'docs/agents/factory.md': PROFILE,
  'AGENTS.md': '# Agents\n',
  'decisions.md': '# Decisions\n',
  '.claude/agents/junior.md': '# junior\n',
  '.claude/agents/review-voice.md': '# review voice\n',
  '.claude/settings.json': '{}\n',
  '.codex/config.toml': '\n',
  'README.md': '# demo\n',
};
const VERDICT_LINE = `Factory-Review: APPROVE ${SHA.slice(0, 7)} patch ${PATCH}`;
const ROW_BUILD = { type: 'feature', level: 'junior', mode: 'build', provider: 'anthropic', model: 'claude-haiku-5-5', tokens: 1200, ticket: PR_URL };
const ROW_REVIEW = { type: 'review', level: 'mid', mode: null, provider: 'openai', model: 'gpt-6-luna', tokens: 800, ticket: PR_URL };
const ROW_OTHER_PR = { type: 'feature', level: 'junior', mode: 'build', provider: 'cursor', model: 'grok-4.7', tokens: 500, ticket: 'https://github.com/octo/demo/pull/9' };
const ALL_ROWS = [ROW_BUILD, ROW_REVIEW, { kind: 'close', ticket: PR_URL, outcome: 'merged' }, ROW_OTHER_PR];

// The PR as gh reports it in the full fixture. `over` replaces fields.
const prView = (over = {}) => ({
  number: 5, url: PR_URL, title: 'Setup test run for the factory', baseRefName: 'main', headRefOid: SHA,
  body: 'Setup test run.', labels: [{ name: 'at-gate' }], comments: [{ body: VERDICT_LINE }],
  closingIssuesReferences: [{ number: 7 }], ...over,
});
const say = (v, extra = {}) => ({ out: typeof v === 'string' ? v : JSON.stringify(v), ...extra });

// Stub `gh`: answers from a JSON table keyed by the command line. A key ending in * matches by prefix.
const STUB = `#!/usr/bin/env node
const fs = require('fs'), path = require('path');
const table = JSON.parse(fs.readFileSync(process.env.STUB_TABLE, 'utf8'));
const key = path.basename(process.argv[1]) + ' ' + process.argv.slice(2).join(' ');
const hit = Object.entries(table).find(([k]) => k === key || (k.endsWith('*') && key.startsWith(k.slice(0, -1))));
if (!hit || !hit[1]) { fs.writeSync(2, 'stub: no answer for ' + key); process.exit(1); }
fs.writeSync(1, hit[1].out || ''); fs.writeSync(2, hit[1].err || ''); process.exit(hit[1].status || 0);
`;

const sh = (cmd, a, opts = {}) => {
  const r = spawnSync(cmd, a, { encoding: 'utf8', ...opts });
  if (r.status !== 0) throw new Error(`${cmd} ${a.join(' ')}: ${r.stderr || r.error?.message}`);
  return r.stdout;
};
// Runs a Node script and returns its exit code and output, read back from files.
const node = (a, opts = {}) => {
  const dir = tempDir('setup-test-out-');
  const files = ['out', 'err'].map((n) => path.join(dir, n));
  const fds = files.map((f) => fs.openSync(f, 'w'));
  const r = spawnSync(process.execPath, a, { ...opts, stdio: ['ignore', ...fds] });
  fds.forEach((fd) => fs.closeSync(fd));
  const [stdout, stderr] = files.map((f) => fs.readFileSync(f, 'utf8'));
  return { status: r.status, stdout, stderr };
};
const whereIs = (cmd) => path.dirname(sh(process.platform === 'win32' ? 'where' : 'which', [cmd]).split('\n')[0].trim());

// Every file under a folder, with a hash of its content. Skips .git.
const tree = (dir) => fs.readdirSync(dir, { recursive: true, withFileTypes: true })
  .filter((e) => e.isFile() && !(e.parentPath ?? e.path).split(path.sep).includes('.git'))
  .map((e) => path.join(e.parentPath ?? e.path, e.name)).sort()
  .map((f) => `${path.relative(dir, f)} ${crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex')}`).join('\n');

// A project on a bare origin with every setup file on main, except those in `uncommitted`.
// `files` replaces file texts; `pr` replaces PR fields; `rows` replaces the run log rows;
// `answers` replaces stub answers (null makes the command fail).
function world({ files = {}, uncommitted = [], pr = {}, comments, rows = ALL_ROWS, answers = {} } = {}) {
  const tmp = tempDir('setup-test-');
  const [home, bin, proj, origin] = ['home', 'bin', 'proj', 'origin.git'].map((d) => path.join(tmp, d));
  for (const d of [home, bin]) fs.mkdirSync(d);
  fs.writeFileSync(path.join(home, 'gitconfig'), '');
  fs.writeFileSync(path.join(bin, 'gh'), STUB, { mode: 0o755 });
  const prJson = prView(pr);
  if (comments) prJson.comments = comments;
  const table = {
    'gh repo view *': say({ nameWithOwner: 'octo/demo', defaultBranchRef: { name: 'main' } }),
    'gh pr list *': say([{ number: 5, title: 'Setup test run for the factory' }]),
    'gh pr view 5 *': say(prJson),
    'gh issue view 7 *': say({ number: 7 }),
    ...answers,
  };
  fs.writeFileSync(path.join(tmp, 'stubs.json'), JSON.stringify(table));
  const runlog = path.join(tmp, 'runlog.jsonl');
  fs.writeFileSync(runlog, rows.map((r) => JSON.stringify(r)).join('\n') + '\nnot json\n');
  const env = {
    PATH: [bin, path.dirname(process.execPath), whereIs('git')].join(path.delimiter),
    HOME: home, USERPROFILE: home, STUB_TABLE: path.join(tmp, 'stubs.json'), AGENT_RUNLOG: runlog,
    GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: path.join(home, 'gitconfig'),
  };
  const git = (cwd, ...a) => sh('git', a, { cwd, env });
  const author = ['-c', 'user.name=Octo Cat', '-c', 'user.email=octo@example.com'];
  git(tmp, 'init', '--quiet', '--bare', '--initial-branch=main', origin);
  fs.mkdirSync(proj);
  git(proj, 'init', '--quiet', '--initial-branch=main');
  git(proj, 'remote', 'add', 'origin', origin);
  const all = { ...FILES, ...files };
  const write = (f, text) => { fs.mkdirSync(path.dirname(path.join(proj, f)), { recursive: true }); fs.writeFileSync(path.join(proj, f), text); };
  for (const [f, text] of Object.entries(all)) if (!uncommitted.includes(f)) write(f, text);
  git(proj, 'add', '--all');
  git(proj, ...author, 'commit', '--quiet', '-m', 'Setup files');
  git(proj, 'push', '--quiet', 'origin', 'main');
  for (const f of uncommitted) if (all[f] !== undefined) write(f, all[f]);
  // The stub table is read at each call, so the same world can be run again with new answers.
  const run = (args = [], { json = true } = {}) => {
    const r = node([SCRIPT, '--project', proj, ...(json ? ['--json'] : []), ...args], { env });
    return { code: r.status, out: r.stdout, err: r.stderr, result: json && r.stdout ? JSON.parse(r.stdout) : null };
  };
  return { tmp, proj, env, run };
}

// The checks not ok, with their states.
const notOk = (res) => res.rows.filter((r) => r.state !== 'ok').map((r) => [r.check, r.state]);
const only = (res, check) => assert.deepEqual(notOk(res), [[check, 'missing']]);
const found = (res, check) => res.rows.find((r) => r.check === check).found;

test('the full fixture: exit 0, six ok rows, and the text table says 6 of 6 ok', () => {
  const w = world();
  const r = w.run();
  assert.equal(r.code, 0);
  assert.deepEqual(r.result.rows.map((x) => [x.check, x.state]), CHECKS.map((c) => [c, 'ok']));
  assert.equal(r.result.pr.number, 5);
  assert.equal(r.result.repo, 'octo/demo');
  const text = w.run([], { json: false });
  assert.equal(text.code, 0);
  assert.match(text.out, /^Setup test run: PR #5 https:\/\/github\.com\/octo\/demo\/pull\/5$/m);
  assert.match(text.out, /^\| Check \| State \| Found \|$/m);
  assert.match(text.out, /^\|---\|---\|---\|$/m);
  assert.match(text.out, /^6 of 6 ok\.$/m);
});

test('the PR can be given by its URL', () => {
  const r = world().run(['--pr', PR_URL]);
  assert.equal(r.code, 0);
  assert.equal(r.result.pr.number, 5);
});

test('no issue link: only the issue check is missing', () => {
  const w = world({ pr: { closingIssuesReferences: [], body: 'Setup test run.' } });
  const r = w.run();
  assert.equal(r.code, 1);
  only(r.result, ISSUE);
  assert.equal(found(r.result, ISSUE), 'no issue linked from the PR, and File issues is not off in .factory');
});

test('no issue link, with File issues off in .factory: all six ok', () => {
  const w = world({
    files: { '.factory': FACTORY.replace('| File issues | draft |', '| File issues | off |') },
    pr: { closingIssuesReferences: [], body: 'Setup test run.' },
  });
  const r = w.run();
  assert.equal(r.code, 0);
  assert.equal(r.result.rows.filter((x) => x.state === 'ok').length, 6);
  assert.equal(found(r.result, ISSUE), 'File issues: off in .factory');
});

test('an issue named in the body, and confirmed by gh, is a link', () => {
  const r = world({ pr: { closingIssuesReferences: [], body: 'Setup test run.\n\nFor #7.' } }).run();
  assert.equal(r.code, 0);
  assert.equal(found(r.result, ISSUE), 'issue #7 linked');
});

test('no review verdict: only the verdict check is missing', () => {
  const r = world({ comments: [] }).run();
  only(r.result, VERDICT);
  assert.equal(found(r.result, VERDICT), `no Factory-Review: APPROVE line with a patch id for ${SHA.slice(0, 10)}`);
});

test('a verdict for another sha: only the verdict check is missing', () => {
  const r = world({ comments: [{ body: `Factory-Review: APPROVE 1234567 patch ${PATCH}` }] }).run();
  only(r.result, VERDICT);
});

test('no gate label on the PR: only the label check is missing', () => {
  const r = world({ pr: { labels: [] } }).run();
  only(r.result, LABEL);
});

test('a label renamed in the profile, and the PR carrying the new name: all ok', () => {
  const w = world({
    files: { 'docs/agents/factory.md': PROFILE.replace('| `at-gate` | `at-gate` |', '| `at-gate` | `ready-gate` |') },
    pr: { labels: [{ name: 'ready-gate' }] },
  });
  const r = w.run();
  assert.equal(r.code, 0);
  assert.equal(found(r.result, LABEL), 'label ready-gate');
});

test('no review row: only the run log check is missing', () => {
  const r = world({ rows: [ROW_BUILD, ROW_OTHER_PR] }).run();
  only(r.result, RUNS);
  assert.equal(found(r.result, RUNS), 'no review row');
});

test('a build row with no token count: only the run log check is missing', () => {
  const noTokens = { ...ROW_BUILD };
  delete noTokens.tokens;
  const r = world({ rows: [noTokens, ROW_REVIEW] }).run();
  only(r.result, RUNS);
  assert.equal(found(r.result, RUNS), 'the build row has no token count');
});

test('a build row on another model: only the model check is missing', () => {
  const r = world({ rows: [{ ...ROW_BUILD, provider: 'openai', model: 'gpt-6-luna' }, ROW_REVIEW] }).run();
  only(r.result, MODEL);
});

test('the build on another row of the seat, with the escape line in a comment: all ok', () => {
  const r = world({
    rows: [{ ...ROW_BUILD, provider: 'cursor', model: 'grok-4.7' }, ROW_REVIEW],
    comments: [{ body: VERDICT_LINE }, { body: 'Model row: cursor grok-4.7, because the first row is out of quota.' }],
  }).run();
  assert.equal(r.code, 0);
  assert.equal(found(r.result, MODEL), 'another row of the junior seat, and the PR says why');
});

test('"Model row: nope" in the PR: the model check is missing, and names the escape form', () => {
  const r = world({
    rows: [{ ...ROW_BUILD, provider: 'cursor', model: 'grok-4.7' }, ROW_REVIEW],
    pr: { body: 'Setup test run.\n\nModel row: nope' },
  }).run();
  only(r.result, MODEL);
  assert.equal(found(r.result, MODEL), 'the build ran on cursor grok-4.7, not the first row claudeAgent claude-haiku-5-5, and no "Model row: <provider> <model>, because <reason>" line names it');
});

test('the escape form in bold, in the PR body, naming a row of the seat: all ok', () => {
  const r = world({
    rows: [{ ...ROW_BUILD, provider: 'cursor', model: 'grok-4.7' }, ROW_REVIEW],
    pr: { body: 'Setup test run.\n\n**Model row:** cursor grok-4.7, because the first row is out of quota.' },
  }).run();
  assert.equal(r.code, 0);
  assert.equal(found(r.result, MODEL), 'another row of the junior seat, and the PR says why');
});

test('the escape form naming a model that is not a row of the seat: the model check is missing', () => {
  const r = world({
    rows: [{ ...ROW_BUILD, provider: 'openai', model: 'gpt-6-luna' }, ROW_REVIEW],
    comments: [{ body: VERDICT_LINE }, { body: 'Model row: openai gpt-6-luna, because the first row is out of quota.' }],
  }).run();
  only(r.result, MODEL);
  assert.equal(found(r.result, MODEL), 'openai gpt-6-luna is not a row of the junior seat in .factory');
});

test('--pr "#3" reads PR 3', () => {
  const r = world({
    answers: { 'gh pr view 3 *': say(prView({ number: 3, url: 'https://github.com/octo/demo/pull/3' })) },
  }).run(['--pr', '#3']);
  assert.equal(r.result.pr.number, 3);
  assert.equal(r.result.pr.url, 'https://github.com/octo/demo/pull/3');
});

test('the profile is not on the base branch: only the base check is missing', () => {
  const r = world({ uncommitted: ['docs/agents/factory.md'] }).run();
  only(r.result, BASE);
  assert.equal(found(r.result, BASE), 'not on main: docs/agents/factory.md');
});

test('.claude/agents/junior.md in the project but not on the base: only the base check is missing', () => {
  const r = world({ uncommitted: ['.claude/agents/junior.md'] }).run();
  only(r.result, BASE);
  assert.equal(found(r.result, BASE), 'not on main: .claude/agents/junior.md');
});

test('.claude/agents/junior.md as a symbolic link, not on the base: the base check is ok', () => {
  const w = world({ uncommitted: ['.claude/agents/junior.md'] });
  const target = path.join(w.tmp, 'junior-target.md');
  fs.writeFileSync(target, '# junior\n');
  const link = path.join(w.proj, '.claude/agents/junior.md');
  fs.rmSync(link);
  fs.symlinkSync(target, link);
  const r = w.run();
  assert.equal(r.code, 0);
  assert.deepEqual(notOk(r.result), []);
  assert.match(found(r.result, BASE), /^all \d+ on main$/);
});

test('no PR with the title: exit 1 and the message', () => {
  const w = world({ answers: { 'gh pr list *': say([{ number: 4, title: 'Something else' }]) } });
  const r = w.run();
  assert.equal(r.code, 1);
  assert.deepEqual([r.result.pr, r.result.rows], [null, []]);
  assert.match(r.err, /No setup test PR found: its title must contain "Setup test run"\./);
  const text = w.run([], { json: false });
  assert.equal(text.code, 1);
  assert.match(text.out, /No setup test PR found: its title must contain "Setup test run"\./);
});

test('the repository cannot be read: exit 2 with the reason', () => {
  const r = world({ answers: { 'gh repo view *': null } }).run();
  assert.equal(r.code, 2);
  assert.equal(r.result, null);
  assert.match(r.err, /the repository cannot be read/);
});

test('the script writes nothing but git fetch results', () => {
  const w = world();
  const before = tree(w.proj);
  const home = path.join(w.tmp, 'home');
  const homeBefore = tree(home);
  assert.equal(w.run().code, 0);
  assert.equal(tree(w.proj), before);
  assert.equal(tree(home), homeBefore);
});

test('importing the module prints nothing and exports checkSetupTest', () => {
  const dir = tempDir('setup-test-import-');
  const probe = path.join(dir, 'probe.mjs');
  fs.writeFileSync(probe, `import * as m from ${JSON.stringify(pathToFileURL(SCRIPT).href)};\nprocess.stdout.write(typeof m.checkSetupTest + '\\n');\n`);
  const r = node([probe]);
  assert.equal(r.status, 0);
  assert.equal(r.stdout, 'function\n');
});
