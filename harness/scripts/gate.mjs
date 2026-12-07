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

// The record's tables of voices, as skills/review/verdict.md shapes them: every
// table headed `Voice` outside a fenced code block, a `<details>` block and an
// HTML comment (an unclosed block runs to the end; a fence in a blockquote ends
// with the quote), one row per voice, then one column per round, oldest first;
// a provider or model column is not a round. An indented code block is not
// skipped: its tables and tags are read (issue #256). Each table is judged
// alone and each row alone: a row's verdict is the last cell that says the
// voice gave one (a cell that says it did not run, and why, gave none, unless
// a score or a send-back is in it too), and only a score and `approve` make
// an approval. Nothing carries from one row or table to another.
// Returns each row whose verdict is no approval, or null when it reads no
// verdict.
const NO_VERDICT = /^(?:[-—–]?$|(?:not (?:re-?)?run|not asked|did not (?:run|start)|skipped|cancell?ed)(?: again)?\s*(?:$|[:;,.(—–-])(?!.*(?:\/10|sen[dt][- ]?back|request\w* changes|changes (?:requested|asked|needed))))/i;
const APPROVED = /^approved?$/i;
const SCORE = /\b(?:no score|spec|standards|and)\b|[\d\s.,;:·/()"'“”–—-]/gi;
// What a line holds, read left to right as CommonMark does: a backslash and the
// character it escapes, a code span (a run of n backticks closes at the next run
// of exactly n; with none it is text), an HTML comment, and <details> tags. In
// a line of text a comment opens only when its closer is on that line. A `raw`
// line, which GitHub may pass through as HTML, has no escapes, and a comment on
// it may run on. A backtick after a backslash still starts a code span, so no
// closer moves into one. With `opens` false the line opens nothing. A closing
// tag always closes, escaped too: where GitHub shows it as text, the script
// reads more of the record, never less. Returns each tag as true for a closing
// one, and whether a comment is still open at the end of the line.
const DETAILS = /^<(\/?)details(?=[\s/>])[^>]*>/i;
function scan(line, inComment, raw, opens = true) {
  const tags = [];
  for (let i = 0; i < line.length;) {
    if (inComment) {
      const end = line.indexOf('-->', i);
      if (end < 0) return { tags, inComment };
      inComment = false;
      i = end + 3;
    } else if (line[i] === '\\' && line[i + 1] !== '`' && !raw) {
      const close = /^<\/details(?=[\s/>])[^>]*>/i.exec(line.slice(i + 1));
      if (close) tags.push(true);
      i += close ? close[0].length + 1 : 2;
    } else if (line[i] === '`') {
      let j = i;
      while (line[j] === '`') j++;
      const close = new RegExp(`(?<!\`)\`{${j - i}}(?!\`)`).exec(line.slice(j));
      i = close ? j + close.index + (j - i) : j;
    } else if (line.startsWith('<!--', i) && opens && (raw || line.indexOf('-->', i + 2) >= 0)) {
      const empty = /^<!---?>/.exec(line.slice(i)); // `<!-->` and `<!--->` are whole comments
      inComment = !empty;
      i += empty ? empty[0].length : 4;
    } else {
      const tag = DETAILS.exec(line.slice(i));
      if (tag && (opens || tag[1])) tags.push(Boolean(tag[1]));
      i += tag ? tag[0].length : 1;
    }
  }
  return { tags, inComment };
}
// A line without its first `max` blockquote markers, and how many it had.
function unquote(line, max = Infinity) {
  let n = 0;
  for (let m; n < max && (m = /^ {0,3}> ?/.exec(line)); n++) line = line.slice(m[0].length);
  return [line, n];
}
// A line GitHub may pass through as raw HTML. A comment makes one from its
// first line to its closer; item and quote markers may come first. A line that
// starts with a block tag, or holds one tag alone, makes one up to the next
// blank line or the end of its quote; an item marker may come first. Such lines
// are read as the script read them before escapes, the comment rule and quoted
// fences: a fence there is tested without unquoting, and a blank line inside
// one ends the raw lines.
// Whether a line starts a comment, read in columns as CommonMark reads them:
// each tab goes to the next tab stop of 4, counted from the start of the line,
// before quote markers are taken off. Only this test reads the expanded line.
// The first marker comes after at most three columns: four are indented code
// outside a list and a nested item inside one, and a line cannot tell which.
// After an item marker, one to four columns lead to its content; five or more
// make the rest indented code. After `>`, one column is the marker's own and up
// to three more lead to content. A nested item indented four columns or more
// is read as before, as plain text, with the comment rule of mid-line openers
// (#261). A numbered item can start a comment line only as `1.` or `1)` when it
// comes first: a line after a paragraph line that starts `2.` is part of the
// paragraph.
const MARK = String.raw`(?:> {0,4}|(?:[-+*]|\d{1,9}[.)]) {1,4})`;
const FIRST = String.raw`(?:> {0,4}|(?:[-+*]|1[.)]) {1,4})`;
const COMMENT_LINE = new RegExp(String.raw`^ {0,3}(?:${FIRST}${MARK}*)?<!--`);
function columns(line) {
  if (!line.includes('\t')) return line;
  let out = '', from = 0, col = 0;
  for (let i = line.indexOf('\t'); i >= 0; from = i + 1, i = line.indexOf('\t', from)) {
    col += i - from;
    const pad = 4 - (col % 4);
    out += line.slice(from, i) + ' '.repeat(pad);
    col += pad;
  }
  return out + line.slice(from);
}
const commentLine = (line) => COMMENT_LINE.test(unquote(columns(line))[0]);
const HTML_LINE = new RegExp(String.raw`^\s*(?:(?:[-+*]|\d{1,9}[.)])\s+)*(?:<\/?(?:address|article|aside|base|basefont|blockquote|body|caption|center|col|colgroup|dd|details|dialog|dir|div|dl|dt|fieldset|figcaption|figure|footer|form|frame|frameset|h[1-6]|head|header|hr|html|iframe|legend|li|link|main|menu|menuitem|nav|noframes|ol|optgroup|option|p|param|pre|script|search|section|source|style|summary|table|tbody|td|textarea|tfoot|th|thead|title|tr|track|ul)(?=[\s/>]|$)|<\/?[a-z][\w-]*(?:\s[^<>]*)?\/?>\s*$)`, 'i');
// The lines of a record with every line inside or on the edge of a block blank:
// a fenced block, a <details> block, an HTML comment. A line that holds a whole
// <details> element is a line of text with its tags removed, as in a table cell.
// A fence in a blockquote opens nothing, but a closing tag in it still closes.
function outsideBlocks(body) {
  let fence = null, depth = 0, comment = false; // the open fence's marker and quote level; open <details>; inside a comment
  let html = null; // the quote level of the open raw HTML lines of a tag
  const closes = (line) => { depth = Math.max(0, depth - scan(line, false, true, false).tags.length); };
  return body.split(/\r?\n/).map((line) => {
    const [text, quote] = unquote(line);
    if (html !== null && (quote < html || !unquote(line, html)[0].trim())) html = null;
    if (fence) {
      const [rest, level] = unquote(line, fence.quote);
      if (level === fence.quote) {
        if (new RegExp(`^ {0,3}${fence.mark[0]}{${fence.mark.length},}\\s*$`).test(rest)) fence = null;
        else if (level) closes(line);
        return '';
      }
      fence = null; // the blockquote that held it ended
    }
    const raw = comment || html !== null || commentLine(line);
    const open = !comment && (raw ? line : text).match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
    if (open && !(open[1][0] === '`' && open[2].includes('`'))) {
      fence = { mark: open[1], quote: raw ? 0 : quote };
      if (fence.quote) closes(line);
      return '';
    }
    if (!comment && html === null && HTML_LINE.test(text)) html = quote;
    const was = { depth, comment };
    const found = scan(line, comment, raw || html !== null);
    comment = found.inComment;
    for (const close of found.tags) depth = Math.max(0, depth + (close ? -1 : 1));
    const inside = was.comment || was.depth > 0 || found.tags.length > 0 || comment;
    if (!inside) return line;
    return !was.comment && was.depth === 0 && depth === 0 && !comment ? line.replace(/<\/?details(?=[\s/>])[^>]*>/gi, '') : '';
  });
}
function notApproving(body) {
  const rows = outsideBlocks(body);
  const cells = (l) => l.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => c.replace(/[*_`]/g, '').trim());
  const failed = [];
  let read = 0;
  for (let top = 0; top < rows.length; top++) {
    if (!(rows[top].includes('|') && /^voices?\b/i.test(cells(rows[top])[0]) && /^[\s|:]*-[\s|:-]*$/.test(rows[top + 1] || ''))) continue;
    const head = cells(rows[top]);
    let end = top + 2;
    for (; end < rows.length; end++) {
      const l = rows[end];
      if (/^\s*(?:$|[<>#]|```|~~~|[-+*] |\d+[.)] )/.test(l)) break; // where GitHub ends a table
      const row = cells(l);
      const said = row.filter((c, i) => i > 0 && i < head.length && !/^(?:provider|model)/i.test(head[i]) && !NO_VERDICT.test(c)).pop();
      if (!said) continue;
      read++;
      if (!APPROVED.test(said.replace(SCORE, ''))) failed.push(`${row[0]}: "${said}"`);
    }
    top = end;
  }
  return read ? failed : null;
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
// table of voices above it.
const TRUSTED = ['OWNER', 'MEMBER', 'COLLABORATOR'];
const approval = (d.reviews || []).find((r) => r.state === 'APPROVED' && r.author?.login !== author && r.commit?.oid === head);
const verdicts = (d.comments || [])
  .filter((c) => TRUSTED.includes(c.authorAssociation))
  .map((c) => ({ body: c.body || '', line: (c.body || '').match(VERDICT) }))
  .filter((c) => c.line);
const { body: record = '', line: last } = verdicts[verdicts.length - 1] || {};
// An APPROVE line over a voice that did not approve is a false record, and no
// other approval hides it (docs/decisions/gh-209.md).
const against = last?.[1] === 'APPROVE' ? notApproving(record) : [];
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
check(3, 'independent approval of this commit', against?.length ? false : approval ? true : j.ok,
  against?.length ? `the line says APPROVE, but the table of voices does not: ${against.join('; ')}. See skills/review/verdict.md`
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
