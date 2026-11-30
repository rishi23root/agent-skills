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
//   one seat up             `escalates` in each seat's SKILL.md
//   the role's mode         skills/dispatch/role-table.md
//   the mode's name         harness/docs/t3.md, "Permission modes"
//   tier to model           harness/docs/models.md, "Model for an issue thread"
//   label names, mode       the project's docs/agents/factory.md
//
// The issue's text is data. None of it reaches the first message. A Base
// branch and Touches paths are the only parts printed back, each checked
// against a narrow character set.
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
  'the helper cap and the machine\'s memory limit (section 2)',
  'who set the approval label, who wrote the issue, and who edited its body after the approval (skills/tickets/SKILL.md, "States")',
  'the model can run now: quota floor and health (skills/dispatch/allocation.md, "Before choosing")',
  'the caller\'s own mode is not stricter than the printed one (skills/dispatch/role-table.md, "Modes")',
];

class Unreadable extends Error {}
const die = (msg) => { throw new Unreadable(msg); };

// ---- reading rule files --------------------------------------------------------
const rule = (file) => {
  try { return fs.readFileSync(path.join(REPO, file), 'utf8'); } catch { return die(`cannot read ${file}`); }
};
// What counts as a heading. The parser and the guard against a second block
// share it, so no heading one reads can slip past the other.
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
  const found = new Map();
  for (const dir of fs.readdirSync(path.join(REPO, 'skills'))) {
    let text;
    try { text = fs.readFileSync(path.join(REPO, 'skills', dir, 'SKILL.md'), 'utf8'); } catch { continue; }
    const front = text.split('\n---')[0];
    if (!/^\s+role:\s*"?seat"?\s*$/m.test(front)) continue;
    found.set(dir, front.match(/^\s+escalates:\s*"?([\w-]*)"?\s*$/m)?.[1] || '');
  }
  return found.size ? found : die('no seat skills found under skills/');
}

function tierFor(seat, risk) {
  const table = part('skills/dispatch/allocation.md', 'Seat to tier');
  const heavy = risk === 'high';
  const r = row(table, (c) => (heavy ? c.startsWith('Heavy or case-sensitive') : c.startsWith(`\`${seat}\`:`)),
    `the "Seat to tier" row for ${heavy ? 'heavy work' : seat}`);
  return { tier: firstWord(r[1]), effort: firstWord(r[2]) };
}

function modelFor(tier) {
  const table = part('harness/docs/models.md', 'Model for an issue thread');
  const r = row(table, (c) => plain(c) === tier, `a model for the ${tier} tier in harness/docs/models.md`);
  const [, providerInstanceId, model, effortOption] = r.map(plain);
  if (!providerInstanceId || !model || !effortOption) die(`the ${tier} row of harness/docs/models.md is not complete`);
  return { providerInstanceId, model, effortOption };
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
function firstMessage(seat, url, mode, runtimeMode) {
  let brief = need(part('skills/dispatch/SKILL.md', '5. The worker brief').match(/^```markdown\n([\s\S]*?)\n```$/m)?.[1], 'the worker brief');
  const fill = (blank, value) => {
    if (!blank.test(brief)) die(`the worker brief lost the blank ${blank}: the script needs updating`);
    brief = brief.replace(blank, () => value);
  };
  fill(/<the seat on the issue>/g, seat);
  fill(/<seat>/g, seat);
  fill(/<link or path>/, url);
  fill(/<link to the section>/, 'the ticket and its comments');
  fill(/<one sentence, the outcome>/, 'the desired behaviour the ticket states, in one PR');
  fill(/^\*\*Mode:\*\*.*$/m, `**Mode:** ${mode} (\`${runtimeMode}\`)`);
  fill(/^\*\*Boundaries:\*\* Touches <\.\.\.>\. Must not touch <\.\.\.>\. Seam to test <\.\.\.>\.$/m,
    '**Boundaries:** Touches, Must not touch and Seam to test as the ticket\'s Technical Dependencies block says.');
  fill(/<the acceptance checks>/, 'the ticket\'s acceptance checks pass');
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
// What the script reads must be what a reader sees. Text can be hidden only by
// raw HTML (a fold, a comment) or a link or footnote definition. So a block is
// not read when the body holds the start of either anywhere up to the block's
// last line, in code or not. Telling code from HTML as the code host does has
// too many cases to copy, and each one missed lets a hidden block through.
// Only a plain web link in angle brackets cannot start a tag.
const HIDES = /<(?!https?:)[A-Za-z!/?]|\]:/;
const FENCE = /^ {0,3}(`{3,}|~{3,})(.*)$/;

// One heading only, so the ticket cannot say two things.
const BLOCK_TITLE = /^Technical Dependencies$/i;
const headings = (body) => (body || '').split('\n').filter((line) => {
  const bare = line.replace(/^[\s>]+/, '');
  return BLOCK_TITLE.test(bare.match(HEADING)?.[2] || '') || /^<h[1-6][^>]*>\s*Technical Dependencies\b/i.test(bare);
}).length;

// Inside the block, code is not told from text either: the code host ends a
// fence in a list where a simple reader does not. So a key line is one at the
// left edge, and anything that could make a reader see the lines differently
// refuses the block. KEYLIKE is such a line with any indent, quote or marker.
const KEY = /^[-*] +\*\*([^*]+?):?\*\*:?\s*(.*)$/;
const KEYLIKE = /^[\s>]*(?:(?:[-*+]|\d+[.)])\s+)+(?:\*\*|__)[^*_]+(?::(?:\*\*|__)|(?:\*\*|__):)/;
const FENCED = /^[\s>]*(?:(?:[-*+]|\d+[.)])\s+)*(?:`{3}|~{3})/;

// null: no block. { unsafe: why } when it may not be what a reader sees.
// A block inside fenced code is an example, and is skipped.
function block(body) {
  if (headings(body) > 1) return { unsafe: 'more than one Technical Dependencies heading in the body: a reader and this script could read different ones' };
  const lines = (body || '').replace(/\r\n?/g, '\n').split('\n');
  let fence = '', level = 0, last = -1;
  const out = {};
  let key = '', code = false, odd = '';
  for (const [i, line] of lines.entries()) {
    const h = line.match(HEADING);
    if (!level) {
      const mark = line.match(FENCE);
      if (fence) {
        if (mark && mark[1].startsWith(fence) && !mark[2].trim()) fence = '';
      } else if (mark && !(mark[1][0] === '`' && mark[2].includes('`'))) fence = mark[1];
      else if (h && BLOCK_TITLE.test(h[2])) { level = h[1].length; last = i; }
      continue;
    }
    if (h && h[1].length <= level) break;
    if (FENCED.test(line)) { code = true; key = ''; continue; }
    const m = line.match(KEY);
    if (m) {
      key = m[1].replace(/\(.*$/, '').replace(/:$/, '').trim().toLowerCase();
      if (key in out) odd ||= 'a line is in the Technical Dependencies block twice';
      if (code) odd ||= 'a code fence comes before a line of the Technical Dependencies block';
      out[key] ??= m[2].trim();
      last = i;
    } else if (KEYLIKE.test(line)) {
      odd ||= 'a line of the Technical Dependencies block is indented, quoted or marked in a way the script does not read: start it with "- **" at the left edge';
    } else if (key && /^\s+\S/.test(line)) { out[key] += ' ' + line.trim(); last = i; }
    else key = '';
  }
  if (!level) return null;
  if (HIDES.test(lines.slice(0, last + 1).join('\n'))) {
    return { unsafe: 'the body has "<" before a name, or "]:", at or before the Technical Dependencies block, which can hide text from a reader (in backticks too): move the block above it, or reword it' };
  }
  return odd ? { unsafe: odd } : out;
}

// The paths and globs in a Touches line. A word in backticks with no space is
// one, so a bare folder or `Makefile` counts. Outside backticks only what looks
// like a path does.
// `unread` holds what is in backticks, looks like a path (a slash or a file
// ending) and cannot be read: dropping it would drop it from the overlap check,
// so the caller refuses.
const FILE = /\.(md|mjs|cjs|js|jsx|ts|tsx|json|ya?ml|toml|sh|py|go|rs|html|css|sql|txt)$/i;
const PATH = /^[\p{L}\p{M}\p{N}_.@+*?\/\[\]{},-]+$/u;
const clean = (t) => t.replace(/[.:]+$/, '').replace(/^(\.?\/)+/, '');
function pathsIn(line) {
  const quoted = [...(line || '').matchAll(/`([^`]+)`/g)].map((m) => m[1].trim());
  const prose = (line || '').replace(/`[^`]*`/g, ' ').split(/[\s,;()"']+/).map(clean)
    .filter((t) => (t.includes('/') || t.includes('*') || FILE.test(t)) && !/^(and\/or|e\.g|i\.e)$/i.test(t));
  const readable = (t) => PATH.test(t) && /[\p{L}\p{N}*]/u.test(t);
  const paths = [...new Set([...quoted.map(clean), ...prose].filter(readable))];
  return { paths, unread: quoted.filter((t) => (t.includes('/') || FILE.test(t)) && !readable(clean(t))) };
}

// A set or a choice in a glob is read as "anything here".
const trim = (p) => p.replace(/\[[^\]]*\]|\{[^}]*\}|\?/g, '*').replace(/(\/\*\*?)?\/*$/, '');
// `**/` also stands for no folder at all.
const regex = (glob) => new RegExp('^' + glob.split(/(\*\*\/|\*\*|\*)/).map((s) => (
  s === '**/' ? '(?:.*/)?' : s === '**' ? '.*' : s === '*' ? '[^/]*' : s.replace(/[.+?^${}()|[\]\\]/g, '\\$&'))).join('') + '(/.*)?$');
// Two entries overlap when one names, holds or matches the other. Two globs
// overlap when their fixed starts do: a wait too many is the safe mistake.
function overlaps(a, b) {
  const [x, y] = [trim(a), trim(b)];
  if (x === y || x.startsWith(y + '/') || y.startsWith(x + '/')) return true;
  const [gx, gy] = [x.includes('*'), y.includes('*')];
  if (gx && gy) {
    const [px, py] = [x.split('*')[0], y.split('*')[0]];
    return px.startsWith(py) || py.startsWith(px);
  }
  if (gx || gy) {
    const [glob, other] = gx ? [x, y] : [y, x];
    return regex(glob).test(other) || glob.split('*')[0].startsWith(other + '/');
  }
  return false;
}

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
  const open = all(['issue', 'list', '--state', 'open', '--json', 'number,body,labels']);
  const prs = all(['pr', 'list', '--state', 'open', '--json', 'number,url,body,closingIssuesReferences,files,changedFiles']);

  const reasons = [];
  const refuse = (why) => reasons.push(why);
  const has = names(issue);
  if (issue.state !== 'OPEN') refuse(`the issue is ${issue.state.toLowerCase()}`);
  if (!has.includes(labels['ready-for-agent'])) refuse(`no approval label: it is not labelled ${labels['ready-for-agent']}`);
  if (has.includes(labels['in-progress'])) refuse(`a thread is already linked: it is labelled ${labels['in-progress']}`);
  for (const state of STATES.filter((s) => !['ready-for-agent', 'in-progress'].includes(s))) {
    if (has.includes(labels[state])) refuse(`it is also labelled ${labels[state]}: an issue is in one state`);
  }
  if (THREAD_LINK.test(issue.body || '') || (issue.comments || []).some((c) => TRUSTED.includes(c.authorAssociation) && THREAD_LINK.test(c.body || ''))) {
    refuse('a thread is already linked on the issue');
  }
  for (const pr of prs.filter((p) => closes(p, issue.number, repo.url))) refuse(`a PR is already open for it: ${pr.url}`);

  const read = block(issue.body);
  const mine = read?.unsafe ? null : read;
  const ladder = seats();
  let seat = '', risk = '', base = '', touches = [];
  if (read?.unsafe) refuse(read.unsafe);
  else if (!mine) refuse('no Technical Dependencies block');
  else {
    seat = firstWord(mine.seat || '');
    risk = firstWord(mine.risk || '');
    const listed = pathsIn(mine.touches);
    touches = listed.paths;
    for (const t of listed.unread) refuse(`cannot read a Touches path: ${JSON.stringify(t)}`);
    if (!ladder.has(seat)) refuse('the Technical Dependencies block has no Seat line that names a seat');
    if (!['normal', 'high'].includes(risk)) refuse('the Technical Dependencies block has no Risk line of normal or high');
    if (!touches.length) refuse('the Technical Dependencies block has no Touches paths');
    // A line left out, or lost by the reader, must not read as "none".
    for (const name of ['Seam to test', 'Runs on', 'Blocked by']) {
      if (!mine[name.toLowerCase()]) refuse(`the Technical Dependencies block has no ${name} line`);
    }

    const raw = (mine.base || '').trim();
    if (/^`?default branch\b/i.test(raw)) base = repo.defaultBranchRef?.name || die('the repository has no default branch');
    else {
      const named = raw.match(/^`([^`]+)`/)?.[1] || raw.match(/^(\S+?)\.?$/)?.[1] || '';
      if (/^[A-Za-z0-9_][A-Za-z0-9._\/-]*$/.test(named) && !named.includes('..')) base = named;
      else refuse('the Technical Dependencies block has no Base line of "default branch" or one branch name');
    }

    // A blocker still open is fine only when this ticket is stacked on it.
    if (base && base === repo.defaultBranchRef?.name) {
      // A number, `owner/repo#N`, `[#N](url)` or an issue's link. One of another
      // repository holds this issue too: a wait too many is the safe mistake.
      const by = (mine['blocked by'] || '').trim();
      const waiting = [...by.matchAll(/#(\d+)\b|\/(?:issues|pull)\/(\d+)\b/g)].map((m) => Number(m[1] || m[2]));
      if (by && !waiting.length && !/^`?none\b/i.test(by)) refuse('the Blocked by line names no issue number and does not say none');
      for (const n of new Set(waiting)) {
        if (n !== issue.number && open.some((i) => i.number === n)) refuse(`blocked by #${n}, which is still open, and Base is the default branch`);
      }
    }
  }

  const busy = open.filter((i) => i.number !== issue.number && names(i).includes(labels['in-progress']));
  const limit = cap(fleet);
  if (busy.length >= limit) refuse(`cap reached: ${busy.length} open ${labels['in-progress']} issue(s), and ${fleet} mode allows ${limit} (${busy.map((i) => '#' + i.number).join(', ')})`);

  const ports = runsOn(mine?.['runs on']);
  for (const other of busy) {
    const found = block(other.body);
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

  const head = { ok: !reasons.length, issue: issue.number, url: issue.url };
  if (reasons.length) return { ...head, reasons };

  // One seat up at risk high. The top seat stays where it is.
  const up = risk === 'high' ? ladder.get(seat) || seat : seat;
  const { tier, effort } = tierFor(up, risk);
  const { providerInstanceId, model, effortOption } = modelFor(tier);
  const { mode, runtimeMode } = threadMode();
  return {
    ...head,
    seat: up,
    seatOnIssue: seat,
    risk,
    tier,
    effort,
    modelSelection: { instanceId: providerInstanceId, model, options: [{ id: effortOption, value: effort }] },
    mode,
    runtimeMode,
    baseRef: `origin/${base}`,
    message: firstMessage(up, issue.url, mode, runtimeMode),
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
