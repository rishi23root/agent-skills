#!/usr/bin/env node
// Checks the parts of the merge gate that can be read from a PR's real state.
// See skills/ship/SKILL.md. Needs the GitHub CLI (`gh`), run inside the repo.
//
//   node harness/scripts/gate.mjs <PR number or URL>
//   node harness/scripts/gate.mjs --local <base> <head> '<Factory-Review line>'
//
// The second form checks only condition 3, on commits already in this
// repository: does that verdict still cover <head>, now that the base is at
// <base>? It reads the patch id from `git diff` against the merge base. The
// tests use it, and anyone can use it before a push.
//
// Exit code 0: every checked condition holds. 1: at least one does not.
// 2: the PR could not be read. It never merges anything, and writes nothing
// but git objects and FETCH_HEAD: it fetches the PR's head and base when they
// are missing here, and `git merge-tree` stores the merges it redoes.
import { spawnSync } from 'node:child_process';

const BIG = 256 * 1024 * 1024;
// Git never prompts for a login here: a fetch that needs one fails instead.
const run = (cmd, a, input) => spawnSync(cmd, a, { encoding: 'utf8', maxBuffer: BIG, input, env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } });
const git = (...a) => run('git', a);
const lines = (s) => (s || '').split('\n').filter(Boolean);
const paths = (s) => (s || '').split('\0').filter(Boolean); // from -z output: names unquoted
const short = (sha) => (sha || '').slice(0, 10);
const VERDICT = /^Factory-Review:\s*(APPROVE|SEND-BACK|COMMENT)\s+([0-9a-f]{7,40})(?:\s+patch\s+([0-9a-f]{40,64}))?\s*$/m;
const patchId = (diff) => (run('git', ['patch-id', '--stable'], diff).stdout || '').split(/\s+/)[0];
const commit = (ref) => { const r = git('rev-parse', '--verify', '--quiet', `${ref}^{commit}`); return r.status === 0 ? r.stdout.trim() : ''; };
const isAncestor = (a, b) => git('merge-base', '--is-ancestor', a, b).status === 0;

// What happened on the branch since the reviewed commit. A verdict covers the
// PR's own change. A merge of the base that git resolves alone leaves that
// change as it was, even when the patch id moves because the base edited
// lines next to it. So the verdict stands when every commit since the
// reviewed one is a merge of the base that git redoes to the same tree. A
// file git could not merge alone, or that differs from git's own result, was
// resolved (or edited) by hand: the verdict is void for those files only. A
// conflicted file counts even when its resolution matches git's tree: in a
// modify/delete or binary conflict git's tree already holds one side.
// Anything else (a new commit, a merge of another branch, a rebase) changes
// the patch, and only an unchanged patch id keeps the verdict then.
function sinceVerdict(reviewed, head, base) {
  const v = commit(reviewed);
  if (!v) return { kind: 'unknown', why: `the reviewed commit ${short(reviewed)} is not in this repository` };
  if (!isAncestor(v, head)) return { kind: 'unknown', why: `the reviewed commit ${short(v)} is no longer on the branch (rebased)` };
  // The branch's own line: each catch-up merge has the branch as its first
  // parent and the base as its second. The base's commits are not walked.
  const r = git('rev-list', '--first-parent', '--parents', head, `^${v}`);
  if (r.status !== 0) return { kind: 'unknown', why: 'git could not list the commits since the review' };
  const merges = [];
  const hand = new Set();
  for (const [sha, ...parents] of lines(r.stdout).map((l) => l.split(' '))) {
    if (parents.length !== 2) return { kind: 'changed', why: `commit ${short(sha)} since the review is not a catch-up merge` };
    if (!isAncestor(parents[1], base)) return { kind: 'changed', why: `merge ${short(sha)} does not have the base as its second parent` };
    const redo = git('merge-tree', '--write-tree', '--no-messages', '--name-only', '-z', ...parents);
    const [tree, ...conflicted] = paths(redo.stdout);
    if (![0, 1].includes(redo.status) || !tree) return { kind: 'unknown', why: `git could not redo merge ${short(sha)}` };
    const differs = paths(git('diff', '--name-only', '-z', '--no-renames', tree, `${sha}^{tree}`).stdout);
    [...conflicted, ...differs].forEach((f) => hand.add(f));
    merges.push(short(sha));
  }
  if (hand.size) return { kind: 'hand', files: [...hand].sort(), merges };
  return { kind: 'clean', merges };
}

// Condition 3 for a verdict line. `patchNow` gives the head's patch id.
// `head` is a commit; `getBase` gives { base } once the head and base are in
// this repository, or { why } when they cannot be.
function judge(last, { head, getBase, patchNow }) {
  if (!last) return { ok: false, detail: 'no approval for the head commit' };
  const [, kind, reviewed, patch] = last;
  const was = `last verdict is ${kind} for ${short(reviewed)}, head is ${short(head)}`;
  if (kind !== 'APPROVE') return { ok: false, detail: was };
  if (head.startsWith(reviewed)) return { ok: true, detail: 'verdict comment for this commit' };
  const id = patch ? patchNow() : '';
  if (patch && id === patch) return { ok: true, detail: `verdict was for ${short(reviewed)}; the head moved but the patch id is unchanged` };
  const { base, why } = getBase();
  const s = base ? sinceVerdict(reviewed, head, base) : { kind: 'unknown', why };
  if (s.kind === 'clean') return { ok: true, detail: `verdict was for ${short(reviewed)}; since then only catch-up merges git resolved alone (${s.merges.join(', ')})` };
  if (s.kind === 'hand') return { ok: false, detail: `verdict was for ${short(reviewed)}; catch-up merge ${s.merges.join(', ')} resolved ${s.files.length} file(s) by hand: ${s.files.join(', ')}. A recheck of those files only is due (skills/review/recheck.md)` };
  const pid = !patch ? 'the verdict has no patch id' : id ? 'the patch id differs' : 'the current patch id could not be computed';
  return { ok: false, detail: `${was}: ${s.why}, and ${pid}` };
}

// The record's tables of voices, read from the HTML GitHub renders for the
// comment, so the script sees what the page shows (docs/decisions/gh-263.md).
// It reads every table headed `Voice` outside a <details> and a <pre> element,
// which every code block is; GitHub has already dropped HTML comments.
// skills/review/verdict.md shapes the table: one row per voice, then one column
// per round, oldest first; a provider or model column is not a round. Each
// table is judged alone and each row alone: a row's verdict is the last cell
// that says the voice gave one (a cell that says it did not run, and why, gave
// none, unless a score or a send-back is in it too), and only a score and
// `approve` make an approval. Nothing carries from one row or table to another.
const NO_VERDICT = /^(?:[-—–]?$|(?:not (?:re-?)?run|not asked|did not (?:run|start)|skipped|cancell?ed)(?: again)?\s*(?:$|[:;,.(—–-])(?!.*(?:\/10|sen[dt][- ]?back|request\w* changes|changes (?:requested|asked|needed))))/i;
const APPROVED = /^approved?$/i;
const SCORE = /\b(?:no score|spec|standards|and)\b|[\d\s.,;:·/()"'“”–—-]/gi;
// A comment, or a start or end tag with its attributes.
const TOKEN = /<!--[\s\S]*?-->|<(\/?)([a-z][\w-]*)((?:\s+[^\s"'<>/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'<>=`]+))?)*)\s*(\/?)>/gi;
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const decode = (s) => s.replace(/&(?:#(\d+)|#x([0-9a-f]+)|(amp|lt|gt|quot|apos|nbsp));/gi,
  (_, dec, hex, name) => (name ? ENTITIES[name.toLowerCase()] : String.fromCodePoint(dec ? Number(dec) : parseInt(hex, 16))));
// GitHub writes body_html from a parsed page, so its tags pair up. HTML whose
// tags do not is not that page, and reading it throws.
function parse(html) {
  const root = { tag: '', kids: [] };
  const open = [root];
  const text = (s) => {
    if (s.includes('<')) throw new Error('a `<` that is no tag');
    if (s) open.at(-1).kids.push(decode(s));
  };
  let at = 0;
  for (const m of html.matchAll(TOKEN)) {
    text(html.slice(at, m.index));
    at = m.index + m[0].length;
    const [, end, name, attrs, selfClosed] = m;
    if (!name) continue; // a comment
    const tag = name.toLowerCase();
    if (end) {
      if (open.pop().tag !== tag) throw new Error(`an end tag </${tag}> with no start`);
    } else {
      const node = { tag, attrs, kids: [] };
      open.at(-1).kids.push(node);
      if (!VOID.has(tag) && !selfClosed) open.push(node);
    }
  }
  text(html.slice(at));
  if (open.length !== 1) throw new Error(`an unclosed <${open.at(-1).tag}>`);
  return root;
}
const QUOTING = ['details', 'pre']; // what these hold is quoted, not said
const elements = (node) => node.kids.filter((k) => typeof k !== 'string');
const tables = (node) => elements(node).filter((k) => !QUOTING.includes(k.tag))
  .flatMap((k) => [...(k.tag === 'table' ? [k] : []), ...tables(k)]);
const rowsOf = (node) => elements(node).flatMap((k) => (k.tag === 'tr' ? [k] : k.tag === 'table' ? [] : rowsOf(k)));
const outside = (node) => (typeof node === 'string' ? node : QUOTING.includes(node.tag) ? '' : node.kids.map(outside).join(''));
// A cell's text as the page shows it. Struck-through text and a picture stay
// marked, so neither passes as part of an approval.
const textOf = (node) => {
  if (typeof node === 'string') return node;
  if (node.tag === 'br') return ' ';
  if (node.tag === 'img') return '[image]';
  const inner = node.kids.map(textOf).join('');
  return ['del', 's', 'strike'].includes(node.tag) ? `~~${inner}~~` : inner;
};
// Returns each row whose verdict is no approval, or null when it reads no
// verdict. Throws when the page cannot be read: also when it does not show, in
// the open, the APPROVE line the gate counts (`counted`, its VERDICT match),
// because something above it then hides or quotes part of the record, and a
// table may be in that part. GitHub shortens a commit id it links.
function notApproving(html, [, , reviewed, patch]) {
  const page = parse(html);
  const shown = [...outside(page).matchAll(new RegExp(VERDICT, 'gm'))];
  if (!shown.some(([, kind, sha, id]) => kind === 'APPROVE' && reviewed.startsWith(sha) && id === patch)) {
    throw new Error('the page does not show the APPROVE line outside a <details> or code block');
  }
  const failed = [];
  let read = 0;
  for (const table of tables(page)) {
    const cells = rowsOf(table).map((tr) => elements(tr).filter((c) => c.tag === 'th' || c.tag === 'td'));
    const [head = [], ...rows] = cells.map((row) => row.map((c) => textOf(c).replace(/\s+/g, ' ').trim()));
    if (!/^voices?\b/i.test(head[0] || '')) continue;
    // A merged cell moves the columns, and the script does not follow it.
    if (cells.flat().some((c) => /\b(?:col|row)span\b/i.test(c.attrs))) failed.push('a table of voices with merged cells');
    for (const row of rows) {
      const said = row.filter((c, i) => i > 0 && !/^(?:provider|model)/i.test(head[i] || '') && !NO_VERDICT.test(c)).pop();
      if (!said) continue;
      read++;
      if (!APPROVED.test(said.replace(SCORE, ''))) failed.push(`${row[0]}: "${said}"`);
    }
  }
  return read || failed.length ? failed : null;
}

function local([base, head, line]) {
  const b = commit(base || ''), h = commit(head || '');
  if (!b || !h || !line) { console.error("usage: gate.mjs --local <base> <head> '<Factory-Review line>'"); return 2; }
  const last = line.match(VERDICT);
  if (!last) { console.error('not a Factory-Review line: ' + line); return 2; }
  const patchNow = () => patchId(git('diff', '--no-color', '--no-ext-diff', git('merge-base', b, h).stdout.trim(), h).stdout);
  const r = judge(last, { head: h, getBase: () => ({ base: b }), patchNow });
  console.log(`  ${r.ok ? 'PASS' : 'FAIL'}  3. independent approval of this commit: ${r.detail}`);
  return r.ok ? 0 : 1;
}

if (process.argv[2] === '--local') process.exit(local(process.argv.slice(3)));
const pr = process.argv[2];
if (!pr) { console.error('usage: gate.mjs <PR number or URL>'); process.exit(2); }
const gh = (...a) => run('gh', a);
const json = (r) => { try { return JSON.parse(r.stdout); } catch { return null; } };
const fields = 'number,url,isDraft,state,author,headRefOid,baseRefOid,baseRefName,mergeable,mergeStateStatus,reviewDecision,reviews,latestReviews,statusCheckRollup,comments';
const view = gh('pr', 'view', pr, '--json', fields);
const d = json(view);
if (!d) { console.error('could not read the PR: ' + (view.stderr || view.error?.message || '').trim()); process.exit(2); }

// The record as GitHub renders it, from the comment's own API, so no record
// text is sent anywhere. The `full` form gives the text beside the HTML, which shows an edit
// made since `gh pr view` read the comment. Returns { against } as
// `notApproving` gives it, or { why } when the record cannot be read.
function readRecord({ url = '', body, line }) {
  const at = /^https:\/\/([^/]+)\/([^/]+\/[^/]+)\/(?:pull|issues)\/\d+#issuecomment-(\d+)$/.exec(url);
  if (!at) return { why: 'the comment has no address this script can read' };
  const [, host, repo, id] = at;
  const r = gh('api', '--hostname', host, '-H', 'Accept: application/vnd.github.full+json', `repos/${repo}/issues/comments/${id}`);
  const c = r.status === 0 ? json(r) : null;
  if (!c) return { why: `GitHub did not return it (${lines(r.stderr)[0] || r.error?.message || 'no readable answer'})` };
  if (c.body !== body) return { why: 'the comment changed while the gate ran: run it again' };
  if (!c.body_html) return { why: 'GitHub returned no rendered HTML' };
  try { return { against: notApproving(c.body_html, line) }; } catch (e) { return { why: `its HTML could not be read: ${e.message}` }; }
}

const head = d.headRefOid;
const author = d.author?.login;
const results = [];
const check = (n, name, ok, detail) => results.push({ n, name, ok, detail });

// 2. Required checks are green on the latest commit.
// `gh pr checks` exits non-zero while checks are failing or pending but still
// prints the JSON, so the exit code is ignored and the output is read.
const all = d.statusCheckRollup || [];
const label = (r) => r.conclusion || r.state || r.status || 'PENDING';
const red = all.filter((r) => !['SUCCESS', 'NEUTRAL', 'SKIPPED'].includes(label(r)));
const required = json(gh('pr', 'checks', pr, '--required', '--json', 'name,state,bucket'));
if (Array.isArray(required) && required.length) {
  const bad = required.filter((c) => !['pass', 'skipping'].includes(c.bucket));
  check(2, 'required checks green', bad.length === 0,
    bad.length ? bad.map((c) => `${c.name}: ${c.bucket}`).join(', ') : `${required.length} required passed`);
} else {
  check(2, 'required checks green', true,
    `this repository requires no checks (weak gate). Of ${all.length} reported, ${red.length} not green`
    + (red.length ? ': ' + red.map((r) => `${r.name || r.context} ${label(r)}`).join(', ') : ''));
}

// 3. An independent review approved this commit, or a verdict still covers it.
// GitHub does not let an account approve its own PR, so when author and
// reviewer share one account the review skill records its verdict as a
// comment line: `Factory-Review: APPROVE <head commit> patch <patch id>`. Only
// a comment from someone with write access to the repository counts.
// `judge` says when an older verdict still covers the head: an unchanged
// patch id (`gh pr diff | git patch-id --stable`), or only catch-up merges
// git resolved alone since the reviewed commit. Checks are still read on the
// new head by condition 2. `notApproving` compares an APPROVE line with the
// table of voices above it, and a record that cannot be read fails.
const TRUSTED = ['OWNER', 'MEMBER', 'COLLABORATOR'];
const approval = (d.reviews || []).find((r) => r.state === 'APPROVED' && r.author?.login !== author && r.commit?.oid === head);
const verdicts = (d.comments || [])
  .filter((c) => TRUSTED.includes(c.authorAssociation))
  .map((c) => ({ url: c.url, body: c.body || '', line: (c.body || '').match(VERDICT) }))
  .filter((c) => c.line);
const record = verdicts[verdicts.length - 1];
const last = record?.line;
// An APPROVE line over a voice that did not approve is a false record, and no
// other approval hides it (docs/decisions/gh-209.md).
const { against, why: unread } = last?.[1] === 'APPROVE' ? readRecord(record) : { against: [] };
// The commits must be here to redo the merges. `judge` asks only when the
// patch id did not settle it; they are fetched by name when missing.
const getBase = () => {
  const have = () => commit(head) && commit(d.baseRefOid || '');
  if (have()) return { base: d.baseRefOid };
  if (git('rev-parse', '--git-dir').status !== 0) return { why: 'this folder is not a git repository, so the merges could not be redone' };
  const f = git('fetch', '--quiet', '--no-tags', d.url.replace(/\/pull\/\d+$/, '.git'), `refs/pull/${d.number}/head`, `refs/heads/${d.baseRefName}`);
  if (have()) return { base: d.baseRefOid };
  return { why: `the PR's head and base commits could not be fetched (${lines(f.stderr)[0] || 'not found'})` };
};
const patchNow = () => { const r = gh('pr', 'diff', pr); return r.status === 0 ? patchId(r.stdout) : ''; };
const j = approval ? null : judge(last, { head, getBase, patchNow });
const SAME = 'from an account with write access. GitHub cannot show that the reviewer was a different agent from the author';
const noTable = against ? '' : '. Its comment has no table of voices this script can read';
check(3, 'independent approval of this commit', unread || against?.length ? false : approval ? true : j.ok,
  unread ? `the line says APPROVE, but the record could not be read as GitHub renders it: ${unread}`
    : against?.length ? `the line says APPROVE, but the table of voices does not: ${against.join('; ')}. See skills/review/verdict.md`
    : approval ? `approved on GitHub by ${approval.author.login}` : j.ok ? `${j.detail}, ${SAME}${noTable}` : j.detail);

// 5. No person has requested changes.
const blocking = (d.latestReviews || []).filter((r) => r.state === 'CHANGES_REQUESTED');
check(5, 'no changes requested', blocking.length === 0 && d.reviewDecision !== 'CHANGES_REQUESTED',
  blocking.length ? 'requested by ' + blocking.map((r) => r.author?.login).join(', ') : 'none');

// 6. No conflicts, and up to date where the repository requires it.
// (BEHIND is only reported when branch protection asks for current branches.)
const mergeOk = d.state === 'OPEN' && !d.isDraft && d.mergeable === 'MERGEABLE' && !['BEHIND', 'DIRTY'].includes(d.mergeStateStatus);
check(6, 'open, not a draft, no conflicts', mergeOk, `state ${d.state}${d.isDraft ? ' (draft)' : ''}, mergeable ${d.mergeable}, ${d.mergeStateStatus}`);

console.log(`Merge gate for #${d.number} at ${short(head)}  ${d.url}`);
for (const r of results) console.log(`  ${r.ok ? 'PASS' : 'FAIL'}  ${r.n}. ${r.name}: ${r.detail}`);
console.log('  ----  1, 4 and 7 are confirmed by the seat that owns the gate: proof covers the diff, no open findings, other-provider review at the level one seat above the author, and every voice the review called for.');
const ok = results.every((r) => r.ok);
console.log(ok ? 'Checked conditions hold. This script does not merge.' : 'Gate not met. Leave the PR open.');
process.exit(ok ? 0 : 1);
