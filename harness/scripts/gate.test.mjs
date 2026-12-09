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
// with this repository's commits, no required checks, and the PR's diff, and
// `api` with the text and the rendered HTML of the comment asked for.
const COMMENT = 'https://github.com/octo/demo/pull/7#issuecomment-';
const para = (html) => `<p dir="auto">${html}</p>`;
const comments = (...list) => list.map(({ body, html = para(body.match(/^Factory-Review:.*$/m)[0]) }, i) => ({ authorAssociation: 'OWNER', url: `${COMMENT}${i + 1}`, body, body_html: html }));
function stubGh(r, head, url = 'https://github.com/octo/demo/pull/7') {
  const bin = tempDir('gate-bin-');
  const view = {
    number: 7, url, isDraft: false, state: 'OPEN',
    author: { login: 'octo' }, headRefOid: head, baseRefOid: r.at('rev-parse', 'main'), baseRefName: 'main',
    mergeable: 'MERGEABLE', mergeStateStatus: 'CLEAN', reviewDecision: '', reviews: [], latestReviews: [],
    statusCheckRollup: [], comments: comments({ body: `Looks right.\n\n${r.approve}` }),
  };
  fs.writeFileSync(path.join(bin, 'view.json'), JSON.stringify(view));
  fs.writeFileSync(path.join(bin, 'diff'), r.at('diff', r.at('merge-base', 'main', 'pr'), 'pr') + '\n');
  fs.writeFileSync(path.join(bin, 'gh'), `#!/usr/bin/env node
const fs = require('fs'), path = require('path');
const [, , a, b] = process.argv, dir = __dirname;
const api = () => {
  const args = process.argv.slice(3).join(' ');
  const id = /^--hostname github\\.com -H Accept: application\\/vnd\\.github\\.full\\+json repos\\/octo\\/demo\\/issues\\/comments\\/(\\d+)$/.exec(args);
  const c = id && JSON.parse(fs.readFileSync(path.join(dir, 'view.json'))).comments[id[1] - 1];
  if (!c) process.exit(1);
  fs.writeSync(1, JSON.stringify({ body: c.body, body_html: c.body_html }));
};
if (a === 'pr' && b === 'view') fs.writeSync(1, fs.readFileSync(path.join(dir, 'view.json')));
else if (a === 'pr' && b === 'checks') fs.writeSync(1, '[]');
else if (a === 'pr' && b === 'diff') fs.writeSync(1, fs.readFileSync(path.join(dir, 'diff')));
else if (a === 'api') api();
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

// The verdict comment as skills/factory-ship/pr-text.md shows it: the result first,
// the evidence collapsed, the verdict line last and outside every block. The
// example is read from that file, so it cannot drift from what the gate reads.
const FIXTURES = JSON.parse(fs.readFileSync(path.join(ROOT, 'harness', 'scripts', 'gate.fixtures.json'), 'utf8'));
// A saved page, its stand-in verdict line filled with the record's own.
const saved = (name, r) => FIXTURES[name].html.replaceAll('Factory-Review: APPROVE HEAD patch ID', r.approve);
const SHAPES = fs.readFileSync(path.join(ROOT, 'skills', 'factory-ship', 'pr-text.md'), 'utf8');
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
  const post = (...bodies) => {
    const view = JSON.parse(fs.readFileSync(file, 'utf8'));
    view.comments = comments(...bodies.map((body) => ({ body, html: saved('the example in pr-text.md', r) })));
    fs.writeFileSync(file, JSON.stringify(view));
    return gate(r, ['7'], env);
  };
  let g = post(approve);
  assert.equal(g.status, 0, g.out);
  assert.match(g.out, /PASS {2}3\..*verdict comment for this commit/);
  // CRLF line ends, as a comment edited in the browser has them.
  g = post(approve.replaceAll('\n', '\r\n'));
  assert.equal(g.status, 0, g.out);
  // A later send-back in the same shape wins. A gate comment after it, with
  // the script's output collapsed, is not read as a verdict.
  const sendBack = verdictComment('SEND-BACK', r.reviewed, patch);
  const gateComment = `**Gate not met:** condition 3.\n\n<details>\n<summary>Gate output</summary>\n\n\`\`\`\n  FAIL  3. independent approval of this commit: last verdict is APPROVE\n\`\`\`\n\n</details>`;
  g = post(approve, sendBack, gateComment);
  assert.equal(g.status, 1, g.out);
  assert.match(g.out, /FAIL {2}3\..*last verdict is SEND-BACK/);
});

// The record's table of voices. A verdict under an APPROVE line that is not an
// approval fails condition 3 (docs/decisions/gh-209.md). The gate reads the
// HTML GitHub renders for the comment (docs/decisions/gh-263.md). `record` is
// the gate's answer to a PR whose one comment renders as this HTML.
function record(r, html, { kind = 'APPROVE', view = {}, comment = {}, line = para(r.approve) } = {}) {
  const env = stubGh(r, r.reviewed);
  const file = path.join(env.PATH.split(path.delimiter)[0], 'view.json');
  const [posted] = comments({ body: `**Approve.**\n\n${r.approve.replace('APPROVE', kind)}`, html: `${html}\n${line}` });
  fs.writeFileSync(file, JSON.stringify({ ...JSON.parse(fs.readFileSync(file, 'utf8')), comments: [{ ...posted, ...comment }], ...view }));
  return gate(r, ['7'], env);
}
// A table in the shape GitHub renders one. A cell is HTML.
const row = (tag, cells) => `<tr>\n${cells.map((c) => `<${tag}>${c}</${tag}>`).join('\n')}\n</tr>`;
const table = (head, ...rows) => `<markdown-accessiblity-table><table role="table">\n<thead>\n${row('th', head)}\n</thead>\n<tbody>\n${rows.map((c) => row('td', c)).join('\n')}\n</tbody>\n</table></markdown-accessiblity-table>\n`;
const one = (verdict) => table(['Voice', 'Round 1'], ['Codex', verdict]);
const passes = (g, why) => {
  assert.equal(g.status, 0, why + g.out);
  assert.match(g.out, /PASS {2}3\..*verdict comment for this commit/, why);
};
const fails = (g, why, said = /Codex: "6\/10 send-back"/) => {
  assert.equal(g.status, 1, why + g.out);
  assert.match(g.out, /FAIL {2}3\./, why);
  assert.match(g.out, said, why);
};

test('a record whose voices all approve passes', () => {
  const r = repo();
  for (const t of [
    // PR #222: a check of the fix by one voice.
    table(['Voice', 'Round 1 (87c8b26)', 'Check of the fix (5afea18), not a round'],
      ['Codex, gpt-6-luna at high', '8/10 approve', '8/10 approve'],
      ['Antigravity, gemini-4-neon at high', '9/10 approve', 'not run'],
      ['Claude, Opus 5.5, fresh session', '8/10 approve', 'not run']),
    // PRs #219, #220 and #221: a provider column, a skipped voice, a cleared send-back.
    table(['Voice', 'Provider, model', 'Round 1'], ['1', 'Codex, gpt-6-luna', '9/10, approve'], ['2', 'Cursor, grok-4.7', 'skipped (failed to start)']),
    table(['Voice', 'Round 1', 'Check 1', 'Check 2'], ['Codex', '7/10 send-back', '9/10 approve', '10/10 approve'], ['Claude', '7/10 approve', 'not asked', 'not run again: the diff did not change'], ['Antigravity', '8/10 approve', 'not re-run (its notes were fixed)', '—']),
    // A reason may speak of changes.
    table(['Voice', 'Round 1', 'Round 2'], ['Claude', '9/10 approve', 'not run: no changes since round 1'], ['Codex', '8/10 approve', 'skipped (only doc changes)']),
    // A voice asked again, in its own column, and the score's other forms.
    table(['Voice', 'Round 1', 'Asked again'], ['Codex', '7/10 send-back', 'no score, APPROVE'], ['Claude', 'spec 9/10, standards 9.5/10: <strong>Approve</strong>', 'not asked']),
  ]) {
    const g = record(r, t);
    passes(g, t);
    assert.doesNotMatch(g.out, /no table of voices/);
  }
  for (const t of ['<p dir="auto">No table here.</p>', table(['Voice', 'Model'], ['Codex', 'gpt']), table(['Check', 'Result'], ['lint', 'fail'])]) {
    const g = record(r, t);
    passes(g, t);
    assert.match(g.out, /PASS {2}3\..*no table of voices/);
  }
});

test('a verdict that is not an approval fails an APPROVE line, and is named', () => {
  const r = repo();
  const voice = (...cells) => table(['Voice', ...cells.map((_, i) => `Round ${i + 1}`)], ['Claude', '9/10 approve'], ['Codex', ...cells]);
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
    voice('<del>9/10 approve</del>'),
    voice('<s>9/10</s> approve'),
    voice('9/10 approve?'),
    voice('9/10 approve*'),
    voice('9/10 approve ❌'),
    voice('9/10 approve<br>send-back'),
    voice('9/10 approve <a href="x"><img src="x" alt="no"></a>'),
    voice('9/10 approve &lt;not&gt;'),
    voice('9/10 approve <details><summary>but</summary>send-back</details>'),
    table(['Voice (provider, model)', 'Round 1'], ['Codex', '7/10 send-back']),
    table(['<strong>Voice</strong>', 'Model', 'Round 1'], ['Codex', 'gpt | high', '7/10 send-back']),
    // A raw HTML table shows a cell past its head, and may have no <thead>.
    table(['Voice', 'Round 1'], ['Codex', '9/10 approve', '7/10 send-back']),
    `<table>\n<tbody>\n${row('td', ['Voice', 'Round 1'])}\n${row('td', ['Codex', '7/10 send-back'])}\n</tbody>\n</table>`,
  ]) {
    const g = record(r, t);
    fails(g, t, /Codex: "/);
    assert.doesNotMatch(g.out, /Claude: "/);
  }
  // Merged cells move the columns, so the script does not guess at them.
  const merged = table(['Voice', 'Round 1'], ['Codex', '9/10 approve']).replace('<td>Codex', '<td rowspan="2">Codex');
  fails(record(r, merged), merged, /merged cells/);
});

test('each table and each row is judged alone', () => {
  const r = repo();
  const stage = (n, verdict) => table(['Voice', `Stage ${n}`], ['Codex', verdict]);
  for (const t of [stage(1, '9/10 approve') + stage(2, '6/10 send-back'), stage(1, '6/10 send-back') + '<p>Then:</p>' + stage(2, '9/10 approve')]) fails(record(r, t), t);
  passes(record(r, stage(1, '9/10 approve') + stage(2, '9/10 approve')), 'two stages');
  // A send-back is cleared in its own row, by a later column.
  passes(record(r, table(['Voice', 'Round 1', 'Round 2'], ['Codex', '6/10 send-back', '9/10 approve'])), 'own row');
});

// Synthetic records and the HTML GitHub rendered for them, saved in
// gate.fixtures.json, so no test calls the network. To add one, render its
// text once: `gh api markdown -f mode=gfm -f context=<owner>/<repo> -f text=…`.
// Where a record has a send-back table, an approving table comes before it,
// and a verdict line ends every record.
const page = (name) => {
  const r = repo();
  return record(r, saved(name, r), { line: '' });
};
const names = (start) => Object.keys(FIXTURES).filter((n) => n.startsWith(start));
// GitHub shows nothing after these, the verdict line included, or shows that
// line only inside a collapsed or code block.
const NO_LINE = [
  '261 an unclosed comment in a list item', '261 an unclosed comment in a quote', '261 a details left open in a quote after a list marker',
  '258 round 2, a task item', 'in an unclosed details', 'in an unclosed fence', 'in an unclosed comment',
];
const HIDDEN = ['in details', 'in a fence', 'in a comment', 'in a pre element', 'in indented code'];
const SHOWN = [...names('261 '), ...names('258 '), ...names('256 '), 'a bare code tag mid-sentence', 'in a quote'].filter((n) => !NO_LINE.includes(n));

test('every saved record is judged by one of these tests', () => {
  assert.deepEqual([...SHOWN, ...NO_LINE, ...HIDDEN, 'cells', 'the example in pr-text.md'].sort(), Object.keys(FIXTURES).sort());
  assert.equal(SHOWN.length, 35);
});

test('a table GitHub shows is read, whatever markdown comes before it (#261, #258, #256)', () => {
  for (const name of SHOWN) fails(page(name), name);
});

test('a table inside <details>, a code block or a comment is not read', () => {
  for (const name of HIDDEN) {
    const g = page(name);
    passes(g, name);
    assert.doesNotMatch(g.out, /no table of voices/, name);
  }
});

test('a record whose verdict line GitHub does not show in the open fails closed', () => {
  for (const name of NO_LINE) fails(page(name), name, /could not be read as GitHub renders it.*does not show the APPROVE line/);
});

test('the page must show the very line the gate counts', () => {
  const r = repo();
  const ok = one('9/10 approve');
  const [, sha, patch] = r.approve.match(/APPROVE (\w+) patch (\w+)/);
  // GitHub links a commit id and shows seven characters of it.
  passes(record(r, ok, { line: para(`Factory-Review: APPROVE <a class="commit-link" href="x"><tt>${sha.slice(0, 7)}</tt></a> patch ${patch}`) }), 'linked');
  for (const line of [
    // Prose that only mentions the line, with the line itself gone or quoted.
    para('<code>Factory-Review: APPROVE</code> comes below.'),
    `${para('<code>Factory-Review: APPROVE</code> comes later.')}\n<pre><code>${r.approve}\n</code></pre>`,
    // Another commit's line, another patch's, and one not at the start of a line.
    para(r.approve.replace(sha, 'f'.repeat(40))),
    para(r.approve.replace(patch, 'f'.repeat(40))),
    para(`Round 1: ${r.approve}`),
  ]) fails(record(r, ok, { line }), line, /does not show the APPROVE line/);
});

test('a cell is read as GitHub shows it', () => {
  const g = page('cells');
  assert.equal(g.status, 1, g.out);
  const named = [...g.out.matchAll(/(?:: |; )([a-z ]+): "/g)].map((m) => m[1]);
  assert.deepEqual(named, ['escaped pipe', 'struck', 'shortcode', 'picture'], g.out);
});

test('a record that cannot be read as GitHub renders it fails, with the reason', () => {
  const r = repo();
  const ok = one('9/10 approve');
  const view = { reviews: [{ state: 'APPROVED', author: { login: 'other' }, commit: { oid: r.reviewed } }] };
  for (const [why, options] of [
    // The API call fails: the stub knows no comment 9.
    [/GitHub did not return it/, { comment: { url: `${COMMENT}9` } }],
    [/no address this script can read/, { comment: { url: '' } }],
    [/returned no rendered HTML/, { comment: { body_html: undefined } }],
    [/returned no rendered HTML/, { comment: { body_html: '' } }],
    [/could not be read: an unclosed <table>/, { comment: { body_html: '<p></p><table>' } }],
    [/could not be read: an end tag <\/div>/, { comment: { body_html: '<p></p></div>' } }],
    [/could not be read: a `<` that is no tag/, { comment: { body_html: '<p></p><table' } }],
  ]) {
    // No approval on GitHub hides it.
    for (const extra of [{}, { view }]) fails(record(r, ok, { ...options, ...extra }), String(why), why);
  }
  // The comment was edited between the two reads: `api` answers with other text.
  const env = stubGh(r, r.reviewed);
  const stub = path.join(env.PATH.split(path.delimiter)[0], 'gh');
  fs.writeFileSync(stub, fs.readFileSync(stub, 'utf8').replace('body: c.body,', "body: c.body + ' edited',"));
  fails(gate(r, ['7'], env), 'edited', /changed while the gate ran/);
  // Only an APPROVE line is checked against its table.
  const g = record(r, ok, { view, kind: 'SEND-BACK', comment: { url: '' } });
  assert.equal(g.status, 0, g.out);
});

test('a GitHub approval does not hide a false APPROVE line; an honest send-back beside one is as before', () => {
  const r = repo();
  const view = { reviews: [{ state: 'APPROVED', author: { login: 'other' }, commit: { oid: r.reviewed } }] };
  fails(record(r, one('7/10 send-back'), { view }), 'approved on GitHub', /Codex: "7\/10 send-back"/);
  const g = record(r, one('7/10 send-back'), { view, kind: 'SEND-BACK' });
  assert.equal(g.status, 0, g.out);
});
