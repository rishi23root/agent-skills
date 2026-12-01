// The citation, file name and contract checks of validate.mjs, each run on a
// throwaway copy of the repository with one file added or changed.
//   node --test scripts/validate.test.mjs
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ROOT } from './lib.mjs';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'validate-citations-'));
after(() => fs.rmSync(tmp, { recursive: true, force: true }));
fs.cpSync(ROOT, tmp, { recursive: true, filter: (from) => !['.git', 'node_modules', '.factory'].includes(path.basename(from)) && !path.basename(from).startsWith('.review-pack-') });

// Adds one file, runs the validator on the copy, and takes the file away.
const validateWith = (file, text) => {
  const p = path.join(tmp, file);
  fs.writeFileSync(p, text, { flag: 'wx' });
  try { return spawnSync(process.execPath, [path.join(tmp, 'scripts', 'validate.mjs')], { cwd: tmp, encoding: 'utf8' }); }
  finally { fs.rmSync(p); }
};
const fails = (line, expected, file = 'docs/probe.md') => {
  const r = validateWith(file, line + '\n');
  assert.equal(r.status, 1, `passed: ${line}\n${r.stdout}`);
  assert.ok(r.stderr.includes(expected), `${line}\n${r.stderr}`);
};
const passes = (line) => {
  const r = validateWith('docs/probe.md', line + '\n');
  assert.equal(r.status, 0, `failed: ${line}\n${r.stderr}`);
};

// 37 was never used and 999 is far past any decision: neither has a file.
for (const [form, line, cited] of [
  ['one number', 'See decision 37.', '37'],
  ['a range with "to"', 'See decisions 1 to 999.', '999'],
  ['an en dash', 'See decisions 1–999.', '999'],
  ['a slash', 'See decisions 1/999.', '999'],
  ['backticks around the number', 'See decision `37`.', '37'],
  ['backticks around a # number', 'See decision `#999`.', '#999'],
  ['no space before #', 'See decision#999.', '#999'],
  ['a number after a date-like one', 'See decisions 999 and 2026-11-30.', '999'],
]) {
  test(`a decision cited with ${form} must exist`, () => fails(line, `docs/probe.md:1 cites decision ${cited},`));
}

test('a review pack built in the checkout is not checked: it holds other commits', () => {
  const pack = '.review-pack-1-0000000000';
  fs.mkdirSync(path.join(tmp, pack));
  try {
    const r = validateWith(`${pack}/probe.md`, 'See decision 37.\n');
    assert.equal(r.status, 0, r.stderr);
  } finally { fs.rmSync(path.join(tmp, pack), { recursive: true, force: true }); }
});

test('a date after "decision" is not a citation', () => {
  passes('The decision 2026-11-30 reversed it.');
  passes('See decision 1, 2026-11-30.');
});

test('a closed number whose file was removed is not used again', () => {
  const r = validateWith('docs/decisions/6.md', '# Decision 6\n\nA rule (2026-12-02)\n\n**Why:** a reason\n\n**What would change it:** n/a\n');
  assert.equal(r.status, 1, `passed:\n${r.stdout}`);
  assert.ok(r.stderr.includes('docs/decisions/6.md: plain numbers are closed'), r.stderr);
});

test('a row cited as "scenario:" must exist', () => {
  fails('Scenario: X999', 'docs/probe.md:1 cites scenario X999,');
  fails('scenarios:X1 to X999', 'docs/probe.md:1 cites scenario X999,');
  passes('Scenario: X1');
});

test('an eval file name must start with a letter, so its cited rows are checked', () => {
  fails('# Two factors\n\n| # | Input | Must produce | Result |\n|---|---|---|---|\n| 2fa-1 | a | b | |',
    'evals/2fa.md: name must be lowercase words joined by hyphens, starting with a letter', 'evals/2fa.md');
});

const contract = (name) => `# ${name}\n\n**From, to:** a to b\n\n**Owned by:** \`README.md\`\n`;
const badContract = (file, text, expected) => {
  const r = validateWith(file, text);
  assert.equal(r.status, 1, `passed: ${file}\n${r.stdout}`);
  assert.ok(r.stderr.includes(expected), r.stderr);
};

test('a well formed contract file passes, with CRLF too', () => {
  for (const text of [contract('Probe'), contract('Probe').replace(/\n/g, '\r\n')]) {
    const r = validateWith('docs/contracts/probe.md', text);
    assert.equal(r.status, 0, r.stderr);
  }
});

test('a contract file has its three parts and nothing else', () => {
  const shape = 'docs/contracts/probe.md: must be "# <Artifact>"';
  badContract('docs/contracts/probe.md', '# Probe\n\n**From, to:** a to b\n', shape);
  badContract('docs/contracts/probe.md', '# Probe\n\n**From, to:** \n\n**Owned by:** x\n', shape);
  badContract('docs/contracts/probe.md', contract('Probe') + '\nMore.\n', shape);
});

test('a contract file is named in hyphenated lowercase words', () => {
  badContract('docs/contracts/Probe_1.md', contract('Probe'), 'docs/contracts/Probe_1.md: only README.md and contract files');
});

test('two contracts may not share a heading', () => {
  badContract('docs/contracts/probe.md', contract('merge GATE'), 'has the same heading');
});

// Runs the validator with docs/architecture.md changed (null removes it), and
// puts the file back.
const validateArch = (change) => {
  const p = path.join(tmp, 'docs', 'architecture.md');
  const text = fs.readFileSync(p, 'utf8');
  try {
    const next = change(text);
    assert.notEqual(next, text, 'the change did not change the file');
    if (next === null) fs.rmSync(p);
    else fs.writeFileSync(p, next);
    return spawnSync(process.execPath, [path.join(tmp, 'scripts', 'validate.mjs')], { cwd: tmp, encoding: 'utf8' });
  } finally { fs.writeFileSync(p, text); }
};
const HEADING = '## The contracts between stages';
const withRow = (text) => text.replace('## Design rules', '| Probe | a to b | `README.md` |\n\n## Design rules');

test('a table row back in the contracts section fails', () => {
  const r = validateArch(withRow);
  assert.equal(r.status, 1, r.stdout);
  assert.match(r.stderr, /docs\/architecture\.md:\d+: a table row/);
});

for (const [how, change] of [
  ['renamed, with a table row under it', (t) => withRow(t).replace(HEADING, '## Contracts between the stages')],
  ['renamed', (t) => t.replace(HEADING, '## Contracts between the stages')],
  ['moved down a level', (t) => t.replace(HEADING, '#' + HEADING)],
  ['gone with its file', () => null],
]) {
  test(`the contracts section ${how} fails`, () => {
    const r = validateArch(change);
    assert.equal(r.status, 1, r.stdout);
    assert.ok(r.stderr.includes(`docs/architecture.md: has no "${HEADING}" heading`), r.stderr);
  });
}

test('the contracts heading passes with CRLF', () => {
  const r = validateArch((t) => t.replace(/\r?\n/g, '\r\n'));
  assert.equal(r.status, 0, r.stderr);
});
