#!/usr/bin/env node
// Token and time numbers from session records. It prints numbers, model names
// and record file names only, never anything a message says.
//
//   node harness/scripts/usage.mjs <record or folder>... [--command factory] [--until <time>]
//   node harness/scripts/usage.mjs <record> --row
//
// A folder is read with its subfolders: every *.jsonl file is one session.
// --command keeps the sessions that began with that slash command. --until
// keeps the sessions that started before that time (ISO, UTC).
// --row prints one record's numbers as flags for runlog.mjs add and close.
//
// Only Claude Code records can be read. Any other record is "unknown".
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from '../../scripts/lib.mjs';

// The tool calls that start a worker, with any MCP server prefix removed.
const WORKER_TOOLS = ['Agent', 'Task', 'delegate_task'];
const die = (m) => { console.error(m); process.exit(1); };
// The detail the runlog skill sends an agent to, in "Tokens and time".
const HELP = `usage: usage.mjs <record or folder>... [--command <name>] [--until <time>] [--row]

Token and time numbers for the run log, read from session records. Never
estimate one of them.

The record is the run's own: each worker, native subagent or thread has a
*.jsonl file. Claude Code keeps them under ~/.claude/projects/, in one folder
per working directory, and a native subagent's file is in its parent
session's subagents/ folder.

--row <record>  prints one record's numbers as flags for runlog.mjs add.
                close takes the same flags when the ticket has exactly one
                row to close and the outcome is not a post-merge one; they
                replace that row's numbers.
(no --row)      prints a table, one session per line, and over several
                sessions their medians. A folder is read with its subfolders.
--command <name> keeps the sessions that began with that slash command.
--until <time>  keeps the sessions that started before that time (ISO, UTC).

What each number counts:
- tokens: all input, cache reads and writes included, plus output. Most of it
  is cache reads, so compare it only with another tokens.
- minutes: wall clock from the record's start to its last reply, waiting
  included.
- firstTurn, firstWorker, endContext: context sizes, the input of the first
  reply, of the reply that started the first worker, and of the last reply.
  firstWorker stays empty when no worker started.
- A forked session's record begins with copies of its parent's replies. They
  count in replies and the context sizes, never in tokens or minutes.
- A record still being written gives the numbers so far. A manager's own row
  counts its session up to then, not its workers' records.
- Only Claude Code records can be read. For another provider it says unknown
  and prints no flags: leave the fields empty. Unknown is not zero.`;
const a = parseArgs(process.argv.slice(2));
if (a.help !== undefined) { console.log(HELP); process.exit(0); }
// parseArgs reads the word after --row as its value. It is a path.
if (typeof a.row === 'string') { a._.push(a.row); a.row = true; }
for (const k of Object.keys(a)) if (!['_', 'row', 'command', 'until'].includes(k)) die(`unknown flag --${k}`);
for (const k of ['command', 'until']) if (a[k] === true) die(`--${k} needs a value`);
if (!a._.length) die('usage: usage.mjs <record or folder>... [--command <name>] [--until <time>] [--row]');
const until = a.until === undefined ? Infinity : Date.parse(a.until);
if (Number.isNaN(until)) die('--until must be a time, such as 2026-01-31 or 2026-01-31T12:00:00Z');

let failed = false;
// Errors name the file and the error code. A parser's own message would quote
// the record.
const fail = (m) => { console.error(m); failed = true; };
const find = (p) => {
  try {
    if (!fs.statSync(p).isDirectory()) return [p];
    return fs.readdirSync(p, { withFileTypes: true }).sort((x, y) => x.name.localeCompare(y.name))
      .flatMap((e) => (e.isDirectory() ? find(path.join(p, e.name)) : e.name.endsWith('.jsonl') ? [path.join(p, e.name)] : []));
  } catch (e) { fail(`cannot read ${p}: ${e.code || 'error'}`); return []; }
};

const textOf = (c) => (typeof c === 'string' ? c : Array.isArray(c) ? c.map((x) => x?.text || '').join(' ') : '');
const startedWith = (text, name) => {
  const m = text.match(/<command-name>\/([\w:-]+)<\/command-name>/) || text.match(/^\s*\/([\w:-]+)/);
  return !!m && m[1].split(':').pop() === name;
};

const measure = (file) => {
  let text;
  try { text = fs.readFileSync(file, 'utf8'); } catch (e) { fail(`cannot read ${file}: ${e.code || 'error'}`); return null; }
  const records = [];
  let skipped = 0;
  for (const line of text.split('\n')) {
    if (!line.trim()) continue;
    try { const r = JSON.parse(line); if (r && typeof r === 'object') records.push(r); else skipped++; } catch { skipped++; }
  }
  if (!records.length) { fail(`cannot read ${file}: no line of it is a JSON record`); return null; }
  if (skipped) console.error(`${file}: ${skipped} line(s) skipped, not JSON records`);

  // One entry per reply, in order. A reply is stored on one line per content
  // block, and each line repeats its usage, so it is counted by its id.
  const replies = new Map();
  // A fork starts with its parent's replies, marked forkedFrom. They are part
  // of the conversation, but their tokens and time were spent in the parent.
  let start = null, ownStart = null, end = null, opening = null, worker = null;
  for (const r of records) {
    const t = Date.parse(r.timestamp);
    if (!Number.isNaN(t)) { start ??= t; if (!r.forkedFrom) ownStart ??= t; }
    if (r.type === 'user' && !r.isMeta && opening === null) opening = textOf(r.message?.content);
    const m = r.message;
    if (r.type !== 'assistant' || m?.model === '<synthetic>') continue;
    const u = m?.usage;
    if (!Number.isFinite(u?.input_tokens) || !Number.isFinite(u?.output_tokens)) continue;
    const id = m.id ?? r.requestId ?? r.uuid;
    const seen = replies.get(id) ?? { model: m.model, copied: !!r.forkedFrom, uncached: 0, write: 0, read: 0, output: 0 };
    // The largest value wins: an early line can hold a partial output count.
    seen.uncached = Math.max(seen.uncached, u.input_tokens);
    seen.write = Math.max(seen.write, u.cache_creation_input_tokens || 0);
    seen.read = Math.max(seen.read, u.cache_read_input_tokens || 0);
    seen.output = Math.max(seen.output, u.output_tokens);
    replies.set(id, seen);
    if (!Number.isNaN(t) && !r.forkedFrom) end = t;
    if (worker === null && Array.isArray(m.content) && m.content.some((c) => c?.type === 'tool_use' && WORKER_TOOLS.includes(String(c.name).split('__').pop()))) worker = id;
  }

  const session = path.basename(file, '.jsonl');
  const kept = (a.command === undefined || startedWith(opening ?? '', a.command)) && (until === Infinity || start < until);
  const list = [...replies.values()];
  if (!list.length) return { session, kept, unknown: true };
  const context = (x) => x.uncached + x.write + x.read;
  const sum = (f) => list.reduce((n, x) => n + (x.copied ? 0 : f(x)), 0);
  const byModel = new Map();
  for (const x of list) byModel.set(x.model, (byModel.get(x.model) || 0) + 1);
  const models = [...byModel].sort((x, y) => y[1] - x[1]).map(([name]) => name);
  return {
    session, kept, models, replies: list.length,
    firstTurn: context(list[0]), firstWorker: worker === null ? null : context(replies.get(worker)),
    end: context(list.at(-1)), peak: list.reduce((n, x) => Math.max(n, context(x)), 0),
    input: sum(context), read: sum((x) => x.read), write: sum((x) => x.write), uncached: sum((x) => x.uncached), output: sum((x) => x.output),
    // Wall clock from the first line to the last reply, waiting included.
    minutes: ownStart === null || end === null ? null : Math.round((end - ownStart) / 60000),
  };
};

const files = a._.flatMap(find);
if (a.row && files.length !== 1) die(`--row takes one record; found ${files.length}`);
if (!files.length) die('no session records (*.jsonl) found');
const sessions = files.map(measure).filter((s) => s?.kept);

if (a.row) {
  const s = sessions[0];
  if (!s) process.exit(1);
  // No flags at all, so runlog leaves the fields empty rather than at zero.
  if (s.unknown) console.error(`${s.session}: unknown. No Claude Code usage in this record, so there are no flags to pass`);
  else console.log([
    '--provider anthropic', `--model ${s.models[0]}`, `--tokens ${s.input + s.output}`,
    s.minutes === null ? '' : `--minutes ${s.minutes}`, `--replies ${s.replies}`, `--first-turn ${s.firstTurn}`,
    s.firstWorker === null ? '' : `--first-worker ${s.firstWorker}`, `--end-context ${s.end}`,
  ].filter(Boolean).join(' '));
} else if (sessions.length) {
  const COLUMNS = [['replies', 'replies'], ['first turn', 'firstTurn'], ['first worker', 'firstWorker'], ['end', 'end'], ['peak', 'peak'],
    ['input', 'input'], ['cache read', 'read'], ['cache write', 'write'], ['uncached', 'uncached'], ['output', 'output']];
  console.log(['session', 'model', ...COLUMNS.map(([h]) => h)].join(' | '));
  for (const s of sessions) console.log([s.session, s.unknown ? 'unknown' : s.models.join('+'), ...COLUMNS.map(([, k]) => (s.unknown ? 'unknown' : s[k] ?? '-'))].join(' | '));
  const known = sessions.filter((s) => !s.unknown);
  if (sessions.length > 1 && known.length) {
    const values = (k) => known.map((s) => s[k]).filter((v) => v !== null).sort((x, y) => x - y);
    const median = (k) => { const v = values(k); return v.length ? Math.round((v[(v.length - 1) >> 1] + v[v.length >> 1]) / 2) : '-'; };
    const unknown = sessions.length - known.length;
    console.log(`\nmedian of ${known.length} session(s): first turn ${median('firstTurn')} | first worker ${median('firstWorker')} (${values('firstWorker').length}) | end ${median('end')} | replies ${median('replies')} | input ${median('input')}${unknown ? ` (${unknown} unknown, left out)` : ''}`);
  }
} else console.error('no session matched');
process.exit(failed ? 1 : 0);
