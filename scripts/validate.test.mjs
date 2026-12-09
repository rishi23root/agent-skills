// The citation, file name and Owns-line checks of validate.mjs, each run on a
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
  passes('See decision #113, 2026-11-30.');
});

test('a closed number whose file was removed is not used again', () => {
  for (const n of [1, 6, 35, 38, 39]) {
    const r = validateWith(`docs/decisions/${n}.md`, `# Decision ${n}\n\nA rule (2026-12-02)\n\n**Why:** a reason\n\n**What would change it:** n/a\n`);
    assert.equal(r.status, 1, `passed:\n${r.stdout}`);
    assert.ok(r.stderr.includes(`docs/decisions/${n}.md: plain numbers are closed`), r.stderr);
  }
});

test('a deleted record keeps its number: a new file under it fails', () => {
  for (const n of [81, 101, 152]) {
    const r = validateWith(`docs/decisions/gh-${n}.md`, `# Decision #${n}\n\nA rule (2026-12-02)\n\n**Why:** a reason\n\n**What would change it:** n/a\n`);
    assert.equal(r.status, 1, `passed:\n${r.stdout}`);
    assert.ok(r.stderr.includes(`docs/decisions/gh-${n}.md: gh-${n} is a deleted record`), r.stderr);
  }
});

test('a decision file for a number never closed still passes', () => {
  const r = validateWith('docs/decisions/gh-9999.md', '# Decision #9999\n\nA rule (2026-12-02)\n\n**Why:** a reason\n\n**What would change it:** n/a\n');
  assert.equal(r.status, 0, r.stderr);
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

// Runs the validator with one file of the copy changed (null removes it), and
// puts the file back.
const validateChange = (file, change) => {
  const p = path.join(tmp, file);
  const text = fs.readFileSync(p, 'utf8');
  try {
    const next = change(text);
    assert.notEqual(next, text, 'the change did not change the file');
    if (next === null) fs.rmSync(p);
    else fs.writeFileSync(p, next);
    return spawnSync(process.execPath, [path.join(tmp, 'scripts', 'validate.mjs')], { cwd: tmp, encoding: 'utf8' });
  } finally { fs.writeFileSync(p, text); }
};
const failsWith = (r, expected) => {
  assert.equal(r.status, 1, `passed:\n${r.stdout}`);
  assert.ok(r.stderr.includes(expected), r.stderr);
};
const SHIP = 'skills/factory-ship/SKILL.md';
const ARCH = 'docs/architecture.md';
const SHIP_OWNS = '**Owns:** Merge gate; When a review starts, and who starts it (section "Start the review")';

test('an Owns line passes, with CRLF too', () => {
  const r = validateChange(SHIP, (t) => t.replace(/\r?\n/g, '\r\n'));
  assert.equal(r.status, 0, r.stderr);
  const probe = validateWith('skills/factory-review/probe.md', '# Probe\r\n\r\n**Owns:** Merge gate\r\n');
  failsWith(probe, 'artifact "Merge gate" has 2 owners');
  assert.ok(probe.stderr.includes('skills/factory-review/probe.md:3'), probe.stderr);
});

test('an Owns line sits directly under the first heading, names its artifacts, and is the only one', () => {
  const under = 'an Owns line goes directly under the file\'s first heading, one per file';
  failsWith(validateChange(SHIP, (t) => t.replace(`${SHIP_OWNS}\n\n`, '').replace('## Docs pass\n', `## Docs pass\n\n${SHIP_OWNS}\n`)), under);
  failsWith(validateChange(SHIP, (t) => t.replace(SHIP_OWNS, `${SHIP_OWNS}\n**Owns:** Merge gate`)), under);
  failsWith(validateChange(SHIP, (t) => t.replace(SHIP_OWNS, '**Owns:** ')), 'must be <artifact>, or <artifact> (section "<heading>")');
});

test('an Owns line names only an artifact in the validator\'s list', () => {
  const r = validateChange(SHIP, (t) => t.replace('**Owns:** Merge gate;', '**Owns:** Merge gates;'));
  failsWith(r, 'skills/factory-ship/SKILL.md:14: owns "Merge gates", which is not an artifact in the list');
  assert.ok(r.stderr.includes('artifact "Merge gate" has no owner'), r.stderr);
});

test('an artifact owned twice fails', () => {
  const r = validateWith('skills/factory-review/probe.md', '# Probe\n\n**Owns:** merge GATE\n');
  failsWith(r, 'artifact "Merge gate" has 2 owners');
  for (const where of ['skills/factory-review/probe.md:3', 'skills/factory-ship/SKILL.md:14']) assert.ok(r.stderr.includes(where), r.stderr);
  const listed = validateChange(ARCH, (t) => t.replace('- Repo profile:', '- Merge gate: `templates/factory.md`\n- Repo profile:'));
  failsWith(listed, 'artifact "Merge gate" has 2 owners');
  assert.match(listed.stderr, /docs\/architecture\.md:\d+ and |and docs\/architecture\.md:\d+/);
});

test('an artifact whose Owns line is gone fails, and is named', () => {
  failsWith(validateChange(SHIP, (t) => t.replace(`${SHIP_OWNS}\n\n`, '')), 'artifact "Merge gate" has no owner');
  failsWith(validateChange(SHIP, (t) => t.replace('Merge gate; ', '')), 'artifact "Merge gate" has no owner');
});

test('a file or a section an Owns line names must exist', () => {
  failsWith(validateChange(SHIP, (t) => t.replace('## Start the review', '## Starting the review')),
    'skills/factory-ship/SKILL.md:14: "When a review starts, and who starts it" names section "Start the review", which skills/factory-ship/SKILL.md has no heading for');
  failsWith(validateChange('skills/factory-review/SKILL.md', (t) => t.replace('and council.md, section', 'and counsel.md, section')),
    '"Review pack" names counsel.md, which does not exist');
  failsWith(validateChange('skills/factory-review/SKILL.md', (t) => t.replace('section "Where a voice reads"', 'section "Where a voice looks"')),
    'names section "Where a voice looks", which skills/factory-review/council.md has no heading for');
  // A "#" line in a code fence is not a heading.
  for (const fence of ['```', '~~~']) {
    failsWith(validateChange(SHIP, (t) => t.replace('## Start the review\n', `${fence}\n## Start the review\n${fence}\n`)),
      'names section "Start the review", which skills/factory-ship/SKILL.md has no heading for');
  }
  // A fence nested in a longer or other fence is text, not the end of it.
  for (const [outer, inner] of [['````', '```'], ['~~~~', '~~~'], ['```', '~~~']]) {
    failsWith(validateChange(SHIP, (t) => t.replace('## Start the review\n', `${outer}\n${inner}\n## Start the review\n${outer}\n`)),
      'names section "Start the review", which skills/factory-ship/SKILL.md has no heading for');
  }
});

test('the brackets of an Owns item take only the given forms, so nothing in them goes unchecked', () => {
  const shape = 'must be <artifact>, or <artifact> (section "<heading>")';
  for (const [from, to] of [
    ['section "Start the review"', 'section No Such Section'],
    ['section "Start the review"', "section 'No Such Section'"],
    ['(section "Start the review")', '( )'],
    ['(section "Start the review")', '(anything at all)'],
  ]) failsWith(validateChange(SHIP, (t) => t.replace(from, to)), shape);
  for (const to of ['and skills/missing/SKILL.md', 'and ../Missing/level.md', 'and nowhere/level.md']) {
    failsWith(validateChange('skills/factory-review/SKILL.md', (t) => t.replace('and level.md', to)), shape);
  }
  failsWith(validateChange('skills/factory-review/SKILL.md', (t) => t.replace('and level.md', 'and ../nowhere/level.md')),
    '"Reviewer\'s level" names ../nowhere/level.md, which does not exist');
});

test('a contract file back in docs/contracts/ fails', () => {
  const dir = path.join(tmp, 'docs', 'contracts');
  fs.mkdirSync(dir);
  try {
    failsWith(validateWith('docs/contracts/merge-gate.md', '# Merge gate\n\n**From, to:** ship to owner\n\n**Owned by:** `skills/factory-ship/SKILL.md`\n'),
      'docs/contracts/: gone since decision #164');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('an Owns line outside skills/ and harness/ fails', () => {
  failsWith(validateWith('docs/probe.md', '# Probe\n\n**Owns:** Merge gate\n'), 'docs/probe.md:3: an Owns line outside skills/ and harness/');
});

const HEADING = '## The contracts between stages';
const withRow = (text) => text.replace('## Design rules', '| Probe | a to b | `README.md` |\n\n## Design rules');

test('an owner in the architecture list must exist, and be listed once', () => {
  failsWith(validateChange(ARCH, (t) => t.replace('`templates/factory.md`', '`templates/factories.md`')),
    ': the owner of "Repo profile", templates/factories.md, does not exist');
  failsWith(validateChange(ARCH, (t) => t.replace('- Repo profile: `templates/factory.md`\n', '')), 'artifact "Repo profile" has no owner');
  failsWith(validateChange(ARCH, (t) => t.replace('- Repo profile:', '- Repo profile, the format:')), 'owns "Repo profile, the format", which is not an artifact');
  failsWith(validateChange(ARCH, (t) => t.replace('- Repo profile: `templates/factory.md`', '- Repo profile, in templates/factory.md')),
    'a list item here must be "- <artifact>: `<owner file>`"');
  // The repository root, a path outside it, and the skill folders, whose owners are Owns lines.
  for (const to of ['.', '..', '../x.md', '/etc/hosts', 'skills/factory-spec/SKILL.md', 'harness']) {
    failsWith(validateChange(ARCH, (t) => t.replace('`templates/factory.md`', `\`${to}\``)),
      `: the owner of "Repo profile", ${to}, must be a path inside the repository and outside skills/ and harness/`);
  }
  // A list item in a code fence is not an owner.
  failsWith(validateChange(ARCH, (t) => t.replace('- Repo profile: `templates/factory.md`\n', '~~~\n- Repo profile: `templates/factory.md`\n~~~\n')),
    'artifact "Repo profile" has no owner');
  // Nor one in a fence with another fence inside it.
  failsWith(validateChange(ARCH, (t) => t.replace('- Repo profile: `templates/factory.md`\n', '````\n```\n- Repo profile: `templates/factory.md`\n````\n')),
    'artifact "Repo profile" has no owner');
});

test('a table row back in the contracts section fails', () => {
  const r = validateChange(ARCH, withRow);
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
    const r = validateChange(ARCH, change);
    assert.equal(r.status, 1, r.stdout);
    assert.ok(r.stderr.includes(`docs/architecture.md: has no "${HEADING}" heading`), r.stderr);
  });
}

test('the contracts heading passes with CRLF', () => {
  const r = validateChange(ARCH, (t) => t.replace(/\r?\n/g, '\r\n'));
  assert.equal(r.status, 0, r.stderr);
});

const BUDGETS = 'skills/policy/budgets.md';
const FIXED = "A project's profile may name its own copy of this file under `## Policy`; then read that copy instead, whole.";

test('a policy file needs the fixed override sentence on its "Read when" line', () => {
  const missing = 'policy: budgets.md needs a "**Read when:**" line with the override sentence';
  failsWith(validateChange(BUDGETS, (t) => t.replace('instead, whole', 'instead')), missing);
  failsWith(validateChange(BUDGETS, (t) => t.replace('**Read when:**', 'Read when:')), missing);
});

test('a policy file owns "Policy: <its name>", directly under its heading', () => {
  const owns = 'policy: budgets.md needs "**Owns:** Policy: budgets" directly under its heading';
  failsWith(validateChange(BUDGETS, (t) => t.replace('**Owns:** Policy: budgets\n', '')), owns);
  failsWith(validateChange(BUDGETS, (t) => t.replace('**Owns:** Policy: budgets', '**Owns:** Merge gate')), owns);
  failsWith(validateWith('skills/policy/probe.md', `# Probe\n\n**Read when:** never. ${FIXED}\n`), 'policy: probe.md needs "**Owns:** Policy: probe"');
});

test('a policy file has a size cap, larger for the PR files and review.md', () => {
  const sized = (name, bytes) => {
    const file = `skills/policy/${name}.md`;
    const text = `# P\n\n**Read when:** never. ${FIXED}\n`.padEnd(bytes, 'x');
    return fs.existsSync(path.join(tmp, file)) ? validateChange(file, () => text) : validateWith(file, text);
  };
  for (const [name, cap] of [['probe', 2048], ['pr', 4096], ['pr-detail', 4096], ['review', 5120]]) {
    assert.ok(!sized(name, cap).stderr.includes('bytes (limit'), name);
    failsWith(sized(name, cap + 1), `policy: ${name}.md is ${cap + 1} bytes (limit ${cap})`);
  }
});

test('the policy folder is at layer 2 and loads and reads nothing', () => {
  const POLICY = 'skills/policy/SKILL.md';
  const shape = 'policy: a policy folder is at layer 2 and loads and reads no skill';
  failsWith(validateChange(POLICY, (t) => t.replace('layer: "2"', 'layer: "1"')), shape);
  failsWith(validateChange(POLICY, (t) => t.replace('requires: ""', 'requires: "principles"')), shape);
  // The exemption goes with the role. dispatch, factory, factory-review, factory-ship, factory-spec and factory-worker read the folder, so
  // those links are dropped first: with one, the folder is reachable whatever
  // its role.
  const links = ['dispatch', 'factory', 'factory-review', 'factory-ship', 'factory-spec', 'factory-worker'].map((name) => {
    const file = path.join(tmp, 'skills', name, 'SKILL.md');
    return { file, kept: fs.readFileSync(file, 'utf8') };
  });
  for (const { kept } of links) assert.match(kept, /reads: "[^"]*\bpolicy\b/);
  try {
    for (const { file, kept } of links) fs.writeFileSync(file, kept.replace(/(reads: "[^"]*?) ?\bpolicy\b ?/, '$1 '));
    failsWith(validateChange(POLICY, (t) => t.replace('role: policy', 'role: procedure')), 'policy: is not reachable from factory');
  } finally { for (const { file, kept } of links) fs.writeFileSync(file, kept); }
});

test('a steps edge that points up the layers fails', () => {
  failsWith(validateChange('skills/factory-worker/SKILL.md', (t) => t.replace('steps: "factory-review factory-ship factory-handoff"', 'steps: "factory-review factory-ship factory-handoff factory"')),
    'factory-worker: steps "factory" (layer 0) from layer 1; edges must point down');
});

// A probe in a module of its own folder, off every start-up path.
const PROBE = 'skills/factory-handoff/probe.md';
const probe = (line) => validateWith(PROBE, `# Probe\n\n${line}\n`);
const passed = (r) => assert.equal(r.status, 0, r.stderr);

test('a link that quotes another module\'s section by name or number fails', () => {
  for (const [line, named] of [
    ['As `../factory-ship/SKILL.md`, "Start the review", says.', 'factory-ship/SKILL.md by name'],
    ['As [SKILL.md](../factory-ship/SKILL.md), "No such heading", says.', 'factory-ship/SKILL.md by name'],
    ['The review that `../factory-review/SKILL.md` gives under "Who reviews".', 'factory-review/SKILL.md by name'],
    ['As `factory-ship` says under "Start the review".', 'factory-ship/ by name'],
    ['As `../factory-ship/run-final.md`, rule 8, says.', 'factory-ship/run-final.md by number'],
    ['See section 3 of [start-thread.md](../dispatch/start-thread.md).', 'dispatch/start-thread.md by number'],
    ['It is unmet (`factory-ship`, gate condition 7).', 'factory-ship/ by number'],
  ]) failsWith(probe(line), `${PROBE}:3: quotes a section of ${named}`);
});

test('a name the quoting file also has as a heading still counts', () => {
  failsWith(probe('## Who reviews\n\nThe review that `../factory-review/SKILL.md` gives under "Who reviews".'), `${PROBE}:5: quotes a section of factory-review/SKILL.md by name`);
});

test('a whole-file pointer, a section of its own module and a code block pass', () => {
  passed(probe('Read `../factory-ship/SKILL.md` when you open the PR.'));
  passed(probe('As [SKILL.md](SKILL.md), step 1, says. Then step 2.'));
  passed(probe('```\nAs `../factory-ship/run-final.md`, rule 8, says.\n```'));
});

const FRAME = 'skills/factory-worker/frame.md';

test('a pointer with no gate on a start-up path fails', () => {
  failsWith(validateChange(FRAME, (t) => `${t}\nSee \`../principles/roles.md\`.\n`),
    'points to principles/roles.md with no "read when" condition on a start-up path');
});

test('a gated pointer, a "## Start-up" one and one off every start-up path pass', () => {
  passed(validateChange(FRAME, (t) => `${t}\nWhen you stop, read \`../principles/roles.md\`.\n`));
  passed(validateChange(FRAME, (t) => `${t}\n## Start-up\n\nSee \`../principles/test-behaviour.md\`.\n`));
  const r = probe('See `../principles/roles.md`.');
  passed(r);
  assert.match(r.stdout, /note: \d+ pointers outside the start-up paths have no "read when" condition/);
});

test('a listed exception whose pointer is gone fails', () => {
  failsWith(validateChange('skills/factory-worker/frame.md', (t) => t.replace('`../principles/command-check.md`', 'the command check')),
    'UNGATED_ALLOWED lists factory-worker/frame.md -> principles/command-check.md');
});

test('a policy value restated outside skills/policy/ fails, and the file that owns it is named', () => {
  const restated = (value, file) => `${PROBE}:3: restates the value ${value} of skills/policy/${file}.md`;
  failsWith(probe('At most 4 issue threads are open in steady mode.'), restated(4, 'fleet'));
  failsWith(probe('| steady | 4 issue threads open |'), restated(4, 'fleet'));
  // A table with one value column needs no column name; a percentage has two forms.
  for (const to of ['15 percent', '15%']) failsWith(probe(`Keep to the quota floor of ${to}.`), restated('15 percent', 'models'));
  // A table with one column is named by the column.
  failsWith(probe('We count 2.6 characters per token.'), restated(2.6, 'budgets'));
});

test('a number without its row\'s words, in code or in a link passes', () => {
  passed(probe('A council has 4 voices.'));
  passed(probe('At most 4 issue threads are open. Stay in steady mode.'));
  passed(probe('Keep to the quota floor on 15 runs.'));
  passed(probe('```\nAt most 4 issue threads are open in steady mode.\n```'));
  passed(probe('See [4 issue threads open in steady mode](SKILL.md) when you are lost.'));
});

test('the review table\'s rows are not read for restated values', () => {
  passed(probe('The spec row, for a spec or a decision where the options differ in kind, takes 3 voices.'));
});

test('a skill in requires that none of its thread types reads at start fails', () => {
  failsWith(validateChange('skills/factory/SKILL.md', (t) => t.replace('requires: "factory-improve"', 'requires: "factory-improve factory-ship"').replace('steps: "factory-worker factory-spec tickets factory-review factory-ship"', 'steps: "factory-worker factory-spec tickets factory-review"')),
    'factory: requires "factory-ship", whose SKILL.md is in none of its thread types\' start-up sets');
  // A skill with no thread type of its own reads nothing at start.
  failsWith(validateChange('skills/factory-ship/SKILL.md', (t) => t.replace('requires: ""', 'requires: "factory-review"').replace('steps: "factory-review"', 'steps: ""')),
    'factory-ship: requires "factory-review"');
});

test('a thread type over its budget fails the build', () => {
  failsWith(validateChange(BUDGETS, (t) => t.replace('| 9260 |', '| 100 |')), 'orchestrator reads ');
});

test('AGENTS.md over its size cap fails', () => {
  failsWith(validateChange('AGENTS.md', (t) => t + 'x'.repeat(6144)), 'AGENTS.md is ');
});

test('two branches that each append a decision entry merge and rebase with no conflict', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'decision-merge-'));
  const env = { ...process.env, GIT_CONFIG_GLOBAL: os.devNull, GIT_CONFIG_NOSYSTEM: '1', GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@example.com', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@example.com' };
  const git = (...a) => {
    const r = spawnSync('git', a, { cwd: dir, env, encoding: 'utf8' });
    assert.equal(r.status, 0, `git ${a.join(' ')}\n${r.stdout}${r.stderr}`);
  };
  const record = path.join(dir, 'decisions.md');
  // The two share their date and a line, as real entries do.
  const entry = (n) => `\n## 2026-01-02: pick ${n}\n- **Why:** ${n} is smaller\n- **Turned down:** none\n- **How it works now:** ${n} loads\n- **Links:** issue ${n}, PR ${n}\n`;
  try {
    git('init', '-q', '-b', 'main');
    for (const f of ['.gitattributes', 'templates/decision.md']) fs.copyFileSync(path.join(ROOT, f), path.join(dir, path.basename(f)));
    fs.renameSync(path.join(dir, 'decision.md'), record);
    git('add', '.');
    git('commit', '-qm', 'base');
    for (const n of ['one', 'two']) {
      git('switch', '-qc', n, 'main');
      fs.appendFileSync(record, entry(n));
      git('commit', '-qam', n);
    }
    const bothWhole = () => {
      const text = fs.readFileSync(record, 'utf8');
      for (const n of ['one', 'two']) assert.ok(text.includes(entry(n).trim()), `entry ${n} is not whole:\n${text}`);
      assert.doesNotMatch(text, /^(<{7}|>{7})/m);
    };
    git('switch', '-qc', 'merged', 'two');
    git('merge', '-q', '--no-edit', 'one');
    bothWhole();
    git('switch', '-q', 'two');
    git('rebase', '-q', 'one');
    bothWhole();
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('a model named under skills/, harness/policy/ or templates/ fails', () => {
  fs.mkdirSync(path.join(tmp, 'harness', 'policy'), { recursive: true });
  for (const [file, line] of [
    ['skills/dispatch/probe.md', 'Use claude-opus-5-5.'],
    ['skills/dispatch/probe.md', 'Take Claude Sonnet.'],
    ['harness/policy/probe.md', '| frontier | `gemini-4-neon` |'],
    ['templates/probe.md', '| codex | gpt-6-luna |'],
    ['templates/probe.json', '{ "model": "grok-4.7" }'],
    ['templates/checks/probe.md', 'Fable only.'],
  ]) fails(line, `${file}:1: names a model`, file);
  const r = validateWith('templates/probe.md', 'The codex and claudeAgent providers, Claude Code, a haiku-like note.\n');
  assert.equal(r.status, 0, r.stderr);
});

for (const written of ['factory-worker/SKILL.md', '../factory-review/SKILL.md', 'factory-review/voice.md', 'skills/factory-worker', '~/.agents/skills/factory-worker/SKILL.md']) {
  test(`a brief template that holds the skill path ${written} fails`, () =>
    fails('```markdown\n**Task:** Read `' + written + '`.\n```', 'skills/dispatch/probe-brief.md:2: a skill\'s file path in a brief template', 'skills/dispatch/probe-brief.md'));
}

test('an automation prompt that holds a skill path fails', () =>
  fails('```text\nRead skills/factory-ship/SKILL.md.\n```', "harness/templates/automation/probe-brief.md:2: a skill's file path", 'harness/templates/automation/probe-brief.md'));

test('a seat file that names a skill by its bare name or path fails', () => {
  const seat = 'templates/seats/probe.md';
  const err = `${seat}:1: a seat file names a skill by its path or bare name`;
  fails('Load the `factory-review` skill and read its `voice.md`, then follow it.', err, seat);
  fails('Read `../factory-review/SKILL.md`, then follow it.', err, seat);
  const r = validateWith(seat, 'Load the skill that answers to `factory review` and read its `voice.md`, then follow it.\n');
  assert.equal(r.status, 0, r.stderr);
});

test('a brief template may name a phrase and a file beside the loaded skill', () => {
  const r = validateWith('skills/dispatch/probe-brief.md', '```markdown\n**Skill:** `factory mid`. Read `../principles/command-check.md`.\n```\n');
  assert.equal(r.status, 0, r.stderr);
});

test("a skill whose description lost its phrase fails", () => {
  const p = path.join(tmp, 'skills', 'factory-review', 'SKILL.md');
  const text = fs.readFileSync(p, 'utf8');
  fs.writeFileSync(p, text.replace(' Answers to "factory review".', ''));
  try {
    const r = spawnSync(process.execPath, [path.join(tmp, 'scripts', 'validate.mjs')], { cwd: tmp, encoding: 'utf8' });
    assert.equal(r.status, 1, r.stdout);
    assert.ok(r.stderr.includes('the description of "factory-review" must hold "factory review"'), r.stderr);
  } finally { fs.writeFileSync(p, text); }
});
