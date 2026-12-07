// Tests for harness/scripts/gate.mjs, condition 3: does a verdict still cover
// a PR's head after its base moved? Each test builds a throwaway repository
// with a base branch and a PR branch, then runs the script on it.
//
//   node --test harness/scripts/gate.test.mjs
//
// Git reads no user or system config here, and the PR form runs against a stub
// `gh`, so nothing touches the real machine, account or network.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ROOT } from '../../scripts/lib.mjs';
import { tempDir } from './test-tmp.mjs';

const GATE = path.join(ROOT, 'harness', 'scripts', 'gate.mjs');
const ENV = {
  ...process.env,
  GIT_CONFIG_GLOBAL: os.devNull, GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'a', GIT_AUTHOR_EMAIL: 'a@example.com',
  GIT_COMMITTER_NAME: 'a', GIT_COMMITTER_EMAIL: 'a@example.com',
};
const NUMBERS = Array.from({ length: 30 }, (_, i) => `${i + 1}`).join('\n') + '\n';

// A repository with `main` and a PR branch `pr` that changes line 10 of a.txt
// and adds b.txt. `at` runs git there; `edit` rewrites one line of a file.
function repo() {
  const dir = tempDir('gate-test-');
  const at = (...a) => {
    const r = spawnSync('git', a, { cwd: dir, env: ENV, encoding: 'utf8' });
    if (r.status !== 0 && !(a[0] === 'merge' && r.status === 1)) throw new Error(`git ${a.join(' ')}: ${r.stderr}`);
    return r.stdout.trim();
  };
  const write = (f, s) => fs.writeFileSync(path.join(dir, f), s);
  const edit = (f, n, s) => {
    const l = fs.readFileSync(path.join(dir, f), 'utf8').split('\n');
    l[n - 1] = s;
    write(f, l.join('\n'));
  };
  const commit = (msg) => { at('add', '-A'); at('commit', '-q', '-m', msg); return at('rev-parse', 'HEAD'); };
  at('init', '-q', '-b', 'main');
  write('a.txt', NUMBERS);
  commit('base');
  at('checkout', '-q', '-b', 'pr');
  edit('a.txt', 10, 'ten');
  write('b.txt', 'new file\n');
  const reviewed = commit('the PR');
  const patch = (base) => spawnSync('git', ['patch-id', '--stable'], {
    cwd: dir, env: ENV, input: at('diff', at('merge-base', base, 'pr'), 'pr') + '\n', encoding: 'utf8',
  }).stdout.split(' ')[0];
  return { dir, at, write, edit, commit, reviewed, patch, approve: `Factory-Review: APPROVE ${reviewed} patch ${patch('main')}` };
}
// As in a sandbox: a checkout whose git folder is out of reach.
const fromBrokenCheckout = (fn) => {
  const dir = tempDir('broken-checkout-');
  fs.writeFileSync(path.join(dir, '.git'), `gitdir: ${path.join(dir, 'out-of-reach')}\n`);
  const was = process.cwd();
  process.chdir(dir);
  try { return fn(); } finally { process.chdir(was); }
};
test("the tests' own patch id does not depend on the folder they are run from", () => {
  const r = repo();
  assert.match(fromBrokenCheckout(() => r.patch('main')), /^[0-9a-f]{40}$/);
});
// The base moves: a commit on main that edits line n of a.txt.
const moveBase = (r, n, s) => { r.at('checkout', '-q', 'main'); r.edit('a.txt', n, s); r.commit('base moved'); r.at('checkout', '-q', 'pr'); };
const gate = (r, a, env = {}) => {
  const p = spawnSync(process.execPath, [GATE, ...a], { cwd: r.dir, env: { ...ENV, ...env }, encoding: 'utf8' });
  return { status: p.status, out: p.stdout + p.stderr };
};
const local = (r, line = r.approve) => gate(r, ['--local', 'main', 'pr', line]);

test('a clean merge-in keeps the verdict, even when the patch id moves', () => {
  const r = repo();
  const before = r.patch('main');
  moveBase(r, 12, 'twelve'); // two lines from the PR's change: inside the diff's context
  r.at('merge', '-q', '--no-edit', 'main');
  assert.notEqual(r.patch('main'), before, 'the patch id alone would void this verdict');
  const g = local(r);
  assert.equal(g.status, 0, g.out);
  assert.match(g.out, /PASS {2}3\..*catch-up merges git resolved alone/);
});

test('a conflict resolved by hand voids the verdict for those files only', () => {
  const r = repo();
  moveBase(r, 10, 'TEN');
  r.at('merge', '-q', '--no-edit', 'main'); // conflicts on line 10 of a.txt
  r.write('a.txt', NUMBERS.replace('\n10\n', '\nten and TEN\n'));
  r.commit('catch up with main');
  const g = local(r);
  assert.equal(g.status, 1, g.out);
  assert.match(g.out, /FAIL {2}3\..*resolved 1 file\(s\) by hand: a\.txt\. A recheck of those files only is due/);
  assert.doesNotMatch(g.out, /b\.txt/);
});

test('a clean merge that also edits a file counts that file as by hand', () => {
  const r = repo();
  moveBase(r, 20, 'twenty');
  r.at('merge', '-q', '--no-commit', 'main');
  r.write('b.txt', 'changed inside the merge\n');
  r.commit('catch up with main');
  const g = local(r);
  assert.equal(g.status, 1, g.out);
  assert.match(g.out, /by hand: b\.txt\./);
});

test('a changed patch voids the verdict', () => {
  const r = repo();
  moveBase(r, 20, 'twenty');
  r.at('merge', '-q', '--no-edit', 'main');
  r.write('b.txt', 'a fix after the review\n');
  r.commit('a fix');
  const g = local(r);
  assert.equal(g.status, 1, g.out);
  assert.match(g.out, /not a catch-up merge, and the patch id differs/);
});

test('a merge of a branch other than the base voids the verdict', () => {
  const r = repo();
  r.at('checkout', '-q', '-b', 'other', 'main');
  r.write('c.txt', 'other work\n');
  r.commit('other');
  r.at('checkout', '-q', 'pr');
  r.at('merge', '-q', '--no-edit', 'other');
  const g = local(r);
  assert.equal(g.status, 1, g.out);
  assert.match(g.out, /does not have the base as its second parent/);
});

test('a merge with the base as its first parent fails, and says why', () => {
  const r = repo();
  moveBase(r, 12, 'twelve'); // near the change, so the patch id moves
  const tip = r.at('rev-parse', 'pr');
  r.at('checkout', '-q', '--detach', 'main');
  r.at('merge', '-q', '--no-edit', tip); // the branch merged into a copy of main
  r.at('branch', '-f', 'pr', 'HEAD');
  r.at('checkout', '-q', 'pr');
  const g = local(r);
  assert.equal(g.status, 1, g.out);
  assert.match(g.out, /does not have the base as its second parent/);
});

test('a modify/delete conflict resolved by keeping one side counts as by hand', () => {
  // git's own merge already holds the kept side, so only its conflict list shows it.
  const r = repo();
  r.at('checkout', '-q', 'main');
  r.at('rm', '-q', 'a.txt');
  r.commit('the base deletes a.txt'); // the PR edited it
  r.at('checkout', '-q', 'pr');
  r.at('merge', '-q', '--no-edit', 'main');
  r.at('add', 'a.txt');
  r.commit('catch up with main, keep a.txt');
  const g = local(r);
  assert.equal(g.status, 1, g.out);
  assert.match(g.out, /by hand: a\.txt\./);
  assert.doesNotMatch(g.out, /b\.txt/);
});

test('a binary conflict resolved by taking one side counts as by hand', () => {
  const r = repo();
  const bin = (b) => r.write('img.bin', Buffer.from([0, 1, 2, b, 0, 255]));
  r.at('checkout', '-q', 'main');
  bin(3);
  r.commit('add img.bin');
  r.at('checkout', '-q', 'pr');
  r.at('merge', '-q', '--no-edit', 'main');
  const reviewed = r.at('rev-parse', 'HEAD'); // a verdict after the binary file exists
  bin(4);
  r.commit('the PR changes img.bin');
  const approve = `Factory-Review: APPROVE ${r.at('rev-parse', 'HEAD')}`;
  r.at('checkout', '-q', 'main');
  bin(5);
  r.commit('the base changes img.bin');
  r.at('checkout', '-q', 'pr');
  r.at('merge', '-q', '--no-edit', 'main');
  r.at('checkout', '--ours', 'img.bin');
  r.commit('catch up with main, keep ours');
  assert.ok(reviewed);
  const g = local(r, approve);
  assert.equal(g.status, 1, g.out);
  assert.match(g.out, /by hand: img\.bin\./);
});

test('a file name is printed as it is, not quoted', () => {
  const r = repo();
  r.write('Piña.txt', 'one\n');
  const approve = `Factory-Review: APPROVE ${r.commit('add Piña.txt')}`;
  r.at('checkout', '-q', 'main');
  r.write('Piña.txt', 'two\n');
  r.commit('the base adds Piña.txt too');
  r.at('checkout', '-q', 'pr');
  r.at('merge', '-q', '--no-edit', 'main');
  r.write('Piña.txt', 'one and two\n');
  r.commit('catch up with main');
  const g = local(r, approve);
  assert.equal(g.status, 1, g.out);
  assert.match(g.out, /by hand: Piña\.txt\./);
});

test('a rebase keeps the verdict only when the patch id is unchanged', () => {
  const r = repo();
  moveBase(r, 25, 'twenty-five'); // far from line 10: the patch id stays
  r.at('rebase', '-q', 'main');
  let g = gate(r, ['--local', 'main', 'pr', r.approve], { GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: 'color.diff', GIT_CONFIG_VALUE_0: 'always' });
  assert.equal(g.status, 0, 'a colour setting does not change the patch id: ' + g.out);
  g = local(r);
  assert.equal(g.status, 0, g.out);
  assert.match(g.out, /the patch id is unchanged/);
  moveBase(r, 12, 'twelve'); // in line 10's context: the patch id moves
  r.at('rebase', '-q', 'main');
  g = local(r);
  assert.equal(g.status, 1, g.out);
  assert.match(g.out, /no longer on the branch \(rebased\), and the patch id differs/);
});

test('a verdict on the head holds; a send-back does not; bad input exits 2', () => {
  const r = repo();
  assert.equal(local(r).status, 0);
  const g = local(r, `Factory-Review: SEND-BACK ${r.reviewed}`);
  assert.equal(g.status, 1, g.out);
  assert.equal(local(r, 'looks fine to me').status, 2);
  assert.equal(gate(r, ['--local', 'main']).status, 2);
});

// The PR form reads the same rule through `gh`. The stub answers `pr view`
// with this repository's commits, no required checks, and the PR's diff.
function stubGh(r, head, url = 'https://github.com/octo/demo/pull/7') {
  const bin = tempDir('gate-bin-');
  const view = {
    number: 7, url, isDraft: false, state: 'OPEN',
    author: { login: 'octo' }, headRefOid: head, baseRefOid: r.at('rev-parse', 'main'), baseRefName: 'main',
    mergeable: 'MERGEABLE', mergeStateStatus: 'CLEAN', reviewDecision: '', reviews: [], latestReviews: [],
    statusCheckRollup: [], comments: [{ authorAssociation: 'OWNER', body: `Looks right.\n\n${r.approve}` }],
  };
  fs.writeFileSync(path.join(bin, 'view.json'), JSON.stringify(view));
  fs.writeFileSync(path.join(bin, 'diff'), r.at('diff', r.at('merge-base', 'main', 'pr'), 'pr') + '\n');
  fs.writeFileSync(path.join(bin, 'gh'), `#!/usr/bin/env node
const fs = require('fs'), path = require('path');
const [, , a, b] = process.argv, dir = __dirname;
if (a === 'pr' && b === 'view') fs.writeSync(1, fs.readFileSync(path.join(dir, 'view.json')));
else if (a === 'pr' && b === 'checks') fs.writeSync(1, '[]');
else if (a === 'pr' && b === 'diff') fs.writeSync(1, fs.readFileSync(path.join(dir, 'diff')));
else process.exit(1);
`, { mode: 0o755 });
  return { PATH: `${bin}${path.delimiter}${process.env.PATH}` };
}

test('the PR form passes a clean catch-up and names the files of a hand resolution', () => {
  const r = repo();
  moveBase(r, 12, 'twelve');
  r.at('merge', '-q', '--no-edit', 'main');
  let g = gate(r, ['7'], stubGh(r, r.at('rev-parse', 'pr')));
  assert.equal(g.status, 0, g.out);
  assert.match(g.out, /PASS {2}3\..*catch-up merges git resolved alone.*write access/);
  moveBase(r, 10, 'TEN');
  r.at('merge', '-q', '--no-edit', 'main');
  r.write('a.txt', NUMBERS.replace('\n10\n', '\nTEN\n').replace('\n12\n', '\ntwelve\n'));
  r.commit('catch up with main');
  g = gate(r, ['7'], stubGh(r, r.at('rev-parse', 'pr')));
  assert.equal(g.status, 1, g.out);
  assert.match(g.out, /FAIL {2}3\..*by hand: a\.txt\./);
});

test('the PR form fetches the commits it lacks, and says so when it cannot', () => {
  const r = repo();
  moveBase(r, 12, 'twelve');
  r.at('merge', '-q', '--no-edit', 'main');
  const head = r.at('rev-parse', 'pr');
  // The host: a bare repository with the PR's head under refs/pull, reached
  // by a file URL, so no network is used. The gate runs in an empty repository.
  const host = tempDir('gate-host-');
  r.at('init', '-q', '--bare', path.join(host, 'demo.git'));
  r.at('push', '-q', path.join(host, 'demo.git'), 'pr:refs/pull/7/head', 'main:refs/heads/main');
  const empty = { dir: tempDir('gate-empty-') };
  spawnSync('git', ['init', '-q'], { cwd: empty.dir, env: ENV });
  let g = gate(empty, ['7'], stubGh(r, head, `file://${host}/demo/pull/7`));
  assert.equal(g.status, 0, g.out);
  assert.match(g.out, /PASS {2}3\..*catch-up merges git resolved alone/);
  const other = { dir: tempDir('gate-empty-') };
  spawnSync('git', ['init', '-q'], { cwd: other.dir, env: ENV });
  g = gate(other, ['7'], stubGh(r, head, `file://${host}/missing/pull/7`));
  assert.equal(g.status, 1, g.out);
  assert.match(g.out, /FAIL {2}3\..*could not be fetched/);
});

// The verdict comment as skills/ship/pr-text.md shows it: the result first,
// the evidence collapsed, the verdict line last and outside every block. The
// example is read from that file, so it cannot drift from what the gate reads.
const SHAPES = fs.readFileSync(path.join(ROOT, 'skills', 'ship', 'pr-text.md'), 'utf8');
const example = (heading) => SHAPES.split(`\n## ${heading}\n`)[1]?.split('\n## ')[0].match(/^````markdown\n([\s\S]*?)\n````$/m)?.[1];
const verdictComment = (kind, sha, patch) => example('Verdict comments')
  .replace(/^Factory-Review: .*$/m, `Factory-Review: ${kind} ${sha} patch ${patch}`);

test('the PR form reads a verdict from a comment in the collapsed shape', () => {
  const shape = example('Verdict comments');
  assert.ok(shape, 'pr-text.md has a verdict comment example');
  assert.match(shape, /<details>[\s\S]*<\/details>\n\nFactory-Review: APPROVE <head commit> patch <patch id>$/);
  const r = repo();
  const patch = r.patch('main');
  // An older verdict quoted inside the evidence, not at the start of a line,
  // is not read: the line at the end is.
  const approve = verdictComment('APPROVE', r.reviewed, patch)
    .replace('</details>', `- Round 1: \`Factory-Review: SEND-BACK ${r.reviewed}\`\n\n</details>`);
  const env = stubGh(r, r.reviewed);
  const file = path.join(env.PATH.split(path.delimiter)[0], 'view.json');
  const comments = (...bodies) => {
    const view = JSON.parse(fs.readFileSync(file, 'utf8'));
    view.comments = bodies.map((body) => ({ authorAssociation: 'OWNER', body }));
    fs.writeFileSync(file, JSON.stringify(view));
    return gate(r, ['7'], env);
  };
  let g = comments(approve);
  assert.equal(g.status, 0, g.out);
  assert.match(g.out, /PASS {2}3\..*verdict comment for this commit/);
  // CRLF line ends, as a comment edited in the browser has them.
  g = comments(approve.replaceAll('\n', '\r\n'));
  assert.equal(g.status, 0, g.out);
  // A later send-back in the same shape wins. A gate comment after it, with
  // the script's output collapsed, is not read as a verdict.
  const sendBack = verdictComment('SEND-BACK', r.reviewed, patch);
  const gateComment = `**Gate not met:** condition 3.\n\n<details>\n<summary>Gate output</summary>\n\n\`\`\`\n  FAIL  3. independent approval of this commit: last verdict is APPROVE\n\`\`\`\n\n</details>`;
  g = comments(approve, sendBack, gateComment);
  assert.equal(g.status, 1, g.out);
  assert.match(g.out, /FAIL {2}3\..*last verdict is SEND-BACK/);
});

// The record's table of voices. A verdict under an APPROVE line that is not an
// approval fails condition 3 (docs/decisions/gh-209.md). `record` is the
// gate's answer to a PR whose one comment is this table and an APPROVE line.
function record(r, table, { kind = 'APPROVE', view = {} } = {}) {
  const env = stubGh(r, r.reviewed);
  const file = path.join(env.PATH.split(path.delimiter)[0], 'view.json');
  const body = `**Approve.**\n\n${table}\n\n<details>\n<summary>Voice 1</summary>\n\n| Check | Result |\n|---|---|\n| a | fail |\n\n</details>\n\n${r.approve.replace('APPROVE', kind)}`;
  fs.writeFileSync(file, JSON.stringify({ ...JSON.parse(fs.readFileSync(file, 'utf8')), comments: [{ authorAssociation: 'OWNER', body }], ...view }));
  return gate(r, ['7'], env);
}
const table = (head, ...rows) => [head, head.replace(/[^|]+/g, '---'), ...rows].join('\n');

test('a record whose voices all approve passes', () => {
  const r = repo();
  for (const t of [
    // PR #222: a check of the fix by one voice.
    table('| Voice | Round 1 (87c8b26) | Check of the fix (5afea18), not a round |',
      '| Codex, gpt-6-luna at high | 8/10 approve | 8/10 approve |',
      '| Antigravity, gemini-4-neon at high | 9/10 approve | not run |',
      '| Claude, Opus 5.5, fresh session | 8/10 approve | not run |'),
    // PR #218, stage 2.
    table('| Voice | Stage 2 |', '| Codex, gpt-6-luna at high | 8/10 approve |',
      '| Antigravity, gemini-4-neon at high | 9/10 approve |', '| Claude, Opus 5.5 at high | 9/10 approve |'),
    // PRs #219, #220 and #221: a provider column, a skipped voice, a cleared send-back.
    table('| Voice | Provider, model | Round 1 |', '| 1 | Codex, gpt-6-luna | 9/10, approve |', '| 2 | Cursor, grok-4.7 | skipped (failed to start) |'),
    table('| Voice | Round 1 | Check 1 | Check 2 |', '| Codex | 7/10 send-back | 9/10 approve | 10/10 approve |', '| Claude | 7/10 approve | not asked | not run again: the diff did not change |', '| Antigravity | 8/10 approve | not re-run (its notes were fixed) | — |'),
    // A reason may speak of changes, and a block may follow with no blank line.
    table('| Voice | Round 1 | Round 2 |', '| Claude | 9/10 approve | not run: no changes since round 1 |', '| Codex | 8/10 approve | skipped (only doc changes) |'),
    table('| Voice | Round 1 |', '| Codex | 9/10 approve |', '<details>', '| Check | Result |', '|---|---|', '| lint | fail |', '</details>'),
    table('| Voice | Round 1 |', '| Codex | 9/10 approve |', '### Checks', '- `gh pr diff 7 | git patch-id`'),
    // A voice asked again, in its own column, and the score's other forms.
    table('| Voice | Round 1 | Asked again |', '| Codex | 7/10 send-back | no score, APPROVE |', '| Claude | spec 9/10, standards 9.5/10: **Approve** | not asked |'),
  ]) {
    for (const body of [t, t.replaceAll('\n', '\r\n')]) {
      const g = record(r, body);
      assert.equal(g.status, 0, t + g.out);
      assert.match(g.out, /PASS {2}3\..*verdict comment for this commit/);
      assert.doesNotMatch(g.out, /no table of voices/);
    }
  }
  for (const t of ['No table here.', table('| Voice | Model |', '| Codex | gpt |')]) {
    const g = record(r, t);
    assert.equal(g.status, 0, g.out);
    assert.match(g.out, /PASS {2}3\..*no table of voices/);
  }
});

test('a verdict that is not an approval fails an APPROVE line, and is named', () => {
  const r = repo();
  const voice = (...cells) => table(`| Voice | ${cells.map((_, i) => `Round ${i + 1}`).join(' | ')} |`, '| Claude | 9/10 approve |', `| Codex | ${cells.join(' | ')} |`);
  for (const t of [
    voice('6/10 send-back, 1 blocking', '7/10, 0 blocking'), // PR #202, as first written
    voice('7/10 request changes, 0 blocking'),
    voice('7/10 approve with fixes'),
    voice('not approved'),
    voice('9/10'),
    voice('8/10 approve, 修正'),
    voice('8/10 comment'),
    voice('7/10 send-back; asked again: 9/10 approve'), // two words in one cell
    voice('9/10 approve', '7/10 send-back'),
    voice('7/10 send-back', 'not run'), // no later verdict clears it
    // A cell that names a reason and still holds a verdict gave one.
    voice('8/10 approve', 'did not run the checks, 7/10 send-back'),
    voice('8/10 approve', 'not run in full, 6/10 request changes'),
    voice('not asked again: 7/10 send-back'),
    voice('skipped the tests; send back'),
    voice('8/10 approve', 'cancelled, then answered 6/10 send-back'),
    voice('8/10 approve', 'not run: it requested changes'),
    voice('8/10 approve', 'not run: changes asked for'),
    voice('~~9/10 approve~~'),
    voice('9/10 approve?'),
    voice('9/10 approve ❌'),
    table('| Voice (provider, model) | Round 1 |', '| Codex | 7/10 send-back |'),
    '| Voice | Round 1 |\n|---|---|\nClaude\n| Codex | 7/10 send-back |', // GitHub keeps a row without pipes
    table('| **Voice** | Model | Round 1 |', '| Codex | gpt \\| high | 7/10 send-back |'),
    'Voice | Round 1\n--- | :---:\nCodex | 7/10 send-back',
  ]) {
    const g = record(r, t);
    assert.equal(g.status, 1, t + g.out);
    assert.match(g.out, /FAIL {2}3\..*Codex: "/, t);
    assert.doesNotMatch(g.out, /Claude: "/);
  }
});

test('every table headed Voice is read: a send-back in a later stage fails an APPROVE line', () => {
  const r = repo();
  const stage = (n, ...rows) => table(`| Voice | Stage ${n} |`, ...rows);
  const g = record(r, [stage(1, '| Claude | 9/10 approve |', '| Codex | 9/10 approve |'), '', 'Then the second stage:', '', stage(2, '| Codex | 6/10 send-back |')].join('\n'));
  assert.equal(g.status, 1, g.out);
  assert.match(g.out, /FAIL {2}3\..*Codex: "6\/10 send-back"/);
  const ok = record(r, [stage(1, '| Codex | 9/10 approve |'), '', stage(2, '| Codex | 9/10 approve |')].join('\n'));
  assert.equal(ok.status, 0, ok.out);
});

test('no verdict carries from one table to another: a later approval does not clear an earlier send-back', () => {
  const r = repo();
  for (const t of [
    // A fresh voice of the same provider, with the same first cell.
    [table('| Voice | Stage 1 |', '| Codex | 7/10 send-back |'), '', table('| Voice | Stage 2 |', '| Codex | 9/10 approve |')],
    // A different voice under the same row number.
    [table('| Voice | Provider, model | Stage 1 |', '| 1 | Codex, gpt-6-luna | 6/10 send-back |'), '', table('| Voice | Provider, model | Stage 2 |', '| 1 | Claude, Opus 5.5 | 9/10 approve |')],
    // The other direction: a later send-back is not hidden by an earlier approval.
    [table('| Voice | Stage 1 |', '| Codex | 9/10 approve |'), '', table('| Voice | Stage 2 |', '| Codex | 6/10 send-back |')],
  ]) {
    const g = record(r, t.join('\n'));
    assert.equal(g.status, 1, t.join('\n') + g.out);
    assert.match(g.out, /FAIL {2}3\..*(?:Codex|1): "[67]\/10 send-back"/);
  }
  // A send-back is cleared in its own row, by a later column.
  const own = record(r, table('| Voice | Round 1 | Round 2 |', '| Codex | 6/10 send-back | 9/10 approve |'));
  assert.equal(own.status, 0, own.out);
});

test('a Voice table inside a <details> or fenced block is a quotation, not the record', () => {
  const r = repo();
  const send = table('| Voice | Round 1 |', '| Codex | 6/10 send-back |');
  const ok = table('| Voice | Round 1 |', '| Codex | 9/10 approve |');
  const blocks = {
    details: (t) => `<details>\n<summary>Codex's report</summary>\n\n${t}\n\n</details>`,
    'details with attributes, upper case': (t) => `<DETAILS open>\n\n${t}\n\n</DETAILS>`,
    fence: (t) => '```\n' + t + '\n```',
    'fence with an info string': (t) => '```markdown\n' + t + '\n```',
    'tilde fence': (t) => '~~~\n' + t + '\n~~~',
    'long fence, a shorter line inside': (t) => '````\n```\n' + t + '\n````',
    'unclosed details': (t) => `<details>\n\n${t}`,
    'unclosed fence': (t) => '```\n' + t,
    'nested details': (t) => `<details>\n<details>\n\n</details>\n\n${t}\n\n</details>`,
    'details in a fence in details': (t) => `<details>\n\n\`\`\`\n</details>\n\`\`\`\n\n${t}\n\n</details>`,
  };
  for (const [name, wrap] of Object.entries(blocks)) {
    // The record's own table says send-back; the quotation says approve.
    let g = record(r, `${send}\n\n${wrap(ok)}`);
    assert.equal(g.status, 1, name + g.out);
    assert.match(g.out, /FAIL {2}3\..*Codex: "6\/10 send-back"/, name);
    // The record's own table approves; the quotation says send-back.
    g = record(r, `${ok}\n\n${wrap(send)}`);
    assert.equal(g.status, 0, name + g.out);
    assert.doesNotMatch(g.out, /no table of voices/, name);
  }
  // Only a block hides a table: one after a closed block is the record's own,
  // and a mention of `<details>` in code or prose does not open one.
  for (const t of [`${blocks.details(ok)}\n\n${send}`, `${blocks.fence(ok)}\n\n${send}`, `Quotes go in \`<details>\`.\n\n${send}`]) {
    const g = record(r, t);
    assert.equal(g.status, 1, t + g.out);
    assert.match(g.out, /FAIL {2}3\..*Codex: "6\/10 send-back"/);
  }
  // A record whose only table is in a block has no table this script can read.
  const none = record(r, blocks.details(send));
  assert.equal(none.status, 0, none.out);
  assert.match(none.out, /no table of voices/);
});

test('a mention of a block tag in code, a comment or a table cell opens and closes nothing', () => {
  const r = repo();
  const send = table('| Voice | Round 1 |', '| Codex | 6/10 send-back |');
  const ok = table('| Voice | Round 1 |', '| Codex | 9/10 approve |');
  // Outside a block: the send-back table after the mention is the record's own.
  for (const mention of [
    'Quotes go in ``<details>``.',
    'Quotes go in ````<details>````.',
    'Fixed `` ``` `` and `<details>`.',
    'A <details-menu> element.',
    'A comment <!-- <details> --> here.',
    '<!--\n<details>\n-->',
    // Where a comment, a code span and a tag meet on one line.
    '</details> <!-- start\nend -->',
    '<!--\nmulti-line\n--> </details>',
    '<!--\nfirst\n--> <!--\n<details>\n-->',
    '<!-- note ` --> and `code`',
    '<!-->',
    '<!--->',
  ]) {
    const g = record(r, `${ok}\n\n${mention}\n\n${send}`);
    assert.equal(g.status, 1, mention + g.out);
    assert.match(g.out, /FAIL {2}3\..*Codex: "6\/10 send-back"/, mention);
  }
  // Inside a block: the closing tag in a mention does not end it.
  for (const mention of ['<details> <!-- start\nend -->', '<!--\nmulti-line\n--> <details>', 'Checks ``</details>``.', 'Checked `` ``` `` and `</details>`.', '<!-- </details> -->', 'See </details-menu>.']) {
    const g = record(r, `${ok}\n\n<details>\n\n${mention}\n\n${send}\n\n</details>`);
    assert.equal(g.status, 0, mention + g.out);
  }
  // A comment that opens or closes on a line with a tag does not change what the tag does.
  for (const open of ['<details> <!-- start\nend -->', '<!--\nmulti-line\n--> <details>']) {
    const g = record(r, `${ok}\n\n${open}\n\n${send}\n\n</details>`);
    assert.equal(g.status, 0, open + g.out);
  }
  // A table row that holds a whole <details> element is still a row.
  for (const rows of [
    ['| Claude | 9/10 approve |', '| Codex (<details><summary>log</summary>ok</details>) | 6/10 send-back |'],
    ['| Claude | 9/10 approve |', '| Gemini (<details><summary>log</summary>ok</details>) | 9/10 approve |', '| Codex | 6/10 send-back |'],
  ]) {
    const g = record(r, table('| Voice | Round 1 |', ...rows));
    assert.equal(g.status, 1, rows.join('\n') + g.out);
    assert.match(g.out, /FAIL {2}3\..*Codex.*: "6\/10 send-back"/);
  }
});

// Text GitHub shows literally opens no block (issue #256). In each of these an
// approving table comes first, then the literal text, then a send-back table.
function literal(r, text) {
  const [ok, send] = ['9/10 approve', '6/10 send-back'].map((v) => table('| Voice | Round 1 |', `| Codex | ${v} |`));
  const g = record(r, `${ok}\n\n${text}\n\n${send}`);
  assert.equal(g.status, 1, text + g.out);
  assert.match(g.out, /FAIL {2}3\..*Codex: "6\/10 send-back"/, text);
}
// And here the send-back table is inside what `wrap` makes of it: not read.
function hidden(r, wrap) {
  const [ok, send] = ['9/10 approve', '6/10 send-back'].map((v) => table('| Voice | Round 1 |', `| Codex | ${v} |`));
  const text = wrap(send);
  const g = record(r, `${ok}\n\n${text}`);
  assert.equal(g.status, 0, text + g.out);
  assert.doesNotMatch(g.out, /no table of voices/, text);
}

test('a backslash-escaped tag or comment opener opens nothing', () => {
  const r = repo();
  for (const text of ['Quotes go in \\<details> blocks.', '\\<details>', 'A \\<!-- opener, closed -\\-> never.', 'Three: \\\\\\<details>']) literal(r, text);
  // An escaped closer still closes: the script reads more, never less. A
  // details or summary tag at the start of a line makes the lines up to the
  // next blank one raw HTML too, a fence among them included.
  for (const text of ['<details>\n\nIt ends with \\</details> here.', '<details>\nIt ends with \\</details>', '<details>\n```\n```\n\\</details>', '<details>\n\n<div>\n\\</details>']) literal(r, text);
  hidden(r, (t) => `<summary>s</summary>\nmore \\<details>\n\n${t}`);
  // An escaped backslash leaves the tag after it a tag, and raw HTML knows no escapes.
  for (const open of ['Two: \\\\<details>', '<summary>C:\\<details></summary>', '<details>\n```\n```\n\\<details>\n</details>']) hidden(r, (t) => `${open}\n\n${t}`);
  // A backtick after a backslash still opens a code span, as before: a closer
  // after it stays where the script read it.
  literal(r, '> <details>\n\\` x ` </details> `');
});

test('a comment opener in mid-sentence with no closer on its line is text', () => {
  const r = repo();
  for (const text of ['**Approve.** The script took <!-- as an opener.', 'Text <!-- here\nand no closer.', '> quoted <!-- opener']) literal(r, text);
  // A closer on the line makes it a comment; so does a line that is raw HTML,
  // also after a fence in it.
  literal(r, 'Text <!-- <details> --> here.');
  literal(r, '<!-- a --> <!--\n<details>\n-->');
  literal(r, '<details>\n```\n```\n</details> <!--\n<details>\n-->');
  for (const open of ['<!--', '  <!-- note', '<!-- a --> <!--', '<!--\nfirst\n--> <!--']) hidden(r, (t) => `${open}\n\n${t}\n\n-->`);
});

test('a fence inside a blockquote is a fence, and ends with the quote', () => {
  const r = repo();
  for (const text of [
    '> ```\n> <details>\n> ```',
    '> ```html\n> <!--\n> ```',
    '> > ~~~\n> > <details>\n> > ~~~',
    '>```\n>\n><details>\n>```',
    // Unclosed: the fence ends where the quote does, at a line with fewer markers.
    '> ```\n> code',
    '> > ```\n> > code\n> done',
    // A closer in it still closes, and in raw HTML the quoted fence is no fence.
    '<details>\n\n> ```\n> </details>\n> ```',
    '<details>\n> ```\n> </details>',
  ]) literal(r, text);
  // A line with fewer markers is read as itself, and a quote marker inside an
  // unquoted fence closes nothing.
  hidden(r, (t) => `> \`\`\`\n<details>\n\n${t}`);
  hidden(r, (t) => `\`\`\`\n> \`\`\`\n\n${t}\n\`\`\``);
});

test('an indented code block is read as text: its tables and its tags', () => {
  const r = repo();
  // The skip proved unsafe (issue #256), so the script reads these as before.
  for (const text of [
    '<details>\n```\n```\n# h\n    </details>',
    '<details>\n```\n```\n---\n    </details>',
    '<details>\n```\n```\n>     </details>',
    '<details>\n>     </details>',
    '<details>\n\n    </details>',
  ]) literal(r, text);
  hidden(r, (t) => `Code:\n\n    <details>\n\n${t}`);
  const [ok, send] = ['9/10 approve', '6/10 send-back'].map((v) => table('| Voice | Round 1 |', `| Codex | ${v} |`));
  const g = record(r, `${ok}\n\n${send.replace(/^/gm, '    ')}`);
  assert.equal(g.status, 1, g.out);
  assert.match(g.out, /FAIL {2}3\..*Codex: "6\/10 send-back"/);
});

test('a comment that starts a list item or a quoted item is a comment: a tag or fence in it hides nothing later', () => {
  const r = repo();
  // Each opener below starts an HTML comment on GitHub. The tag or fence
  // inside it is comment text, so the table after the closer is shown.
  for (const open of ['- <!-- note', '* <!--', '+ <!-- a', '1. <!-- note', '1) <!--', '  - <!-- note', '   - <!--', '-\t<!-- a', '- - <!-- note', '> - <!-- note', '- > <!-- note', '> 1. <!--', '   1.   <!-- n'])
    for (const inside of ['<details>', '```', '~~~', '<details>\n```']) literal(r, `${open}\n${inside}\n-->`);
  // Spaces and tabs are read in columns, a tab to the next stop of 4: each of
  // these leads to the item's content, so it is a comment too.
  for (const open of ['- \t<!-- n', '-\t <!--', '* \t<!--', '1. \t<!--', '   -\t<!-- n', '> \t- <!--', '   >\t<!--', '>\t>\t<!--'])
    for (const inside of ['<details>', '```']) literal(r, `${open}\n${inside}\n-->`);
  // A nested item two or three spaces in, after its parent, is the same.
  for (const nested of ['- a\n  - <!-- n', '1. a\n   1. <!-- n', '- a\n\n   - <!-- n'])
    for (const inside of ['<details>', '```']) literal(r, `${nested}\n${inside}\n-->`);
  // Four columns before the first marker, five or more after an item marker,
  // or after `>` and its own column four more, are indented code: plain text,
  // whatever came before.
  for (const text of ['\t- <!-- note', '    - <!--', '    > <!--', '-     <!--', '\t1. <!-- x', '- \t\t<!--', '   -\t <!--', '>\t  <!--', '\t- <!-- note\n<details>\n</details>']) literal(r, text);
  for (const code of ['\t- <!-- note', '    - <!--', '    > - <!--', '      1. <!--']) literal(r, `# h\n\n${code}\n<details>\n</details>`);
  for (const text of ['> - item\n\n    - <!-- note', '- item\n\n>     - <!-- note', '- a\n\n      - <!-- note', '- a\n\n\t\t- <!-- note',
    '-\t\t<!-- note', '- a\n\n text\n\n    - <!-- note', '<!--\n- item\n -->\n\n    - <!-- note']) literal(r, text);
  // A numbered item that does not start at 1 cannot interrupt a paragraph:
  // after a line of text it is part of the paragraph, and `<!--` is text.
  for (const text of ['Some text\n2. <!-- note', 'Some text\n12) <!--', 'Some text\n0. <!-- note', '> Some text\n> 2. <!--']) literal(r, text);
  // After an item marker, or a quote marker, a numbered item starts a new container.
  for (const open of ['- 2. <!-- note', '1. 12) <!-- note', '- > 3. <!--', 'Some text\n1. <!-- note', 'Some text\n- <!-- note'])
    for (const inside of ['<details>', '```']) literal(r, `${open}\n${inside}\n-->`);
  // The same comment, as a comment, still hides what it holds.
  for (const open of ['- <!--', '1. <!-- note', '> - <!--']) hidden(r, (t) => `${open}\n\n${t}\n\n-->`);
});

// The record reader of gate.mjs, taken from its source once: the script runs
// when it is imported. Every line before `function local(` only defines.
function reader() {
  const src = fs.readFileSync(GATE, 'utf8');
  const defs = src.slice(0, src.indexOf('\nfunction local(')).replace(/^#!.*|^import .*$/gm, '');
  return new Function(`${defs}\nreturn notApproving;`)();
}

test('whitespace after a list or quote marker is read in columns, as CommonMark reads it', () => {
  const notApproving = reader();
  const table = (v) => `| Voice | Round 1 |\n|---|---|\n| Codex | ${v} |`;
  const reads = (text) => (notApproving(`${table('9/10 approve')}\n\n${text}\n\n${table('6/10 send-back')}`) || []).some((f) => f.includes('6/10 send-back'));
  // Every run of one to six spaces and tabs.
  const runs = [''];
  for (let n = 0; n < 6; n++) runs.push(...runs.filter((w) => w.length === n).flatMap((w) => [w + ' ', w + '\t']));
  runs.shift();
  // How many columns `ws` fills after `before`, a tab going to the next stop of 4.
  const width = (before, ws) => [...ws].reduce((c, ch) => (ch === '\t' ? c + 4 - (c % 4) : c + 1), before.length) - before.length;
  // After an item marker one to four columns lead to its content, after `>` its
  // own column and up to three more. A first numbered item is `1.` or `1)` only.
  const content = (before, ws) => width(before, ws) <= 4;
  const lines = [];
  for (const indent of ['', ' ', '  ', '   '])
    for (const ws of runs) {
      for (const marks of ['-', '*', '+', '1.', '1)', '12)', '>', '- -', '- >', '> -', '1. >', '> 1.', '- 1.', '> >']) {
        const before = indent + marks;
        lines.push([before + ws + '<!--', content(before, ws) && !marks.startsWith('12)')]);
      }
      for (const [a, b] of [['-', '-'], ['-', '>'], ['>', '-'], ['1.', '>'], ['>', '>'], ['>', '1.']])
        lines.push([indent + a + ws + b + ' <!--', content(indent + a, ws)]);
    }
  let comments = 0;
  for (const [line, comment] of lines) {
    if (comment) {
      // A comment: the tag or fence in it hides nothing after its closer.
      comments++;
      for (const inside of ['<details>', '```']) assert.ok(reads(`${line} note\n${inside}\n-->`), JSON.stringify(line));
    } else {
      // Indented code, or text: `<!--` opens nothing, and the tag after it opens.
      assert.ok(reads(`${line} note`), JSON.stringify(line));
      assert.ok(!reads(`${line} note\n<details>\n-->`), JSON.stringify(line));
    }
  }
  assert.equal(lines.length, 10080);
  assert.equal(comments, 684);
  // Long lines of spaces, tabs and markers are read in a few milliseconds.
  for (const s of [' ', '\t', '- ', '-\t', '> ', '- \t'].map((u) => u.repeat(Math.ceil(65000 / u.length)))) {
    const t = performance.now();
    notApproving(`${s}\n${s}<!--\n${s}`);
    assert.ok(performance.now() - t < 500, JSON.stringify(s.slice(0, 3)));
  }
});

test('a GitHub approval does not hide a false APPROVE line; an honest send-back beside one is as before', () => {
  const r = repo();
  const view = { reviews: [{ state: 'APPROVED', author: { login: 'other' }, commit: { oid: r.reviewed } }] };
  const t = table('| Voice | Round 1 |', '| Codex | 7/10 send-back |');
  let g = record(r, t, { view });
  assert.equal(g.status, 1, g.out);
  assert.match(g.out, /FAIL {2}3\..*Codex: "7\/10 send-back"/);
  g = record(r, t, { view, kind: 'SEND-BACK' });
  assert.equal(g.status, 0, g.out);
});
