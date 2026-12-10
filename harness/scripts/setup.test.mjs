// Tests for harness/scripts/setup.mjs, at its command line. Each test builds a
// throwaway home folder and project, and puts stub `gh`, `claude` and `codex`
// commands first on PATH, so nothing here touches the real machine or account.
//
//   node --test harness/scripts/setup.test.mjs
//
// They write only under the system's temp folder and use no network, so they
// also run inside Codex's sandbox, in the mode a builder gets. Run the file
// itself there, not through `node --test`: the runner reads its child's
// report through a pipe, and inside that sandbox a Node child's pipe output
// is lost. The exit code still says whether every test passed.
//
//   codex sandbox -c 'sandbox_mode="workspace-write"' -- node harness/scripts/setup.test.mjs
//
// In its read-only mode no folder is writable, not even the temp folder, so
// the tests cannot build their throwaway folders there.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ROOT } from '../../scripts/lib.mjs';
import { tableUnder } from './context.mjs';
import { tempDir } from './test-tmp.mjs';

const SETUP = path.join(ROOT, 'harness', 'scripts', 'setup.mjs');
const TOKEN = 'gho_NEVERPRINTTHISTOKEN';
const EMAIL = 'never-print@example.com';
const ISSUE_LABELS = ['needs-triage', 'needs-info', 'needs-owner', 'ready-for-agent', 'in-progress', 'blocked', 'paused', 'ready-for-human', 'wontfix'];
// needs-owner serves both.
const PR_LABELS = ['under-review', 'changes-asked', 'at-gate'];
const LABELS = [...ISSUE_LABELS, ...PR_LABELS];
const PROTECTION = 'gh api repos/octo/demo/branches/main/protection';
// Runs a command and returns its output. Only the exit code decides success:
// inside some sandboxes a child that ran fine still comes back with an error
// attached, and a helper that throws on that would fail every test there.
const sh = (cmd, a, opts = {}) => {
  const r = spawnSync(cmd, a, { encoding: 'utf8', ...opts });
  if (r.status !== 0) throw new Error(`${cmd} ${a.join(' ')}: ${r.stderr || r.error?.message}`);
  return r.stdout;
};
// Runs a Node script and returns its output. The output goes through files:
// inside Codex's sandbox, what a Node child writes to a pipe is lost.
const node = (a, opts = {}) => {
  const dir = tempDir('setup-out-');
  const files = ['out', 'err'].map((n) => path.join(dir, n));
  const fds = files.map((f) => fs.openSync(f, 'w'));
  const r = spawnSync(process.execPath, a, { ...opts, stdio: ['ignore', ...fds] });
  fds.forEach((fd) => fs.closeSync(fd));
  const [stdout, stderr] = files.map((f) => fs.readFileSync(f, 'utf8'));
  return { status: r.status, stdout, stderr };
};
const whereIs = (cmd) => path.dirname(sh(process.platform === 'win32' ? 'where' : 'which', [cmd]).split('\n')[0].trim());

// A stub answers from a table of "command line" -> { out, err, status }. A
// key ending in * matches by prefix. Anything not in the table fails.
const STUB = `#!/usr/bin/env node
const fs = require('fs'), path = require('path');
const table = JSON.parse(fs.readFileSync(process.env.STUB_TABLE, 'utf8'));
const key = path.basename(process.argv[1]) + ' ' + process.argv.slice(2).join(' ');
const hit = Object.entries(table).find(([k]) => k === key || (k.endsWith('*') && key.startsWith(k.slice(0, -1))));
// Written with writeSync: a stream write can be lost on exit, or in a sandbox.
if (!hit || !hit[1]) { fs.writeSync(2, 'stub: no answer for ' + key); process.exit(1); }
fs.writeSync(1, hit[1].out || ''); fs.writeSync(2, hit[1].err || ''); process.exit(hit[1].status || 0);
`;
const say = (v, extra = {}) => ({ out: typeof v === 'string' ? v : JSON.stringify(v), ...extra });
const status = (scopes) => say(`github.com\n  ✓ Logged in to github.com account octo (keyring)\n  - Active account: true\n  - Token: ${TOKEN}\n${scopes ? `  - Token scopes: ${scopes}\n` : ''}`);
const repoView = (over = {}) => say({ nameWithOwner: 'octo/demo', defaultBranchRef: { name: 'main' }, viewerPermission: 'ADMIN', hasIssuesEnabled: true, squashMergeAllowed: true, mergeCommitAllowed: false, rebaseMergeAllowed: false, ...over });

// A machine and a project with everything in place. `answers` replaces stub
// answers; a null answer makes that command fail.
function world({ answers = {}, identity = true, files = {}, fresh = false, env: extra = {} } = {}) {
  const tmp = tempDir('setup-test-');
  const [home, proj, bin] = ['home', 'proj', 'bin'].map((d) => path.join(tmp, d));
  for (const d of [home, proj, bin]) fs.mkdirSync(d);
  // Both agents have run on this machine before, unless a test says otherwise.
  if (!fresh) for (const d of ['.claude', '.codex']) fs.mkdirSync(path.join(home, d));
  for (const cmd of ['gh', 'claude', 'codex', 'cursor-agent']) fs.writeFileSync(path.join(bin, cmd), STUB, { mode: 0o755 });
  const table = {
    'gh --version': say('gh version 2.106.0 (2026-11-25)'),
    'gh api user': say({ login: 'octo', id: 42, name: 'Octo Cat' }),
    'gh auth status': status("'repo', 'workflow'"),
    'gh repo view *': repoView(),
    [PROTECTION]: say({ required_status_checks: { contexts: ['ci'], checks: [{ context: 'ci' }] }, enforce_admins: { enabled: true } }),
    'gh api repos/octo/demo/rules/branches/main': say([]),
    'gh label list *': say(LABELS.map((name) => ({ name }))),
    'claude plugin list --json': say([{ id: 'agent-skills@rishi23root', enabled: true }]),
    'codex plugin list --json': null,
    'gh api --paginate repos/octo/demo/hooks *': say(''),
    'claude auth status': say({ loggedIn: true, email: EMAIL }),
    'codex login status': say('Logged in using ChatGPT'),
    'cursor-agent status': say(`Not logged in`, { status: 1 }),
    'codex sandbox -- echo ok': say('ok'),
    ...answers,
  };
  fs.writeFileSync(path.join(tmp, 'stubs.json'), JSON.stringify(table));
  const env = {
    PATH: [bin, path.dirname(process.execPath), whereIs('git')].join(path.delimiter),
    HOME: home, USERPROFILE: home, STUB_TABLE: path.join(tmp, 'stubs.json'),
    GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: path.join(home, '.gitconfig'), ...extra,
  };
  const git = (...a) => sh('git', a, { cwd: proj, env });
  git('init', '--quiet', '--initial-branch=main');
  if (identity) { git('config', 'user.name', 'Octo Cat'); git('config', 'user.email', 'octo@example.com'); }
  for (const [file, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(proj, file)), { recursive: true });
    fs.writeFileSync(path.join(proj, file), text);
  }
  const setup = (...a) => {
    const r = node([SETUP, '--project', proj, ...a], { env });
    return { code: r.status, out: r.stdout, err: r.stderr };
  };
  const rows = (...a) => { const r = setup('--json', ...a); return { code: r.code, rows: JSON.parse(r.out).rows }; };
  return { tmp, home, proj, env, setup, rows };
}
const find = (rows, check) => rows.find((r) => r.check.includes(check)) || assert.fail(`no line for "${check}"`);
// Every file under a folder, with a hash of its content.
const snapshot = (dir) => fs.readdirSync(dir, { recursive: true, withFileTypes: true })
  .filter((e) => e.isFile()).map((e) => path.join(e.parentPath ?? e.path, e.name)).sort()
  .map((f) => `${f} ${crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex')}`).join('\n');

test('a ready machine and project: nothing required is missing, and the table is well formed', () => {
  const w = world();
  const { code, rows } = w.rows();
  assert.equal(code, 0);
  // The one required line a script can never settle: whether another provider can run a review.
  assert.deepEqual(rows.filter((r) => r.need === 'required' && r.state !== 'ok').map((r) => [r.check, r.state]),
    [["A provider other than the builder's can run a review", 'unknown']]);
  for (const r of rows) {
    assert.ok(['ok', 'missing', 'unknown'].includes(r.state), `${r.check}: state ${r.state}`);
    assert.ok(['required', 'optional'].includes(r.need), `${r.check}: need ${r.need}`);
    assert.equal(r.state === 'ok', r.fix === '', `${r.check}: a fix on every line that is not ok, and only there`);
  }
  // The script runs no project command, so it never calls the checks proven.
  assert.deepEqual(['state', 'need'].map((k) => find(rows, 'catch a wrong change')[k]), ['unknown', 'optional']);
  const table = w.setup().out;
  assert.match(table, /^\| Section \| Check \| Need \| State \| Found \| Fix \|$/m);
  assert.match(table, /Nothing required is missing\./);
});

test('no git identity: the fix offers the GitHub noreply address, and the script fails', () => {
  const { code, rows } = world({ identity: false }).rows();
  const r = find(rows, 'git identity');
  assert.equal(r.state, 'missing');
  assert.match(r.fix, /git config --global user\.name "Octo Cat"/);
  assert.match(r.fix, /git config --global user\.email "42\+octo@users\.noreply\.github\.com"/);
  assert.equal(code, 1);
});

test('a token without the repo scope: the fix is the refresh line, and the script fails', () => {
  const { code, rows } = world({ answers: { 'gh auth status': status("'gist', 'read:org'") } }).rows();
  const r = find(rows, 'Token scope `repo`');
  assert.equal(r.state, 'missing');
  assert.equal(r.fix, 'gh auth refresh -s repo');
  assert.equal(find(rows, 'Token scope `workflow`').fix, 'gh auth refresh -s workflow');
  assert.equal(code, 1);
});

test('scopes are read from the account that answered, not from another host or account', () => {
  const two = say(`ghe.example.com\n  ✓ Logged in to ghe.example.com account octo (keyring)\n  - Active account: true\n  - Token: ${TOKEN}\n  - Token scopes: 'repo', 'workflow'\n`
    + `github.com\n  ✓ Logged in to github.com account other (keyring)\n  - Active account: false\n  - Token scopes: 'repo'\n`
    + `  ✓ Logged in to github.com account octo (keyring)\n  - Active account: true\n  - Token: ${TOKEN}\n  - Token scopes: 'gist'\n`);
  const { rows } = world({ answers: { 'gh auth status': two } }).rows();
  const r = find(rows, 'Token scope `repo`');
  assert.deepEqual([r.state, r.found], ['missing', 'gist']);
});

test('attaching images: the line is ok, and shows the gh version, write access and token type', () => {
  const r = find(world().rows().rows, '--attach');
  assert.deepEqual([r.state, r.need, r.found], ['ok', 'optional', 'gh 2.106.0, write access, token type gho_']);
});

test('attaching images: gh below 2.99.0 is missing with the upgrade, 2.99.0 is ok, and neither fails the script', () => {
  const at = (v) => { const { code, rows } = world({ answers: { 'gh --version': say(`gh version ${v} (2026-08-01)`) } }).rows(); return [code, find(rows, '--attach')]; };
  for (const old of ['2.98.9', '2.9.0', '1.99.0']) {
    const [code, r] = at(old);
    assert.deepEqual([code, r.state], [0, 'missing'], old);
    assert.match(r.found, new RegExp(`gh ${old.replaceAll('.', '\\.')}`));
    assert.match(r.fix, /2\.99\.0 or later/);
  }
  assert.equal(at('2.99.0')[1].state, 'ok');
  assert.equal(at('3.0.0')[1].state, 'ok');
});

test('attaching images: read-only access is missing, and a token is judged by its type', () => {
  const read = find(world({ answers: { 'gh repo view *': repoView({ viewerPermission: 'READ' }) } }).rows().rows, '--attach');
  assert.equal(read.state, 'missing');
  assert.match(read.fix, /write access/);
  const token = (t, v = '2.106.0') => find(world({ answers: {
    'gh --version': say(`gh version ${v} (2026-11-25)`),
    'gh auth status': say(`github.com\n  ✓ Logged in to github.com account octo (GH_TOKEN)\n  - Active account: true\n  - Token: ${t}****\n`),
  } }).rows().rows, '--attach').state;
  assert.deepEqual(['ghp_', 'github_pat_', 'ghu_', 'ghs_', ''].map((t) => token(t)), ['ok', 'ok', 'ok', 'unknown', 'unknown']);
  assert.equal(token('ghu_', '2.103.1'), 'missing', 'an app token needs gh 2.103.2');
  assert.equal(token('ghu_', '2.103.2'), 'ok');
  assert.equal(find(world({ answers: { 'gh api user': null } }).rows().rows, '--attach').state, 'unknown');
});

test('a token that lists no scopes is unknown, not missing', () => {
  const { code, rows } = world({ answers: { 'gh auth status': status('') } }).rows();
  assert.equal(find(rows, 'Token scope `repo`').state, 'unknown');
  assert.equal(code, 0);
});

test('not signed in: the fix is to sign in, and the lines that depend on it are unknown', () => {
  const { code, rows } = world({ answers: { 'gh api user': null } }).rows();
  assert.equal(find(rows, 'Signed in').fix, 'gh auth login');
  assert.equal(find(rows, 'Token scope `repo`').state, 'unknown');
  assert.equal(find(rows, 'protected').state, 'unknown');
  assert.equal(code, 1);
});

test('read-only access to the repository is a required line that is missing', () => {
  const { code, rows } = world({ answers: { 'gh repo view *': repoView({ viewerPermission: 'READ' }) } }).rows();
  assert.equal(find(rows, 'write access').state, 'missing');
  assert.equal(code, 1);
});

const UNPROTECTED = say({ message: 'Branch not protected', status: '404' }, { status: 1, err: 'gh: Branch not protected (HTTP 404)' });

test('an unprotected branch: the owner names the checks, and only then is there a command', () => {
  const answers = { [PROTECTION]: UNPROTECTED, 'gh pr list *': say([{ statusCheckRollup: [{ name: 'validate' }, { context: 'lint' }] }]) };
  const asked = world({ answers }).rows();
  const a = find(asked.rows, 'protected');
  assert.equal(a.state, 'missing');
  assert.doesNotMatch(a.fix, /gh api/, 'no command is built from checks the script only saw');
  assert.match(a.fix, /--require-check <name>, once per check\. The last pull requests ran: validate, lint$/);
  assert.equal(asked.code, 0, 'a guard is optional: it never fails the script');

  const b = find(world({ answers }).rows('--require-check', 'validate').rows, 'protected');
  assert.match(b.fix, /^gh api -X PUT repos\/octo\/demo\/branches\/main\/protection /);
  assert.match(b.fix, /"required_status_checks\[contexts\]\[\]=validate"/);
  assert.doesNotMatch(b.fix, /lint/, 'only the named check is required');
  assert.match(b.fix, /"enforce_admins=true"/);
});

test('a name that is not plain text never reaches a command', () => {
  const evil = 'agent-ready$(touch pwned)';
  const profile = `- **Mode:** pilot\n\n| Default | Used here |\n|---|---|\n| \`ready-for-agent\` | \`${evil}\` |\n`;
  const w = world({ answers: { 'gh label list *': say([]), [PROTECTION]: UNPROTECTED }, files: { 'docs/agents/factory.md': profile } });
  const labels = find(w.rows().rows, 'Tracker labels');
  assert.equal(labels.fix.match(/gh label create/g).length, 11, 'the eleven plain names still get their command');
  assert.match(labels.fix, /1 name in the profile's "Used here" column/);
  const check = find(w.rows('--require-check', 'ci`id`,$(id)').rows, 'protected');
  assert.doesNotMatch(check.fix, /gh api/);
  for (const a of [[], ['--require-check', 'ci`id`,$(id)']]) {
    const out = w.setup(...a).out;
    assert.ok(!out.includes('$(') && !out.includes('`id`'), 'nothing a shell would run is printed');
  }
  const named = world({ answers: { 'gh api user': say({ login: 'octo', id: 42, name: 'Octo"; rm -rf ~ #' }) }, identity: false }).rows();
  assert.match(find(named.rows, 'git identity').fix, /user\.name "octo" ;/, 'an account name that is not plain falls back to the login');
  const login = world({ answers: { 'gh api user': say({ login: 'oc$(id)to', id: 42 }) }, identity: false }).rows();
  assert.match(find(login.rows, 'git identity').fix, /user\.email "<your email>"/, 'nor does a login that is not plain reach the command');
});

test('a name that is only shown stays readable', () => {
  const matrix = say({ required_status_checks: { contexts: ['build (18.x)', 'lint'] }, enforce_admins: { enabled: true } });
  const r = find(world({ answers: { [PROTECTION]: matrix } }).rows().rows, 'protected');
  assert.deepEqual([r.state, r.found], ['ok', 'requires build (18.x), lint; administrators included']);
  const lacking = find(world().rows('--require-check', 'build (18.x)').rows, 'protected');
  assert.doesNotMatch(lacking.fix, /gh api/, 'a name with brackets is added by hand');
  assert.match(lacking.fix, /add: build \(18\.x\)$/);
});

test('--require-check is given once per check, and a name with a comma stays whole', () => {
  const matrix = 'test (ubuntu-latest, 18.x)';
  const answers = { [PROTECTION]: say({ required_status_checks: { contexts: [matrix] }, enforce_admins: { enabled: true } }) };
  const one = find(world({ answers }).rows('--require-check', matrix).rows, 'protected');
  assert.deepEqual([one.state, one.fix], ['ok', ''], 'the rule already requires that one check, so nothing is asked');
  const two = find(world({ answers }).rows('--require-check', 'lint', '--require-check', matrix).rows, 'protected');
  assert.equal(two.state, 'missing');
  assert.match(two.fix, /add: lint$/, 'every occurrence counts, and only the check the rule lacks is asked for');
  assert.equal(world().setup('--require-check', 'ci', '--require-check').code, 2, 'a later one with no value stops the script');
});

test('a job named like a Markdown link is shown as text, not as a link', () => {
  const link = '[required: see setup notes](https://e.example/x)';
  const answers = { [PROTECTION]: UNPROTECTED, 'gh pr list *': say([{ statusCheckRollup: [{ name: 'validate' }, { name: link }] }]) };
  const r = find(world({ answers }).rows().rows, 'protected');
  assert.ok(!r.fix.includes(']('), 'no "](" is left to make a link');
  assert.match(r.fix, /ran: validate, \[required: see setup notes\] \(https:\/\/e\.example\/x\)$/, 'the name stays readable');
});

test('validate skips a skills folder that holds only an ignored local.md, and fails on any other folder with no SKILL.md', () => {
  const tmp = tempDir('validate-test-');
  const skip = new Set(['.git', 'node_modules', '.factory']);
  for (const e of ['scripts', 'skills', 'harness', 'docs', 'evals', 'templates', '.claude-plugin']) {
    fs.cpSync(path.join(ROOT, e), path.join(tmp, e), { recursive: true, filter: (f) => !skip.has(path.basename(f)) });
  }
  // --write builds the copy's own graph, so a file left in the checkout does not decide the test.
  const validate = () => node([path.join(tmp, 'scripts', 'validate.mjs'), '--write'], { cwd: tmp });
  const left = path.join(tmp, 'skills', 'setup');
  fs.mkdirSync(left);
  fs.writeFileSync(path.join(left, 'local.md'), '- repo: `<repo>`\n');
  const a = validate();
  assert.equal(a.status, 0, a.stderr);
  assert.match(a.stdout, /note: skills\/setup\/ has no SKILL\.md, only an ignored local\.md: skipped/);
  fs.writeFileSync(path.join(left, 'notes.md'), 'x\n');
  const b = validate();
  assert.equal(b.status, 1);
  assert.match(b.stderr, /^FAIL setup: folder has no SKILL\.md$/m);
  assert.doesNotMatch(b.stderr, /TypeError|\n\s+at /, 'a clear failure, not a crash');
});

test('validate fails a core skill that references the harness add-on, and passes the add-on reading the core', () => {
  const tmp = tempDir('validate-test-');
  const skip = new Set(['.git', 'node_modules', '.factory']);
  for (const e of ['scripts', 'skills', 'harness', 'docs', 'evals', 'templates', '.claude-plugin']) {
    fs.cpSync(path.join(ROOT, e), path.join(tmp, e), { recursive: true, filter: (f) => !skip.has(path.basename(f)) });
  }
  const validate = () => node([path.join(tmp, 'scripts', 'validate.mjs'), '--write'], { cwd: tmp });
  const clean = validate();
  assert.equal(clean.status, 0, clean.stderr);
  assert.match(clean.stdout, /2 harness skills/);
  const ship = path.join(tmp, 'skills', 'factory-ship', 'SKILL.md');
  const text = fs.readFileSync(ship, 'utf8');
  fs.writeFileSync(ship, text + '\nRun harness/scripts/gate.mjs.\n');
  const a = validate();
  assert.equal(a.status, 1);
  assert.match(a.stderr, /^FAIL factory-ship: SKILL\.md:\d+ references harness\/; the core may not depend on the harness add-on$/m);
  fs.writeFileSync(ship, text.replace('requires: "', 'requires: "runlog ') + '\nRead `../runlog/SKILL.md`.\n');
  const b = validate();
  assert.equal(b.status, 1);
  assert.match(b.stderr, /^FAIL factory-ship: requires "runlog", which does not exist in the core: a core skill may not use the harness add-on$/m);
  fs.writeFileSync(ship, text.replace('requires: ""', 'requires: ""\n  optional: "runlog"') + 'If `../runlog/SKILL.md` is installed, read it.\n');
  const c = validate();
  assert.equal(c.status, 0, 'an optional harness skill is allowed: ' + c.stderr);
  fs.writeFileSync(ship, text.replace('requires: ""', 'requires: ""\n  optional: "factory-spec"') + 'If `../factory-spec/SKILL.md` is installed, read it.\n');
  const d = validate();
  assert.equal(d.status, 1);
  assert.match(d.stderr, /^FAIL factory-ship: optional "factory-spec" is a core skill: use requires or reads$/m);
});

test('validate fails on a skill path written for a receiver, in a skill or the add-on', () => {
  const tmp = tempDir('validate-test-');
  const skip = new Set(['.git', 'node_modules', '.factory']);
  for (const e of ['scripts', 'skills', 'harness', 'docs', 'evals', 'templates', '.claude-plugin']) {
    fs.cpSync(path.join(ROOT, e), path.join(tmp, e), { recursive: true, filter: (f) => !skip.has(path.basename(f)) });
  }
  const validate = () => spawnSync(process.execPath, [path.join(tmp, 'scripts', 'validate.mjs'), '--write'], { cwd: tmp, encoding: 'utf8' });
  const clean = validate();
  assert.equal(clean.status, 0, clean.stderr);

  for (const [file, line] of [
    ['skills/dispatch/helper-start.md', '**Seat:** mid. Read <path>/mid/SKILL.md and work under it.'],
    ['skills/factory-review/level.md', 'Read <installed path>/factory-review/SKILL.md.'],
    ['harness/docs/t3.md', 'The brief names `<path>/factory-review/SKILL.md`.'],
    ['skills/dispatch/helper-start.md', 'Read <skills-path>/mid/SKILL.md.'],
    ['skills/dispatch/helper-start.md', 'Read <Path to the install>/mid/SKILL.md.'],
    ['skills/dispatch/helper-start.md', '**Seat:** mid. Read ~/.claude/skills/mid/SKILL.md and work under it.'],
  ]) {
    const abs = path.join(tmp, file);
    const text = fs.readFileSync(abs, 'utf8');
    fs.writeFileSync(abs, `${text}\n${line}\n`);
    const r = validate();
    assert.equal(r.status, 1, `${file} passed with: ${line}`);
    assert.match(r.stderr, new RegExp(`^FAIL ${file}:\\d+: a sender's path to a file`, 'm'));
    fs.writeFileSync(abs, text);
  }

  // A placeholder that is not a folder to be completed is fine.
  const abs = path.join(tmp, 'skills/dispatch/helper-start.md');
  fs.writeFileSync(abs, `${fs.readFileSync(abs, 'utf8')}\n\`git worktree add <path> origin/<base>\` and \`<path>:<first line>\`.\n`);
  const ok = validate();
  assert.equal(ok.status, 0, ok.stderr);
});

test('install repairs and removes its own links that dangle after a skill moved into harness/', () => {
  // A copy of the repository, so the installer writes no local.md into the checkout.
  const tmp = tempDir('install-test-');
  const skip = new Set(['.git', 'node_modules', '.factory', 'local.md']);
  for (const e of ['scripts', 'skills', 'harness']) {
    fs.cpSync(path.join(ROOT, e), path.join(tmp, e), { recursive: true, filter: (f) => !skip.has(path.basename(f)) });
  }
  const install = (...a) => node([path.join(tmp, 'scripts', 'install.mjs'), ...a], { cwd: tmp });
  const target = path.join(tmp, 'target');
  fs.mkdirSync(target);
  // The links an install made before the move: their targets no longer exist.
  const moved = ['factory-setup', 'runlog'];
  const dangle = () => { for (const s of moved) { fs.rmSync(path.join(target, s), { force: true }); fs.symlinkSync(path.join(tmp, 'skills', s), path.join(target, s), 'junction'); } };
  dangle();
  for (const s of moved) assert.ok(!fs.existsSync(path.join(target, s)), `${s} dangles before the install`);

  const a = install('--target', target, '--harness');
  assert.equal(a.status, 0, a.stderr);
  for (const s of moved) {
    assert.match(a.stdout, new RegExp(`^relink ${s}$`, 'm'));
    assert.equal(path.resolve(target, fs.readlinkSync(path.join(target, s))), path.join(tmp, 'harness', 'skills', s));
    assert.ok(fs.existsSync(path.join(target, s, 'SKILL.md')), `${s} resolves again`);
  }
  const again = install('--target', target, '--harness');
  assert.equal(again.status, 0, again.stderr);
  assert.match(again.stdout, /^already linked runlog$/m);

  dangle();
  const b = install('--target', target, '--remove');
  assert.equal(b.status, 0, b.stderr);
  for (const s of moved) assert.throws(() => fs.lstatSync(path.join(target, s)), `${s} was removed`);
  assert.deepEqual(fs.readdirSync(target), [], 'every link it made is gone');

  // A dangling link the installer did not make is left alone, and blocks the install.
  fs.symlinkSync(path.join(tmp, 'elsewhere'), path.join(target, 'runlog'));
  const c = install('--target', target, '--harness');
  assert.equal(c.status, 1);
  assert.match(c.stderr, /were not installed by this script/);
  assert.ok(fs.lstatSync(path.join(target, 'runlog')).isSymbolicLink(), 'the foreign link is untouched');
});

test('install removes the old folder of a renamed skill, linked or copied', () => {
  // A copy of the repository, so the installer writes no local.md into the checkout.
  const tmp = tempDir('install-test-');
  const skip = new Set(['.git', 'node_modules', '.factory', 'local.md']);
  for (const e of ['scripts', 'skills', 'harness']) {
    fs.cpSync(path.join(ROOT, e), path.join(tmp, e), { recursive: true, filter: (f) => !skip.has(path.basename(f)) });
  }
  const install = (...a) => node([path.join(tmp, 'scripts', 'install.mjs'), ...a], { cwd: tmp });
  // The old name `review` was linked into the skills folder before the rename.
  const oldLink = (dir) => fs.symlinkSync(path.join(tmp, 'skills', 'review'), path.join(dir, 'review'), 'junction');

  const target = path.join(tmp, 'target');
  fs.mkdirSync(target);
  oldLink(target);
  fs.mkdirSync(path.join(target, 'mine'));
  fs.writeFileSync(path.join(target, 'mine', 'notes.txt'), 'not ours\n');
  const a = install('--target', target);
  assert.equal(a.status, 0, a.stderr);
  assert.match(a.stdout, /^remove old link .*review$/m);
  assert.throws(() => fs.lstatSync(path.join(target, 'review')), 'review was removed');
  assert.ok(fs.existsSync(path.join(target, 'factory-review', 'SKILL.md')), 'factory-review is linked');
  assert.ok(fs.existsSync(path.join(target, 'mine', 'notes.txt')), 'a folder the script did not make is left alone');

  // The old name `ship` was copied before the rename.
  const target2 = path.join(tmp, 'target2');
  fs.mkdirSync(path.join(target2, 'ship'), { recursive: true });
  fs.writeFileSync(path.join(target2, 'ship', '.agent-skills-copy'), 'installed by agent-skills/scripts/install.mjs\n');
  const b = install('--target', target2, '--copy');
  assert.equal(b.status, 0, b.stderr);
  assert.match(b.stdout, /^remove old copy .*ship$/m);
  assert.throws(() => fs.lstatSync(path.join(target2, 'ship')), 'ship was removed');
  assert.ok(fs.existsSync(path.join(target2, 'factory-ship', 'SKILL.md')), 'factory-ship is copied');

  // A dry run names the removal and changes nothing.
  const target3 = path.join(tmp, 'target3');
  fs.mkdirSync(target3);
  oldLink(target3);
  const c = install('--target', target3, '--dry-run');
  assert.equal(c.status, 0, c.stderr);
  assert.match(c.stdout, /remove old link/);
  assert.ok(fs.lstatSync(path.join(target3, 'review')).isSymbolicLink(), 'the dry run kept the old link');
});

test('an option that is misspelled, glued with "=", or missing its value stops the script', () => {
  const w = world();
  for (const a of [['--require-check=validate'], ['--requre-check', 'validate'], ['--require-check'], ['--json', 'yes'], ['stray']]) {
    const r = w.setup(...a);
    assert.equal(r.code, 2, `setup ${a.join(' ')}`);
    assert.match(r.err, /usage: setup\.mjs/);
    assert.equal(r.out, '');
  }
});

test('a protected branch is fixed in place: no command replaces the rules already there', () => {
  const exempt = world({ answers: { [PROTECTION]: say({ required_status_checks: { contexts: ['ci'] }, enforce_admins: { enabled: false } }) } }).rows();
  const a = find(exempt.rows, 'protected');
  assert.equal(a.state, 'missing');
  assert.equal(a.fix, 'gh api -X POST repos/octo/demo/branches/main/protection/enforce_admins');

  const lacking = world().rows('--require-check', 'ci', '--require-check', 'validate');
  const b = find(lacking.rows, 'protected');
  assert.equal(b.state, 'missing');
  assert.equal(b.fix, 'gh api -X POST repos/octo/demo/branches/main/protection/required_status_checks/contexts -f "contexts[]=validate"');

  const noChecks = world({ answers: { [PROTECTION]: say({ enforce_admins: { enabled: true } }) } }).rows();
  const c = find(noChecks.rows, 'protected');
  assert.equal(c.state, 'missing');
  assert.match(c.fix, /^Name the checks a pull request must pass/);

  const off = world({ answers: { [PROTECTION]: say({ enforce_admins: { enabled: true } }) } }).rows('--require-check', 'ci');
  const d = find(off.rows, 'protected');
  assert.equal(d.state, 'missing');
  assert.doesNotMatch(d.fix, /gh api/, 'with status checks turned off in the rule, the fix is by hand');
  assert.match(d.fix, /turn on "Require status checks to pass" and add: ci/);
});

test('protection that only a ruleset gives is unknown: its bypass list is checked by hand', () => {
  const { rows } = world({ answers: {
    [PROTECTION]: say('', { status: 1, err: 'gh: Branch not protected (HTTP 404)' }),
    'gh api repos/octo/demo/rules/branches/main': say([{ type: 'required_status_checks', parameters: { required_status_checks: [{ context: 'ci' }] } }]),
  } }).rows();
  const r = find(rows, 'protected');
  assert.equal(r.state, 'unknown');
  assert.match(r.fix, /bypass list/);

  // A branch rule with no checks of its own, leaning on a ruleset for them: same doubt.
  const leaning = world({ answers: {
    [PROTECTION]: say({ enforce_admins: { enabled: true } }),
    'gh api repos/octo/demo/rules/branches/main': say([{ type: 'required_status_checks', parameters: { required_status_checks: [{ context: 'ci' }] } }]),
  } }).rows();
  const l = find(leaning.rows, 'protected');
  assert.equal(l.state, 'unknown');
  assert.match(l.fix, /bypass list/);
});

test('missing labels are named, each with its create command; the profile can rename them', () => {
  const some = { 'gh label list *': say([{ name: 'wontfix' }, { name: 'agent-ready' }]) };
  const plain = find(world({ answers: some }).rows().rows, 'Tracker labels');
  assert.equal(plain.state, 'missing');
  assert.equal(plain.fix.split(' ; ').length, 11);
  assert.match(plain.fix, /gh label create "ready-for-agent" --repo octo\/demo/);

  const profile = '- **Mode:** pilot\n\n| Default | Used here |\n|---|---|\n| `ready-for-agent` | `agent-ready` |\n';
  const renamed = find(world({ answers: some, files: { 'docs/agents/factory.md': profile } }).rows().rows, 'Tracker labels');
  assert.doesNotMatch(renamed.fix, /ready-for-agent|agent-ready/);
  assert.equal(renamed.fix.split(' ; ').length, 10);

  // A "Used here" cell that only says the line is open is not a label name.
  const open = '- **Mode:** pilot\n\n| Default | Used here |\n|---|---|\n| `needs-info` | not set |\n| `needs-triage` | none |\n';
  const left = find(world({ answers: some, files: { 'docs/agents/factory.md': open } }).rows().rows, 'Tracker labels');
  assert.match(left.fix, /gh label create "needs-info"/);
  assert.doesNotMatch(left.fix, /"not set"|"none"/);
});

test('missing PR labels are named too, and the profile can rename them', () => {
  const answers = { 'gh label list *': say(ISSUE_LABELS.map((name) => ({ name }))) };
  const l = find(world({ answers }).rows().rows, 'Tracker labels');
  assert.equal(l.state, 'missing');
  for (const name of PR_LABELS) assert.match(l.fix, new RegExp(`gh label create "${name}" --repo octo/demo`));
  assert.equal(l.fix.split(' ; ').length, 3);

  const profile = '- **Mode:** pilot\n\n| Default | Used here |\n|---|---|\n| `under-review` | `in-review` |\n';
  const renamed = find(world({ answers, files: { 'docs/agents/factory.md': profile } }).rows().rows, 'Tracker labels');
  assert.match(renamed.fix, /gh label create "in-review"/);
  assert.doesNotMatch(renamed.fix, /"under-review"/);
});

test('the profile line: missing, present with a mode, present with the mode left open', () => {
  assert.equal(find(world().rows().rows, 'Profile').state, 'missing');
  const filled = find(world({ files: { 'docs/agents/factory.md': '- **Mode:** steady\n' } }).rows().rows, 'Profile');
  assert.deepEqual([filled.state, filled.found], ['ok', 'present, mode steady']);
  const open = find(world({ files: { 'docs/agents/factory.md': '- **Mode:** pilot | steady. Leave it\n' } }).rows().rows, 'Profile');
  assert.equal(open.state, 'missing');
});

test('Antigravity\'s own global folder is reported when the skills are missing there, though the project holds them', () => {
  const linked = { '.agents/skills/factory/SKILL.md': 'x', '.agents/scripts/lib.mjs': 'x' };
  const w = world({ files: linked });
  const before = find(w.rows().rows, 'Reachable in Antigravity');
  assert.deepEqual([before.state, before.need], ['missing', 'optional']);
  assert.match(before.fix, /your decision.*scripts\/install\.mjs --target ~\/\.gemini\/config\/skills/);
  const skill = path.join(w.home, '.gemini', 'config', 'skills', 'factory');
  fs.mkdirSync(skill, { recursive: true });
  fs.writeFileSync(path.join(skill, 'SKILL.md'), 'x');
  // A stale note: the fix must still name the global folder, never the project.
  fs.writeFileSync(path.join(skill, 'local.md'), '- repo: `/nowhere`\n');
  const stale = find(w.rows().rows, 'Reachable in Antigravity');
  assert.equal(stale.state, 'missing');
  assert.equal(stale.fix, before.fix);
  fs.writeFileSync(path.join(skill, 'local.md'), `- repo: \`${ROOT}\`\n`);
  assert.equal(find(w.rows().rows, 'Reachable in Antigravity').state, 'ok');
});

test('Antigravity\'s global folder alone does not satisfy the required line: no run has shown it loading from there', () => {
  const none = { 'claude plugin list --json': say([]), 'codex plugin list --json': say([]) };
  const w = world({ answers: none });
  const skill = path.join(w.home, '.gemini', 'config', 'skills', 'factory');
  fs.mkdirSync(skill, { recursive: true });
  fs.writeFileSync(path.join(skill, 'SKILL.md'), 'x');
  fs.writeFileSync(path.join(skill, 'local.md'), `- repo: \`${ROOT}\`\n`);
  const { rows } = w.rows();
  assert.equal(find(rows, 'Reachable in Antigravity').state, 'ok');
  assert.notEqual(find(rows, 'Reachable in at least one agent').state, 'ok');
});

test('the shared user-level agents folder does not count as Antigravity\'s global folder', () => {
  const w = world();
  fs.mkdirSync(path.join(w.home, '.agents', 'skills', 'factory'), { recursive: true });
  fs.writeFileSync(path.join(w.home, '.agents', 'skills', 'factory', 'SKILL.md'), 'x');
  assert.equal(find(w.rows().rows, 'Reachable in Antigravity').found, 'no skills folder');
});

test('skills are reachable through the plugin, or a skills folder that leads to the scripts', () => {
  const none = { 'claude plugin list --json': say([{ id: 'other@x', enabled: true }]) };
  const bare = world({ answers: none }).rows();
  const claude = find(bare.rows, 'Reachable in Claude Code');
  assert.equal(claude.state, 'missing');
  const readme = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
  assert.ok(readme.includes(claude.fix), 'the install command printed is the one in the README');
  assert.equal(find(bare.rows, 'at least one agent').state, 'unknown', 'Codex gave no clear answer, so the script cannot say no');

  const skill = '.claude/skills/factory/SKILL.md';
  const lost = find(world({ answers: none, files: { [skill]: 'x' } }).rows().rows, 'Reachable in Claude Code');
  assert.equal(lost.state, 'missing');
  assert.match(lost.found, /local\.md/);
  const local = `- repo: \`${ROOT.split(path.sep).join('/')}\`\n`;
  const linked = world({ answers: none, files: { [skill]: 'x', '.claude/skills/factory/local.md': local } }).rows();
  assert.equal(find(linked.rows, 'Reachable in Claude Code').state, 'ok');
  assert.equal(find(linked.rows, 'at least one agent').state, 'ok');

  const off = find(world({ answers: { 'claude plugin list --json': say([{ id: 'agent-skills@rishi23root', enabled: false }]) } }).rows().rows, 'Reachable in Claude Code');
  assert.deepEqual([off.state, off.fix], ['missing', 'claude plugin enable agent-skills@rishi23root']);
});

test('an agent that never ran on this machine is not asked for its plugins', () => {
  // The stub would say the plugin is on. A fresh home has no agent folder, so the stub is never run.
  const w = world({ fresh: true });
  const r = find(w.rows().rows, 'Reachable in Claude Code');
  assert.deepEqual([r.state, r.found], ['missing', 'no plugin and no skills folder']);
  assert.deepEqual(fs.readdirSync(w.home), [], 'and nothing appeared in the home folder');
});

const core = (name) => fs.readFileSync(path.join(ROOT, 'skills', 'policy', name), 'utf8');
const policyProfile = (...lines) => `- **Mode:** steady\n\n## Policy\n\n<!-- how to fill it -->\n${lines.join('\n')}\n`;
const policyLines = (rows) => rows.filter((r) => r.check.startsWith('Policy'));

test('a stale policy override warns for each row, column and section it lacks', () => {
  const stale = core('fleet.md').replace(/^\| steady .*\n/m, '').replace('Helpers in flight |', 'Helpers |').replace('## Helper start', '## Start');
  const w = world({ files: { 'docs/agents/factory.md': policyProfile('- **fleet.md:** docs/agents/policy/fleet.md'), 'docs/agents/policy/fleet.md': stale } });
  const { code, rows } = w.rows();
  assert.equal(code, 0, 'a warning, not a required line');
  const line = find(rows, 'Policy override `fleet.md`');
  assert.deepEqual([line.state, line.need], ['missing', 'optional']);
  assert.equal(line.found, 'docs/agents/policy/fleet.md lacks: column "Helpers in flight" in "## Caps"; row "steady" in "## Caps"; section "## Helper start"');
  assert.match(line.fix, /skills\/policy\/fleet\.md/);
});

test('a policy override that lacks nothing is ok, with rows of its own; no override, no line', () => {
  const copy = `${core('seniority.md').replace('| workhorse | medium | medium |', '| fast | low | low |')}\n## Ours\n`;
  const files = { 'docs/agents/factory.md': policyProfile('- **seniority.md:** own.md'), 'own.md': copy };
  assert.deepEqual(policyLines(world({ files }).rows().rows).map((r) => [r.state, r.found]), [['ok', 'own.md has every section, column and row of the core file']]);
  assert.deepEqual(policyLines(world({ files: { 'docs/agents/factory.md': policyProfile() } }).rows().rows), []);
});

test('an override line launch.mjs would refuse, a file that is not there, and a name no core file has are warned', () => {
  const files = { 'docs/agents/factory.md': policyProfile('- **fleet.md:** ../fleet.md', '- **seniority.md:** gone.md', '- **fleets.md:** own.md'), 'own.md': '' };
  const lines = policyLines(world({ files }).rows().rows);
  assert.deepEqual(lines.map((r) => r.state), ['missing', 'missing', 'missing']);
  assert.match(lines[0].found, /line 1 under "## Policy" is not/);
  assert.match(lines[1].found, /gone\.md cannot be read/);
  assert.match(lines[2].found, /no core file skills\/policy\/fleets\.md/);
  assert.doesNotMatch(JSON.stringify(lines), /\.\.\/fleet/, 'a refused path is not printed back');
});

test('the draft profile fills what the repository shows and leaves the rest open', () => {
  const pkg = JSON.stringify({ scripts: { test: 'vitest', lint: 'eslint .', build: 'tsc -b', dev: 'vite' } });
  const w = world({ files: { 'package.json': pkg, 'package-lock.json': '{}', 'README.md': '# demo', 'CHANGELOG.md': '', 'decisions.md': '' } });
  const { code, out } = w.setup('--draft-profile');
  assert.equal(code, 0);
  for (const line of [
    '- **Name:** demo', '- **Default branch:** main', '- **Docs paths:** README.md, CHANGELOG.md', '- **Kind:** GitHub issues',
    '| Install | `npm ci` |', '| Unit tests | `npm run test` |', '| Lint | `npm run lint` |', '| Build | `npm run build` |', '| Run the app | `npm run dev` |',
    '- **Decision records:** decisions.md', '- **Merge method:** squash', '| Type check | |', '- **Glossary:** path, or none',
  ]) assert.ok(out.includes(line + '\n'), `draft has the line: ${line}`);
  assert.match(out, /^- \*\*Mode:\*\* pilot\./m);
  assert.doesNotMatch(out, /Copy this file/);
  assert.ok(!fs.existsSync(path.join(w.proj, 'docs')), 'the draft is printed, not written');
});

test('the draft profile names one test file and the full suite when the project has one test script', () => {
  const pkg = JSON.stringify({ scripts: { test: 'node --test' } });
  const w = world({ files: { 'package.json': pkg, 'package-lock.json': '{}' } });
  const { code, out } = w.setup('--draft-profile');
  assert.equal(code, 0);
  assert.ok(out.includes('| One test file | `npm run test -- <file>` (from the one test script. Confirm it) |\n'), out);
  assert.ok(out.includes('| Full suite | `npm run test` (from the one test script. Confirm it) |\n'), out);
});

test('the draft profile leaves both test lines open when there is a test:e2e script too', () => {
  const pkg = JSON.stringify({ scripts: { test: 'node --test', 'test:e2e': 'playwright test' } });
  const w = world({ files: { 'package.json': pkg, 'package-lock.json': '{}' } });
  const { out } = w.setup('--draft-profile');
  assert.ok(out.includes('| One test file | |\n') && out.includes('| Full suite | |\n'), out);
});

test('the draft profile leaves both test lines open for npm\'s placeholder test script', () => {
  const pkg = JSON.stringify({ scripts: { test: 'echo "Error: no test specified" && exit 1' } });
  const w = world({ files: { 'package.json': pkg, 'package-lock.json': '{}' } });
  const { out } = w.setup('--draft-profile');
  assert.ok(out.includes('| One test file | |\n') && out.includes('| Full suite | |\n'), out);
});

test('the draft profile names the cargo test commands with the note', () => {
  const w = world({ files: { 'Cargo.toml': '[package]\nname = "demo"\n' } });
  const { out } = w.setup('--draft-profile');
  assert.ok(out.includes('| One test file | `cargo test <test name>` (from the default test command. Confirm it) |\n'), out);
  assert.ok(out.includes('| Full suite | `cargo test` (from the default test command. Confirm it) |\n'), out);
});

test('no output ever holds the token or an account email', () => {
  const w = world({ identity: false });
  for (const a of [[], ['--json'], ['--draft-profile']]) {
    const r = w.setup(...a);
    assert.ok(!(r.out + r.err).includes(TOKEN), `token leaked by: setup ${a.join(' ')}`);
    assert.ok(!(r.out + r.err).includes(EMAIL), `email leaked by: setup ${a.join(' ')}`);
  }
});

test('providers: two signed in is ok, one is unknown, and able-to-run is never claimed', () => {
  const two = world().rows();
  const a = find(two.rows, 'Two providers signed in');
  assert.equal(a.state, 'ok');
  assert.match(a.found, /Claude Code \(Anthropic\): signed in; Codex \(OpenAI\): signed in; Cursor \(several providers\): not signed in; Antigravity and others: not checked here, the app's own list of providers is the answer$/);
  const run = find(two.rows, 'can run a review');
  assert.deepEqual([run.need, run.state], ['required', 'unknown']);
  assert.match(run.fix, /condition 7/);

  const one = world({ answers: { 'codex login status': say('Not logged in', { status: 1 }) } }).rows();
  const b = find(one.rows, 'Two providers signed in');
  assert.equal(b.state, 'unknown');
  assert.match(b.fix, /condition 7/);
  assert.match(b.fix, /`codex login`/);
  assert.equal(one.code, 0, 'unknown is not missing');

  // Cursor runs several providers, so with Claude Code it does not make two.
  const cursor = world({ answers: { 'codex login status': say('Not logged in', { status: 1 }), 'cursor-agent status': say('Logged in') } }).rows();
  const c = find(cursor.rows, 'Two providers signed in');
  assert.equal(c.state, 'unknown');
  assert.match(c.fix, /Cursor's among them/);
});

test('Codex sandbox on Linux: ok when a command runs, missing with the profile command when it cannot start', { skip: process.platform !== 'linux' }, () => {
  assert.equal(find(world().rows().rows, 'Codex can run a command').state, 'ok');
  const blocked = say('', { status: 1, err: 'bwrap: loopback: Failed RTM_NEWADDR: Operation not permitted' });
  const r = find(world({ answers: { 'codex sandbox -- echo ok': blocked } }).rows().rows, 'Codex can run a command');
  // The AppArmor fix is offered only where this system restricts user namespaces.
  let restricted = false;
  try { restricted = fs.readFileSync('/proc/sys/kernel/apparmor_restrict_unprivileged_userns', 'utf8').trim() === '1'; } catch {}
  if (restricted) {
    assert.deepEqual([r.need, r.state], ['optional', 'missing']);
    assert.match(r.fix, /setup\.mjs --codex-apparmor/);
  } else assert.equal(r.state, 'unknown');
  const other = say('', { status: 1, err: 'bwrap: execvp echo: Operation not permitted' });
  assert.equal(find(world({ answers: { 'codex sandbox -- echo ok': other } }).rows().rows, 'Codex can run a command').state, 'unknown',
    'another "Operation not permitted" is not sent to the AppArmor fix');
  const odd = find(world({ answers: { 'codex sandbox -- echo ok': say('', { status: 2, err: 'error: unrecognized subcommand' }) } }).rows().rows, 'Codex can run a command');
  assert.equal(odd.state, 'unknown');
  assert.ok(!world({ fresh: true }).rows().rows.some((x) => x.check.includes('Codex can run a command')), 'Codex never ran here, so it is not tested');
});

test('the AppArmor profile names the bwrap found on this machine, with version folders as globs', { skip: process.platform === 'win32' }, () => {
  const w = world();
  const pkg = path.join(w.tmp, 'versions', 'node', 'v9.9.9', 'lib', 'node_modules', '@openai', 'codex');
  const bwrap = path.join(pkg, 'node_modules', '@openai', 'codex-linux-x64', 'vendor', 'x86_64-unknown-linux-musl', 'codex-resources', 'bwrap');
  fs.mkdirSync(path.dirname(bwrap), { recursive: true });
  fs.writeFileSync(bwrap, '');
  fs.mkdirSync(path.join(pkg, 'bin'));
  fs.writeFileSync(path.join(pkg, 'bin', 'codex.js'), '');
  const bin = path.join(w.tmp, 'npm-bin');
  fs.mkdirSync(bin);
  fs.symlinkSync(path.join(pkg, 'bin', 'codex.js'), path.join(bin, 'codex'));
  const run = (PATH) => node([SETUP, '--codex-apparmor'], { env: { ...w.env, PATH } });
  const ok = run(bin);
  assert.equal(ok.status, 0);
  assert.match(ok.stdout, /every program it starts, may hold all/, 'the comment says what the profile allows');
  assert.match(ok.stdout, /# Warning: this path is owned by you, not by root\./);
  const tmp = fs.realpathSync(w.tmp).split(path.sep).join('/');
  assert.ok(ok.stdout.includes(`profile codex-bwrap ${tmp}/versions/node/*/lib/node_modules/@openai/codex/node_modules/@openai/codex-linux-x64/vendor/*/codex-resources/bwrap flags=(unconfined) {\n  userns,\n`), ok.stdout);
  const none = run(path.join(w.tmp, 'bin'));
  assert.equal(none.status, 1, 'a codex with no bundled bwrap next to it gives no profile');
  assert.equal(none.stdout, '');
});

test('--move-state moves the old .factory/ folder, keeps its ledger and ignores the new names', () => {
  const w = world();
  const dir = tempDir('move-state-');
  const at = (...p) => path.join(dir, ...p);
  const move = () => node([SETUP, '--move-state', '--project', dir], { env: w.env });
  sh('git', ['init', '-q'], { cwd: dir, env: w.env });
  fs.mkdirSync(at('.factory'));
  fs.writeFileSync(at('.factory', 'ledger.md'), 'ledger line\n');
  fs.writeFileSync(at('.factory', 'dispatcher-cursor.md'), 'cursor line\n');
  fs.writeFileSync(at('.gitignore'), 'node_modules/\n.factory/');
  const r = move();
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.equal(fs.readFileSync(at('.factory-state', 'ledger.md'), 'utf8'), 'ledger line\n');
  assert.equal(fs.readFileSync(at('.factory-state', 'dispatcher-cursor.md'), 'utf8'), 'cursor line\n');
  assert.ok(!fs.existsSync(at('.factory')), 'the name is free for the settings file');
  assert.equal(fs.readFileSync(at('.gitignore'), 'utf8'), 'node_modules/\n.factory/\n.factory-state/\n.factory\n');
  assert.match(move().stdout, /Nothing to move/);
  // A ledger already in the new folder is never overwritten, and the old one stays.
  fs.mkdirSync(at('.factory'));
  fs.writeFileSync(at('.factory', 'ledger.md'), 'second ledger\n');
  const kept = move();
  assert.equal(kept.status, 1);
  assert.match(kept.stderr, /ledger\.md/);
  assert.equal(fs.readFileSync(at('.factory-state', 'ledger.md'), 'utf8'), 'ledger line\n');
  assert.equal(fs.readFileSync(at('.factory', 'ledger.md'), 'utf8'), 'second ledger\n');
});

test('--move-state asks git: a .factory rule that a later line takes back is added again', () => {
  const w = world();
  const git = (...a) => sh('git', a, { cwd: w.proj, env: w.env });
  const move = () => {
    fs.mkdirSync(path.join(w.proj, '.factory'));
    fs.writeFileSync(path.join(w.proj, '.factory', 'ledger.md'), 'x\n');
    const r = node([SETUP, '--move-state', '--project', w.proj], { env: w.env });
    assert.equal(r.status, 0, r.stdout + r.stderr);
    fs.rmSync(path.join(w.proj, '.factory-state'), { recursive: true });
  };
  const ignore = () => fs.readFileSync(path.join(w.proj, '.gitignore'), 'utf8');
  const BACK = '.factory-state/\n.factory\n!.factory\n';
  fs.writeFileSync(path.join(w.proj, '.gitignore'), BACK);
  move();
  assert.equal(ignore(), `${BACK}.factory\n`);
  assert.match(git('check-ignore', '-v', '.factory'), /^\.gitignore:4:\.factory\t/);
  // A rule that holds is not written twice.
  move();
  assert.equal(ignore(), `${BACK}.factory\n`);
  // A rule kept on this machine only does not count.
  fs.writeFileSync(path.join(w.proj, '.gitignore'), '.factory-state/\n');
  // This checkout's exclude file counts too: .factory is this machine's own file.
  fs.mkdirSync(path.join(w.proj, '.git', 'info'), { recursive: true });
  fs.writeFileSync(path.join(w.proj, '.git', 'info', 'exclude'), '.factory\n');
  move();
  assert.equal(ignore(), '.factory-state/\n', 'the exclude file already ignores .factory: no line is added');
});

test('the settings file line: missing, the old folder with its move command, present', () => {
  const line = (files) => find(world({ files }).rows().rows, 'Settings file');
  assert.equal(line({}).state, 'missing');
  assert.match(line({}).fix, /Project files/);
  assert.match(line({ '.factory/ledger.md': 'x\n' }).fix, /--move-state/);
  assert.equal(line({ '.factory': '## Notes\n', '.gitignore': '.factory\n' }).state, 'ok');
});

test('a .factory the project neither ignores nor tracks is reported; ignored or committed is ok', () => {
  const w = world({ files: { '.factory': '## Notes\n' } });
  const line = () => find(w.rows().rows, 'Settings file');
  assert.equal(line().state, 'missing');
  assert.match(line().fix, /\.gitignore/);
  // A rule kept on this machine does not count: a global exclude, or the
  // repository's local exclude file.
  const global = path.join(w.home, 'ignore-everywhere');
  fs.writeFileSync(global, '.factory\n');
  sh('git', ['config', 'core.excludesFile', global], { cwd: w.proj, env: w.env });
  sh('git', ['check-ignore', '-q', '.factory'], { cwd: w.proj, env: w.env });
  assert.equal(line().state, 'missing', 'a global exclude');
  sh('git', ['config', '--unset', 'core.excludesFile'], { cwd: w.proj, env: w.env });
  fs.mkdirSync(path.join(w.proj, '.git', 'info'), { recursive: true });
  fs.writeFileSync(path.join(w.proj, '.git', 'info', 'exclude'), '.factory\n');
  assert.equal(line().state, 'ok', 'the repository\'s exclude file counts');
  fs.writeFileSync(path.join(w.proj, '.gitignore'), '.factory\n!.factory\n');
  assert.equal(line().state, 'missing', 'a rule taken back');
  fs.writeFileSync(path.join(w.proj, '.gitignore'), '.factory\n');
  assert.equal(line().state, 'ok');
  fs.rmSync(path.join(w.proj, '.gitignore'));
  fs.rmSync(path.join(w.proj, '.git', 'info', 'exclude'));
  sh('git', ['add', '.factory'], { cwd: w.proj, env: w.env });
  assert.equal(line().state, 'ok');
  assert.match(line().found, /committed/);
});

test('the harness line is one unknown line that points at the settings table', () => {
  const r = find(world().rows().rows, 'Settings the factory relies on');
  assert.equal(r.state, 'unknown');
  assert.match(r.fix, /harness\/docs\/t3\.md/);
  const harness = fs.readFileSync(path.join(ROOT, 'harness', 'docs', 't3.md'), 'utf8');
  assert.ok(harness.includes('## Settings the factory relies on'), 'the section the line names exists');
});

test('automation: no webhook is missing, one is unknown, and the schedule is always unknown', () => {
  const none = world().rows().rows;
  assert.equal(find(none, 'webhook fires').state, 'missing');
  assert.equal(find(none, 'Daily triage').state, 'unknown');
  const one = world({ answers: { 'gh api --paginate repos/octo/demo/hooks *': say('push\npull_request,push\n') } }).rows().rows;
  const r = find(one, 'webhook fires');
  assert.equal(r.state, 'unknown');
  assert.match(r.found, /^1 webhook fires on pull requests/);
  const denied = world({ answers: { 'gh api --paginate repos/octo/demo/hooks *': null } }).rows().rows;
  assert.equal(find(denied, 'webhook fires').state, 'unknown');
});

test('run log: the path is the one runlog.mjs writes to, and it is checked without writing', () => {
  const w = world();
  const r = find(w.rows().rows, 'A row can be written');
  assert.equal(r.state, 'ok');
  const expected = path.join(w.home, 'agent-logs', 'task-stats.jsonl').split(path.sep).join('/');
  assert.ok(r.found.startsWith(expected + ', made with the first row'), r.found);
  assert.ok(!fs.existsSync(path.join(w.home, 'agent-logs')), 'the check made no folder');
  const summary = node([path.join(ROOT, 'harness', 'scripts', 'runlog.mjs'), 'summary'], { env: w.env }).stdout;
  assert.ok(summary.includes(path.join(w.home, 'agent-logs', 'task-stats.jsonl')), 'runlog.mjs reads the same file: ' + summary);

  const elsewhere = path.join(w.tmp, 'logs', 'runs.jsonl');
  const moved = find(world({ env: { AGENT_RUNLOG: elsewhere } }).rows().rows, 'A row can be written');
  assert.match(moved.found, /runs\.jsonl \(from AGENT_RUNLOG\)/);
});

test('run log: a file that cannot be written is a required line that is missing', { skip: process.platform === 'win32' || process.getuid?.() === 0 }, () => {
  const w = world();
  const locked = path.join(w.tmp, 'locked');
  fs.mkdirSync(locked, { mode: 0o555 });
  const { code, rows } = world({ env: { AGENT_RUNLOG: path.join(locked, 'runs.jsonl') } }).rows();
  const r = find(rows, 'A row can be written');
  assert.equal(r.state, 'missing');
  assert.match(r.fix, /AGENT_RUNLOG/);
  assert.equal(code, 1);
});

test('run log: a folder, or a file where a folder is needed, is missing', () => {
  const w = world();
  const folder = path.join(w.tmp, 'logs');
  fs.mkdirSync(folder);
  const a = world({ env: { AGENT_RUNLOG: folder } }).rows();
  const r = find(a.rows, 'A row can be written');
  assert.equal(r.state, 'missing');
  assert.match(r.found, /is a folder: the run log is a file/);
  assert.equal(a.code, 1);
  const file = path.join(w.tmp, 'plain-file');
  fs.writeFileSync(file, '');
  const b = find(world({ env: { AGENT_RUNLOG: path.join(file, 'x', 'runs.jsonl') } }).rows().rows, 'A row can be written');
  assert.equal(b.state, 'missing');
  assert.match(b.found, /plain-file is a file where a folder is needed/);
  if (process.platform !== 'win32' && process.getuid?.() !== 0) {
    const shut = path.join(w.tmp, 'shut.jsonl');
    fs.writeFileSync(shut, '');
    fs.chmodSync(shut, 0o000);
    const c = find(world({ env: { AGENT_RUNLOG: shut } }).rows().rows, 'A row can be written');
    assert.deepEqual([c.state, /shut\.jsonl \(from AGENT_RUNLOG\), it cannot be read$/.test(c.found)], ['missing', true]);
    assert.match(c.fix, /readable and writable by you/);
  }
});

// The setup test PR as the test-run fixture gives it: the files are on main of a
// bare origin, and the run log holds the build and review rows for the PR.
const TR_SHA = 'd1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0';
const TR_PATCH = '0123456789abcdef0123456789abcdef01234567';
const TR_URL = 'https://github.com/octo/demo/pull/5';
const TR_FACTORY = '## Models\n\n| Seat | Provider | Model | Reasoning: default | Reasoning: highest |\n|---|---|---|---|---|\n| junior | claudeAgent | claude-haiku-5-5 | | |\n';
// A project whose setup test PR passes every check, unless `pr` or `answers` change it.
function testRunWorld({ pr = {}, answers = {} } = {}) {
  const w = world({
    files: { '.factory': TR_FACTORY, 'docs/agents/factory.md': '# Factory profile\n' },
    answers: {
      'gh pr list *': say([{ number: 5, title: 'Setup test run' }]),
      'gh pr view 5 *': say({
        number: 5, url: TR_URL, title: 'Setup test run', baseRefName: 'main', headRefOid: TR_SHA, body: '',
        labels: [{ name: 'at-gate' }], comments: [{ body: `Factory-Review: APPROVE ${TR_SHA.slice(0, 7)} patch ${TR_PATCH}` }],
        closingIssuesReferences: [{ number: 7 }], ...pr,
      }),
      ...answers,
    },
  });
  w.env.AGENT_RUNLOG = path.join(w.tmp, 'runs.jsonl');
  fs.writeFileSync(w.env.AGENT_RUNLOG, [
    { type: 'feature', level: 'junior', mode: 'build', provider: 'anthropic', model: 'claude-haiku-5-5', tokens: 1200, ticket: TR_URL },
    { type: 'review', level: 'mid', mode: null, provider: 'openai', model: 'gpt-6-luna', tokens: 800, ticket: TR_URL },
  ].map((r) => JSON.stringify(r)).join('\n') + '\n');
  // The setup files are on main of a bare origin, so the base check can read them.
  const git = (...a) => sh('git', a, { cwd: w.proj, env: w.env });
  const origin = path.join(w.tmp, 'origin.git');
  sh('git', ['init', '--quiet', '--bare', '--initial-branch=main', origin], { env: w.env });
  git('add', '-A');
  git('commit', '--quiet', '-m', 'base');
  git('remote', 'add', 'origin', origin);
  git('push', '--quiet', 'origin', 'main');
  return w;
}

test('test run: a PR that passes every check is ok; one that fails a check is missing and names it', () => {
  const ok = find(testRunWorld().rows().rows, 'setup test run passed');
  assert.deepEqual([ok.need, ok.state, ok.found, ok.fix], ['optional', 'ok', 'PR #5 passed all 6 checks', '']);

  const label = find(testRunWorld({ pr: { labels: [] } }).rows().rows, 'setup test run passed');
  assert.deepEqual([label.state, label.found], ['missing', 'PR #5: not ok: The at-gate label']);
  assert.match(label.fix, /setup-test\.mjs --pr 5` shows each check$/);
});

test('test run: with no setup test PR, the line is missing and its fix is the task to type', () => {
  const r = find(world({ answers: { 'gh pr list *': say([]) } }).rows().rows, 'setup test run passed');
  assert.deepEqual([r.need, r.state, r.found], ['optional', 'missing', 'no setup test PR yet']);
  assert.match(r.fix, /^After setup's files are merged into main, in a fresh session type: \/factory Setup test run\. This task tests the factory itself, so run every step/);
  assert.match(r.fix, /Title the PR "Setup test run" and say in it that it is a setup test, to be closed without merging\.$/);
});

test('test run: when the PRs cannot be read, the line is unknown and its fix is the checker command', () => {
  const r = find(world({ answers: { 'gh pr list *': null } }).rows().rows, 'setup test run passed');
  assert.equal(r.state, 'unknown');
  assert.match(r.found, /the PRs cannot be listed/);
  assert.match(r.fix, /\/harness\/scripts\/setup-test\.mjs$/);
});

test('PR checks: the names of the last pull requests are ok, without a workflow file', () => {
  const check = (prs) => find(world({ answers: { 'gh pr list *': say(prs) } }).rows().rows, 'Checks that run on pull requests');
  const one = check([{ number: 2, statusCheckRollup: [{ context: 'ci/build' }, { context: 'ci/lint' }] }]);
  assert.deepEqual([one.need, one.state, one.found, one.fix], ['optional', 'ok', 'ci/build, ci/lint, reported on the last 1 pull requests', '']);
  // Names are listed once each, in the order they are first seen, across every pull request.
  const two = check([{ number: 2, statusCheckRollup: [{ context: 'ci/build' }] }, { number: 1, statusCheckRollup: [{ name: 'deploy' }, { context: 'ci/build' }] }]);
  assert.equal(two.found, 'ci/build, deploy, reported on the last 2 pull requests');
});

test('PR checks: pull requests that ran no checks are missing, and the fix says why it matters', () => {
  const r = find(world({ answers: { 'gh pr list *': say([{ number: 2, statusCheckRollup: [] }, { number: 1, statusCheckRollup: [] }]) } }).rows().rows, 'Checks that run on pull requests');
  assert.deepEqual([r.need, r.state, r.found], ['optional', 'missing', 'the last 2 pull requests reported no checks']);
  assert.match(r.fix, /^A builder learns it is wrong from these checks\. .*a task you can give \/factory$/);
});

test('PR checks: with no pull request, the workflow files are named; with none, that is missing', () => {
  const files = { '.github/workflows/ci.yml': 'on: push\n', '.github/workflows/release.yaml': 'on: tag\n' };
  const named = find(world({ answers: { 'gh pr list *': say([]) }, files }).rows().rows, 'Checks that run on pull requests');
  assert.deepEqual([named.state, named.found], ['unknown', 'no pull request yet; workflow files: ci.yml, release.yaml']);
  const none = find(world({ answers: { 'gh pr list *': say([]) } }).rows().rows, 'Checks that run on pull requests');
  assert.deepEqual([none.state, none.found], ['missing', 'no pull request yet, and no workflow file']);
});

test('labels: the absent count comes first, with the names', () => {
  const r = find(world({ answers: { 'gh label list *': say(LABELS.slice(2).map((name) => ({ name }))) } }).rows().rows, 'Tracker labels');
  assert.equal(r.state, 'missing');
  assert.match(r.found, /^2 of 12 absent: /);
  for (const name of LABELS.slice(0, 2)) assert.ok(r.found.includes(name), name);
});

const UNUSED = ['Artifact', 'Workflow', 'ScheduleWakeup', 'ReportFindings', 'NotebookEdit', 'CronCreate', 'CronDelete', 'CronList',
  'RemoteTrigger', 'PushNotification', 'DesignSync', 'SendToProject', 'SendToProjectContext'];
const denying = (names) => JSON.stringify({ permissions: { deny: names } });
// A user-level settings file, written before the check runs.
const userSettings = (w, textIn, dir = path.join(w.home, '.claude')) => {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'settings.json'), textIn);
};
const denyLine = (w) => { const r = w.rows(); return { code: r.code, ...find(r.rows, 'Unused Claude Code tools denied') }; };

test('unused tools: with no settings file the line is missing, names all 13, and never fails the script', () => {
  const r = denyLine(world());
  assert.deepEqual([r.section, r.need, r.state, r.code], ['Machine', 'optional', 'missing', 0]);
  for (const name of UNUSED) assert.match(r.found, new RegExp(`\\b${name}\\b`));
  assert.match(r.fix, /factory-setup skill shows the list and the measured numbers/);
  // The table is shown before anyone is asked, so it must not offer the user-level file.
  assert.doesNotMatch(r.fix + r.found, /settings\.json|permissions|user-level|every project/i);
});

test('unused tools: the project file, the user-level file, or both together make the line ok', () => {
  const inProject = (names) => world({ files: { '.claude/settings.json': denying(names) } });
  assert.equal(denyLine(inProject(UNUSED)).state, 'ok');

  const user = world();
  userSettings(user, denying([...UNUSED, 'Bash(rm *)']));
  assert.equal(denyLine(user).state, 'ok');

  const split = inProject(UNUSED.slice(0, 6));
  userSettings(split, denying(UNUSED.slice(6)));
  assert.equal(denyLine(split).state, 'ok');

  const moved = tempDir('setup-config-');
  const other = world({ env: { CLAUDE_CONFIG_DIR: moved } });
  userSettings(other, denying(UNUSED), moved);
  assert.equal(denyLine(other).state, 'ok', 'CLAUDE_CONFIG_DIR is where the user-level file lives');
});

test('unused tools: a part of the list is missing, and only the absent names are named', () => {
  const r = denyLine(world({ files: { '.claude/settings.json': denying(UNUSED.filter((n) => !['Artifact', 'CronList'].includes(n))) } }));
  assert.equal(r.state, 'missing');
  assert.match(r.found, /^2 of 13 not denied: Artifact, CronList$/);
});

test('unused tools: a settings file that cannot be parsed or has no deny list is missing, said plainly', () => {
  const broken = denyLine(world({ files: { '.claude/settings.json': '{ "permissions": ' } }));
  assert.equal(broken.state, 'missing');
  assert.match(broken.found, /the project file cannot be read as JSON/);
  for (const odd of ['null', '[]', '{"permissions":null}', '{"permissions":{"deny":"Artifact"}}']) {
    const w = world();
    userSettings(w, odd);
    const r = denyLine(w);
    assert.deepEqual([r.state, r.code], ['missing', 0], odd);
    assert.match(r.found, /^13 of 13 not denied/, odd);
  }
});

test('unused tools: the check writes nothing', () => {
  const w = world({ files: { '.claude/settings.json': denying(UNUSED.slice(0, 3)) } });
  userSettings(w, '{"model":"x"}');
  const before = [snapshot(w.home), snapshot(w.proj)];
  w.setup();
  w.setup('--json');
  assert.deepEqual([snapshot(w.home), snapshot(w.proj)], before);
});

test("this repository's own settings file holds the deny list and the three start-up switches and nothing else, and the docs give the same list", () => {
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(ROOT, '.claude', 'settings.json'), 'utf8')), { disableBundledSkills: true, disableClaudeAiConnectors: true, includeGitInstructions: false, permissions: { deny: UNUSED } });
  const row = fs.readFileSync(path.join(ROOT, 'harness', 'docs', 't3.md'), 'utf8').split('\n').find((l) => l.startsWith('| Unused tools denied |'));
  const page = fs.readFileSync(path.join(ROOT, 'harness', 'docs', 'context-claude.md'), 'utf8');
  for (const name of UNUSED) for (const [where, textIn] of [['t3.md row', row], ['context-claude.md', page]]) assert.ok(textIn?.includes(`\`${name}\``) || textIn?.includes(`"${name}"`), `${where} names ${name}`);
  for (const textIn of [row, page]) assert.match(textIn, /43,848 to 26,066/);
});

// ---- the context trim ----
const FACTORY = `## Models

| Seat | Provider | Model | Reasoning: default | Reasoning: highest |
|---|---|---|---|---|
| junior | claudeAgent | small-model | low | medium |
| junior | codex | other-small | high | high |

## Councils

| Provider | Model | Reasoning: default | Reasoning: highest |
|---|---|---|---|
| claudeAgent | big-model | high | max |
`;
// Codex's plugin list is answered "absent" unless a test says otherwise: a failed
// answer reads as "unclear", which the trim now treats as a reason to hold plugin lines.
const trimWorld = (files = {}, { answers = {}, ...opts } = {}) => world({
  files: { '.factory': FACTORY, ...files },
  answers: { 'codex plugin list --json': say([]), ...answers },
  ...opts,
});
const at = (w, file) => fs.readFileSync(path.join(w.proj, file), 'utf8');
const trimRun = (w, ...a) => { const r = w.setup('--trim', ...a); assert.equal(r.code, 0, r.err + r.out); return r.out; };
const contextLine = (w) => find(w.rows().rows, 'Unused tools and skills off in this project');

test('trim: without --apply it shows what it would write and writes nothing', () => {
  const w = trimWorld();
  const before = [snapshot(w.home), snapshot(w.proj)];
  const out = trimRun(w);
  assert.match(out, /Nothing is written without --apply/);
  assert.match(out, /add deny Artifact/);
  assert.match(out, /add web_search = "disabled"/);
  assert.match(out, /Cursor\n {2}No known way\. Checked/);
  assert.match(out, /Antigravity\n {2}No known way\. Checked/);
  assert.match(out, /Only you can set these[\s\S]*syncClaudeAiSkills/);
  assert.deepEqual([snapshot(w.home), snapshot(w.proj)], before);
});

test('trim: --apply writes the settings and the seat files; a second run changes nothing', () => {
  const w = trimWorld();
  assert.equal(contextLine(w).state, 'missing');
  const home = snapshot(w.home);
  trimRun(w, '--apply');
  const settings = JSON.parse(at(w, '.claude/settings.json'));
  assert.deepEqual(settings.permissions.deny, UNUSED);
  assert.deepEqual([settings.disableBundledSkills, settings.disableClaudeAiConnectors, settings.includeGitInstructions], [true, true, false]);
  assert.doesNotMatch(at(w, '.claude/settings.json'), /syncClaudeAi/);
  assert.equal(at(w, '.codex/config.toml'), 'web_search = "disabled"\n\n[skills.bundled]\nenabled = false\n\n[apps._default]\nenabled = false\n\n[plugins._default]\nenabled = false\n');
  const junior = at(w, '.claude/agents/junior.md');
  assert.match(junior, /^---\nname: junior\ndescription: .+\ntools: .+\n---\n/);
  assert.doesNotMatch(junior, /^(model|effort):/m);
  assert.doesNotMatch(junior.match(/^tools: (.*)$/m)[1], /Agent|Task/);
  const voice = at(w, '.claude/agents/review-voice.md');
  assert.doesNotMatch(voice, /^(model|effort):/m);
  assert.doesNotMatch(voice.match(/^tools: (.*)$/m)[1], /Agent|Task|Edit|Write/);
  assert.ok(!fs.existsSync(path.join(w.proj, '.codex', 'agents')), 'no seat file for a provider that cannot start one by name');
  const once = snapshot(w.proj);
  assert.match(trimRun(w, '--apply'), /nothing to add/);
  assert.equal(snapshot(w.proj), once);
  assert.equal(snapshot(w.home), home, 'nothing user-level is written');
  assert.equal(contextLine(w).state, 'ok');
});

test('trim: an existing settings file keeps every line it had, and its own values', () => {
  const settings = '{\n  "model": "x",\n  "includeGitInstructions": true,\n  "permissions": {\n    "allow": ["Bash(ls)"],\n    "deny": [\n      "Bash(rm *)",\n      "Artifact"\n    ]\n  }\n}\n';
  const config = '# mine\nmodel = "m"\nweb_search = "cached"\nnotes = """\n[not.a.table]\n"""\n\n[skills.bundled]\n# why\nother = 1\n\n[apps]\n_default = { enabled = true }\n';
  const w = trimWorld({ '.claude/settings.json': settings, '.codex/config.toml': config, '.claude/agents/junior.md': 'my own junior\n' });
  const out = trimRun(w, '--apply');
  const [json, toml] = [at(w, '.claude/settings.json'), at(w, '.codex/config.toml')];
  for (const [before, after] of [[settings, json], [config, toml]]) {
    const left = after.split('\n');
    for (const line of before.split('\n')) assert.ok(left.splice(left.indexOf(line), left.includes(line) ? 1 : 0).length, `lost: ${line}`);
  }
  const data = JSON.parse(json);
  assert.equal(data.includeGitInstructions, true);
  assert.deepEqual([...data.permissions.deny].sort(), [...UNUSED, 'Bash(rm *)'].sort());
  assert.deepEqual(data.permissions.allow, ['Bash(ls)']);
  assert.match(toml, /\[skills\.bundled\]\nenabled = false\n# why/);
  assert.doesNotMatch(toml, /"disabled"|\[apps\._default\]/);
  assert.match(toml, /\[plugins\._default\]\nenabled = false/);
  assert.equal(at(w, '.claude/agents/junior.md'), 'my own junior\n');
  assert.match(out, /kept your value of includeGitInstructions/);
});

test('trim: Codex plugin lines are held while the factory may be a Codex plugin', () => {
  const plugin = (answer) => ({ answers: { 'codex plugin list --json': answer } });
  for (const state of ['on', 'unclear']) {
    const answer = state === 'on' ? say([{ id: 'agent-skills@rishi23root', enabled: true }]) : say('not json');
    const w = trimWorld({}, plugin(answer));
    const out = trimRun(w, '--apply', '--provider', 'codex');
    const toml = at(w, '.codex/config.toml');
    assert.doesNotMatch(toml, /plugins\._default/, state);
    assert.match(toml, /\[apps\._default\]\nenabled = false/, state);
    assert.match(out, new RegExp(`left out plugins\\._default\\.enabled: the factory may be installed as a Codex plugin here \\(\`codex plugin list\` says ${state}\\)`), state);
    const record = JSON.parse(at(w, 'docs/agents/context-trim.json'));
    assert.ok(!record.codex.includes('plugins._default.enabled'), state);
  }
  const off = trimWorld({}, plugin(say([{ id: 'agent-skills@rishi23root', enabled: false }])));
  const out = trimRun(off, '--apply', '--provider', 'codex');
  assert.match(at(off, '.codex/config.toml'), /\[plugins\._default\]\nenabled = false/);
  assert.doesNotMatch(out, /left out/);
});

test('trim: a file with Windows line endings keeps them', () => {
  const w = trimWorld({ '.codex/config.toml': 'model = "m"\r\n\r\n[a]\r\nb = 1\r\n' });
  trimRun(w, '--apply', '--provider', 'codex');
  assert.doesNotMatch(at(w, '.codex/config.toml'), /(?<!\r)\n/);
});

test('trim: small settings files stay valid', () => {
  for (const before of ['{}', '{"permissions":{}}', '{"permissions":{"deny":[]}}', '{"a":"[{\\"}","permissions":{"allow":[]}}', '']) {
    const w = trimWorld({ '.claude/settings.json': before });
    trimRun(w, '--apply', '--provider', 'claude');
    const data = JSON.parse(at(w, '.claude/settings.json'));
    assert.deepEqual(data.permissions.deny, UNUSED, before);
    assert.equal(data.disableBundledSkills, true, before);
  }
});

// A copy of the parts the installer reads, so it writes its local.md there, never in this checkout.
function repoCopy() {
  const tmp = tempDir('install-copy-');
  const skip = new Set(['.git', 'node_modules', '.factory', 'local.md']);
  for (const e of ['scripts', 'skills', 'harness', '.claude-plugin']) {
    fs.cpSync(path.join(ROOT, e), path.join(tmp, e), { recursive: true, filter: (f) => !skip.has(path.basename(f)) });
  }
  fs.mkdirSync(path.join(tmp, '.claude'));
  fs.cpSync(path.join(ROOT, '.claude', 'agents'), path.join(tmp, '.claude', 'agents'), { recursive: true });
  return tmp;
}
const installCopy = (copy, ...a) => node([path.join(copy, 'scripts', 'install.mjs'), ...a], { cwd: copy });
// Each seat link in the project: its target and its content, as the trim would see them.
const seatLinks = (w) => ['junior.md', 'review-voice.md'].map((f) => {
  const p = path.join(w.proj, '.claude', 'agents', f);
  return { f, link: fs.lstatSync(p).isSymbolicLink() ? fs.readlinkSync(p) : null, text: fs.readFileSync(p, 'utf8') };
});

test('trim after --project --harness: the settings are written and the seat links stay links', { skip: process.platform === 'win32' }, () => {
  const copy = repoCopy();
  const w = trimWorld();
  const a = installCopy(copy, '--project', w.proj, '--harness');
  assert.equal(a.status, 0, a.stderr);
  const before = seatLinks(w);
  assert.ok(before.every((x) => x.link), 'both seat files are links after the install');
  const out = trimRun(w, '--apply');
  assert.ok(fs.existsSync(path.join(w.proj, '.claude', 'settings.json')), 'the settings are written');
  assert.deepEqual(seatLinks(w), before, 'the seat links keep their targets and content');
  assert.equal(JSON.parse(at(w, 'docs/agents/context-trim.json'))?.claude?.some((id) => id.startsWith('seat:')), false);
  assert.doesNotMatch(out, /nothing written/);
});

test('trim: a dangling link at a seat path is left alone and the settings are still written', { skip: process.platform === 'win32' }, () => {
  const w = trimWorld();
  fs.mkdirSync(path.join(w.proj, '.claude', 'agents'), { recursive: true });
  const target = path.join(w.tmp, 'gone.md');
  const link = path.join(w.proj, '.claude', 'agents', 'junior.md');
  fs.symlinkSync(target, link);
  const out = trimRun(w, '--apply');
  assert.ok(fs.lstatSync(link).isSymbolicLink(), 'the dangling link is still a link');
  assert.equal(fs.readlinkSync(link), target);
  assert.match(out, /junior\.md: a link, left as it is/);
  assert.ok(fs.existsSync(path.join(w.proj, '.claude', 'settings.json')), 'the settings are written');
  assert.doesNotMatch(out, /nothing written/);
});

test('the fix for an unreached skills folder names --harness, and that command installs the add-on skills', { skip: process.platform === 'win32' }, () => {
  const w = world({ fresh: true, answers: { 'claude plugin list --json': say([]) } });
  const fixes = w.rows().rows.map((r) => r.fix).filter((f) => f.includes('install.mjs --project'));
  assert.ok(fixes.length > 0, 'a line names the install command');
  for (const f of fixes) assert.match(f, /install\.mjs --project \S+ --harness/);
  const fix = fixes[0];
  const copy = repoCopy();
  const r = installCopy(copy, ...fix.slice(fix.indexOf('install.mjs') + 'install.mjs'.length).trim().split(/\s+/));
  assert.equal(r.status, 0, r.stderr);
  for (const dir of ['.claude', '.agents']) {
    for (const s of ['factory-setup', 'runlog']) {
      assert.ok(fs.existsSync(path.join(w.proj, dir, 'skills', s, 'SKILL.md')), `${dir}/skills/${s}`);
    }
  }
});

test('every printed install command for a project or a folder names --harness, except --remove', () => {
  const files = ['harness/scripts/setup.mjs', 'scripts/install.mjs', 'README.md',
    ...fs.readdirSync(path.join(ROOT, 'harness', 'skills', 'factory-setup')).filter((f) => f.endsWith('.md')).map((f) => path.join('harness', 'skills', 'factory-setup', f))];
  let seen = 0;
  for (const f of files) {
    for (const line of fs.readFileSync(path.join(ROOT, f), 'utf8').split('\n')) {
      if (!/install\.mjs --(project|target)\b/.test(line) || /--remove/.test(line)) continue;
      seen++;
      assert.match(line, /--harness/, `${f}: ${line.trim()}`);
    }
  }
  assert.ok(seen >= 5, `found ${seen} install commands`);
});

test('trim: a tool the owner kept or removed stays on', () => {
  const w = trimWorld();
  trimRun(w, '--apply', '--keep', 'Workflow', '--keep', 'seat:review-voice');
  const deny = () => JSON.parse(at(w, '.claude/settings.json')).permissions.deny;
  assert.ok(!deny().includes('Workflow'));
  assert.ok(!fs.existsSync(path.join(w.proj, '.claude/agents/review-voice.md')));
  const data = JSON.parse(at(w, '.claude/settings.json'));
  data.permissions.deny = data.permissions.deny.filter((t) => t !== 'Artifact');
  delete data.disableBundledSkills;
  fs.writeFileSync(path.join(w.proj, '.claude/settings.json'), JSON.stringify(data));
  fs.rmSync(path.join(w.proj, '.claude/agents/junior.md'));
  const out = trimRun(w, '--apply');
  assert.match(out, /left on: Artifact/);
  assert.ok(!deny().includes('Artifact') && !deny().includes('Workflow'));
  assert.equal(JSON.parse(at(w, '.claude/settings.json')).disableBundledSkills, undefined);
  assert.ok(!fs.existsSync(path.join(w.proj, '.claude/agents/junior.md')));
  assert.equal(contextLine(w).state, 'ok');
});

test('trim: with no .factory the seat files are still written, with no model', () => {
  const w = world();
  trimRun(w, '--apply');
  for (const seat of ['junior', 'review-voice']) {
    const text = fs.readFileSync(path.join(w.proj, '.claude/agents', `${seat}.md`), 'utf8');
    assert.doesNotMatch(text, /^(model|effort):/m);
  }
});

test('trim: nothing is written to a user-level folder, through a link, or over a file it cannot read', { skip: process.platform === 'win32' }, () => {
  // The home folder as the project: its .claude folder is the user-level one.
  const w = trimWorld();
  fs.writeFileSync(path.join(w.home, '.factory'), FACTORY);
  const home = snapshot(w.home);
  const r = node([SETUP, '--project', w.home, '--trim', '--apply'], { env: w.env });
  assert.match(r.stdout, /Claude Code\n {2}nothing written/);
  assert.equal(snapshot(w.home), home);

  const linked = trimWorld();
  fs.mkdirSync(path.join(linked.proj, '.claude'));
  fs.symlinkSync(path.join(linked.home, 'elsewhere.json'), path.join(linked.proj, '.claude', 'settings.json'));
  assert.match(trimRun(linked, '--apply', '--provider', 'claude'), /nothing written/);
  assert.ok(!fs.existsSync(path.join(linked.home, 'elsewhere.json')));

  const broken = trimWorld({ '.claude/settings.json': '{ // mine\n}' });
  assert.match(trimRun(broken, '--apply', '--provider', 'claude'), /fix it by hand/);
  assert.equal(at(broken, '.claude/settings.json'), '{ // mine\n}');
});

test('trim: a provider with no project file to trim is never run', () => {
  const w = trimWorld();
  // Cursor has no project file to trim, so its CLI must not be run at all.
  const marker = path.join(w.tmp, 'cursor-ran');
  fs.writeFileSync(path.join(w.tmp, 'bin', 'cursor-agent'), `#!/usr/bin/env node\nrequire('fs').writeFileSync(${JSON.stringify(marker)}, 'ran');\n`, { mode: 0o755 });
  trimRun(w);
  assert.ok(!fs.existsSync(marker), 'cursor-agent was run by --trim');
});

test('trim: its options are refused outside it, and a --keep that names nothing stops', () => {
  const w = trimWorld();
  for (const a of [['--apply'], ['--keep', 'Artifact'], ['--trim', '--keep', 'Artefact'], ['--trim', '--provider', 'pi']]) {
    assert.equal(w.setup(...a).code, 2, a.join(' '));
  }
});

test('running it twice changes nothing in the home folder or the project', () => {
  const w = world({ identity: false });
  const before = [snapshot(w.home), snapshot(w.proj)];
  for (const a of [[], [], ['--json'], ['--draft-profile']]) w.setup(...a);
  assert.deepEqual([snapshot(w.home), snapshot(w.proj)], before);
  assert.equal(w.setup().out, w.setup().out, 'and it prints the same table');
});

test('validate fails when git tracks the generated graph, and when git cannot answer in a checkout', () => {
  const tmp = tempDir('validate-test-');
  const skip = new Set(['.git', 'node_modules', '.factory']);
  for (const e of ['scripts', 'skills', 'harness', 'docs', 'evals', 'templates', '.claude-plugin', '.gitignore']) {
    fs.cpSync(path.join(ROOT, e), path.join(tmp, e), { recursive: true, filter: (f) => !skip.has(path.basename(f)) });
  }
  // No GIT_* variable from the caller reaches git here: run from a git hook,
  // GIT_DIR or GIT_INDEX_FILE would point these commands at the caller's repository.
  const clean = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
  const env = { ...clean, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: path.join(tmp, '.gitconfig') };
  const validate = (extra) => node([path.join(tmp, 'scripts', 'validate.mjs'), '--write'], { cwd: tmp, env: { ...env, ...extra } });
  const git = (...a) => sh('git', a, { cwd: tmp, env });
  git('init', '-q');
  git('add', '-A');
  const ignored = validate();
  assert.equal(ignored.status, 0, 'the written graph is ignored, so adding everything leaves it out: ' + ignored.stderr);
  assert.equal(git('ls-files', '--', 'docs/skill-graph.md'), '', 'no tracked copy');
  git('add', '-f', 'docs/skill-graph.md');
  const kept = validate();
  assert.equal(kept.status, 1);
  assert.match(kept.stderr, /^FAIL docs\/skill-graph\.md is generated and must not be committed; run: git rm --cached docs\/skill-graph\.md$/m);
  git('rm', '-q', '--cached', 'docs/skill-graph.md');
  const broken = validate({ GIT_DIR: path.join(tmp, 'no-such-git-dir') });
  assert.equal(broken.status, 1, 'a checkout where git fails does not pass silently');
  assert.match(broken.stderr, /^FAIL cannot ask git whether docs\/skill-graph\.md is tracked: /m);
});

// A made-up name: no test names a real person. Joined here, so this tracked
// file does not hold it and the check has nothing to find in a copy of it.
const NAME = ['Qx', 'Throwaway'].join(' ');

test('validate fails on a tracked file that holds the name from local.md or git, without printing it', () => {
  const tmp = tempDir('validate-test-');
  const skip = new Set(['.git', 'node_modules', '.factory', 'local.md', 'personal-names.md']);
  for (const e of ['scripts', 'skills', 'harness', 'docs', 'evals', 'templates', '.claude-plugin', '.gitignore']) {
    fs.cpSync(path.join(ROOT, e), path.join(tmp, e), { recursive: true, filter: (f) => !skip.has(path.basename(f)) });
  }
  // Only this copy's own git config counts, not the machine's.
  const env = { ...process.env, GIT_CONFIG_GLOBAL: path.join(tmp, 'no-config'), GIT_CONFIG_NOSYSTEM: '1' };
  const git = (...a) => sh('git', a, { cwd: tmp, env });
  git('init', '-q');
  const validate = () => node([path.join(tmp, 'scripts', 'validate.mjs')], { cwd: tmp, env });
  const write = (file, text) => { fs.writeFileSync(path.join(tmp, file), text); git('add', '-A'); };

  write('page.md', `Open for ${NAME}.\n`);
  const none = validate();
  assert.equal(none.status, 0, none.stderr);
  assert.match(none.stdout, /^note: personal-name check skipped: no owner line in a local\.md and no git user\.name$/m);

  const note = path.join(tmp, 'skills', 'factory-ship', 'local.md');
  fs.writeFileSync(note, `- repo: \`${tmp}\`\n- owner: ${NAME}\n`);
  const bad = validate();
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /^FAIL page\.md:1: holds the personal name from the owner line in local\.md;/m);
  assert.ok(!(bad.stdout + bad.stderr).includes(NAME), 'the name is never printed');

  write('page.md', 'Open for the owner.\n');
  const good = validate();
  assert.equal(good.status, 0, good.stderr);

  // git's user.name alone is enough.
  fs.rmSync(note);
  git('config', 'user.name', NAME);
  write('page.md', `By ${NAME}\n`);
  assert.match(validate().stderr, /^FAIL page\.md:1: holds the personal name from git's user\.name;/m);

  // An account name used as an address, or in an exempt file, is no hit.
  const acct = ['zz', 'acct'].join('');
  git('config', 'user.name', acct);
  fs.writeFileSync(path.join(tmp, 'LICENSE'), `Copyright (c) ${acct}\n`);
  write('page.md', `https://github.com/${acct} ${acct}/repo plugin@${acct} ${acct}.github.io ${acct}23\n`);
  const addr = validate();
  assert.equal(addr.status, 0, addr.stderr);
  write('page.md', `Waiting for ${acct}.\n`);
  assert.equal(validate().status, 1);
});

test('install writes the owner line only when asked, and keeps it on a later run', () => {
  const tmp = tempDir('install-test-');
  const skip = new Set(['.git', 'node_modules', '.factory', 'local.md']);
  for (const e of ['scripts', 'skills', 'harness']) {
    fs.cpSync(path.join(ROOT, e), path.join(tmp, e), { recursive: true, filter: (f) => !skip.has(path.basename(f)) });
  }
  for (const copy of [[], ['--copy']]) {
    const target = path.join(tmp, copy.length ? 'copied' : 'linked');
    const install = (...a) => node([path.join(tmp, 'scripts', 'install.mjs'), '--target', target, ...copy, ...a], { cwd: tmp });
    const note = () => fs.readFileSync(path.join(target, 'factory-ship', 'local.md'), 'utf8');
    if (!copy.length) {
      assert.equal(install().status, 0);
      assert.doesNotMatch(note(), /owner:/);
    }
    assert.equal(install('--owner', NAME).status, 0);
    assert.match(note(), new RegExp(`^- owner: ${NAME}$`, 'm'));
    assert.equal(install().status, 0);
    assert.match(note(), new RegExp(`^- owner: ${NAME}$`, 'm'), 'a run without --owner keeps the line');
    assert.equal(install('--owner').status, 1, '--owner with no name stops');
  }
});

// ---- the project's own files (--init) -----------------------------------------
const model = (id, ...levels) => ({ id, ...(levels.length ? { options: [{ id: 'fastMode', values: [false, true] }, { id: 'effort', values: levels }] } : {}) });
const REPORT = { providers: [
  { providerInstanceId: 'alpha', canRunChildTask: true, models: [model('a-small', 'low', 'medium'), model('a-mid', 'low', 'high', 'ultra'), model('a-big', 'high', 'max')] },
  { providerInstanceId: 'beta', canRunChildTask: true, omittedModels: 2, models: [model('b-auto')] },
  { providerInstanceId: 'gamma', canRunChildTask: false, models: [model('g-off', 'low')] },
] };
const row = (seat, id, level = 'low') => ({ seat, provider: 'alpha', model: id, default: level, highest: level });
const CHOICES = {
  models: [row('junior', 'a-small'), row('mid', 'a-mid'), row('senior', 'a-big', 'high'), { seat: '10x', provider: 'beta', model: 'b-auto' }],
  councils: [{ provider: 'beta', model: 'b-auto' }],
  agents: { project: 'A demo.', check: '`npm test`' },
};
// A project with the report and the choices outside it, and the --init command.
function initWorld(choices = CHOICES, files = {}, report = REPORT) {
  const w = world({ files });
  const input = (name, data) => { const f = path.join(w.tmp, name); fs.writeFileSync(f, JSON.stringify(data)); return f; };
  const base = ['--init', '--report', input('report.json', report), ...(choices ? ['--choices', input('choices.json', choices)] : [])];
  return { ...w, input, init: (...a) => w.setup(...base, ...a) };
}
const switchRows = (md) => Object.fromEntries(tableUnder(md, 'Switches').map((r) => [r.Switch, r.Value]));

test('init: an empty repository gets the files and the git lines, and a second run changes nothing', () => {
  const w = initWorld();
  const empty = snapshot(w.proj);
  const preview = w.init();
  assert.equal(preview.code, 0, preview.err);
  assert.equal(snapshot(w.proj), empty, 'the preview writes nothing');
  assert.equal(w.init('--apply').code, 0);
  // No .gitignore is created in a project that had none: the line goes to the exclude file.
  assert.ok(!fs.existsSync(path.join(w.proj, '.gitignore')));
  assert.match(at(w, '.git/info/exclude'), /^\.factory$/m);
  assert.equal(at(w, '.gitattributes'), 'decisions.md merge=union\n');
  assert.equal(at(w, 'decisions.md'), fs.readFileSync(path.join(ROOT, 'templates', 'decision.md'), 'utf8'));
  assert.match(at(w, 'AGENTS.md'), /What it is:\*\* A demo\.\n.*`npm test`\n.*Never touch:\*\* not set\n/);
  for (const file of ['.factory', 'AGENTS.md']) assert.ok(preview.out.includes(at(w, file)), `${file}: shown is written`);
  const after = snapshot(w.proj);
  const again = w.init('--apply');
  assert.equal(again.code, 0, again.err);
  assert.match(again.out, /Nothing to write/);
  assert.equal(snapshot(w.proj), after);
  assert.equal(find(w.rows().rows, 'Agent instructions').state, 'ok');
});

test('init: the file holds the accepted rows and no other, and the seats read back', () => {
  const w = initWorld({ models: [row('junior', 'a-small')] });
  assert.equal(w.init('--apply').code, 0);
  const md = at(w, '.factory').replace(/<!--[\s\S]*?-->/g, '');
  assert.deepEqual(tableUnder(md, 'Models').map((r) => [r.Seat, r.Model]), [['junior', 'a-small'], ['mid', ''], ['senior', ''], ['10x', '']]);
  assert.deepEqual(tableUnder(md, 'Councils').map((r) => r.Model), ['']);
});

test('init: in a worktree it says where .factory goes, and in the main checkout it does not', () => {
  const w = initWorld();
  sh('git', ['commit', '--quiet', '--allow-empty', '-m', 'base'], { cwd: w.proj, env: w.env });
  const wt = path.join(w.tmp, 'wt');
  sh('git', ['worktree', 'add', '--quiet', '-b', 'side', wt], { cwd: w.proj, env: w.env });
  const main = fs.realpathSync(w.proj);
  const base = ['--init', '--report', w.input('report.json', REPORT), '--choices', w.input('choices.json', CHOICES)];
  const inWorktree = node([SETUP, '--project', wt, ...base], { env: w.env });
  assert.equal(inWorktree.status, 0, inWorktree.stderr);
  assert.match(inWorktree.stdout, /This is a worktree\./);
  assert.ok(inWorktree.stdout.includes(main), 'the note names the main checkout');
  const inMain = w.init();
  assert.equal(inMain.code, 0, inMain.err);
  assert.doesNotMatch(inMain.out, /This is a worktree\./);
});

test('init: an AGENTS.md that exists is not written, and a folder of records stays as it is', () => {
  const w = initWorld(CHOICES, { 'AGENTS.md': 'mine\n', 'docs/adr/0001.md': 'old\n' });
  const r = w.init('--apply');
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /AGENTS\.md: exists, kept as it is/);
  assert.equal(at(w, 'AGENTS.md'), 'mine\n');
  assert.ok(!fs.existsSync(path.join(w.proj, 'decisions.md')));
});

test('init: the list has every model that can run and none that cannot', () => {
  const out = initWorld(null).init().out;
  for (const id of ['a-small', 'a-mid', 'a-big', 'b-auto']) assert.match(out, new RegExp(`\\| ${id} \\|`));
  assert.doesNotMatch(out, /g-off|gamma|ultra/);
  assert.match(out, /Not complete: beta has 2 more/);
});

test('init: a model that cannot run, or a level it does not offer, is refused and nothing is written', () => {
  for (const [models, why] of [
    [[{ seat: 'junior', provider: 'gamma', model: 'g-off', default: 'low', highest: 'low' }], /cannot run now/],
    [[row('junior', 'a-small', 'max')], /must each be one of low, medium/],
    [[{ ...row('junior', 'a-small'), default: 'medium' }], /default is above the highest/],
    [[row('boss', 'a-small')], /no seat "boss"/],
  ]) {
    const w = initWorld({ models });
    const before = snapshot(w.proj);
    const r = w.init('--apply');
    assert.equal(r.code, 2);
    assert.match(r.err, why);
    assert.equal(snapshot(w.proj), before);
  }
});

test('init: seats that share a model are named, as a lack of models or as a poor pick', () => {
  const two = { models: [row('junior', 'a-small'), row('mid', 'a-small')] };
  assert.match(initWorld(two).init().out, /junior and mid seats share a-small, though 4 models can run/);
  const one = { providers: [{ providerInstanceId: 'alpha', canRunChildTask: true, models: [model('a-small', 'low')] }] };
  assert.match(initWorld(two, {}, one).init().out, /Only 1 model can run, so the junior and mid seats share a-small/);
  assert.doesNotMatch(initWorld().init().out, /seats share/);
});

test('init: a mode fills the switches, no answer takes the careful one, and the name is not stored', () => {
  const written = (choices) => { const w = initWorld(choices); assert.equal(w.init('--apply').code, 0); return at(w, '.factory'); };
  const careful = switchRows(written({}));
  assert.deepEqual([careful['Start work'], careful['Merge into an integration branch'], careful.Review], ['ask', 'ask', 'full']);
  const full = written({ mode: 'fully automated', switches: { 'Threads at most': '3' } });
  assert.deepEqual(switchRows(full), { 'File issues': 'ready', 'Start work': 'auto', 'Owner questions': 'decide', 'Merge into an integration branch': 'auto',
    Review: 'diff', 'Merge into a protected branch': 'all', 'Protected branches': 'default', 'Threads at most': '3', 'Project on hold': 'no' });
  assert.doesNotMatch(full, /automated/i);
  assert.match(initWorld({ switches: { Review: 'none' } }).init().err, /"none" is not a value of Review/);
});

test('init: a committed .factory gets no ignore line', () => {
  const w = initWorld({ ...CHOICES, commit: true });
  assert.equal(w.init('--apply').code, 0);
  assert.ok(!fs.existsSync(path.join(w.proj, '.gitignore')));
});

test('init: typed again, it names the rows that cannot run and leaves the file alone', () => {
  const old = '## Models\n\n| Seat | Provider | Model | Reasoning: default | Reasoning: highest |\n|---|---|---|---|---|\n| junior | gamma | g-off | | |\n| mid | beta | b-other | | |\n| senior | alpha | a-big | | |\n';
  const w = initWorld(null, { '.factory': old });
  const r = w.init('--apply');
  assert.match(r.out, /junior seat: gamma g-off cannot run now/);
  assert.match(r.out, /mid seat: beta b-other is not named in the report/);
  assert.match(r.out, /no model for the 10x seat/);
  assert.match(r.out, /no "## Switches" section/);
  assert.doesNotMatch(r.out, /a-big cannot/);
  assert.equal(at(w, '.factory'), old);
});

test('init: a backticked model and a seat in another case count; a reasoning value not allowed is a gap with its message', () => {
  const md = '## Models\n\n| Seat | Provider | Model | Reasoning: default | Reasoning: highest |\n|---|---|---|---|---|\n| Junior | gamma | `g-small` | | |\n| mid | beta | b-big | huge | high |\n| senior | alpha | a-big | | |\n';
  const w = initWorld(null, { '.factory': md });
  const r = w.init('--apply');
  assert.doesNotMatch(r.out, /no model for the junior seat/);
  assert.match(r.out, /a row of seat "mid" needs both reasoning cells from low, medium, high, xhigh, max/);
  assert.equal(at(w, '.factory'), md);
});

test('init: a file that is a link out of the project is not written', { skip: process.platform === 'win32' }, () => {
  const w = initWorld();
  const outside = path.join(w.home, 'attributes');
  fs.writeFileSync(outside, 'theirs\n');
  fs.symlinkSync(outside, path.join(w.proj, '.gitattributes'));
  assert.equal(w.init('--apply').code, 1);
  assert.equal(fs.readFileSync(outside, 'utf8'), 'theirs\n');
});

test('init: a .factory that is there but not ignored gets the line, and the file stays', () => {
  const w = initWorld(null, { '.factory': '## Notes\n' });
  assert.match(w.init().out, /\.git\/info\/exclude: add the line `\.factory`/);
  assert.equal(w.init('--apply').code, 0);
  assert.ok(!fs.existsSync(path.join(w.proj, '.gitignore')));
  assert.match(at(w, '.git/info/exclude'), /^\.factory$/m);
  assert.equal(at(w, '.factory'), '## Notes\n');
});

test('init: with no .gitignore, the line goes to the exclude file and no .gitignore is made; the next check reads it ok', () => {
  const w = initWorld();
  assert.equal(w.init('--apply').code, 0);
  assert.ok(!fs.existsSync(path.join(w.proj, '.gitignore')));
  assert.match(at(w, '.git/info/exclude'), /^\.factory$/m);
  assert.equal(find(w.rows().rows, 'Settings file').state, 'ok');
});

test('init: with a .gitignore already there, the line goes there, and the exclude file is left alone', () => {
  const w = initWorld(CHOICES, { '.gitignore': 'node_modules/\n' });
  assert.equal(w.init('--apply').code, 0);
  assert.equal(at(w, '.gitignore'), 'node_modules/\n.factory\n');
  assert.doesNotMatch(at(w, '.git/info/exclude'), /^\.factory$/m);
});

test('init: in a worktree, the line goes to the exclude file of the main checkout\'s git folder', () => {
  const w = initWorld();
  sh('git', ['commit', '--quiet', '--allow-empty', '-m', 'base'], { cwd: w.proj, env: w.env });
  const wt = path.join(w.tmp, 'wt');
  sh('git', ['worktree', 'add', '--quiet', '-b', 'side', wt], { cwd: w.proj, env: w.env });
  const base = ['--init', '--report', w.input('report.json', REPORT), '--choices', w.input('choices.json', CHOICES), '--apply'];
  const r = node([SETUP, '--project', wt, ...base], { env: w.env });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /\.git\/info\/exclude: add the line `\.factory`/);
  assert.ok(fs.existsSync(path.join(w.proj, '.factory')));
  assert.match(fs.readFileSync(path.join(w.proj, '.git', 'info', 'exclude'), 'utf8'), /^\.factory$/m);
  assert.ok(!fs.existsSync(path.join(wt, '.gitignore')));
  assert.ok(!fs.existsSync(path.join(w.proj, '.gitignore')));
});

// Another project's .factory, for --from: a seat with a row that cannot run, notes and a council pool.
const FROM_FILE = [
  '# Factory settings', '', '## Models', '',
  '| Seat | Provider | Model | Reasoning: default | Reasoning: highest |', '|---|---|---|---|---|',
  '| junior | alpha | a-small | low | medium |',
  '| junior | gamma | g-off | | |',
  '| mid | alpha | a-mid | low | high |',
  '| senior | alpha | a-big | high | max |', '',
  '## Councils', '', '| Provider | Model | Reasoning: default | Reasoning: highest |', '|---|---|---|---|', '| beta | b-auto | | |', '',
  '## Notes', '', '<!-- kept -->', '- Rule one.', '- Rule two.', '', '## Other', '', 'Not notes.', '',
].join('\n');
const writeFrom = (w, text = FROM_FILE) => { const f = path.join(w.tmp, 'other.md'); fs.writeFileSync(f, text); return f; };

test('--from: copies the rows that can run and the notes, and says how many, with the row that cannot run named', () => {
  const w = initWorld(null);
  const from = writeFrom(w);
  const r = w.init('--from', from, '--apply');
  assert.equal(r.code, 0, r.err);
  assert.ok(r.out.includes(`Copied from ${from}: 3 model rows, 1 council rows, 2 lines of notes.`), r.out);
  assert.ok(r.out.includes(`Not copied from ${from}: junior gamma g-off: it cannot run now.`), r.out);
  const md = at(w, '.factory').replace(/<!--[\s\S]*?-->/g, '');
  assert.deepEqual(tableUnder(md, 'Models').map((x) => [x.Seat, x.Model]), [['junior', 'a-small'], ['mid', 'a-mid'], ['senior', 'a-big'], ['10x', '']]);
  assert.deepEqual(tableUnder(md, 'Councils').map((x) => x.Model), ['b-auto']);
  assert.match(at(w, '.factory'), /## Notes\n[\s\S]*- Rule one\.\n- Rule two\.\n/);
  assert.ok(!at(w, '.factory').includes('Not notes'), 'the text under the next heading is not copied');
});

test('--from: a row the choices file gives a seat wins over the copied rows for that seat', () => {
  const w = initWorld({ models: [row('junior', 'a-small')] });
  assert.equal(w.init('--from', writeFrom(w), '--apply').code, 0);
  const junior = tableUnder(at(w, '.factory').replace(/<!--[\s\S]*?-->/g, ''), 'Models').filter((x) => x.Seat === 'junior');
  assert.equal(junior.length, 1);
  assert.deepEqual([junior[0].Model, junior[0]['Reasoning: highest']], ['a-small', 'low']);
});

test('--from: a model in leaveOut is not copied, in a seat or the council pool, and its line says why', () => {
  const w = initWorld({ leaveOut: [{ provider: 'alpha', model: 'a-mid' }, { provider: 'beta', model: 'b-auto' }] });
  const from = writeFrom(w);
  const r = w.init('--from', from, '--apply');
  assert.equal(r.code, 0, r.err);
  assert.ok(r.out.includes(`Not copied from ${from}: mid alpha a-mid: its quick check failed.`), r.out);
  assert.ok(r.out.includes(`Not copied from ${from}: council pool beta b-auto: its quick check failed.`), r.out);
  const md = at(w, '.factory').replace(/<!--[\s\S]*?-->/g, '');
  assert.deepEqual(tableUnder(md, 'Models').map((x) => [x.Seat, x.Model]), [['junior', 'a-small'], ['mid', ''], ['senior', 'a-big'], ['10x', '']]);
  assert.ok(!md.includes('b-auto'), md);
});

test('--choices: leaveOut must be a list of { provider, model }', () => {
  for (const leaveOut of ['alpha', [{ provider: 'alpha', model: 'a-mid', seat: 'mid' }], [{}], [{ provider: 'alpha' }]]) {
    const w = initWorld({ leaveOut });
    const r = w.init();
    assert.notEqual(r.code, 0);
    assert.match(r.err, /leaveOut/);
  }
});

test('--choices: a model in leaveOut and in a row of models is a usage error', () => {
  const w = initWorld({ models: [row('junior', 'a-small')], leaveOut: [{ provider: 'alpha', model: 'a-small' }] });
  const r = w.init();
  assert.notEqual(r.code, 0);
  assert.match(r.err, /is in leaveOut and in a row/);
});

test('--from: a model whose reasoning level the report no longer offers is dropped with its line', () => {
  const w = initWorld(null);
  const bad = FROM_FILE.replace('| junior | alpha | a-small | low | medium |', '| junior | alpha | a-small | low | max |');
  const r = w.init('--from', writeFrom(w, bad));
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /junior alpha a-small: its reasoning level is not one it offers now\./);
});

test('--from: without --report it is a usage error; an unreadable file is one too; a .factory that exists is kept', () => {
  const w = world();
  const from = writeFrom(w);
  const noReport = w.setup('--init', '--from', from);
  assert.equal(noReport.code, 2);
  assert.match(noReport.err, /--from needs --report, so each copied row is checked against what can run/);

  const init = initWorld(null);
  const missing = init.init('--from', path.join(init.tmp, 'absent.md'));
  assert.equal(missing.code, 2);
  assert.match(missing.err, /--from .*absent\.md: the file cannot be read/);

  const kept = initWorld(null, { '.factory': '## Notes\n' });
  const r = kept.init('--from', writeFrom(kept), '--apply');
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /--from not used: \.factory exists/);
  assert.equal(at(kept, '.factory'), '## Notes\n');
});

// A project with a history: one commit per entry, each writing the files named.
function historyWorld(commits, files = {}) {
  const w = world({ files });
  const git = (...a) => sh('git', a, { cwd: w.proj, env: w.env });
  commits.forEach((names, i) => {
    for (const name of names) {
      fs.mkdirSync(path.dirname(path.join(w.proj, name)), { recursive: true });
      fs.appendFileSync(path.join(w.proj, name), `change ${i}\n`);
    }
    git('add', '-A');
    git('commit', '--quiet', '-m', `change ${i}`);
  });
  return { ...w, git };
}
const hot = (rows) => rows.filter((r) => r.check.startsWith('Hot file'));

test('hot files: one file touched by most commits is named with a fix, and nothing is edited', () => {
  const w = historyWorld(Array.from({ length: 12 }, (_, i) => (i % 4 ? ['src/routes.js', `src/f${i}.js`] : [`src/f${i}.js`])));
  const before = snapshot(w.proj);
  const { rows } = w.rows();
  assert.deepEqual(hot(rows).map((r) => [r.check, r.state, r.need, r.found]),
    [['Hot file `src/routes.js`', 'missing', 'optional', 'changed by 9 of the last 12 changes']]);
  assert.match(hot(rows)[0].fix, /discovery by file name or folder/);
  assert.equal(snapshot(w.proj), before, 'setup edits nothing');
});

test('hot files: each kind gets its own fix, and one git already merges by union is left out', () => {
  const names = ['CHANGELOG.md', 'db/schema.sql', 'api/client.generated.ts', 'package-lock.json', 'web/page.html', 'decisions.md'];
  const w = historyWorld(Array.from({ length: 10 }, () => [...names, 'api/old.js']), { '.gitattributes': 'decisions.md merge=union\n', 'web/page.html': '<!-- Generated by a script. -->\n' });
  // Taken out of git but still on disk: nobody can collide on it any more.
  w.git('rm', '--quiet', '--cached', 'api/old.js');
  const fix = Object.fromEntries(hot(w.rows().rows).map((r) => [r.check.slice(10, -1), r.fix]));
  assert.deepEqual(Object.keys(fix).sort(), ['CHANGELOG.md', 'api/client.generated.ts', 'db/schema.sql', 'package-lock.json', 'web/page.html']);
  assert.match(fix['CHANGELOG.md'], /merge=union/);
  assert.match(fix['db/schema.sql'], /new migration file/);
  assert.match(fix['api/client.generated.ts'], /not committed/);
  assert.match(fix['web/page.html'], /not committed/);
  assert.match(fix['package-lock.json'], /install again/);
});

test('hot files: a merged branch counts once, and a short history says so', () => {
  const w = historyWorld(Array.from({ length: 9 }, (_, i) => [`f${i}.js`]));
  assert.deepEqual(hot(w.rows().rows).map((r) => r.state), ['unknown']);
  // Three commits to one file on a branch, merged as one change: not hot.
  w.git('checkout', '--quiet', '-b', 'side');
  for (const i of [1, 2, 3]) {
    fs.appendFileSync(path.join(w.proj, 'list.js'), `${i}\n`);
    w.git('add', '-A');
    w.git('commit', '--quiet', '-m', `side ${i}`);
  }
  w.git('checkout', '--quiet', 'main');
  w.git('merge', '--quiet', '--no-ff', '-m', 'Merge pull request #1', 'side');
  assert.deepEqual(hot(w.rows().rows).map((r) => [r.check, r.state]), [['Hot files', 'ok']]);
});
