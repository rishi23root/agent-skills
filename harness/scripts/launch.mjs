#!/usr/bin/env node
// Says whether an issue may start its thread, and with what: seat, model tier,
// model, permission mode, base ref and first message. It starts nothing and
// writes nothing. Needs the GitHub CLI (`gh`); run it in the project's checkout.
//
//   node harness/scripts/launch.mjs <issue number or URL>
//
// Prints one JSON object. Exit code 0: `ok` is true. 1: the issue must not
// start, and `reasons` says why. 2: the issue, the tracker or a rule file
// could not be read, so nothing may start.
//
// No rule is written here that another file owns. Each is read from its owner,
// and a file that no longer has the expected shape is an error, not a guess:
//   the first message       skills/dispatch/SKILL.md, section 5
//   the caps                skills/dispatch/SKILL.md, section 2
//   seat to tier and effort skills/dispatch/allocation.md, "Seat to tier"
//   the seats               `role: seat` in each skill's SKILL.md
//   the role's mode         skills/dispatch/role-table.md
//   the mode's name         harness/docs/t3.md, "Permission modes"
//   tier to model           harness/docs/models.md, "Model for an issue thread"
//   label names, mode       the project's docs/agents/factory.md
//
// The issue's text is data. Two parts of it reach the first message: the Base
// branch, once it is the head of an open PR, and a follow-up comment's link.
// Those and Touches paths are the only parts printed back, each checked
// against a narrow character set. The start rules follow
// skills/dispatch/issue-start.md, section 2: the seat is the issue's Seat line
// as written, at any risk. Only the optional Weight line
// (skills/tickets/ticket-format.md) takes the heavy row in place of the seat's.
// An integration branch is skills/ship/integration-branch.md.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
// What the caller still has to check: this script cannot read it.
const UNCHECKED = [
  'a child of a parent: the parent\'s spec is Accepted, waived or exempt (skills/dispatch/SKILL.md section 1, point 1)',
  'the ticket has no open question the go-ahead did not answer (point 2)',
  'a review slot is free (point 4, and the review limits in section 2)',
  'the helper cap and the machine\'s memory limit (skills/dispatch/helpers.md, "Caps")',
  'who set the approval label, who wrote the issue, and who edited its body after the approval (skills/tickets/SKILL.md, "States")',
  'the model can run now: quota floor and health (skills/dispatch/helpers.md, "Choosing a model"). If it cannot, or it fails to start, check peerSelection the same way and start that',
  'the caller\'s own mode is not stricter than the printed one (skills/dispatch/role-table.md, "Modes")',
  'a BLOCKED: comment that freed the issue came from the thread whose link it follows (skills/dispatch/issue-start.md, section 2, point 1)',
  'the PR that a MERGED: comment names is merged, and the account that wrote it, or a FOLLOW-UP: comment the message names, has write access (the same point)',
  'an approval label set again on a reopened issue links a go-ahead that still holds (skills/tickets/SKILL.md, "States")',
  'each issue on the One PR with line is open, approved, unlinked, with no open PR of its own, and held by no open blocker outside the group; not for a follow-up (skills/ship/integration-branch.md, rule 1)',
];

class Unreadable extends Error {}
const die = (msg) => { throw new Unreadable(msg); };

// ---- reading rule files --------------------------------------------------------
const rule = (file) => {
  try { return fs.readFileSync(path.join(REPO, file), 'utf8'); } catch { return die(`cannot read ${file}`); }
};
// A heading in a rule file. Rule files are this repository's own; an issue is
// read from its rendering instead (below).
const HEADING = /^(#+)\s+(.*?)\s*$/;
// The text under one heading, up to the next heading of the same or a higher level.
function section(text, title) {
  const lines = text.split('\n');
  let fenced = false, level = 0;
  const out = [];
  for (const line of lines) {
    if (/^\s*(```|~~~)/.test(line)) fenced = !fenced;
    const h = !fenced && line.match(HEADING);
    if (h && level && h[1].length <= level) break;
    if (level) out.push(line);
    else if (h && (typeof title === 'string' ? h[2] === title : title.test(h[2]))) level = h[1].length;
  }
  return level ? out.join('\n') : null;
}
const need = (value, what) => value ?? die(`${what} is not where it was: the script needs updating`);
const part = (file, title) => need(section(rule(file), title), `the "${title}" section of ${file}`);
const cells = (line) => line.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => c.trim());
const rows = (text) => text.split('\n').filter((l) => l.trim().startsWith('|')).map(cells);
const plain = (cell) => cell.replace(/[*`]/g, '').trim();
const row = (text, first, what) => need(rows(text).find((c) => first(c[0])), what);
const firstWord = (s) => (s.match(/[A-Za-z0-9-]+/) || [''])[0].toLowerCase();

function seats() {
  const found = new Set();
  for (const dir of fs.readdirSync(path.join(REPO, 'skills'))) {
    let text;
    try { text = fs.readFileSync(path.join(REPO, 'skills', dir, 'SKILL.md'), 'utf8'); } catch { continue; }
    const front = text.split('\n---')[0];
    if (!/^\s+role:\s*"?seat"?\s*$/m.test(front)) continue;
    found.add(dir);
  }
  return found.size ? found : die('no seat skills found under skills/');
}

function tierFor(seat, risk, heavy) {
  const table = part('skills/dispatch/allocation.md', 'Seat to tier');
  const [start, what] = heavy ? ['Heavy or case-sensitive', 'heavy work'] : [`\`${seat}\`:`, `"${seat}"`];
  const r = row(table, (c) => c.startsWith(start), `the "Seat to tier" row for ${what}`);
  const effort = need(r[2], `the effort of the "Seat to tier" row for ${what}`);
  // A row may raise its effort at risk high. Other words about risk are not guessed at.
  const raised = effort.match(/\bor ([a-z]+) when risk is high\b/)?.[1];
  if (!raised && /\brisk\b/i.test(effort)) die(`the effort of the "Seat to tier" row for ${what} speaks of risk in words the script does not read`);
  return { tier: firstWord(r[1]), effort: risk === 'high' && raised ? raised : firstWord(effort) };
}

function modelFor(tier) {
  const table = part('harness/docs/models.md', 'Model for an issue thread');
  const r = row(table, (c) => plain(c) === tier, `a model for the ${tier} tier in harness/docs/models.md`);
  const [, ...found] = r.map(plain);
  if (found.length !== 6 || !found.every(Boolean)) die(`the ${tier} row of harness/docs/models.md is not complete`);
  const [instanceId, model, effortOption, peerId, peerModel, peerEffortOption] = found;
  return { first: { instanceId, model, effortOption }, peer: { instanceId: peerId, model: peerModel, effortOption: peerEffortOption } };
}

function threadMode() {
  const roles = rows(rule('skills/dispatch/role-table.md'));
  const head = need(roles.find((c) => c[0] === 'Role'), 'the role table');
  const column = head.indexOf('Mode');
  const thread = need(roles.find((c) => plain(c[0]) === 'Issue thread'), 'the "Issue thread" row of the role table');
  const mode = need(thread[column], 'the Mode column of the role table');
  const modes = rows(part('harness/docs/t3.md', 'Permission modes'));
  const t3 = need(modes[0], 'the permission mode table').findIndex((c) => c.startsWith('T3 Code'));
  const named = need(modes.find((c) => c[0] === mode), `the "${mode}" row of the permission mode table`);
  const runtimeMode = need(named[t3]?.match(/\(`([a-z-]+)`\)/)?.[1], `the T3 name of "${mode}"`);
  return { mode, runtimeMode };
}

function cap(fleet) {
  const table = part('skills/dispatch/SKILL.md', '2. Caps');
  const column = need(rows(table)[0], 'the caps table').indexOf('Issue threads open');
  const r = row(table, (c) => plain(c).toLowerCase() === fleet, `the ${fleet} row of the caps table`);
  const n = Number(r[column]);
  return Number.isInteger(n) ? n : die('the caps table has no number of issue threads');
}

// The Seat paragraph and the other lines are the brief's own. Only its blanks
// are filled, and none of them with the issue's text.
function firstMessage(seat, url, mode, runtimeMode, base, followUp) {
  let brief = need(part('skills/dispatch/SKILL.md', '5. The worker brief').match(/^```markdown\n([\s\S]*?)\n```$/m)?.[1], 'the worker brief');
  const fill = (blank, value) => {
    if (!blank.test(brief)) die(`the worker brief lost the blank ${blank}: the script needs updating`);
    brief = brief.replace(blank, () => value);
  };
  fill(/<the seat on the issue>/g, seat);
  fill(/<seat>/g, seat);
  fill(/<link or path>/, url);
  fill(/<link to the section>/, 'the ticket and its comments');
  fill(/<branch>/, base);
  fill(/<one sentence, the outcome>/, followUp ? `what the follow-up comment ${followUp} asks, in one PR` : 'the desired behaviour the ticket states, in one PR');
  fill(/^\*\*Mode:\*\*.*$/m, `**Mode:** ${mode} (\`${runtimeMode}\`)`);
  fill(/^\*\*Boundaries:\*\* Touches <\.\.\.>\. Must not touch <\.\.\.>\. Seam to test <\.\.\.>\.$/m,
    '**Boundaries:** Touches, Must not touch and Seam to test as the ticket\'s Technical Dependencies block says.');
  fill(/<the acceptance checks>/, followUp ? `what the comment ${followUp} asks holds, with a check that shows it` : 'the ticket\'s acceptance checks pass');
  // `<skill>/<file>` is the brief's own wording, not a blank.
  const left = (brief.match(/<[^>\n]*>/g) || []).filter((b) => !['<skill>', '<file>'].includes(b));
  if (left.length) die(`the worker brief has a blank the script does not fill: ${left.join(' ')}`);
  return brief;
}

// ---- the project's profile ------------------------------------------------------
const STATES = ['needs-triage', 'needs-info', 'needs-owner', 'ready-for-agent', 'in-progress', 'ready-for-human', 'wontfix'];
function profile(dir) {
  let text = '';
  try { text = fs.readFileSync(path.join(dir, 'docs', 'agents', 'factory.md'), 'utf8'); } catch (e) {
    if (e.code !== 'ENOENT') die(`cannot read the profile: ${e.message}`);
  }
  const labels = Object.fromEntries(STATES.map((s) => [s, s]));
  for (const c of rows(section(text, 'Tracker') || '')) {
    if (STATES.includes(plain(c[0])) && plain(c[1] || '')) labels[plain(c[0])] = plain(c[1]);
  }
  // No profile, or no mode in it: pilot.
  const fleet = (section(text, 'Fleet') || '').match(/\*\*Mode:\*\*\s*(\w+)/)?.[1]?.toLowerCase();
  return { labels, fleet: ['pilot', 'steady'].includes(fleet) ? fleet : 'pilot' };
}

// ---- the ticket's block ----------------------------------------------------------
// What the script reads must be what a reader sees. Markdown, raw HTML and the
// code host's own rules decide that together, and a reader of the source text
// cannot copy them all: four rounds of review each found one more way to hide
// a line from a guard. So the block is read from the code host's own rendering
// of the body, and only in one exact shape. Anything else refuses the block.
//
// The shape: one heading named Technical Dependencies, at the top level of the
// body (not in a fold, a quote or a list), followed at once by a list. Each
// item of that list is a bold name, then only text, inline code, links and
// line breaks. Each name the script reads is bold once in the whole body.
const READ = ['seat', 'risk', 'weight', 'touches', 'must not touch', 'seam to test', 'runs on', 'blocked by', 'base'];
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0' };
const decode = (s) => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (all, e) => (
  e[0] !== '#' ? ENTITIES[e.toLowerCase()] ?? all : String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : Number(e.slice(1)))));

// The code host prints well-formed HTML. Anything that is not, the script does
// not guess at: null.
const TOKEN = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][a-zA-Z0-9-]*)((?:\s+[^\s"'>\/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'=<>`]+))?)*)\s*(\/?)>|([^<]+)|(<)/g;
function parse(html) {
  const root = { tag: '', attrs: '', kids: [] };
  const stack = [root];
  for (const [all, close, name, attrs, selfClosed, text, stray] of html.matchAll(TOKEN)) {
    if (stray) return null;
    if (text !== undefined) { stack.at(-1).kids.push({ text: decode(text) }); continue; }
    if (all.startsWith('<!--')) continue;
    const tag = name.toLowerCase();
    if (close) {
      if (stack.length === 1 || stack.at(-1).tag !== tag) return null;
      stack.pop();
    } else {
      const el = { tag, attrs, kids: [] };
      stack.at(-1).kids.push(el);
      if (!VOID.has(tag) && !selfClosed) stack.push(el);
    }
  }
  return stack.length === 1 ? root : null;
}
const textOf = (n) => (n.text !== undefined ? n.text : n.kids.map(textOf).join(''));
const blank = (n) => n.text !== undefined && !n.text.trim();
const elements = (n) => (n.kids || []).flatMap((k) => (k.text !== undefined ? [] : [k, ...elements(k)]));
const words = (s) => s.replace(/\s+/g, ' ').trim();
// "Touches (expected, confirm when marking ready):" is the Touches line.
const nameOf = (s) => words(s).replace(/\s*\(.*$/, '').replace(/:$/, '').trim().toLowerCase();
const isTitle = (el) => /^h[1-6]$/.test(el.tag) && /^technical dependencies:?$/i.test(words(textOf(el)));

// An item's content, and where its first shown part is.
function content(li) {
  let kids = li.kids;
  const shown = kids.filter((k) => !blank(k));
  if (shown.length === 1 && shown[0].tag === 'p') kids = shown[0].kids; // a loose list
  return { kids, first: kids.findIndex((k) => !blank(k)) };
}
const startsBold = (li) => { const { kids, first } = content(li); return ['strong', 'b'].includes(kids[first]?.tag); };

// One item: { key, value, links } or { unsafe }. A value keeps inline code in
// backticks, so the Touches reader can tell a quoted path from prose.
function item(li) {
  const { kids, first } = content(li);
  const label = kids[first];
  if (label?.tag !== 'strong' || label.kids.some((k) => k.text === undefined)) {
    return { unsafe: 'an item of the Technical Dependencies list does not start with a bold name and nothing else' };
  }
  const key = nameOf(textOf(label));
  let value = '';
  const links = [];
  const plainCode = (k) => k.tag === 'code' && k.kids.every((c) => c.text !== undefined) && !textOf(k).includes('`');
  for (const k of kids.slice(first + 1)) {
    if (k.text !== undefined) value += k.text;
    else if (k.tag === 'br') value += ' ';
    else if (plainCode(k)) value += '`' + textOf(k) + '`';
    else if (k.tag === 'a' && k.kids.every((c) => c.text !== undefined || plainCode(c))) {
      value += k.kids.map((c) => (c.text !== undefined ? c.text : '`' + textOf(c) + '`')).join('');
      links.push(decode(k.attrs.match(/\shref="([^"]*)"/)?.[1] || ''));
    } else return { unsafe: `the ${key} line of the Technical Dependencies block holds <${k.tag}>, which the script does not read: write it as plain text, inline code and links` };
  }
  return { key, value: words(value.replace(/^\s*:/, '')), links };
}

// null: no block. { unsafe: why } when it may not be what a reader sees.
function block(html) {
  if (!html) return null;
  const root = parse(html);
  if (!root) return { unsafe: 'the code host\'s rendering of the body is not well-formed HTML, so the script cannot read it' };
  const all = elements(root);
  const titles = all.filter(isTitle);
  if (!titles.length) return null;
  if (titles.length > 1) return { unsafe: 'more than one Technical Dependencies heading in the body: a reader and this script could read different ones' };
  const top = root.kids.filter((k) => !blank(k));
  const at = top.indexOf(titles[0]);
  if (at < 0) return { unsafe: 'the Technical Dependencies heading is inside a fold, a quote or a list, where a reader may not see it' };
  const list = top[at + 1];
  if (list?.tag !== 'ul') return { unsafe: 'the Technical Dependencies heading is not followed at once by its list' };
  const out = {};
  for (const li of list.kids.filter((k) => !blank(k))) {
    if (li.tag !== 'li') return { unsafe: 'the Technical Dependencies list holds something other than its items' };
    const got = item(li);
    if (got.unsafe) return got;
    if (got.key in out) return { unsafe: `the ${got.key} line is in the Technical Dependencies block twice` };
    out[got.key] = got.value;
    out[`${got.key} links`] = got.links;
  }
  // Up to the next heading of its level, a line of the block is in its list:
  // past a fence, a fold or a second list, a reader may still take it as one.
  const level = Number(titles[0].tag[1]);
  for (const el of top.slice(at + 2)) {
    if (/^h[1-6]$/.test(el.tag) && Number(el.tag[1]) <= level) break;
    if (el.text !== undefined) continue;
    if ([el, ...elements(el)].some((e) => e.tag === 'li' && startsBold(e))) {
      return { unsafe: 'an item that starts with a bold name follows the Technical Dependencies list before the next heading: a reader may take it as part of the block' };
    }
  }
  // Said twice, a reader may take the other one: a fold, a later list, a note.
  const bold = (key) => all.filter((el) => ['strong', 'b'].includes(el.tag) && nameOf(textOf(el)) === key).length;
  for (const key of READ) {
    if (bold(key) > 1) return { unsafe: `the body names "${key}" in bold more than once: a reader and this script could read different ones` };
  }
  // Weight may be left out, so one shown only elsewhere must not read as left out.
  if (!('weight' in out) && bold('weight')) {
    return { unsafe: 'the body names "weight" in bold, but not as an item of the Technical Dependencies list: a reader may take it as part of the block' };
  }
  return out;
}

// The paths and globs in a Touches line. A word in backticks with no space is
// one, so a bare folder or `Makefile` counts. Outside backticks only what looks
// like a path does.
// `unread` holds what is in backticks, looks like a path (a slash or a file
// ending) and cannot be read: dropping it would drop it from the overlap check,
// so the caller refuses.
const FILE = /\.(md|mjs|cjs|js|jsx|ts|tsx|json|ya?ml|toml|sh|py|go|rs|html|css|sql|txt)$/i;
const PATH = /^[\p{L}\p{M}\p{N}_.@+*?\/\[\]{},-]+$/u;
// The end is cut by hand: `[.:]+$` takes quadratic time on a long run of dots.
function clean(t) {
  let end = t.length;
  while (t[end - 1] === '.' || t[end - 1] === ':') end--;
  return t.slice(0, end).replace(/^(\.?\/)+/, '');
}
function pathsIn(line) {
  const quoted = [...(line || '').matchAll(/`([^`]+)`/g)].map((m) => m[1].trim());
  const prose = (line || '').replace(/`[^`]*`/g, ' ').split(/[\s,;()"']+/).map(clean)
    .filter((t) => (t.includes('/') || t.includes('*') || FILE.test(t)) && !/^(and\/or|e\.g|i\.e)$/i.test(t));
  const readable = (t) => PATH.test(t) && /[\p{L}\p{N}*]/u.test(t);
  const paths = [...new Set([...quoted.map(clean), ...prose].filter(readable))];
  return { paths, unread: quoted.filter((t) => (t.includes('/') || FILE.test(t)) && !readable(clean(t))) };
}

// A set or a choice in a glob is read as "anything here".
const trim = (p) => p.normalize('NFC').replace(/\[[^\]]*\]|\{[^}]*\}|\?/g, '*').replace(/(\/\*\*?)?\/*$/, '');
// Matches a path against a glob in time bounded by their lengths, with no
// backtracking: a regex built from many `**/` parts runs for ever. The path
// may carry more below it (a folder holds what is in it). `**/` also stands
// for no folder at all.
function globMatches(glob, path) {
  const n = path.length;
  let at = Array.from({ length: n + 1 }, (_, j) => j === 0);
  for (const t of glob.split(/(\*\*\/|\*\*|\*)/)) {
    if (!t) continue;
    const next = new Array(n + 1).fill(false);
    if (t === '*' || t === '**') {
      for (let k = 0; k <= n; k++) next[k] = at[k] || (k > 0 && next[k - 1] && (t === '**' || path[k - 1] !== '/'));
    } else if (t === '**/') {
      let seen = false;
      for (let k = 0; k <= n; k++) { next[k] = at[k] || (seen && k > 0 && path[k - 1] === '/'); seen ||= at[k]; }
    } else {
      for (let j = 0; j + t.length <= n; j++) if (at[j] && path.startsWith(t, j)) next[j + t.length] = true;
    }
    at = next;
  }
  return at.some((ok, j) => ok && (j === n || path[j] === '/'));
}
// Longer than any real path. Past it, an answer is not worked out: it is "overlap".
const MAX_PATH = 2048;
// Two entries overlap when one names, holds or matches the other. Two globs
// overlap when their fixed starts do: a wait too many is the safe mistake.
function overlaps(a, b) {
  // Checked before trim(), whose own patterns are slow on a huge path.
  if (a.length > MAX_PATH || b.length > MAX_PATH) return true;
  const [x, y] = [trim(a), trim(b)];
  if (x === y || x.startsWith(y + '/') || y.startsWith(x + '/')) return true;
  const [gx, gy] = [x.includes('*'), y.includes('*')];
  if (gx && gy) {
    const [px, py] = [x.split('*')[0], y.split('*')[0]];
    return px.startsWith(py) || py.startsWith(px);
  }
  if (gx || gy) {
    const [glob, other] = gx ? [x, y] : [y, x];
    return globMatches(glob, other) || glob.split('*')[0].startsWith(other + '/');
  }
  return false;
}

// "heavy" or "rescue", then nothing or a reason set off from it. The ticket
// template's line left unfilled ("heavy | rescue") is neither.
const WEIGHT = /^`?(heavy|rescue)`?(?:$|[.,;:]|\s*\()/i;

const runsOn = (line) => {
  const v = (line || '').replace(/`/g, '').trim().replace(/\.$/, '').toLowerCase();
  return !v || /^none\b/.test(v) ? [] : v.split(/\s*(?:,|;|\band\b)\s*/).filter(Boolean);
};

// ---- the tracker -----------------------------------------------------------------
function gh(args) {
  const r = spawnSync('gh', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) die(`gh ${args.slice(0, 2).join(' ')} failed: ${(r.stderr || r.error?.message || '').trim()}`);
  try { return JSON.parse(r.stdout); } catch { return die(`gh ${args.slice(0, 2).join(' ')} did not print JSON`); }
}
const LIMIT = 500;
// A list cut at its limit could hide the clash that matters.
function all(args) {
  const list = gh([...args, '--limit', String(LIMIT)]);
  if (!Array.isArray(list) || list.length >= LIMIT) die(`gh ${args.slice(0, 2).join(' ')}: the list is missing or cut at ${LIMIT}`);
  return list;
}
const names = (issue) => (issue.labels || []).map((l) => l.name);
const TRUSTED = ['OWNER', 'MEMBER', 'COLLABORATOR'];
const THREAD_LINK = /\bt3-thread:\/\//;
// The code host's own rendering of an issue, beside its source text.
const rendered = (n) => gh(['api', '-H', 'Accept: application/vnd.github.full+json', `repos/{owner}/{repo}/issues/${n}`]);

// The newest thread link holds the issue, until a later comment says BLOCKED:
// or MERGED: (skills/dispatch/issue-start.md, section 2, point 1).
function linked(body, comments) {
  let held = THREAD_LINK.test(body || '');
  for (const c of comments || []) {
    if (!TRUSTED.includes(c.authorAssociation)) continue;
    if (/^\s*(BLOCKED|MERGED):/.test(c.body || '')) held = false;
    else if (THREAD_LINK.test(c.body || '')) held = true;
  }
  return held;
}

// The newest FOLLOW-UP: comment after the newest MERGED: one, both written
// since this run's final PR was opened (skills/ship/integration-branch.md, rule 6).
function followUpIn(comments, opened) {
  const said = (comments || []).filter((c) => TRUSTED.includes(c.authorAssociation) && c.createdAt > opened);
  const merged = said.findLastIndex((c) => /^\s*MERGED:/.test(c.body || ''));
  return merged < 0 ? undefined : said.slice(merged + 1).findLast((c) => /^\s*FOLLOW-UP:/.test(c.body || ''));
}

// A run's final PR goes from its integration branch, in this repository, into
// the default branch, and names that branch on a line of its body.
const isFinal = (pr, main) => pr.isCrossRepository === false && pr.baseRefName === main
  && (pr.body || '').match(/^\*\*Integration run:\*\*[ \t]*`?([^\s`]+)/m)?.[1] === pr.headRefName;

function closes(pr, n, repoUrl) {
  if ((pr.closingIssuesReferences || []).some((r) => r.number === n && (!r.url || r.url.startsWith(repoUrl + '/')))) return true;
  // The code host fills that list only for a PR against the default branch.
  return new RegExp(`\\b(close[sd]?|fix(e[sd])?|resolve[sd]?):?\\s+#${n}\\b`, 'i').test(pr.body || '');
}

function decide(arg) {
  const repo = gh(['repo', 'view', '--json', 'url,defaultBranchRef']);
  const issue = gh(['issue', 'view', arg, '--json', 'number,url,state,body,labels,comments']);
  if (!Number.isInteger(issue.number) || issue.url !== `${repo.url}/issues/${issue.number}`) {
    die(`${arg} is not an issue of the repository in this folder (${repo.url})`);
  }
  const top = spawnSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' });
  const { labels, fleet } = profile(top.status === 0 ? top.stdout.trim() : process.cwd());
  const open = all(['issue', 'list', '--state', 'open', '--json', 'number,labels']);
  const prs = all(['pr', 'list', '--state', 'open', '--json', 'number,url,body,headRefName,baseRefName,isCrossRepository,createdAt,closingIssuesReferences,files,changedFiles']);
  const page = rendered(issue.number);
  if (page.number !== issue.number) die(`the code host's rendering of #${issue.number} could not be read`);

  const reasons = [];
  const refuse = (why) => reasons.push(why);
  const has = names(issue);
  if (issue.state !== 'OPEN') refuse(`the issue is ${issue.state.toLowerCase()}`);
  if (!has.includes(labels['ready-for-agent'])) refuse(`no approval label: it is not labelled ${labels['ready-for-agent']}`);
  if (has.includes(labels['in-progress'])) refuse(`a thread is already linked: it is labelled ${labels['in-progress']}`);
  for (const state of STATES.filter((s) => !['ready-for-agent', 'in-progress'].includes(s))) {
    if (has.includes(labels[state])) refuse(`it is also labelled ${labels[state]}: an issue is in one state`);
  }
  if (linked(page.body, issue.comments)) refuse('a thread is already linked on the issue, and no later comment says BLOCKED: or MERGED:');
  for (const pr of prs.filter((p) => closes(p, issue.number, repo.url))) refuse(`a PR is already open for it: ${pr.url}`);

  const read = block(page.body_html);
  const mine = read?.unsafe ? null : read;
  const known = seats();
  const main = repo.defaultBranchRef?.name || die('the repository has no default branch');
  let seat = '', risk = '', heavy = false, base = '', touches = [], followUp = '';
  if (read?.unsafe) refuse(read.unsafe);
  else if (!mine) refuse('no Technical Dependencies block');
  else {
    seat = firstWord(mine.seat || '');
    risk = firstWord(mine.risk || '');
    const listed = pathsIn(mine.touches);
    touches = listed.paths;
    for (const t of listed.unread) refuse(`cannot read a Touches path: ${JSON.stringify(t)}`);
    if (!known.has(seat)) refuse('the Technical Dependencies block has no Seat line that names a seat');
    if (!['normal', 'high'].includes(risk)) refuse('the Technical Dependencies block has no Risk line of normal or high');
    heavy = WEIGHT.test(mine.weight || '');
    if (mine.weight !== undefined && !heavy) refuse('the Weight line of the Technical Dependencies block is not heavy or rescue: write one of the two, or leave the line out');
    if (!touches.length) refuse('the Technical Dependencies block has no Touches paths');
    // A line left out, or lost by the reader, must not read as "none".
    for (const name of ['Seam to test', 'Runs on', 'Blocked by']) {
      if (!mine[name.toLowerCase()]) refuse(`the Technical Dependencies block has no ${name} line`);
    }

    const raw = (mine.base || '').trim();
    if (/^`?default branch\b/i.test(raw)) base = main;
    else {
      const named = raw.match(/^`([^`]+)`/)?.[1] || raw.match(/^(\S+?)\.?$/)?.[1] || '';
      if (/^[A-Za-z0-9_][A-Za-z0-9._\/-]*$/.test(named) && !named.includes('..')) base = named;
      else refuse('the Technical Dependencies block has no Base line of "default branch" or one branch name');
      if (base && base !== main && !prs.some((p) => p.headRefName === base && p.isCrossRepository === false)) {
        refuse(`Base ${base} is not the head of an open PR of this repository`);
      }
    }
    // A follow-up is work of a run: Base is the branch of its open final PR.
    const run = prs.find((p) => p.headRefName === base && isFinal(p, main));
    const task = run && followUpIn(issue.comments, run.createdAt);
    if (task) {
      if (new RegExp(`^${issue.url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}#issuecomment-\\d+$`).test(task.url || '')) followUp = task.url;
      else refuse('the link of its FOLLOW-UP: comment could not be read');
    }

    // A blocker still open holds the issue, unless Base names that issue's
    // branch: the head branch of its open PR. So does an open PR on the line,
    // unless Base is its branch. A number, `owner/repo#N`, a
    // link's text or target: one of another repository holds this issue too,
    // since a wait too many is the safe mistake.
    const by = mine['blocked by'] || '';
    const waiting = [...[by, ...(mine['blocked by links'] || [])].join(' ').matchAll(/#(\d+)\b|\/(?:issues|pull)\/(\d+)\b/g)].map((m) => Number(m[1] || m[2]));
    if (by && !waiting.length && !/^`?none\b/i.test(by)) refuse('the Blocked by line names no issue number and does not say none');
    for (const n of new Set(waiting)) {
      const pr = prs.find((p) => p.number === n);
      if (pr && !(pr.headRefName === base && pr.isCrossRepository === false)) refuse(`blocked by PR #${n}, which is still open, and Base is not its branch`);
      if (n === issue.number || !open.some((i) => i.number === n)) continue;
      if (base && !prs.some((p) => closes(p, n, repo.url) && p.headRefName === base && p.isCrossRepository === false)) {
        refuse(`blocked by #${n}, which is still open, and Base does not name the branch of its open PR`);
      }
    }
  }

  const busy = open.filter((i) => i.number !== issue.number && names(i).includes(labels['in-progress']));
  const limit = cap(fleet);
  if (busy.length >= limit) refuse(`cap reached: ${busy.length} open ${labels['in-progress']} issue(s), and ${fleet} mode allows ${limit} (${busy.map((i) => '#' + i.number).join(', ')})`);

  const ports = runsOn(mine?.['runs on']);
  for (const other of busy) {
    const found = block(rendered(other.number).body_html);
    const theirs = found?.unsafe ? null : found;
    const said = pathsIn(theirs?.touches);
    if (said.unread.length) refuse(`cannot check overlap with #${other.number}: a path in its Touches line cannot be read`);
    const theirPrs = prs.filter((p) => closes(p, other.number, repo.url));
    // The code host cuts a PR's file list without saying so.
    const cut = theirPrs.filter((p) => (p.files || []).length < (p.changedFiles || 0));
    for (const p of cut) refuse(`cannot check overlap with #${other.number}: the file list of ${p.url} is cut short`);
    const files = theirPrs.flatMap((p) => (p.files || []).map((f) => f.path));
    const listed = [...new Set([...said.paths, ...files])];
    if (!listed.length) { refuse(`cannot check overlap with #${other.number}: it is in progress with no Touches paths and no open PR`); continue; }
    const hit = touches.filter((t) => listed.some((o) => overlaps(t, o)));
    if (hit.length) refuse(`Touches overlaps #${other.number}, which is in progress: ${hit.join(', ')}`);
    const shared = ports.filter((p) => runsOn(theirs?.['runs on']).includes(p));
    if (shared.length) refuse(`Runs on clashes with #${other.number}, which is in progress`);
  }

  // A run's issues change in its final PR, so an outside issue waits for it.
  for (const p of prs.filter((p) => isFinal(p, main) && p.headRefName !== base)) {
    if ((p.files || []).length < (p.changedFiles || 0)) refuse(`cannot check overlap with the final PR ${p.url}: the file list of ${p.url} is cut short`);
    const hit = touches.filter((t) => (p.files || []).some((f) => overlaps(t, f.path)));
    if (hit.length) refuse(`Touches overlaps the final PR ${p.url}, which is open, and Base is not its branch: ${hit.join(', ')}`);
  }

  const head = { ok: !reasons.length, issue: issue.number, url: issue.url };
  if (reasons.length) return { ...head, reasons };

  const { tier, effort } = tierFor(seat, risk, heavy);
  const { first, peer } = modelFor(tier);
  const selection = ({ instanceId, model, effortOption }) => ({ instanceId, model, options: [{ id: effortOption, value: effort }] });
  const { mode, runtimeMode } = threadMode();
  return {
    ...head,
    seat,
    risk,
    tier,
    effort,
    modelSelection: selection(first),
    peerSelection: selection(peer),
    mode,
    runtimeMode,
    baseRef: `origin/${base}`,
    message: firstMessage(seat, issue.url, mode, runtimeMode, base, followUp),
    unchecked: UNCHECKED,
  };
}

const args = process.argv.slice(2);
const arg = (args[0] || '').replace(/^#/, '');
if (args.length !== 1 || !/^(\d+|https:\/\/\S+\/issues\/\d+)$/.test(arg)) {
  console.error('usage: launch.mjs <issue number or URL>');
  process.exit(2);
}
try {
  const result = decide(arg);
  console.log(JSON.stringify(result, null, 2));
  process.exitCode = result.ok ? 0 : 1;
} catch (e) {
  if (!(e instanceof Unreadable)) throw e;
  console.log(JSON.stringify({ ok: false, reasons: [e.message] }, null, 2));
  process.exitCode = 2;
}
