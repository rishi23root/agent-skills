#!/usr/bin/env node
// Checks the setup test run: the one tiny task the owner runs with /factory
// after the factory's setup has written its files. It reads the test PR, the
// run log, the project's `.factory` and the default branch, and reports six
// checks, each `ok` or `missing` (`unknown` where a check says so).
//
//   node harness/scripts/setup-test.mjs [--pr <number or URL>] [--project <dir>] [--json]
//
// --project defaults to the current folder. Without --pr, the first of the
// last 20 PRs whose title contains "Setup test run" is the test PR.
// Check 5 reads a PR's escape line, "Model row: <provider> <model>, because <reason>",
// when the build ran on another row of its seat.
// Exit code 0: all six checks ok. 1: at least one is not ok, or no test PR
// was found. 2: the repository, the PR or a git read could not be read, or the
// command line is wrong. It writes nothing but git's fetch results.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs, runlogFile } from '../../scripts/lib.mjs';
import { mainCheckout, modelRows, readSettings } from './dot-factory.mjs';

const TIMEOUT = 15000;
const BASE_REQUIRED = 'docs/agents/factory.md';
const SETUP_FILES = ['AGENTS.md', 'decisions.md', '.claude/agents/junior.md', '.claude/agents/review-voice.md', '.claude/settings.json', '.codex/config.toml'];
// The same provider names runlog.mjs writes: a row's provider is compared under them.
const PROVIDER_ALIAS = { claude: 'anthropic', claudeagent: 'anthropic', codex: 'openai', antigravity: 'google' };
const VERDICT = /^Factory-Review:\s*APPROVE\s+([0-9a-f]{7,40})\s+patch\s+([0-9a-f]{40,64})\s*$/gm;
const ESCAPE_LINE = /^\s*(?:\*\*)?Model row:(?:\*\*)?\s*([A-Za-z0-9][\w.:\/@-]*)\s+([A-Za-z0-9][\w.:\/@-]*)\s*,\s*because\s+\S/gim;
const NOT_SET = /^(not set|none|same|n\/a|-)$/i;

// Runs a command with no shell. Git never prompts: a fetch that needs a login fails.
const run = (cmd, args, cwd) => {
  const r = spawnSync(cmd, args, {
    encoding: 'utf8', timeout: TIMEOUT, cwd, maxBuffer: 64 * 1024 * 1024,
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
  });
  const ok = r.status === 0 && !r.error;
  return { ok, out: r.stdout || '', err: (r.error?.message || r.stderr || '').trim() };
};
const parseJson = (r, what) => {
  try { return JSON.parse(r.out); } catch { throw new Error(`${what} is not JSON`); }
};
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const nonEmpty = (v) => typeof v === 'string' && v.trim() !== '';
const provider = (v) => { const k = String(v).toLowerCase(); return PROVIDER_ALIAS[k] ?? k; };
const same = (a, b) => provider(a.provider) === provider(b.provider) && String(a.model).toLowerCase() === String(b.model).toLowerCase();
const row = (check, ok, found) => ({ check, state: ok ? 'ok' : 'missing', found });
const texts = (pr) => [pr.body || '', ...(pr.comments || []).map((c) => c.body || '')];

// The repository's slug, from gh. Not readable: throws with the reason.
function readRepo(dir) {
  const r = run('gh', ['repo', 'view', '--json', 'nameWithOwner,defaultBranchRef'], dir);
  if (!r.ok) throw new Error(`the repository cannot be read: ${r.err || 'gh repo view failed'}`);
  const v = parseJson(r, 'the repository');
  if (!nonEmpty(v.nameWithOwner)) throw new Error('the repository cannot be read: gh gave no name');
  return v.nameWithOwner;
}

// The number of the first PR whose title says "Setup test run", or null.
function findPr(dir) {
  const r = run('gh', ['pr', 'list', '--state', 'all', '--limit', '20', '--json', 'number,title'], dir);
  if (!r.ok) throw new Error(`the PRs cannot be listed: ${r.err || 'gh pr list failed'}`);
  const hit = parseJson(r, 'the PR list').find((p) => String(p.title ?? '').toLowerCase().includes('setup test run'));
  return hit ? hit.number : null;
}

// "#12" or a PR URL to its number. Anything else is a usage error.
export function prNumber(v) {
  const s = String(v).trim();
  const m = s.match(/^#?(\d+)$/) || s.match(/\/pull\/(\d+)(?:[/?#]|$)/);
  if (!m) throw new Error(`--pr takes a PR number or its URL, not "${s}"`);
  return m[1];
}

function readPr(dir, n) {
  const fields = 'number,url,title,body,baseRefName,headRefOid,labels,comments,closingIssuesReferences';
  const r = run('gh', ['pr', 'view', String(n), '--json', fields], dir);
  if (!r.ok) throw new Error(`PR #${n} cannot be read: ${r.err || 'gh pr view failed'}`);
  return parseJson(r, `PR #${n}`);
}

// Check 1. Sets ctx.issues to the issue numbers the test is tied to.
function checkIssue(ctx) {
  const { pr, slug, dir, settings } = ctx;
  const closing = (pr.closingIssuesReferences || []).map((c) => c.number).filter(Number.isInteger);
  let issues = closing;
  if (!issues.length) {
    const body = pr.body || '';
    const cands = new Set([...body.matchAll(/#(\d+)\b/g)].map((m) => Number(m[1])));
    for (const m of body.matchAll(new RegExp(`github\\.com/${escapeRe(slug)}/issues/(\\d+)`, 'g'))) cands.add(Number(m[1]));
    // At most five candidates are looked up, in the order they appear.
    issues = [...cands].slice(0, 5).filter((n) => run('gh', ['issue', 'view', String(n), '--json', 'number'], dir).ok);
  }
  ctx.issues = issues;
  if (issues.length) return row('An issue for the test, linked from the PR', true, `issue #${issues[0]} linked`);
  const sw = switchValue(settings.text, 'File issues');
  if (sw && sw.toLowerCase().startsWith('off')) return row('An issue for the test, linked from the PR', true, 'File issues: off in .factory');
  return row('An issue for the test, linked from the PR', false, 'no issue linked from the PR, and File issues is not off in .factory');
}

// A switch's value from its row in the `.factory` text, or null.
function switchValue(text, name) {
  const m = text && text.match(new RegExp(`^\\|\\s*${escapeRe(name)}\\s*\\|\\s*([^|\\n]*?)\\s*\\|`, 'm'));
  return m ? m[1].replace(/[*`]/g, '').trim() : null;
}

// Check 2. Any verdict whose sha is a prefix of the head commit.
function checkVerdict(ctx) {
  const head = ctx.pr.headRefOid || '';
  const found = texts(ctx.pr).some((t) => [...t.matchAll(VERDICT)].some((m) => m[1].length >= 7 && head.startsWith(m[1])));
  const short = head.slice(0, 10);
  return row('A review verdict for the head commit', found,
    found ? `APPROVE for ${short}` : `no Factory-Review: APPROVE line with a patch id for ${short}`);
}

// The label name the project uses for the gate: its profile's "Used here" cell, else at-gate.
function gateLabel(main) {
  let text = '';
  try { text = fs.readFileSync(path.join(main, 'docs', 'agents', 'factory.md'), 'utf8'); } catch (e) { if (e.code !== 'ENOENT') throw e; }
  const m = text.match(/^\| `at-gate` \|([^|\n]*)\|/m);
  const used = m ? m[1].replace(/`/g, '').trim() : '';
  return used && !NOT_SET.test(used) ? used : 'at-gate';
}

// Check 3.
function checkLabel(ctx) {
  const name = gateLabel(ctx.main);
  const found = (ctx.pr.labels || []).some((l) => l.name === name);
  return row('The at-gate label', found, found ? `label ${name}` : `no "${name}" label on the PR`);
}

// The run log's rows for this PR, in file order. Lines that do not parse, and close and smoke lines, are skipped.
function runRows(ctx) {
  let text = '';
  try { text = fs.readFileSync(runlogFile(), 'utf8'); } catch (e) { if (e.code !== 'ENOENT') throw e; }
  const rows = [];
  for (const line of text.split('\n')) {
    if (!line.trim()) continue;
    let r;
    try { r = JSON.parse(line); } catch { continue; }
    if (!r || typeof r !== 'object' || r.kind === 'close' || r.kind === 'smoke') continue;
    rows.push(r);
  }
  const prRe = new RegExp(`github\\.com/${escapeRe(ctx.slug)}/pull/${ctx.pr.number}(?!\\d)`);
  const issueUrls = ctx.issues.map((n) => `https://github.com/${ctx.slug}/issues/${n}`);
  return rows.filter((r) => typeof r.ticket === 'string'
    && (r.ticket === ctx.pr.url || issueUrls.includes(r.ticket) || prRe.test(r.ticket)));
}

// A row's tokens, provider and model all present.
const tokensOk = (r) => typeof r.tokens === 'number' && r.tokens > 0;
const namedOk = (r) => nonEmpty(r.provider) && nonEmpty(r.model);

// Check 4. The newest build row and the newest review row for this PR.
function checkRuns(ctx) {
  const mine = runRows(ctx);
  ctx.build = mine.filter((r) => r.mode === 'build' && r.type !== 'review').at(-1) ?? null;
  ctx.review = mine.filter((r) => r.type === 'review').at(-1) ?? null;
  const problems = [];
  for (const [what, r] of [['the build row', ctx.build], ['the review row', ctx.review]]) {
    if (!r) problems.push(`no ${what.replace('the ', '')}`);
    else if (!namedOk(r)) problems.push(`${what} has no provider or model`);
    else if (!tokensOk(r)) problems.push(`${what} has no token count`);
  }
  return row('Build and review rows in the run log, with tokens', !problems.length,
    problems.length ? problems.join('; ') : 'build and review rows, with tokens');
}

// Check 5. The builder's row is the first model row of its seat, or the PR names
// another row of the seat with its reason, in the escape line.
function checkModelRow(ctx) {
  const name = 'The builder ran on the first model row for its seat';
  const build = ctx.build;
  if (!build) return row(name, false, 'no build row to read the model from');
  const seat = build.level ?? build.seat;
  if (!nonEmpty(seat)) return row(name, false, 'the build row has no seat');
  if (ctx.settings.text === null) return row(name, false, 'no .factory in the main checkout');
  let rows;
  try {
    rows = modelRows(ctx.settings.text, seat);
  } catch (e) {
    return row(name, false, e.message);
  }
  const [first] = rows;
  if (!first) return row(name, false, `.factory has no model row for seat ${seat}`);
  if (namedOk(build) && same(build, first)) return row(name, true, `first row of ${seat}: ${first.provider} ${first.model}`);
  // Every escape line in the PR may count. A line naming the build's row counts only if that row is a row of the seat.
  const escapes = texts(ctx.pr).flatMap((t) => [...t.matchAll(ESCAPE_LINE)].map((m) => ({ provider: m[1], model: m[2] })));
  const named = namedOk(build) ? escapes.filter((e) => same(e, build)) : [];
  if (named.some((e) => rows.some((r) => same(r, e)))) return row(name, true, `another row of the ${seat} seat, and the PR says why`);
  if (named.length) return row(name, false, `${named[0].provider} ${named[0].model} is not a row of the ${seat} seat in .factory`);
  return row(name, false, `the build ran on ${build.provider} ${build.model}, not the first row ${first.provider} ${first.model}, and no "Model row: <provider> <model>, because <reason>" line names it`);
}

// The files on the base branch, from a fetch of it, or from origin's copy when the fetch fails. Null when neither can be read.
function baseFiles(main, base) {
  const sources = [];
  if (run('git', ['fetch', '-q', 'origin', base], main).ok) sources.push('FETCH_HEAD');
  sources.push(`origin/${base}`);
  for (const ref of sources) {
    const r = run('git', ['ls-tree', '-r', '-z', '--name-only', ref], main);
    if (r.ok) return new Set(r.out.split('\0').filter(Boolean));
  }
  return null;
}

// Check 6. The docs file, and each optional setup file that is a regular file
// in the project folder, must be on the base. A symbolic link is not a project
// file: the skills installer's links point to this machine's folders, so they
// lead nowhere in another clone and are never required on the base.
function checkBase(ctx) {
  const base = ctx.pr.baseRefName;
  const name = `Setup's files on ${base}`;
  const files = baseFiles(ctx.main, base);
  if (!files) return { check: name, state: 'unknown', found: 'the base branch could not be read' };
  const present = SETUP_FILES.filter((f) => fs.lstatSync(path.join(ctx.dir, f), { throwIfNoEntry: false })?.isFile());
  const required = [BASE_REQUIRED, ...present];
  const absent = required.filter((f) => !files.has(f));
  return row(name, !absent.length, absent.length ? `not on ${base}: ${absent.join(', ')}` : `all ${required.length} on ${base}`);
}

// Checks the setup test run. Returns { repo, pr, rows }; throws when the repository or the PR cannot be read.
export function checkSetupTest({ project = process.cwd(), pr = null } = {}) {
  const dir = path.resolve(project);
  const repo = readRepo(dir);
  const number = pr === null ? findPr(dir) : prNumber(pr);
  if (number === null) return { repo, pr: null, rows: [] };
  const p = readPr(dir, number);
  const main = mainCheckout(dir);
  if (main === null) throw new Error('the project has no main checkout: it is a bare repository');
  const ctx = { dir, main, slug: repo, pr: p, settings: readSettings(dir), issues: [], build: null, review: null };
  const rows = [checkIssue(ctx), checkVerdict(ctx), checkLabel(ctx), checkRuns(ctx), checkModelRow(ctx), checkBase(ctx)];
  return { repo, pr: { number: p.number ?? number, url: p.url }, rows };
}

// A table cell: no line break, and a `|` cannot end it.
const cell = (s) => String(s ?? '').replace(/\r\n|\r|\n/g, ' ').replace(/\|/g, '\\|');

function cli() {
  const a = parseArgs(process.argv.slice(2));
  const out = (s) => process.stdout.write(s);
  const fail = (msg) => { process.stderr.write(msg + '\n'); process.exitCode = 2; };
  if (a._.length || a.pr === true || a.project === true) return fail('usage: node harness/scripts/setup-test.mjs [--pr <number or URL>] [--project <dir>] [--json]');
  let result;
  try {
    result = checkSetupTest({ project: a.project ?? process.cwd(), pr: a.pr ?? null });
  } catch (e) {
    return fail(e.message);
  }
  const ok = result.rows.filter((r) => r.state === 'ok').length;
  const noPr = 'No setup test PR found: its title must contain "Setup test run".';
  if (a.json) {
    out(JSON.stringify(result, null, 2) + '\n');
    if (!result.pr) process.stderr.write(noPr + '\n');
  } else if (!result.pr) {
    out(noPr + '\n');
  } else {
    const table = ['| Check | State | Found |', '|---|---|---|', ...result.rows.map((r) => `| ${cell(r.check)} | ${cell(r.state)} | ${cell(r.found)} |`)];
    out(`Setup test run: PR #${result.pr.number} ${result.pr.url}\n\n${table.join('\n')}\n\n${ok} of 6 ok.\n`);
  }
  process.exitCode = result.pr && ok === 6 ? 0 : 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) cli();
