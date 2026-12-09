#!/usr/bin/env node
// How many input tokens the first turn of a session takes, per provider
// (harness/skills/factory-setup/project.md, "Context trim"). It runs a
// one-line prompt on the smallest model, so each measurement costs a little
// allowance. It writes no file.
//
//   node harness/scripts/context.mjs [--project <dir>] [--provider <name>] [--model <id>]
//   node harness/scripts/context.mjs --provider <name> --agent <seat>   (Claude Code)
//   node harness/scripts/context.mjs --provider <name> --attribute
//
// The first form measures in the project, as its settings files are now. The
// second starts a seat from its definition file, .claude/agents/<seat>.md, and
// measures nothing when that file is missing. The third measures in an empty
// folder, with one item of the provider's list off at a time, and prints what
// each saves. The model is --model, else the junior row of the project's
// .factory, in its main checkout.
//
// Exit code 0: every measurement is under its budget. 1: one is over. 2: bad
// usage, or nothing could be measured.
//
// No list is written here. Each provider's is read from its page,
// harness/docs/context-<name>.md, and the budgets from
// skills/policy/budgets.md, "First turn". setup.mjs reads the same pages.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { ROOT, parseArgs } from '../../scripts/lib.mjs';
import { modelRows, readSettings } from './dot-factory.mjs';

// `factory` is the provider's name in a .factory file.
export const PROVIDERS = {
  claude: { name: 'Claude Code', cmd: 'claude', factory: 'claudeAgent' },
  codex: { name: 'Codex', cmd: 'codex', factory: 'codex' },
  cursor: { name: 'Cursor', cmd: 'cursor-agent', factory: 'cursor' },
  antigravity: { name: 'Antigravity', cmd: 'agy', factory: 'antigravity' },
};
const readText = (file) => { try { return fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n'); } catch { return null; } };

// The rows of the first table under a "## <heading>", each keyed by column.
export function tableUnder(md, heading) {
  const lines = md.split('\n');
  const from = lines.indexOf(`## ${heading}`);
  if (from < 0) return [];
  const rows = [];
  for (const line of lines.slice(from + 1)) {
    if (line.startsWith('|')) rows.push(line.replace(/^\||\|\s*$/g, '').split('|').map((c) => c.trim()));
    else if (rows.length || line.startsWith('## ')) break;
  }
  const [head = [], , ...body] = rows;
  return body.map((cells) => Object.fromEntries(head.map((h, i) => [h, cells[i] ?? ''])));
}

// Keys a TOML file defines, as dotted paths with their value as written, and
// the line of each table header. Enough to tell whether a switch is set: it
// does not check that the file is valid.
export function readToml(text) {
  const keys = new Map();
  const headers = new Map();
  let table = '', quote = '', depth = 0;
  text.split('\n').forEach((raw, i) => {
    const line = raw.trim();
    const odd = (q) => (line.split(q).length - 1) % 2 === 1;
    if (quote) { if (odd(quote)) quote = ''; return; }
    const bare = line.replace(/"(\\.|[^"\\])*"|'[^']*'/g, '""').replace(/#.*$/, '');
    const brackets = (bare.match(/[[{]/g) || []).length - (bare.match(/[\]}]/g) || []).length;
    if (depth > 0) { depth += brackets; return; }
    const header = bare.match(/^\[\[?/) && line.match(/^(\[\[?)\s*([^\]]+?)\s*\]\]?/);
    if (header) {
      table = (header[1] === '[[' ? '[]' : '') + header[2];
      headers.set(table, i);
      return;
    }
    const pair = line.match(/^([A-Za-z0-9_."'-]+)\s*=\s*(.*)$/);
    if (!pair) return;
    keys.set((table ? `${table}.` : '') + pair[1].replace(/["'\s]/g, ''), pair[2].replace(/\s+#.*$/, ''));
    for (const q of ['"""', "'''"]) if (odd(q)) quote = q;
    if (!quote) depth = Math.max(0, brackets);
  });
  return { keys, headers };
}

// A provider's page: the project file it trims, the items, what only the owner
// can set, and, with no list, the line that says so.
export function readPage(provider) {
  const md = readText(path.join(ROOT, 'harness', 'docs', `context-${provider}.md`));
  if (md === null) throw new Error(`no page harness/docs/context-${provider}.md`);
  const owner = (md.match(/^## Only the owner\n\n([\s\S]*?)(?=\n## |$(?![\s\S]))/m) || [])[1]?.trim() || '';
  const found = md.match(/^File: `([^`]+)`\n\n```(json|toml)\n([\s\S]*?)\n```/m);
  if (!found) return { owner, items: [], none: (md.match(/^No known way\..*$/m) || ['no list on its page'])[0] };
  const [, file, kind, block] = found;
  if (kind === 'toml') {
    return { owner, file, kind, block, items: [...readToml(block).keys].map(([id, value]) => ({ id, value })) };
  }
  const data = JSON.parse(block);
  const deny = data.permissions?.deny || [];
  return {
    owner, file, kind, block,
    items: [
      ...Object.entries(data).filter(([k]) => k !== 'permissions').map(([id, value]) => ({ id, value })),
      ...deny.map((id) => ({ id, deny: true })),
    ],
  };
}

// The model and reasoning of a seat, from the project's .factory: the junior's
// first row for this provider, or the council pool's row for a review voice.
export function seatModel(project, provider, seat) {
  const { text: md } = readSettings(project);
  if (md === null) return null;
  const { factory } = PROVIDERS[provider];
  const row = modelRows(md, seat === 'review-voice' ? null : seat).find((r) => r.provider === factory);
  return row && row.model !== 'default' ? { model: row.model, effort: row.usual || '' } : null;
}

export function budgetFor(seat, provider) {
  const md = readText(path.join(ROOT, 'skills', 'policy', 'budgets.md')) || '';
  const row = tableUnder(md, 'First turn').find((r) => r.Seat === seat && r.Provider === provider);
  return row ? Number(row.Budget) : null;
}

// One item of a list, as the flag that turns it off for one run only.
const flag = (provider, item) => (provider === 'claude'
  ? ['--settings', JSON.stringify(item.deny ? { permissions: { deny: [item.id] } } : { [item.id]: item.value })]
  : ['-c', `${item.id}=${item.value}`]);

// The first turn's input tokens, cached ones included, or the reason there are none.
export function firstTurn(provider, { cwd, model, agent, item }) {
  const prompt = 'Reply with the word ok.';
  const extra = item ? flag(provider, item) : [];
  const args = provider === 'claude'
    ? ['-p', prompt, '--output-format', 'json', '--no-session-persistence', '--model', model, ...(agent ? ['--agent', agent] : []), ...extra]
    : ['exec', '--json', '--skip-git-repo-check', '--ephemeral', '-s', 'read-only', '-m', model, ...extra, prompt];
  const r = spawnSync(PROVIDERS[provider].cmd, args, { cwd, input: '', encoding: 'utf8', timeout: 300000, maxBuffer: 16 * 1024 * 1024 });
  const lines = (r.stdout || '').split('\n').flatMap((l) => { try { return [JSON.parse(l)]; } catch { return []; } });
  const u = lines.findLast((l) => l.usage)?.usage;
  const tokens = u && (provider === 'claude'
    ? u.input_tokens + (u.cache_creation_input_tokens || 0) + (u.cache_read_input_tokens || 0)
    : u.input_tokens);
  if (r.status === 0 && tokens) return { tokens };
  return { why: r.error?.code === 'ENOENT' ? 'not installed' : r.error?.code === 'ETIMEDOUT' ? 'no answer in time' : `the run failed (exit ${r.status}), or reported no token count` };
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const usage = (why) => { console.error(`${why}\nusage: context.mjs [--project <dir>] [--provider claude|codex] [--model <id>] [--agent <seat>] [--attribute]`); process.exit(2); };
  const OPTIONS = { project: true, provider: true, model: true, agent: true, attribute: false };
  if (args._.length) usage(`unexpected argument: ${args._[0]}`);
  for (const [name, value] of Object.entries(args)) {
    if (name === '_') continue;
    if (!(name in OPTIONS)) usage(`unknown option --${name}`);
    if (OPTIONS[name] !== (typeof value === 'string')) usage(OPTIONS[name] ? `--${name} needs a value` : `--${name} takes no value`);
  }
  if (args.provider && !['claude', 'codex'].includes(args.provider)) usage(`no way to measure ${args.provider}: see its page, harness/docs/context-${args.provider}.md`);
  if (args.agent && args.provider !== 'claude') usage('--agent needs --provider claude');
  if (args.attribute && !args.provider) usage('--attribute needs --provider: it runs the prompt once per item');
  const project = path.resolve(args.project || process.cwd());
  // A bad row in .factory stops the run with its message, not a stack trace.
  const modelOf = (provider, seat) => { try { return seatModel(project, provider, seat); } catch (e) { console.error(e.message); process.exit(2); } };
  let over = 0, measured = 0;
  const empty = args.attribute ? fs.mkdtempSync(path.join(os.tmpdir(), 'context-')) : null;
  if (empty) process.on('exit', () => fs.rmSync(empty, { recursive: true, force: true }));
  console.log(args.attribute ? '| Off | First turn | Saved |\n|---|---|---|' : '| Seat | Provider | Model | First turn | Budget | State |\n|---|---|---|---|---|---|');
  for (const provider of args.provider ? [args.provider] : ['claude', 'codex']) {
    const model = args.model || modelOf(provider, 'junior')?.model;
    const seat = args.agent || 'thread';
    if (args.attribute) {
      if (!model) usage('no model: pass --model, or run in a project whose .factory has a junior row');
      const base = firstTurn(provider, { cwd: empty, model });
      if (!base.tokens) { console.log(`| nothing | ${base.why} | |`); break; }
      measured++;
      console.log(`| nothing | ${base.tokens} | |`);
      for (const item of readPage(provider).items) {
        const r = firstTurn(provider, { cwd: empty, model, item });
        console.log(`| ${item.id} | ${r.tokens ?? r.why} | ${r.tokens ? base.tokens - r.tokens : ''} |`);
      }
      continue;
    }
    // A seat's definition file names no model: it comes from .factory.
    const used = args.model || (args.agent && modelOf(provider, args.agent)?.model) || model;
    const seatFile = path.join(project, '.claude', 'agents', `${args.agent}.md`);
    const r = args.agent && !fs.existsSync(seatFile)
      ? { why: `no .claude/agents/${args.agent}.md: here the seat starts as a plain subagent, the subagent row` }
      : used
        ? firstTurn(provider, { cwd: project, model: used, agent: args.agent })
        : { why: 'no model: pass --model, or add a junior row to .factory' };
    const budget = budgetFor(seat, provider);
    if (r.tokens) { measured++; if (budget && r.tokens > budget) over++; }
    console.log(`| ${seat} | ${provider} | ${used || ''} | ${r.tokens ?? r.why} | ${budget ?? 'none'} | ${!r.tokens ? 'not measured' : !budget ? 'no budget' : r.tokens > budget ? 'over' : 'ok'} |`);
  }
  process.exit(!measured ? 2 : over ? 1 : 0);
}
if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) main();
