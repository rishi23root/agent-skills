#!/usr/bin/env node
// Reports how much skill text each thread type reads before its first work
// step, against a budget (#271, #275). The set is derived from the skill text:
// the entry file, what its "## Start-up" section points to, and every file a
// reached file points to with no gate.
//
//   node scripts/load.mjs           the rows, each start-up set, ungated pointers
//   node scripts/load.mjs --check   exits 1 when a thread type is over budget,
//                                   and warns of ungated pointers
//
// A pointer is a path to another skill file: `../x/file.md` or [..](file.md).
// It is gated, so left out, when either (a semicolon outside brackets ends a
// sentence too):
//   - it sits in a table row under a "## Procedures" heading, or
//   - its own sentence says when to read it: it holds "when", "if", "before",
//     "only", "once" or "after", and either the verb "read" comes before the
//     pointer or the sentence says "read it" or "read them". "Before anything
//     else" is no condition: it orders the read at once.
// In an entry file's "## Start-up" section a pointer is a start-up read
// whatever the rules above say, unless its sentence names a case with "when"
// or "if", as a mode file's pointer does.
// Frontmatter, fenced blocks and **Owns:** lines hold no pointers. A file
// reached counts whole, whichever section of it the pointer names. So a number
// here is what the text sends a thread to with no condition: an upper bound,
// not what one run read.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROOT, SKILLS, HARNESS_SKILLS, parseArgs } from './lib.mjs';

// The thread types, their budgets and the ratio are the owner's to tune, so
// they are tables in a policy file. A table is found by its heading and a value
// by its column name; any other shape stops the run, so nothing is guessed.
const BUDGETS = path.join(SKILLS, 'policy', 'budgets.md');

export const POINTER = /(?:\.\.\/)+[\w./-]+?\.md\b|(?<=\]\()[\w.-]+\.md\b/g;
// The verb, not the noun ("each read") and not "read-only".
const READ = /(?<!\b(?:a|each|every|no|one|the) )\bread\b(?!-)/i;
const READ_IT = /\bread (it|them)\b/i;
const WHEN = /\b(when|if|before(?! anything\b)|only|once|after)\b/i;
const CASE = /\b(when|if)\b/i;
const SENTENCE_END = /[.?!]["')\]*`]*\s+(?=["'(\[*`]*[A-Z0-9`])|;\s+/g;
// A semicolon inside brackets, as in "(a.md; in T3, b.md)", ends nothing.
const inBrackets = (text, at) => {
  const head = text.slice(0, at);
  return head.split('(').length > head.split(')').length;
};

const readText = (file) => fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');

// The rows under "## <heading>", each as { <column name>: <cell> }.
function table(text, name, heading, columns) {
  const lines = text.split('\n');
  const at = lines.indexOf(`## ${heading}`);
  if (at < 0) throw new Error(`load: ${name} has no "## ${heading}" heading`);
  const end = lines.findIndex((l, i) => i > at && /^#+ /.test(l));
  const [head = [], , ...rows] = lines.slice(at + 1, end < 0 ? lines.length : end)
    .filter((l) => l.startsWith('|'))
    .map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));
  for (const c of columns) if (!head.includes(c)) throw new Error(`load: ${name}, "## ${heading}" has no column "${c}"`);
  if (!rows.length) throw new Error(`load: ${name}, "## ${heading}" has no row`);
  return rows.map((cells) => Object.fromEntries(columns.map((c) => {
    const value = cells[head.indexOf(c)];
    if (!value) throw new Error(`load: ${name}, "## ${heading}" has a row with no "${c}"`);
    return [c, value];
  })));
}

export function readBudgets(file) {
  const name = path.relative(path.resolve(path.dirname(file), '../..'), file).split(path.sep).join('/');
  const text = readText(file);
  const number = (value, column, form) => {
    if (!form.test(value) || !Number(value)) throw new Error(`load: ${name}, "${column}" is not a number above zero: "${value}"`);
    return Number(value);
  };
  const [{ 'Characters per token': ratio }] = table(text, name, 'Ratio', ['Characters per token']);
  const threads = table(text, name, 'Budgets', ['Thread type', 'Entry files', 'First step', 'Budget']).map((r) => ({
    name: r['Thread type'],
    entry: r['Entry files'],
    first: r['First step'] === 'none' ? undefined : r['First step'],
    budget: number(r.Budget, 'Budget', /^\d+$/),
  }));
  return { ratio: number(ratio, 'Characters per token', /^\d+(\.\d+)?$/), threads };
}

// Where each sentence after the first starts in a joined block of text.
export const sentenceStarts = (text, { semicolons = true } = {}) => [...text.matchAll(SENTENCE_END)]
  .filter((m) => m[0][0] !== ';' || (semicolons && !inBrackets(text, m.index)))
  .map((m) => m.index + m[0].length);

// A paragraph, list item or table row, with its wrapped lines joined.
export function blocks(text) {
  const out = [];
  let block = null, fence = false, section = '';
  const lines = text.split('\n');
  let i = lines[0] === '---' ? lines.indexOf('---', 1) + 1 : 0;
  for (; i < lines.length; i++) {
    const line = lines[i];
    if (/^\s*(```|~~~)/.test(line)) { fence = !fence; block = null; continue; }
    if (fence) continue;
    if (!line.trim() || line.startsWith('**Owns:**')) { block = null; continue; }
    const heading = line.match(/^(#+)\s+(.*)/);
    if (heading && heading[1].length <= 2) section = heading[2].trim();
    const row = line.startsWith('|');
    if (!block || heading || row || /^\s*([-*]|\d+\.)\s/.test(line)) {
      block = { row, section, text: '', starts: [] };
      out.push(block);
    }
    block.starts.push([block.text.length, i + 1]);
    block.text += line.trim() + ' ';
    if (heading || row) block = null;
  }
  return out;
}

// Every pointer in one file: where it is, what it names and what gates it.
function pointers(text) {
  const out = [];
  for (const b of blocks(text)) {
    const ends = sentenceStarts(b.text);
    const step = b.row && b.section === 'Procedures' ? b.text.split('|')[1].trim() : null;
    for (const m of b.text.matchAll(POINTER)) {
      const from = ends.findLast((e) => e <= m.index) ?? 0;
      const to = ends.find((e) => e > m.index) ?? b.text.length;
      // Paths are not prose: "when-to.md" says nothing about when to read.
      const sentence = b.text.slice(from, to).replace(POINTER, '');
      const before = b.text.slice(from, m.index).replace(POINTER, '');
      const told = WHEN.test(sentence) && (READ.test(before) || READ_IT.test(sentence));
      const line = b.starts.findLast(([at]) => at <= m.index)[1];
      const startUp = b.section === 'Start-up' && !CASE.test(sentence);
      out.push({ target: m[0], line, section: b.section, step, startUp, gated: step !== null || told });
    }
  }
  return out;
}

// A harness add-on skill installs next to the core ones, so ../x/ may be there.
const locate = (roots, file) => roots.map((r) => path.join(r, file)).find((f) => fs.existsSync(f));

// The pointers of one file that name another skill file.
function links(roots, file) {
  return pointers(readText(locate(roots, file)))
    .map((p) => ({ ...p, from: `${file}:${p.line}`, to: path.posix.join(path.posix.dirname(file), p.target) }))
    .filter((p) => p.to !== file && !p.to.endsWith('/local.md') && locate(roots, p.to));
}

// The files read at start: [{ file, bytes, from }], entry first. `from` is the
// pointer that first reached the file. `entry` is one file, or several split by
// spaces. `first` is the Step cell of the entry's Procedures row that the thread
// starts on; rows it takes together are joined with " + ". Several, split by
// "; ", are choices: a thread takes one, so the largest set counts, not the sum.
export function startSet(roots, entry, first) {
  const entries = entry.split(/\s+/);
  for (const e of entries) if (!locate(roots, e)) throw new Error(`load: entry file does not exist: ${e}`);
  const rows = entries.flatMap((e) => pointers(readText(locate(roots, e))));
  const sets = (first ? first.split(/;\s*/) : [undefined]).map((choice) => {
    const steps = choice ? choice.split(/\s+\+\s+/) : [];
    for (const step of steps) if (!rows.some((p) => p.step === step))
      throw new Error(`load: ${entry} has no Procedures row "${step}" with a pointer`);
    const from = new Map(entries.map((e) => [e, null]));
    for (const [file] of from) { // a Map also visits what is added while it runs
      for (const p of links(roots, file)) {
        const starts = entries.includes(file) && (p.startUp || steps.includes(p.step));
        if ((!p.gated || starts) && !from.has(p.to)) from.set(p.to, p.from);
      }
    }
    return [...from].map(([file, by]) => ({ file, from: by, bytes: Buffer.byteLength(readText(locate(roots, file))) }));
  });
  const size = (set) => set.reduce((n, f) => n + f.bytes, 0);
  return sets.reduce((a, b) => (size(b) > size(a) ? b : a));
}

// Every start-up path: one set per thread type and per choice of first step, so
// a rule over these files does not depend on which choice is largest today.
// `skill` is the folder of the thread type's first entry file.
export function startPaths(roots, threads) {
  return threads.flatMap((t) => (t.first ? t.first.split(/;\s*/) : [undefined]).map((first) => (
    { name: t.name, skill: t.entry.split('/')[0], set: startSet(roots, t.entry, first) }
  )));
}

// The path from the repository root, so an add-on file shows as one.
const shown = (roots, file) => path.relative(ROOT, locate(roots, file)).split(path.sep).join('/');

// Each thread type with its start-up set and that set's size in tokens.
function measure(roots, { ratio, threads }) {
  return threads.map((t) => {
    const set = startSet(roots, t.entry, t.first);
    return { ...t, set, tokens: Math.round(set.reduce((n, f) => n + f.bytes, 0) / ratio) };
  });
}

// One line for each thread type over its budget: it names the largest file read
// after the entry, and the pointer that pulled it in.
export function overBudget(roots, budgets) {
  return measure(roots, budgets).filter((r) => r.tokens > r.budget).map((r) => {
    const big = r.set.filter((f) => f.from).sort((a, b) => b.bytes - a.bytes)[0] || r.set[0];
    const why = big.from ? `largest after its entry: ${big.file} (${Math.round(big.bytes / budgets.ratio)}), from ${big.from}` : `its entry alone: ${big.file}`;
    return `${r.name} reads ${r.tokens} tokens at start, budget ${r.budget}; ${why}`;
  });
}

// Every cross-file pointer in the core skills with no "read when" condition.
export function ungated(roots) {
  const files = fs.readdirSync(roots[0], { recursive: true })
    .map((f) => f.split(path.sep).join('/'))
    .filter((f) => f.endsWith('.md') && !f.endsWith('local.md'))
    .sort();
  return files.flatMap((file) => {
    const found = links(roots, file).filter((p) => !p.gated);
    return [...new Map(found.map((p) => [`${p.from} ${p.to}`, p])).values()];
  });
}

function main() {
  const { check } = parseArgs(process.argv.slice(2));
  const roots = [SKILLS, HARNESS_SKILLS];
  const budgets = readBudgets(BUDGETS);
  const tokens = (bytes) => Math.round(bytes / budgets.ratio);
  const loose = ungated(roots);

  if (check) {
    const over = overBudget(roots, budgets);
    for (const message of over) console.error(`FAIL ${message}`);
    if (over.length) process.exitCode = 1;
    if (loose.length) console.log(`warning: ${loose.length} cross-file pointers have no "read when" condition (node scripts/load.mjs lists them)`);
    return;
  }
  const rows = measure(roots, budgets);

  for (const r of rows) console.log(`${r.name.padEnd(13)} ${String(r.set.length).padStart(3)} files ${String(r.tokens).padStart(6)} tokens  budget ${r.budget}  ${r.tokens > r.budget ? 'over' : 'under'}`);
  console.log('Each row is what the skill text sends a thread to with no condition: an upper bound, not one run\'s reads.');
  for (const r of rows) {
    console.log(`\n${r.name}: tokens, file, first pointer to it`);
    for (const f of r.set) console.log(`  ${String(tokens(f.bytes)).padStart(5)}  ${shown(roots, f.file)}  ${f.from ? `<- ${f.from}` : '(entry)'}`);
  }
  console.log(`\nPointers with no "read when" condition (${loose.length}):`);
  for (const p of loose) console.log(`  ${p.from} -> ${p.to}`);
}

// realpath: a checkout reached through a symlink must still print.
if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { main(); } catch (e) { console.error(e.message); process.exitCode = 2; }
}
