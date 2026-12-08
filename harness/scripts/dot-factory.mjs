// Where a project's `.factory` is, and its text. The rules of the file are
// skills/dispatch/dot-factory.md. Its tables are read by heading and column,
// with the same reader as the policy tables (launch.mjs).
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

// The main checkout of the repository that holds `dir`: git lists it first,
// from any of its worktrees. Outside a repository it is `dir` itself. A bare
// repository has no main checkout: null.
export function mainCheckout(dir) {
  const git = (...args) => spawnSync('git', ['-C', dir, ...args], { encoding: 'utf8' });
  if (git('rev-parse', '--git-dir').status !== 0) return dir;
  const r = git('worktree', 'list', '--porcelain', '-z');
  if (r.status !== 0) throw new Error(`git cannot say where the main checkout is: ${(r.stderr || '').trim()}`);
  const first = r.stdout.split('\0\0')[0].split('\0');
  return first.includes('bare') ? null : first[0].replace(/^worktree /, '');
}

// { text } of the main checkout's file, never a worktree's own copy, so a
// branch cannot change the settings it is built under. { text: null } when
// there is none, with `folder` set when the old state folder is still there.
// Comments are dropped: a row inside one is not a setting.
export function readSettings(dir) {
  const main = mainCheckout(dir);
  if (main === null) return { text: null };
  try {
    return { text: fs.readFileSync(path.join(main, '.factory'), 'utf8').replace(/\r\n/g, '\n').replace(/<!--[\s\S]*?-->/g, '') };
  } catch (e) {
    if (e.code === 'ENOENT') return { text: null };
    if (e.code === 'EISDIR') return { text: null, folder: true };
    throw e;
  }
}

// ---- the model rows ----------------------------------------------------------------
// The rows of one seat under "## Models", or of the council pool under
// "## Councils" when `seat` is null, first choice first. A row with no provider
// and no model is the template's empty one. Each bad row calls `fail`, which by
// default throws. launch.mjs, context.mjs and setup.mjs read rows only here.
export const REASONING = ['low', 'medium', 'high', 'xhigh', 'max'];
const NAME = /^[A-Za-z0-9][A-Za-z0-9._\/:@-]*$/;
const HEADING = /^(#+)\s+(.*?)\s*$/;
// The text under one heading, up to the next heading of the same or a higher level.
function section(text, title) {
  let fenced = false, level = 0;
  const out = [];
  for (const line of text.split('\n')) {
    if (/^\s*(```|~~~)/.test(line)) fenced = !fenced;
    const h = !fenced && line.match(HEADING);
    if (h && level && h[1].length <= level) break;
    if (level) out.push(line);
    else if (h && h[2] === title) level = h[1].length;
  }
  return level ? out.join('\n') : null;
}
const cells = (line) => line.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => c.trim());
const rows = (text) => text.split('\n').filter((l) => l.trim().startsWith('|')).map(cells);
const plain = (cell) => cell.replace(/[*`]/g, '').trim();

// A table's body, and a column's index found by its name. A name written twice,
// or missing, calls `fail`.
function table(text, heading, fail) {
  const [head = [], , ...body] = rows(section(text, heading) ?? '');
  const at = (column) => {
    const n = head.filter((c) => c === column).length;
    if (n > 1) fail(`.factory, "## ${heading}" has the column "${column}" twice`);
    return n ? head.indexOf(column) : fail(`.factory, "## ${heading}" has no column "${column}"`);
  };
  return { body, at };
}

export function modelRows(text, seat, fail = (msg) => { throw new Error(msg); }) {
  const heading = seat === null ? 'Councils' : 'Models';
  if (section(text, heading) === null) return [];
  const { body, at } = table(text, heading, fail);
  // The council pool has no Seat column: its rows are all of the pool's.
  const names = seat === null ? ['Provider', 'Model', 'Reasoning: default', 'Reasoning: highest'] : ['Seat', 'Provider', 'Model', 'Reasoning: default', 'Reasoning: highest'];
  const idx = names.map(at);
  const prefix = seat === null ? '.factory, "## Councils", a row ' : `.factory, "## Models", a row of seat "${seat}" `;
  const seen = new Set();
  const found = [];
  for (const c of body) {
    const values = idx.map((i) => plain(c[i] || ''));
    const [s, provider, model, usual, highest] = seat === null ? ['', ...values] : values;
    if (seat !== null && s.toLowerCase() !== seat.toLowerCase()) continue;
    if (!(provider || model)) continue;
    const bad = (what) => fail(`${prefix}${what}`);
    if (!NAME.test(provider) || !NAME.test(model)) bad('has no readable "Provider" and "Model"');
    const [low, top] = [usual, highest].map((v) => v.toLowerCase());
    if ((low || top) && !(REASONING.includes(low) && REASONING.indexOf(top) >= REASONING.indexOf(low))) {
      bad(`needs both reasoning cells from ${REASONING.join(', ')}, the default no higher than the highest, or both empty`);
    }
    if (seen.has(`${provider}/${model}`)) bad(`names ${provider}/${model} twice`);
    seen.add(`${provider}/${model}`);
    found.push({ provider, model, usual: low, highest: top });
  }
  return found;
}
