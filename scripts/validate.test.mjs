// The citation and file name checks of validate.mjs, each run on a throwaway
// copy of the repository with one file added.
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
fs.cpSync(ROOT, tmp, { recursive: true, filter: (from) => !['.git', 'node_modules', '.factory'].includes(path.basename(from)) });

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

test('a date after "decision" is not a citation', () => {
  passes('The decision 2026-11-30 reversed it.');
  passes('See decision 1, 2026-11-30.');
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
