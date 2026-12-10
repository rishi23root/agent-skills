#!/usr/bin/env node
// The run log: one JSON line per worker run. See harness/skills/runlog/SKILL.md.
//
//   node harness/scripts/runlog.mjs add --type feature --size small --level junior --mode build --placement subagent \
//        --provider anthropic --model <id> --effort medium --status DONE [--ticket <link>] \
//        [--tokens N] [--minutes N] [--rounds N] [--outcome pending] [--lesson "..."]
//        [--replies N] [--first-turn N] [--first-worker N] [--end-context N]
//        [--failed-start] [--cannot network,code-host,tokens]
//        [--seat-line "Seat start: ..."]
//        A row needs --tokens N, or --cannot tokens when the harness returned no count.
//   node harness/scripts/runlog.mjs smoke --provider <name> --model <id> --result pass|fail [--cannot ...]
//   node harness/scripts/runlog.mjs health [--provider <name> [--model <id>]]
//   node harness/scripts/runlog.mjs close --ticket <link> --outcome merged [--rounds N]
//        [--tokens N and the other measured flags, when the ticket has one row to close]
//   node harness/scripts/runlog.mjs close --ticket <link> --outcome reverted|defect-after-merge
//   node harness/scripts/runlog.mjs summary
//   node harness/scripts/runlog.mjs audit
//
// Rows written before levels carry `seat` in place of `level` and `mode`.
// The file is append-only. `close` adds a closing line; it never rewrites a row.
// `smoke` adds a smoke test line, which is not a run row.
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs, runlogFile } from '../../scripts/lib.mjs';

const FILE = runlogFile();
// What can happen to a merged change later. Only `close` sets these.
const POST_MERGE = ['reverted', 'defect-after-merge'];
const ENUMS = {
  type: ['bug', 'feature', 'refactor', 'research', 'ops', 'docs', 'search', 'review', 'spec'],
  size: ['trivial', 'small', 'feature', 'project', 'fog'],
  level: ['junior', 'mid', 'senior', '10x', 'manager'],
  mode: ['build', 'plan', 'frame'],
  placement: ['here', 'subagent', 'thread'],
  status: ['DONE', 'DONE_WITH_CONCERNS', 'NEEDS_CONTEXT', 'BLOCKED'],
  outcome: ['pending', 'merged', 'sent-back', 'capped', 'abandoned', ...POST_MERGE],
};
// What a worker that did start could not do.
// `tokens`: the harness returned no token count for the run. It marks the record, not the provider, so health() skips it.
const LIMITS = ['network', 'code-host', 'git-write', 'outside-write', 'child-process', 'unattended', 'tokens'];
// Failed starts in a row that mark a provider or a model down.
const DOWN_AFTER = 3;
const PASSED = ['DONE', 'DONE_WITH_CONCERNS'];
const REQUIRED = ['type', 'size', 'level', 'placement', 'provider', 'model', 'effort', 'status'];
// One name per provider. A harness or a tool name stands for its provider; any
// other name is kept, in lower case.
const PROVIDERS = { claude: 'anthropic', claudeagent: 'anthropic', codex: 'openai', antigravity: 'google' };
const provider = (v) => PROVIDERS[v.toLowerCase()] ?? v.toLowerCase();
// The numbers usage.mjs --row prints: the flag and the row's field.
const MEASURED = { tokens: 'tokens', minutes: 'minutes', replies: 'replies', 'first-turn': 'firstTurn', 'first-worker': 'firstWorker', 'end-context': 'endContext' };
const [cmd, ...rest] = process.argv.slice(2);
const a = parseArgs(rest);
const die = (m) => { console.error(m); process.exit(1); };
const num = (v, k) => { if (v === undefined) return null; const n = Number(v); if (!Number.isFinite(n) || n < 0) die(`--${k} must be a number`); return n; };
const readLines = () => fs.existsSync(FILE)
  ? fs.readFileSync(FILE, 'utf8').split('\n').filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean)
  : [];
// The outcome a row must have for a closing line to change it.
const closesFrom = (outcome) => (POST_MERGE.includes(outcome) ? 'merged' : 'pending');
const wasMerged = (r) => r.outcome === 'merged' || POST_MERGE.includes(r.outcome);
// Run rows, with every closing line applied in order to the rows before it
// for the same ticket: a final outcome to pending rows, a post-merge outcome
// to merged rows.
const read = () => {
  const rows = [];
  for (const r of readLines()) {
    if (r.kind === 'smoke') continue;
    if (r.kind !== 'close') { rows.push({ ...r }); continue; }
    for (const row of rows) {
      if (row.ticket !== r.ticket || row.outcome !== closesFrom(r.outcome)) continue;
      row.outcome = r.outcome; row.closed = r.t;
      if (r.rounds != null) row.rounds = r.rounds;
      for (const field of Object.values(MEASURED)) if (r[field] != null) row[field] = r[field];
    }
  }
  return rows;
};
const cannot = (v) => {
  if (v === undefined) return [];
  const names = typeof v === 'string' ? [...new Set(v.split(',').map((s) => s.trim()).filter(Boolean))] : [];
  if (!names.length || names.some((n) => !LIMITS.includes(n))) die(`--cannot takes a comma list of: ${LIMITS.join(', ')}`);
  return names;
};
// What each line of the log says about whether a provider and model can run:
// run rows and smoke test lines, in file order, with the line number.
const evidence = () => (fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8').split('\n') : []).flatMap((text, i) => {
  let r;
  try { r = JSON.parse(text); } catch { return []; }
  const smoke = r?.kind === 'smoke';
  if (!r || (r.kind && !smoke) || typeof r.provider !== 'string' || typeof r.model !== 'string') return [];
  if (!smoke && !ENUMS.status.includes(r.status)) return [];
  return [{
    line: i + 1, t: r.t, ticket: r.ticket, smoke, provider: provider(r.provider), model: r.model,
    failedStart: smoke ? r.result === 'fail' : r.failedStart === true,
    passed: smoke ? r.result === 'pass' : PASSED.includes(r.status),
    cannot: Array.isArray(r.cannot) ? r.cannot : [],
  }];
});
// The health of one provider, or of one of its models, from its evidence.
const health = (items) => {
  let streak = 0, down = null, good = null;
  const limits = new Map();
  for (const e of items) {
    if (e.failedStart) { streak++; if (streak >= DOWN_AFTER) down = e; continue; }
    // It started, so the failed starts are no longer in a row. Only a pass
    // brings back a provider already down.
    streak = 0;
    if (e.passed) { down = null; good = e; }
    // A passing run may never have needed what an earlier one lacked, so only a
    // smoke test, which is a fresh check, drops a limit.
    if (e.smoke && e.passed) limits.clear();
    for (const name of e.cannot) if (name !== 'tokens') limits.set(name, e);
  }
  const last = items.at(-1);
  if (down) return { state: 'down', last, shown: down };
  if (limits.size) return { state: `limited: ${[...limits.keys()].sort().join(', ')}`, last, shown: [...limits.values()].sort((x, y) => y.line - x.line)[0] };
  return { state: 'ok', last, shown: good ?? last };
};
// Who ran, for a listing: an old row has a seat and no level.
const who = (r) => r.level ?? r.seat;
const checkEnum = (k, v) => { if (!ENUMS[k].includes(v)) die(`--${k} must be one of: ${ENUMS[k].join(', ')}`); };
// A token count from the harness: digits only, at least 1.
const tokenCount = (v) => (typeof v === 'string' && /^\d+$/.test(v) && Number(v) >= 1 ? Number(v) : die('--tokens takes the count the harness returned, a whole number above 0; with none, use --cannot tokens'));
// The seat-start line seat.mjs prints: a row line, or the no-row line.
const SEAT_ROW = /^Seat start: (junior|mid|senior|10x), row (\d+) of (\d+), (\S+) (\S+), reasoning (\S+)(, reason: .+)?$/;
const SEAT_NO_ROW = /^Seat start: (junior|mid|senior|10x), no row, this session's own model, reason: .+$/;
const SEAT_LINE_MAX = 400;

if (cmd === 'add') {
  for (const k of REQUIRED) if (typeof a[k] !== 'string') die(`missing --${k}`);
  a.outcome ??= 'pending';
  // --mode is the one enum a row may leave out: the manager and a helper have none.
  for (const k of Object.keys(ENUMS)) if (k !== 'mode' || a.mode !== undefined) checkEnum(k, a[k]);
  if (POST_MERGE.includes(a.outcome)) die(`--outcome ${a.outcome} is set by close, on a ticket already closed as merged`);
  if (a['failed-start'] !== undefined && a['failed-start'] !== true) die('--failed-start takes no value');
  if (a['failed-start'] && a.status !== 'BLOCKED') die('--failed-start needs --status BLOCKED');
  if (a['failed-start'] && a.cannot !== undefined) die('a failed start never ran: leave out --cannot');
  const limits = cannot(a.cannot);
  if (a.tokens !== undefined) tokenCount(a.tokens);
  if (!a['failed-start']) {
    const none = limits.includes('tokens');
    if (a.tokens === undefined && !none) die('give --tokens <the count the harness returned>, or --cannot tokens when it returned none');
    if (a.tokens !== undefined && none) die('--tokens and --cannot tokens contradict each other');
  }
  const seatLine = a['seat-line'];
  if (seatLine !== undefined) {
    const malformed = () => die('--seat-line takes the seat-start line as harness/scripts/seat.mjs prints it');
    if (typeof seatLine !== 'string' || seatLine.length > SEAT_LINE_MAX) malformed();
    const parts = seatLine.match(SEAT_ROW);
    if (parts) {
      const [, , n, m, shown, model, reasoningShown, reasonPart] = parts;
      if (Number(n) < 1 || Number(n) > Number(m) || (Number(n) > 1 && reasonPart === undefined)) malformed();
      if (provider(shown) !== provider(a.provider)) die(`--seat-line names ${provider(shown)} but the row logs ${provider(a.provider)}`);
      if (model !== a.model) die(`--seat-line names ${model} but the row logs ${a.model}`);
      if (reasoningShown !== 'default' && reasoningShown !== a.effort) die(`--seat-line names ${reasoningShown} but the row logs ${a.effort}`);
    } else if (!SEAT_NO_ROW.test(seatLine)) malformed();
  }
  // A council voice (a spec row with no mode) and a review voice run no seat's start.
  const seatRun = ['subagent', 'thread'].includes(a.placement) && a.type !== 'review' && !(a.type === 'spec' && a.mode === undefined);
  if (seatRun && seatLine === undefined) die('a seat run needs --seat-line "<the seat-start line>": harness/scripts/seat.mjs prints it');
  const row = {
    t: new Date().toISOString(), type: a.type, size: a.size, level: a.level, mode: a.mode ?? null, placement: a.placement,
    provider: provider(a.provider), model: a.model, effort: a.effort, seatLine: typeof seatLine === 'string' ? seatLine : null, status: a.status, outcome: a.outcome,
    rounds: num(a.rounds, 'rounds'),
    ...Object.fromEntries(Object.entries(MEASURED).map(([flag, field]) => [field, num(a[flag], flag)])),
    ticket: typeof a.ticket === 'string' ? a.ticket : null,
    failedStart: a['failed-start'] === true, cannot: limits,
    extras: typeof a.extras === 'string' ? a.extras.split(',').map((s) => s.trim()).filter(Boolean) : [],
    lesson: typeof a.lesson === 'string' ? a.lesson : null,
  };
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.appendFileSync(FILE, JSON.stringify(row) + '\n');
  console.log('logged to ' + FILE);
} else if (cmd === 'close') {
  if (typeof a.ticket !== 'string') die('missing --ticket');
  checkEnum('outcome', a.outcome);
  if (!fs.existsSync(FILE)) die('no log file at ' + FILE);
  if (a.outcome === 'pending') die('--outcome must be a final outcome, not pending');
  const rounds = a.rounds !== undefined ? num(a.rounds, 'rounds') : null;
  const from = closesFrom(a.outcome);
  // Rounds belong to the review before the merge. A later event does not change them.
  if (from === 'merged' && rounds != null) die(`--rounds cannot be set with --outcome ${a.outcome}`);
  const n = read().filter((r) => r.ticket === a.ticket && r.outcome === from).length;
  if (!n) die(`no ${from} row for that ticket`);
  if (a.tokens !== undefined) tokenCount(a.tokens);
  const measured = Object.fromEntries(Object.entries(MEASURED).filter(([flag]) => a[flag] !== undefined).map(([flag, field]) => [field, num(a[flag], flag)]));
  if (from === 'merged' && Object.keys(measured).length) die(`measured numbers cannot be set with --outcome ${a.outcome}`);
  // One record measures one run. Copied onto several rows it would count twice.
  // --provider and --model, which usage.mjs --row also prints, stay as added.
  if (Object.keys(measured).length && n > 1) die(`${n} rows would close; measured numbers belong to one run. Pass them to add`);
  // Append a closing line. Earlier lines are never rewritten.
  fs.appendFileSync(FILE, JSON.stringify({ t: new Date().toISOString(), kind: 'close', ticket: a.ticket, outcome: a.outcome, rounds, ...measured }) + '\n');
  console.log(`closed ${n} row(s) as ${a.outcome}`);
} else if (cmd === 'smoke') {
  for (const k of ['provider', 'model', 'result']) if (typeof a[k] !== 'string') die(`missing --${k}`);
  if (!['pass', 'fail'].includes(a.result)) die('--result must be one of: pass, fail');
  if (a.result === 'fail' && a.cannot !== undefined) die('a failed start never ran: leave out --cannot');
  const limits = cannot(a.cannot);
  if (limits.includes('tokens')) die('tokens marks a run row, not a smoke test');
  const line = { t: new Date().toISOString(), kind: 'smoke', provider: provider(a.provider), model: a.model, result: a.result, cannot: limits };
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.appendFileSync(FILE, JSON.stringify(line) + '\n');
  console.log('logged to ' + FILE);
} else if (cmd === 'health') {
  for (const k of ['provider', 'model']) if (a[k] !== undefined && typeof a[k] !== 'string') die(`--${k} needs a value`);
  if (a.model !== undefined && a.provider === undefined) die('--model needs --provider');
  const wanted = a.provider === undefined ? null : provider(a.provider);
  const all = evidence().filter((e) => wanted === null || e.provider === wanted);
  // One line for the provider over all its models, then one line per model.
  const records = [];
  const asked = wanted === null ? [...new Set(all.map((e) => e.provider))].sort() : [wanted];
  for (const p of asked) {
    const own = all.filter((e) => e.provider === p);
    const models = a.model === undefined ? [...new Set(own.map((e) => e.model))].sort() : [a.model];
    records.push([p, '(any)', own], ...models.map((m) => [p, m, own.filter((e) => e.model === m)]));
  }
  console.log(`health from ${FILE}. A provider or model with no rows is ok.`);
  console.log('provider | model | state | last seen | shown by');
  for (const [p, m, items] of records) {
    if (!items.length) { console.log(`${p} | ${m} | ok | - | no rows`); continue; }
    const { state, last, shown } = health(items);
    console.log(`${p} | ${m} | ${state} | ${last.t ?? '-'} | line ${shown.line}, ${shown.smoke ? 'smoke test' : 'run'}${shown.ticket ? ', ' + shown.ticket : ''}`);
  }
} else if (cmd === 'summary') {
  const rows = read();
  if (!rows.length) { console.log('no rows in ' + FILE); process.exit(0); }
  const groups = new Map();
  for (const r of rows) { const k = `${r.type} | ${r.model}`; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(r); }
  const median = (xs) => { if (!xs.length) return '-'; const s = [...xs].sort((x, y) => x - y); return s[Math.floor((s.length - 1) / 2)]; };
  const middle = (g, field) => median(g.map((r) => r[field]).filter((x) => x != null));
  console.log('type | model | runs | finished | merged first time | stayed good | median tokens | median first turn | median at first worker | median end | median replies | note');
  for (const [k, g] of [...groups].sort()) {
    const done = g.filter((r) => r.outcome !== 'pending');
    // A merged row with no rounds recorded is not counted as a first-time merge.
    const clean = done.filter((r) => wasMerged(r) && r.rounds != null && r.rounds <= 1).length;
    const pct = (n, of) => Math.round((100 * n) / of) + '%';
    const share = done.length ? pct(clean, done.length) : '-';
    // Counted per PR, not per row: several runs can share one ticket. A row
    // with no ticket counts on its own.
    const prs = new Map();
    for (const r of g.filter(wasMerged)) { const id = r.ticket ?? r; prs.set(id, (prs.get(id) ?? true) && r.outcome === 'merged'); }
    const good = [...prs.values()].filter(Boolean).length;
    const stayed = prs.size ? `${pct(good, prs.size)} (${good}/${prs.size})` : '-';
    const capped = g.filter((r) => r.outcome === 'capped').length;
    const note = [capped ? `${capped} hit the round cap` : '', done.length < 10 ? 'too few to act on' : ''].filter(Boolean).join('; ');
    console.log(`${k} | ${g.length} | ${done.length} | ${share} | ${stayed} | ${['tokens', 'firstTurn', 'firstWorker', 'endContext', 'replies'].map((f) => middle(g, f)).join(' | ')} | ${note}`);
  }
  const lessons = rows.filter((r) => r.lesson).slice(-10);
  if (lessons.length) { console.log('\nLast lessons:'); for (const r of lessons) console.log(`- ${r.t.slice(0, 10)} ${r.type}/${who(r)}: ${r.lesson}`); }
} else if (cmd === 'audit') {
  const rows = read();
  const old = Date.now() - 14 * 86400000;
  const problems = [];
  rows.forEach((r, i) => {
    const why = [];
    if (!r.ticket) why.push('no ticket');
    if (r.status === 'DONE' && r.tokens == null && r.minutes == null && !r.cannot?.includes('tokens')) why.push('DONE with no tokens or minutes');
    if (r.outcome === 'pending' && Date.parse(r.t) < old) why.push('pending for more than 14 days');
    if ((wasMerged(r) || ['sent-back', 'capped'].includes(r.outcome)) && r.rounds == null) why.push(`${r.outcome} with no review rounds`);
    if (why.length) problems.push(`run ${i + 1}  ${String(r.t).slice(0, 10)}  ${r.type}/${who(r)}  ${r.ticket || '-'}: ${why.join('; ')}`);
  });
  console.log(`${rows.length} run row(s) in ${FILE}, ${problems.length} with weak evidence`);
  for (const p of problems) console.log('- ' + p);
  process.exit(problems.length ? 1 : 0);
} else die('usage: runlog.mjs add | close | smoke | health | summary | audit   (see the header of this file)');
