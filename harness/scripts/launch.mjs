#!/usr/bin/env node
// Says whether an issue may start its thread, and with what: level, work mode,
// model tier, model, permission mode, base ref and first message. It starts
// nothing and writes nothing. Needs the GitHub CLI (`gh`); run it in the
// project's checkout.
//
//   node harness/scripts/launch.mjs <issue number or URL>
//     [--down <provider>[/<model>]]...  a row that cannot run now: take the next
//     [--reasoning <level>]             raise it, up to the row's highest
//     [--why "<reason>"]                needed for a row after the first, or a
//                                       reasoning that is not the default
//     [--owner-said-start]              the owner said to start this one: lifts
//                                       "Project on hold", this once
//
// Prints one JSON object. `seatLine` is the seat-start line the thread starts
// on (harness/scripts/seat.mjs). Exit code 0: `ok` is true. 1: the issue must not
// start, and `reasons` says why. 2: the issue, the tracker or a rule file
// could not be read, so nothing may start.
//
// No rule is written here that another file owns. Each is read from its owner,
// and a file that no longer has the expected shape is an error, not a guess:
//   the first message       skills/dispatch/brief.md
//   the level's phrase      skills/dispatch/helper-start.md, "Naming a skill"
//   the caps                skills/policy/fleet.md, "Caps"
//   the levels, their tier, skills/policy/seniority.md, "Levels", "Old Seat
//     effort and work modes   lines" and "Other runs"
//   the tiers, strongest    skills/policy/models.md, "Tiers"
//     first
//   the role's mode         skills/dispatch/role-issue-thread.md
//   the mode's name         harness/docs/t3.md, "Permission modes"
//   seat to model           the project's .factory, "Models", in its main
//                             checkout (skills/dispatch/dot-factory.md)
//   reasoning option names  harness/docs/t3.md, "Reasoning option names"
//   switch values, defaults skills/policy/switches.md; what they mean is
//                             skills/dispatch/switches.md, and the project's
//                             own are in its .factory, "Switches"
//   label names, mode       the project's docs/agents/factory.md
// The caps, the levels and the tiers come from the project's own copy of that
// file when its profile names one under "## Policy".
//
// The issue's text is data. Three parts of it reach the first message: the Base
// branch, once it is the head of an open PR, a follow-up comment's link, and
// the first words of its title, on the thread's title line. Those and Touches
// paths are the only parts printed back, each checked against a narrow
// character set. The start rules follow
// skills/dispatch/issue-start.md, section 2. The level is the issue's Level
// line as written, at any risk, or else what its Seat line maps to. Only the
// optional Weight line (skills/tickets/ticket-format.md) takes the heavy row in
// place of the level's, and never to a weaker tier.
// An integration branch is skills/factory-ship/run.md. A sub-issue's thread starts at
// the seat on its Level line, and only into its run's integration branch
// (skills/factory-worker/split.md).
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { modelRows, readSettings, REASONING } from './dot-factory.mjs';
import { decode, NotThePage, parse } from './html.mjs';
import { HELD, labelNames, STATES } from './states.mjs';
import { seatStart } from './seat.mjs';

const REPO = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
// What the caller still has to check: this script cannot read it.
const UNCHECKED = [
  'a child of a parent: the parent\'s spec is Accepted, waived or exempt (skills/dispatch/start-thread.md section 1, point 1)',
  'the ticket has no open question the go-ahead did not answer (point 2)',
  'a review slot is free (point 4, and the review limits in skills/policy/fleet.md)',
  'the helper cap and the machine\'s memory limit (skills/policy/fleet.md)',
  'who set the approval label, who wrote the issue, and who edited its body after the approval (skills/tickets/SKILL.md, "States")',
  'the model can run now: quota floor and health (skills/dispatch/choose-model.md, "Choosing a model"). If it cannot, or it fails to start, run this again with --down <provider>/<model> and check the next the same way',
  'the caller\'s own mode is not stricter than the printed one (skills/dispatch/roles.md, "Modes")',
  'a BLOCKED: comment that freed the issue came from the thread whose link it follows (skills/dispatch/issue-start.md, section 2, point 1)',
  'the PR that a MERGED: comment names is merged, and the account that wrote it, or a FOLLOW-UP: comment the message names, has write access (the same point)',
  'an approval label set again on a reopened issue links a go-ahead that still holds (skills/tickets/SKILL.md, "States")',
  'each issue on the One PR with line is open, approved, unlinked, with no open PR of its own, and held by no open blocker outside the group; not for a follow-up (skills/factory-ship/run.md, rule 1)',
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
const firstWord = (s) => (s.match(/[A-Za-z0-9-]+/) || [''])[0].toLowerCase();

// A policy table is found by its heading, and a value by its row's name and its
// column's, never by position (docs/specs/modular-load/policy.md). Any other
// shape stops the run.
function table({ file, text }, heading) {
  const [head = [], , ...body] = rows(need(section(text, heading), `the "${heading}" section of ${file}`));
  // A name written twice would let the first one win without a word.
  const at = (column) => {
    const n = head.filter((c) => c === column).length;
    if (n > 1) die(`${file}, "## ${heading}" has the column "${column}" twice`);
    return n ? head.indexOf(column) : die(`${file}, "## ${heading}" has no column "${column}"`);
  };
  return { body, at };
}
const rowNames = (source, heading, key) => {
  const { body, at } = table(source, heading);
  const k = at(key);
  return body.map((c) => plain(c[k] || '').toLowerCase());
};
function policy(source, heading, key, name, columns) {
  const { file } = source;
  const { body, at } = table(source, heading);
  const k = at(key);
  const named = body.filter((c) => plain(c[k] || '').toLowerCase() === name.toLowerCase());
  if (named.length > 1) die(`${file}, "## ${heading}" has the row "${name}" twice`);
  const found = named[0] ?? die(`${file}, "## ${heading}" has no row "${name}"`);
  return columns.map(([column, form]) => {
    const value = plain(found[at(column)] || '');
    return form.test(value) ? value : die(`${file}, "## ${heading}", row "${name}" has no readable "${column}"`);
  });
}
const EFFORT = /^(low|medium|high|xhigh)$/;
const ONE = /^\S+$/;
// A sentence that goes into the first message, so it may not look like a blank.
const SAID = /^[^<>]{1,300}$/;
// The kinds of work a level's "Modes" cell lists, with any note in brackets.
const MODE = /^(build|plan|frame)$/;

const core = (file) => ({ file, text: rule(file) });
// A policy file a project may replace: its own copy, whole, when the profile
// names one. A link inside the project must not lead the read out of it.
function tunable(name, { dir, files }) {
  const file = files[name];
  if (!file) return core(`skills/policy/${name}`);
  const lost = () => die(`cannot read ${file}, the profile's copy of ${name}`);
  let root, at;
  try { [root, at] = [dir, path.join(dir, file)].map((p) => fs.realpathSync(p)); } catch { lost(); }
  if (!at.startsWith(path.join(root, path.sep))) die(`${file}, the profile's copy of ${name}, leads outside the project`);
  try { return { file, text: fs.readFileSync(at, 'utf8') }; } catch { return lost(); }
}

// The tiers a policy row may name, strongest first, as the table lists them.
const tiersFrom = (models) => {
  const names = rowNames(models, 'Tiers', 'Tier');
  if (!names.length || !names.every((n) => /^[a-z]+$/.test(n)) || new Set(names).size < names.length) {
    die(`${models.file}, "## Tiers" has no readable list of tiers`);
  }
  return { names, form: new RegExp(`^(${names.join('|')})$`) };
};

function tierFor(level, risk, heavy, seniority, tiers) {
  const read = (heading, key, name) => policy(seniority, heading, key, name,
    [['Tier', tiers.form], ['Effort', EFFORT], ['Effort at risk high', EFFORT]]);
  let row = read('Levels', 'Level', level);
  if (heavy) {
    const raised = read('Other runs', 'Run', 'Heavy or case-sensitive');
    // Weight raises a ticket. A level already above the heavy row keeps its own.
    if (tiers.names.indexOf(raised[0]) <= tiers.names.indexOf(row[0])) row = raised;
  }
  const [tier, effort, raised] = row;
  return { tier, effort: risk === 'high' ? raised : effort };
}

// What the first message says of a level, and the work modes it may run.
function levelRow(level, seniority, tiers) {
  const [tier, decides, escalates, listed] = policy(seniority, 'Levels', 'Level', level,
    [['Tier', tiers.form], ['Decides alone', SAID], ['Escalates to', SAID], ['Modes', SAID]]);
  const modes = listed.replace(/\([^)]*\)/g, ' ').split(/[\s,]+/).filter((w) => w && w !== 'and');
  if (!modes.every((m) => MODE.test(m))) die(`${seniority.file}, "## Levels", row "${level}" has no readable "Modes"`);
  const bare = (v) => v.replace(/\.$/, '');
  return { modes, said: `tier ${tier}. Decides alone: ${bare(decides)}. Escalates to: ${bare(escalates)}.` };
}

// ---- the project's .factory ------------------------------------------------------
// The rules are skills/dispatch/dot-factory.md. The file is data: a value that
// is not of the expected shape stops the run.
const NAME = /^[A-Za-z0-9][A-Za-z0-9._\/:@-]*$/;
const NOTES_CAP = 1500;

// ---- the project's switches ------------------------------------------------------
// The rules are skills/dispatch/switches.md. The values and defaults are read
// from this repository's file, never a profile's copy: a branch must not loosen
// them. A row left out takes its default. Any other word than a listed one
// reads as the most careful, and the output says so.
// A value, then nothing or a note in brackets or after a semicolon.
const SWITCHED = /^([a-z0-9]+)\s*(?:$|[(;])/i;
const SWITCH_HEADING = /^(#+[ \t]+)switches(?:[ \t]+#+)?[ \t]*$/gim;
const switchName = (cell) => plain(cell || '').replace(/\s+/g, ' ').replace(/:$/, '').toLowerCase();
function switchesFrom(text) {
  const owned = core('skills/policy/switches.md');
  const notices = [];
  const written = new Map();
  const known = rowNames(owned, 'Switches', 'Switch');
  // A heading in another case must not hide a hold.
  const headings = (text || '').match(SWITCH_HEADING)?.length || 0;
  if (headings > 1) die('.factory has the section "## Switches" twice');
  if (headings) {
    const { body, at } = table({ file: '.factory', text: text.replace(SWITCH_HEADING, '$1Switches') }, 'Switches');
    const [k, v] = [at('Switch'), at('Value')];
    for (const c of body) {
      const name = switchName(c[k]);
      if (!name) continue;
      if (written.has(name)) die(`.factory, "## Switches" has the row "${name}" twice`);
      written.set(name, plain(c[v] || ''));
      if (!known.includes(name)) die(`.factory, "## Switches": "${name}" is not a switch. Fix its name or remove the row: a misspelt row must not read as its default`);
    }
  }
  // A switch's row the table above did not give, under another heading or with
  // no leading bar, may be a hold the owner can see: never read it as left out.
  const rowsNamed = (text || '').split('\n').filter((l) => l.includes('|') && known.includes(switchName(cells(l)[0]))).length;
  if (rowsNamed > [...written.keys()].filter((n) => known.includes(n)).length) {
    die('.factory has a switch row outside the "## Switches" table, which the script does not read: put every row in that one table, each line starting with "|"');
  }
  const read = (name, also) => {
    const [listed, usual] = policy(owned, 'Switches', 'Switch', name,
      [['Values, most careful first', /^[a-z0-9]+(, [a-z0-9 ]+)+$/], ['Default', /^[a-z0-9]+$/]]);
    const value = written.get(name.toLowerCase());
    if (value === undefined) return usual;
    const values = listed.split(', ');
    const word = value.match(SWITCHED)?.[1].toLowerCase();
    if (word && (values.includes(word) || also?.test(word))) return word;
    notices.push(`.factory, "## Switches": "${name}" is not one of ${listed}: read as ${values[0]}`);
    return values[0];
  };
  return { hold: read('Project on hold') === 'yes', startWork: read('Start work'), threads: read('Threads at most', /^\d+$/), notices };
}
const ASK_FIRST = 'Start work is ask: the owner has said to start this issue, by a go-ahead or a standing grant (skills/dispatch/switches.md)';

// The id under which a provider takes the reasoning level, when it has one.
function reasoningOption(provider) {
  const file = 'harness/docs/t3.md';
  const { body, at } = table(core(file), 'Reasoning option names');
  const [p, o] = [at('Provider instance'), at('Option')];
  const hits = body.filter((c) => plain(c[p]) === provider);
  if (hits.length > 1) die(`${file}, "## Reasoning option names" has the row "${provider}" twice`);
  return hits.length ? plain(hits[0][o]) : '';
}

// The main checkout's file (dot-factory.mjs), read once for models and switches.
function settingsOf(dir) {
  try { return readSettings(dir); } catch (e) { return die(`cannot read .factory: ${e.message}`); }
}

// What a seat's thread starts on: the first row that is not down. With no row
// there is no selection, so the thread runs on the starter's own model.
// `refusal` is a reasoning level above the row's highest.
function modelFor(seat, { text, folder }, { down, reasoning }) {
  const notices = [];
  if (folder) notices.push('.factory is still the old state folder: run harness/scripts/setup.mjs --move-state in the project');
  const notes = text && section(text, 'Notes');
  if (notes && notes.trim().length > NOTES_CAP) notices.push(`.factory "## Notes" is over ${NOTES_CAP} characters: a thread reads only the first ${NOTES_CAP}`);
  const listed = text ? modelRows(text, seat, die) : [];
  const row = listed.find((r) => !down.includes(r.provider) && !down.includes(`${r.provider}/${r.model}`));
  if (!row) {
    const why = listed.length ? `every .factory row for seat ${seat} is down` : `no .factory row for seat ${seat}`;
    notices.push(`${why}: start on this session's own model, and say so once`);
    if (reasoning) notices.push(`--reasoning ${reasoning} not used: there is no row to set it on`);
    return { notices };
  }
  if (reasoning && REASONING.indexOf(reasoning) > REASONING.indexOf(row.highest)) {
    return { refusal: `reasoning ${reasoning} is above the highest of the row ${row.provider}/${row.model} for seat ${seat} (${row.highest || 'none'})` };
  }
  const level = reasoning || row.usual;
  const id = level && reasoningOption(row.provider);
  if (level && !id) notices.push(`set reasoning ${level} by hand: harness/docs/t3.md names no option for provider ${row.provider}`);
  return { notices, effort: level, selection: { instanceId: row.provider, model: row.model, ...(id && { options: [{ id, value: level }] }) } };
}

// A heavy ticket runs on a seat of the heavy row's tier: its own level's, or
// else the first level of that tier.
function seatFor(level, tier, seniority, tiers) {
  const tierOf = (name) => policy(seniority, 'Levels', 'Level', name, [['Tier', tiers.form]])[0];
  if (tierOf(level) === tier) return level;
  return rowNames(seniority, 'Levels', 'Level').find((name) => tierOf(name) === tier) || level;
}

// The one row a table has under a name: a second one stops the run, so the
// first never wins in silence.
function only(list, test, what) {
  const hits = list.filter(test);
  if (hits.length > 1) die(`${what} is there twice`);
  return need(hits[0], what);
}

function threadMode() {
  const roles = rows(rule('skills/dispatch/role-issue-thread.md'));
  const head = only(roles, (c) => c[0] === 'Role', 'the role table');
  if (head.filter((c) => c === 'Mode').length > 1) die('the Mode column of the role table is there twice');
  const column = head.indexOf('Mode');
  const thread = only(roles, (c) => plain(c[0]) === 'Issue thread', 'the "Issue thread" row of the role table');
  const mode = need(thread[column], 'the Mode column of the role table');
  const modes = rows(part('harness/docs/t3.md', 'Permission modes'));
  const t3 = need(modes[0], 'the permission mode table').findIndex((c) => c.startsWith('T3 Code'));
  if (modes[0].filter((c) => c.startsWith('T3 Code')).length > 1) die('the T3 Code column of the permission mode table is there twice');
  const named = only(modes, (c) => c[0] === mode, `the "${mode}" row of the permission mode table`);
  const runtimeMode = need(named[t3]?.match(/\(`([a-z-]+)`\)/)?.[1], `the T3 name of "${mode}"`);
  return { mode, runtimeMode };
}

function cap(fleet, copies) {
  return Number(policy(tunable('fleet.md', copies), 'Caps', 'Fleet mode', fleet, [['Issue threads open', /^\d+$/]])[0]);
}

// The Level and Mode paragraph and the other lines are the brief's own. Only
// its blanks are filled, and none of them with the issue's text.
// `<Seat>: #<issue> <the task in a few words>`. The issue's title is data: only
// plain characters of it, and only its first words, reach the thread.
function titleOf(level, number, said) {
  const words = [];
  for (const word of String(said || '').replace(/[^\p{L}\p{M}\p{N} .,:;'()\/_+-]/gu, ' ').split(/\s+/).filter(Boolean)) {
    if (words.length === 8 || (words.length && [...words, word].join(' ').length > 50)) break;
    words.push(word.slice(0, 50));
  }
  const task = words.join(' ').replace(/[ .,:;(\/+-]+$/, '');
  return `${level[0].toUpperCase()}${level.slice(1)}: #${number}${task && ` ${task}`}`;
}

function firstMessage({ title, level, row, work, url, mode, runtimeMode, base, followUp }) {
  let brief = need(part('skills/dispatch/brief.md', 'The worker brief').match(/^```markdown\n([\s\S]*?)\n```$/m)?.[1], 'the worker brief');
  const fill = (blank, value) => {
    if (!blank.test(brief)) die(`the worker brief lost the blank ${blank}: the script needs updating`);
    brief = brief.replace(blank, () => value);
  };
  fill(/<title>/, title);
  // The skill is named by its phrase, never by where it sits.
  policy(core('skills/dispatch/helper-start.md'), 'Naming a skill', 'Phrase', `factory ${level}`, [['Skill', /^factory-worker$/]]);
  fill(/<phrase>/, `factory ${level}`);
  fill(/<level>/g, level);
  // With no work mode the line goes: the worker then picks the mode itself.
  if (work) fill(/<mode>/, work);
  else fill(/^\*\*Mode:\*\* <mode>\n/m, '');
  fill(/<the level's row>/, row);
  fill(/<link or path>/, url);
  fill(/<link to the section>/, 'the ticket and its comments');
  fill(/<branch>/, base);
  fill(/<one sentence, the outcome>/, followUp ? `what the follow-up comment ${followUp} asks, in one PR` : 'the desired behaviour the ticket states, in one PR');
  fill(/^\*\*Permission mode:\*\*.*$/m, `**Permission mode:** ${mode} (\`${runtimeMode}\`)`);
  fill(/^\*\*Boundaries:\*\* Touches <\.\.\.>\. Must not touch <\.\.\.>\. Seam to test <\.\.\.>\.$/m,
    '**Boundaries:** Touches, Must not touch and Seam to test as the ticket\'s Technical Dependencies block says.');
  fill(/<the acceptance checks>/, followUp ? `what the comment ${followUp} asks holds, with a check that shows it` : 'the ticket\'s acceptance checks pass');
  // `<skill>/<file>` is the brief's own wording, not a blank.
  const left = (brief.match(/<[^>\n]*>/g) || []).filter((b) => !['<skill>', '<file>'].includes(b));
  if (left.length) die(`the worker brief has a blank the script does not fill: ${left.join(' ')}`);
  return brief;
}

// ---- the project's profile ------------------------------------------------------
// The policy files the project replaces (docs/specs/modular-load/policy.md, "How
// a project override is found"). The profile is data: one line form and one
// relative path form pass, and any other line stops the run, since skipping it
// would leave the core file in use without saying so.
const OVERRIDE = /^- \*\*([A-Za-z0-9_-]+\.md):\*\* +([A-Za-z0-9_.][A-Za-z0-9_.\/-]*)$/;
function overrides(text) {
  const files = {};
  const listed = section(text.replace(/<!--[\s\S]*?-->/g, ''), 'Policy') || '';
  listed.split('\n').map((l) => l.trim()).filter(Boolean).forEach((line, i) => {
    const [, name, file] = line.match(OVERRIDE) || [];
    if (!name || file.includes('..')) die(`the profile: line ${i + 1} under "## Policy" is not "- **<file>.md:** <path inside the project>"`);
    if (files[name]) die(`the profile names ${name} twice under "## Policy"`);
    files[name] = file;
  });
  return files;
}
function profile(dir) {
  let text = '';
  let found = true;
  try { text = fs.readFileSync(path.join(dir, 'docs', 'agents', 'factory.md'), 'utf8'); } catch (e) {
    if (e.code !== 'ENOENT') die(`cannot read the profile: ${e.message}`);
    found = false;
  }
  const labels = labelNames(text);
  // No profile, or no mode in it: pilot.
  const fleet = (section(text, 'Fleet') || '').match(/\*\*Mode:\*\*\s*(\w+)/)?.[1]?.toLowerCase();
  const notices = found ? [] : ['no profile at docs/agents/factory.md: fleet mode pilot and the core policy files are assumed'];
  return { labels, fleet: ['pilot', 'steady'].includes(fleet) ? fleet : 'pilot', copies: { dir, files: overrides(text) }, notices };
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
const READ = ['level', 'mode', 'seat', 'risk', 'weight', 'touches', 'must not touch', 'seam to test', 'runs on', 'blocked by', 'base', 'sub-issue of'];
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
  // HTML that is not the code host's page, the script does not guess at.
  let root;
  try { root = parse(html); } catch (e) {
    if (!(e instanceof NotThePage)) throw e;
    return { unsafe: 'the code host\'s rendering of the body is not well-formed HTML, so the script cannot read it' };
  }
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
  // These may be left out, so one shown only elsewhere must not read as left out.
  for (const key of ['level', 'mode', 'weight', 'sub-issue of']) {
    if (!(key in out) && bold(key)) {
      return { unsafe: `the body names "${key}" in bold, but not as an item of the Technical Dependencies list: a reader may take it as part of the block` };
    }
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
// A Mode line is read the same way.
const WORK = /^`?(build|plan|frame)`?(?:$|[.,;:]|\s*\()/i;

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

// A sub-issue (skills/tickets/ticket-format.md) names its one task, its lead's
// seat on a Level line, and its run's integration branch as Base. Returns the
// task's number (0 for an issue with no Sub-issue of line) and the refusals.
function subIssue(mine, number, run) {
  if (mine['sub-issue of'] === undefined) return { task: 0, reasons: [] };
  const reasons = [];
  const named = [...new Set([...[mine['sub-issue of'], ...(mine['sub-issue of links'] || [])].join(' ')
    .matchAll(/#(\d+)\b|\/issues\/(\d+)\b/g)].map((m) => Number(m[1] || m[2])))];
  const one = named.length === 1 && named[0] > 0 && named[0] !== number;
  if (!one) reasons.push('the Sub-issue of line does not name one other issue: write its task as #<number>');
  if (mine.level === undefined) reasons.push('a sub-issue names its lead\'s seat on a Level line, and it has none');
  if (!run) reasons.push('a sub-issue\'s Base is its run\'s integration branch, the head of an open final PR, and this Base is not');
  return { task: one ? named[0] : 0, reasons };
}

// The newest FOLLOW-UP: comment after the newest MERGED: one, both written
// since this run's final PR was opened (skills/factory-ship/run-child.md, rule 6).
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

// The seat-start line of the thread's start (harness/scripts/seat.mjs), from the
// same rows as its model. A refusal of that rule refuses the start.
function seatLineFor(seat, { text }, { down, reasoning, why }) {
  try { return seatStart(text, seat, { down, reasoning: reasoning || undefined, why }); } catch (e) { return die(e.message); }
}

function decide(arg, options) {
  const repo = gh(['repo', 'view', '--json', 'url,defaultBranchRef']);
  const issue = gh(['issue', 'view', arg, '--json', 'number,url,state,title,body,labels,comments']);
  if (!Number.isInteger(issue.number) || issue.url !== `${repo.url}/issues/${issue.number}`) {
    die(`${arg} is not an issue of the repository in this folder (${repo.url})`);
  }
  const top = spawnSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' });
  const project = top.status === 0 ? top.stdout.trim() : process.cwd();
  const { labels, fleet, copies, notices: profileNotices } = profile(project);
  const open = all(['issue', 'list', '--state', 'open', '--json', 'number,labels']);
  const prs = all(['pr', 'list', '--state', 'open', '--json', 'number,url,body,headRefName,baseRefName,isCrossRepository,createdAt,closingIssuesReferences,files,changedFiles']);
  const page = rendered(issue.number);
  if (page.number !== issue.number) die(`the code host's rendering of #${issue.number} could not be read`);

  const reasons = [];
  const refuse = (why) => reasons.push(why);
  const has = names(issue);
  const settings = settingsOf(project);
  const switches = switchesFrom(settings.text);
  if (switches.hold && !options.ownerSaid) refuse('.factory says "Project on hold: yes": nothing starts. Only the owner\'s word to start this one lifts it, once (--owner-said-start)');
  if (issue.state !== 'OPEN') refuse(`the issue is ${issue.state.toLowerCase()}`);
  if (!has.includes(labels['ready-for-agent'])) refuse(`no approval label: it is not labelled ${labels['ready-for-agent']}`);
  for (const state of HELD.filter((s) => has.includes(labels[s]))) refuse(`a thread is already linked: it is labelled ${labels[state]}`);
  for (const state of STATES.filter((s) => s !== 'ready-for-agent' && !HELD.includes(s))) {
    if (has.includes(labels[state])) refuse(`it is also labelled ${labels[state]}: an issue is in one state`);
  }
  if (linked(page.body, issue.comments)) refuse('a thread is already linked on the issue, and no later comment says BLOCKED: or MERGED:');
  for (const pr of prs.filter((p) => closes(p, issue.number, repo.url))) refuse(`a PR is already open for it: ${pr.url}`);

  const read = block(page.body_html);
  const mine = read?.unsafe ? null : read;
  const main = repo.defaultBranchRef?.name || die('the repository has no default branch');
  let level = '', work = '', seniority, tiers, row, risk = '', heavy = false, base = '', touches = [], followUp = '', subIssueOf = 0;
  if (read?.unsafe) refuse(read.unsafe);
  else if (!mine) refuse('no Technical Dependencies block');
  else {
    risk = firstWord(mine.risk || '');
    const listed = pathsIn(mine.touches);
    touches = listed.paths;
    for (const t of listed.unread) refuse(`cannot read a Touches path: ${JSON.stringify(t)}`);
    seniority = tunable('seniority.md', copies);
    tiers = tiersFrom(tunable('models.md', copies));
    if (mine.level !== undefined) {
      level = firstWord(mine.level);
      if (!rowNames(seniority, 'Levels', 'Level').includes(level)) refuse('the Level line of the Technical Dependencies block names no level');
    } else {
      const seat = firstWord(mine.seat || '');
      if (rowNames(seniority, 'Old Seat lines', 'Seat').includes(seat)) [level] = policy(seniority, 'Old Seat lines', 'Seat', seat, [['Level', ONE]]);
      else refuse('the Technical Dependencies block has no Level line, and no Seat line that names a level');
    }
    if (mine.mode !== undefined) {
      work = mine.mode.match(WORK)?.[1].toLowerCase() || '';
      if (!work) refuse('the Mode line of the Technical Dependencies block is not build, plan or frame: write one of the three, or leave the line out');
    }
    if (rowNames(seniority, 'Levels', 'Level').includes(level)) {
      row = levelRow(level, seniority, tiers);
      if (work && !row.modes.includes(work)) refuse(`level ${level} does not run ${work} mode`);
    } else if (level && mine.level === undefined) die(`${seniority.file}, "## Levels" has no row "${level}"`);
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

    const sub = subIssue(mine, issue.number, run);
    subIssueOf = sub.task;
    sub.reasons.forEach(refuse);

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

  // An issue a thread holds, whichever state the thread put on it.
  const busy = open.filter((i) => i.number !== issue.number && HELD.some((s) => names(i).includes(labels[s])));
  const fromFleet = switches.threads === 'fleet';
  const limit = fromFleet ? cap(fleet, copies) : Number(switches.threads);
  if (busy.length >= limit) refuse(`cap reached: ${busy.length} open issue(s) held by a thread, and ${fromFleet ? `${fleet} mode` : '.factory'} allows ${limit} (${busy.map((i) => '#' + i.number).join(', ')})`);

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
  const shown = [...profileNotices, ...switches.notices];
  if (reasons.length) return { ...head, reasons, ...(shown.length && { notices: shown }) };

  const { tier, effort } = tierFor(level, risk, heavy, seniority, tiers);
  const seat = seatFor(level, tier, seniority, tiers);
  const picked = modelFor(seat, settings, options);
  if (picked.refusal) return { ...head, ok: false, reasons: [picked.refusal] };
  const seatLine = seatLineFor(seat, settings, options);
  if (seatLine.refusal) return { ...head, ok: false, reasons: [seatLine.refusal] };
  const notices = [...profileNotices, ...switches.notices, ...picked.notices];
  if (switches.hold) notices.push('.factory says the project is on hold: started on the owner\'s word, for this start only');
  const { mode, runtimeMode } = threadMode();
  const title = titleOf(level, issue.number, issue.title);
  return {
    ...head,
    title,
    level,
    ...(subIssueOf && { subIssueOf }),
    ...(work && { mode: work }),
    risk,
    tier,
    modelSeat: seat,
    effort: picked.effort ?? effort,
    seatLine: seatLine.line,
    ...(picked.selection && { modelSelection: picked.selection }),
    startWork: switches.startWork,
    ...(notices.length && { notices }),
    permissionMode: mode,
    runtimeMode,
    baseRef: `origin/${base}`,
    message: firstMessage({ title, level, row: row.said, work, url: issue.url, mode, runtimeMode, base, followUp }),
    unchecked: switches.startWork === 'ask' ? [...UNCHECKED, ASK_FIRST] : UNCHECKED,
  };
}

// The issue, then the options, each with its value.
function parseCommand([first = '', ...rest]) {
  const options = { down: [], reasoning: '', ownerSaid: false, why: undefined };
  for (let i = 0; i < rest.length; i += 2) {
    const [name, value = ''] = [rest[i], rest[i + 1]];
    // The one option with no value.
    if (name === '--owner-said-start' && !options.ownerSaid) { options.ownerSaid = true; i -= 1; }
    else if (name === '--down' && NAME.test(value)) options.down.push(value);
    else if (name === '--reasoning' && !options.reasoning && REASONING.includes(value)) options.reasoning = value;
    else if (name === '--why' && options.why === undefined && value.trim() && value.length <= 200 && !/[\r\n]/.test(value)) options.why = value;
    else return null;
  }
  const arg = first.replace(/^#/, '');
  return /^(\d+|https:\/\/\S+\/issues\/\d+)$/.test(arg) ? { arg, options } : null;
}

const command = parseCommand(process.argv.slice(2));
if (!command) {
  console.error('usage: launch.mjs <issue number or URL> [--down <provider>[/<model>]]... [--reasoning low|medium|high|xhigh|max] [--why "<reason>"] [--owner-said-start]');
  process.exit(2);
}
try {
  const result = decide(command.arg, command.options);
  console.log(JSON.stringify(result, null, 2));
  process.exitCode = result.ok ? 0 : 1;
} catch (e) {
  if (!(e instanceof Unreadable)) throw e;
  console.log(JSON.stringify({ ok: false, reasons: [e.message] }, null, 2));
  process.exitCode = 2;
}
