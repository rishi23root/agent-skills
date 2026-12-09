// node --test scripts/load.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { startSet, ungated, readBudgets } from './load.mjs';

// A throwaway skills folder from { 'a/SKILL.md': text }.
function skills(t, files) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'load-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  for (const [name, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(root, name)), { recursive: true });
    fs.writeFileSync(path.join(root, name), text);
  }
  return [root];
}
const names = (set) => set.map((f) => f.file).sort();

test('a gated pointer is left out: a Procedures row and a "read when" clause', (t) => {
  const roots = skills(t, {
    'a/SKILL.md': [
      '# a', '',
      'A bug you cannot explain: read [bugs.md](bugs.md) before your first', 'fix.', '',
      'Who may start whom is [roles.md](roles.md): read it when you first start a helper.', '',
      '## Procedures', '',
      '| Step | Read |', '|---|---|', '| Open the PR | `../factory-ship/SKILL.md` |',
    ].join('\n'),
    'a/bugs.md': '# bugs', 'a/roles.md': '# roles', 'factory-ship/SKILL.md': '# ship',
  });
  assert.deepEqual(names(startSet(roots, 'a/SKILL.md')), ['a/SKILL.md']);
  assert.deepEqual(ungated(roots), []);
});

test('an ungated pointer is followed, through each file reached', (t) => {
  const roots = skills(t, {
    'a/SKILL.md': '# a\n\nCheck each command (`../p/check.md`). Read the diff if it is long.\n',
    'p/check.md': '# check\n\nRun it as [more.md](more.md) says.\n',
    'p/more.md': '# more',
  });
  const set = startSet(roots, 'a/SKILL.md');
  assert.deepEqual(names(set), ['a/SKILL.md', 'p/check.md', 'p/more.md']);
  assert.deepEqual(set.find((f) => f.file === 'p/more.md').from, 'p/check.md:3');
  assert.deepEqual(ungated(roots).map((p) => `${p.from} ${p.to}`), ['a/SKILL.md:3 p/check.md', 'p/check.md:3 p/more.md']);
});

test('a condition in another sentence, "read-only", a fence and an Owns line do not count', (t) => {
  const roots = skills(t, {
    'a/SKILL.md': [
      '# a', '**Owns:** Thing (and ../b/owned.md)', '',
      'A read-only helper stops when told, as `../b/one.md` says. Read it all if you like.', '',
      '```', '`../b/fenced.md`', '```',
    ].join('\n'),
    'b/one.md': '# one', 'b/owned.md': '# owned', 'b/fenced.md': '# fenced',
  });
  assert.deepEqual(names(startSet(roots, 'a/SKILL.md')), ['a/SKILL.md', 'b/one.md']);
});

test('a cycle ends, and each file counts once', (t) => {
  const roots = skills(t, {
    'a/SKILL.md': 'See `../b/SKILL.md`.\n',
    'b/SKILL.md': 'See `../a/SKILL.md` and [SKILL.md](SKILL.md).\n',
  });
  assert.deepEqual(names(startSet(roots, 'a/SKILL.md')), ['a/SKILL.md', 'b/SKILL.md']);
});

test('the row of the first step is followed, and a missing one is an error', (t) => {
  const roots = skills(t, {
    'a/SKILL.md': '## Procedures\n\n| Step | Read |\n|---|---|\n| Given an issue | `../b/start.md` |\n| Build | `../b/build.md` |\n',
    'b/start.md': '# start', 'b/build.md': '# build',
  });
  assert.deepEqual(names(startSet(roots, 'a/SKILL.md', 'Given an issue')), ['a/SKILL.md', 'b/start.md']);
  assert.throws(() => startSet(roots, 'a/SKILL.md', 'No such step'), /No such step/);
  assert.throws(() => startSet(roots, 'a/gone.md'), /a\/gone\.md/);
});

const script = fileURLToPath(new URL('./load.mjs', import.meta.url));
const run = (...args) => execFileSync(process.execPath, [script, ...args], { encoding: 'utf8' });

test('the report has one row per thread type, and --check passes with each one under budget', () => {
  const report = run();
  const rows = [...report.matchAll(/^(review voice|orchestrator|worker build|worker plan|worker frame|worker typed) +(\d+) files +(\d+) tokens +budget (\d+) +(over|under)$/gm)];
  assert.deepEqual(rows.map((r) => r[1]), ['review voice', 'orchestrator', 'worker build', 'worker plan', 'worker frame', 'worker typed']);
  assert.deepEqual(rows.map((r) => r[5]), rows.map(() => 'under'));
  assert.deepEqual(rows.map((r) => Number(r[4])), [4006, 9068, 5046, 6065, 6000, 7000]);
  assert.doesNotMatch(run('--check'), /reads \d+ tokens at start/); // exits 0, or run() throws
});

test('--check exits 1 over budget, naming the file and the pointer that pulled it in', (t) => {
  const [root] = skills(t, {});
  const repo = fileURLToPath(new URL('..', import.meta.url));
  for (const dir of ['scripts', 'skills', 'harness/skills']) fs.cpSync(path.join(repo, dir), path.join(root, dir), { recursive: true });
  const file = path.join(root, 'skills/policy/budgets.md');
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace('| 9068 |', '| 100 |'));
  const r = spawnSync(process.execPath, [path.join(root, 'scripts/load.mjs'), '--check'], { encoding: 'utf8' });
  assert.equal(r.status, 1, r.stdout);
  assert.match(r.stderr, /^FAIL orchestrator reads \d+ tokens at start, budget 100; largest after its entry: [\w/-]+\.md \(\d+\), from [\w/-]+\.md:\d+$/m);
});

test('"read" gates a pointer only when it tells you to read that file', (t) => {
  const roots = skills(t, {
    'a/SKILL.md': [
      'Skip a tool that asks before each read, since its pack is local (`../b/noun.md`).', '',
      'It covers only some files ([other.md](../b/other.md)): read each resolution.', '',
      'If `../b/it.md` is there, read it.', '',
      'Skip it when you must read outside; a voice need not (`../b/semi.md`).', '',
      'Read the row in `../b/first.md` before anything else.',
    ].join('\n'),
    'b/noun.md': '# noun', 'b/other.md': '# other', 'b/it.md': '# it', 'b/semi.md': '# semi', 'b/first.md': '# first',
  });
  assert.deepEqual(names(startSet(roots, 'a/SKILL.md')), ['a/SKILL.md', 'b/first.md', 'b/noun.md', 'b/other.md', 'b/semi.md']);
});

const BUDGETS = [
  '# Budgets', '',
  '## Ratio', '', '| Characters per token |', '|---|', '| 2.6 |', '',
  '## Budgets', '',
  '| Thread type | Entry files | First step | Budget |', '|---|---|---|---|',
  '| a | a/SKILL.md | none | 100 |',
  '| b | b/SKILL.md | Given an issue | 200 |', '',
].join('\n');

test('the budgets are read by heading and column name, and "none" is no first step', (t) => {
  const [root] = skills(t, { 'budgets.md': BUDGETS.replace(
    /^\| Thread type[\s\S]*$/m,
    '| Budget | First step | Entry files | Thread type |\n|---|---|---|---|\n| 100 | none | a/SKILL.md | a |\n| 200 | Given an issue | b/SKILL.md | b |\n',
  ) });
  assert.deepEqual(readBudgets(path.join(root, 'budgets.md')), {
    ratio: 2.6,
    threads: [
      { name: 'a', entry: 'a/SKILL.md', first: undefined, budget: 100 },
      { name: 'b', entry: 'b/SKILL.md', first: 'Given an issue', budget: 200 },
    ],
  });
});

test('a missing heading, column, row or number is an error that names it', (t) => {
  for (const [change, named] of [
    [(s) => s.replace('## Ratio', ''), /"## Ratio"/],
    [(s) => s.replace('## Budgets', '## Limits'), /"## Budgets"/],
    [(s) => s.replace('First step |', 'First |'), /column "First step"/],
    [(s) => s.replace('| 2.6 |', ''), /"## Ratio" has no row/],
    [(s) => s.replace(/^\| [ab] \|.*$/gm, ''), /"## Budgets" has no row/],
    [(s) => s.replace('| 200 |', '| |'), /"Budget"/],
    [(s) => s.replace('| 100 |', '| 4k |'), /"Budget"/],
    [(s) => s.replace('| 2.6 |', '| 0 |'), /"Characters per token"/],
  ]) {
    const [root] = skills(t, { 'budgets.md': change(BUDGETS) });
    assert.throws(() => readBudgets(path.join(root, 'budgets.md')), named);
  }
});

test('load.mjs exits 2 and names the heading when budgets.md lacks "## Ratio"', (t) => {
  const [root] = skills(t, {});
  const repo = fileURLToPath(new URL('..', import.meta.url));
  for (const dir of ['scripts', 'skills', 'harness/skills']) fs.cpSync(path.join(repo, dir), path.join(root, dir), { recursive: true });
  const file = path.join(root, 'skills/policy/budgets.md');
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace('## Ratio', ''));
  for (const args of [[], ['--check']]) {
    const r = spawnSync(process.execPath, [path.join(root, 'scripts/load.mjs'), ...args], { encoding: 'utf8' });
    assert.equal(r.status, 2, r.stderr);
    assert.match(r.stderr, /skills\/policy\/budgets\.md has no "## Ratio"/);
  }
});

test('two entry files both count, and of two first steps the larger set counts, not the sum', (t) => {
  const roots = skills(t, {
    'a/SKILL.md': '# a\n',
    'a/mode.md': '## Procedures\n\n| Step | Read |\n|---|---|\n| Spec | `../b/small.md` |\n| Tickets | `../b/large.md` |\n',
    'b/small.md': '# small', 'b/large.md': '# a much larger file than the small one',
  });
  assert.deepEqual(names(startSet(roots, 'a/SKILL.md a/mode.md', 'Spec; Tickets')), ['a/SKILL.md', 'a/mode.md', 'b/large.md']);
  assert.throws(() => startSet(roots, 'a/SKILL.md a/mode.md', 'Spec; Gone'), /Gone/);
});

test('the worker rows resolve against the skill text', () => {
  const repo = fileURLToPath(new URL('..', import.meta.url));
  const roots = [path.join(repo, 'skills'), path.join(repo, 'harness/skills')];
  for (const [entry, first, reached] of [
    ['factory-worker/SKILL.md factory-worker/build.md', 'Build', 'build/SKILL.md'],
    ['factory-worker/SKILL.md factory-worker/plan.md', 'Spec; Tickets', 'factory-worker/plan.md'],
    ['factory-worker/SKILL.md factory-worker/frame.md', undefined, 'factory-worker/frame.md'],
    ['factory-worker/SKILL.md factory-worker/frame.md policy/seniority.md', 'The task is rough words', 'factory-improve/SKILL.md'],
  ]) assert.ok(names(startSet(roots, entry, first)).includes(reached), `${entry}: ${reached}`);
});

test('a pointer in an entry file\'s "## Start-up" joins the set, unless its sentence names a case', (t) => {
  const roots = skills(t, {
    'a/SKILL.md': [
      '## Start-up', '',
      'Before your first step, read `../b/first.md`. Read [build.md](build.md) when your mode is build.', '',
      '## Later', '',
      'Before you stop, read `../b/later.md`.',
    ].join('\n'),
    'a/build.md': '# build',
    'b/first.md': '## Start-up\n\nBefore you go on, read `../b/deep.md`.\n',
    'b/later.md': '# later', 'b/deep.md': '# deep',
  });
  assert.deepEqual(names(startSet(roots, 'a/SKILL.md')), ['a/SKILL.md', 'b/first.md']);
});

test('rows joined with " + " are both followed', (t) => {
  const roots = skills(t, {
    'a/SKILL.md': '## Procedures\n\n| Step | Read |\n|---|---|\n| Issue | `../b/start.md` |\n| Build | `../b/build.md` |\n',
    'b/start.md': '# start', 'b/build.md': '# build',
  });
  assert.deepEqual(names(startSet(roots, 'a/SKILL.md', 'Issue + Build')), ['a/SKILL.md', 'b/build.md', 'b/start.md']);
  assert.throws(() => startSet(roots, 'a/SKILL.md', 'Issue + Gone'), /Gone/);
});
