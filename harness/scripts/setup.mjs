#!/usr/bin/env node
// The checks behind the factory-setup skill (harness/skills/factory-setup/SKILL.md). The checks only
// read: they run commands that report state and read files. The skill does the
// asking and, on the owner's yes, the writing. Three forms write, each inside the
// project only: --trim with --apply, --init with --apply, and --move-state.
//
//   node harness/scripts/setup.mjs [--project <dir>] [--require-check <name>]... [--json]
//   node harness/scripts/setup.mjs --draft-profile [--project <dir>]
//   node harness/scripts/setup.mjs --codex-apparmor
//   node harness/scripts/setup.mjs --trim [--apply] [--provider <name>] [--keep <item>]... [--project <dir>]
//   node harness/scripts/setup.mjs --move-state [--project <dir>]
//   node harness/scripts/setup.mjs --init [--report <file>] [--choices <file>] [--from <file>] [--apply] [--project <dir>]
//
// Give --require-check once per check. Each value is one name, taken whole:
// a matrix job such as `test (ubuntu-latest, 18.x)` holds a comma.
// The first form prints one table. Every line is `ok`, `missing` or `unknown`,
// and every line that is not `ok` says how to fix it. It names the hot files,
// the ones most changes edit, one line each. `required` means a
// factory run cannot finish without it: a logged PR at the merge gate.
// The second form prints templates/factory.md with what it detected filled in.
// The third prints the AppArmor profile that lets Codex's sandbox start on a
// Linux that restricts user namespaces.
// The fourth shows what turns each provider's unused tools and skills off in
// the project, and writes it with --apply: its settings file and, for Claude
// Code, one definition file per seat. Give --keep once per item to leave on.
// The fifth moves the old `.factory/` state folder of the project's main
// checkout to `.factory-state/`, so the name is free for the settings file, and
// adds the ignore lines.
// The sixth shows the project's files (`.factory`, AGENTS.md, decisions.md and
// their git lines), and writes the absent ones with --apply. --report is what
// the harness says can run, --choices what the owner agreed to
// (harness/skills/factory-setup/project.md, "Project files"). A file that
// exists is never overwritten. --from <file> takes the model rows and notes that
// another project's .factory holds and that can run now, when .factory does not
// exist yet; it needs --report.
// The Project section's "Checks that run on pull requests" line names the checks
// the last five pull requests ran. The Test run line comes from setup-test.mjs,
// the checks of the setup test PR.
//
// Exit code 0: no required line is missing. 1: at least one is. 2: bad usage.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ROOT, parseArgs, posix, runlogFile } from '../../scripts/lib.mjs';
import { PROVIDERS, readPage, readToml, tableUnder } from './context.mjs';
import { mainCheckout, modelRows, readSettings } from './dot-factory.mjs';
import { checkSetupTest } from './setup-test.mjs';

const argv = process.argv.slice(2);
const args = parseArgs(argv);
// An option that is misspelled or has no value must not be dropped in silence:
// the table would then answer a question the owner did not ask.
const OPTIONS = { project: true, 'require-check': true, json: false, 'draft-profile': false, 'codex-apparmor': false, trim: false, apply: false, provider: true, keep: true, 'move-state': false, init: false, report: true, choices: true, from: true };
const usage = (why) => { console.error(`${why}\nusage: setup.mjs [--project <dir>] [--require-check <name>]... [--json] | --draft-profile [--project <dir>] | --codex-apparmor | --trim [--apply] [--provider <name>] [--keep <item>]... | --move-state [--project <dir>] | --init [--report <file>] [--choices <file>] [--from <file>] [--apply] [--project <dir>]`); process.exit(2); };
if (args._.length) usage(`unexpected argument: ${args._[0]}`);
for (const [name, value] of Object.entries(args)) {
  if (name === '_') continue;
  if (!(name in OPTIONS)) usage(`unknown option --${name}${name.includes('=') ? ': write the value after a space, not after "="' : ''}`);
  if (OPTIONS[name] !== (typeof value === 'string')) usage(OPTIONS[name] ? `--${name} needs a value` : `--${name} takes no value`);
}
// --require-check may be given more than once, and parseArgs keeps only the
// last, so every occurrence is read here, each with its own value.
const every = (option) => argv.flatMap((a, i) => {
  if (a !== option) return [];
  const v = argv[i + 1];
  if (v === undefined || v.startsWith('--')) usage(`${option} needs a value`);
  return v.trim() ? [v.trim()] : [];
});
const want = every('--require-check');
if (!args.trim && (args.keep || args.provider)) usage('--keep and --provider belong to --trim');
if (!args.trim && !args.init && args.apply) usage('--apply belongs to --trim and --init');
if (!args.init && (args.report || args.choices)) usage('--report and --choices belong to --init');
if (args.from && !args.init) usage('--from belongs to --init');
if (args.from && !args.report) usage('--from needs --report, so each copied row is checked against what can run');
if (args.provider && !(args.provider in PROVIDERS)) usage(`unknown provider: ${args.provider}`);
const project = path.resolve(args.project || process.cwd());
if (!fs.existsSync(project)) usage('no such folder: ' + project);
if (args['codex-apparmor']) { process.stdout.write(codexProfile()); process.exit(0); }
const HOME = os.homedir();
// The fixes are commands the owner or an agent may paste. Names and paths in
// them come from the project, from GitHub and from the machine, so they are
// data (skills/principles/text-is-data.md). Only a plain one goes into a
// command: letters, digits, spaces and . _ : / @ + -. Anything else could
// change what the pasted command does, so it gets a stand-in or a by-hand fix.
const plain = (s) => typeof s === 'string' && /^[\p{L}\p{N}_ .:/@+-]+$/u.test(s);
// For a name that is only shown, never run: keep it readable, and turn any
// character that could make it look like a command into a question mark.
// A `](` is split by a space, so a name shaped like a Markdown link shows as
// text, not as a link whose label someone else chose.
const text = (s) => String(s).replace(/[^\p{L}\p{N}_ .:/@+\-()[\],#'=]/gu, '?').replace(/\]\(/g, '] (');
const shown = (p, standIn) => { const s = posix(p); return !plain(s.replace(/^~/, '')) ? standIn : /\s/.test(s) ? `"${s}"` : s; };
const repoPath = shown(ROOT, '<repo>');
const projectPath = shown(project, '<project>');
const readJson = (file) => { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; } };
const readText = (file) => { try { return fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n'); } catch { return null; } };

// Every command gets a time limit and no input: a tool that waits for the
// network or for a prompt must not hang the check. A slow answer is `unknown`.
function run(cmd, cmdArgs, { cwd = project, timeout = 15000 } = {}) {
  const r = spawnSync(cmd, cmdArgs, { cwd, timeout, encoding: 'utf8', input: '', maxBuffer: 16 * 1024 * 1024 });
  return {
    ok: r.status === 0,
    out: (r.stdout || '').trim(),
    err: (r.stderr || '').trim(),
    gone: r.error?.code === 'ENOENT',
    slow: r.error?.code === 'ETIMEDOUT',
  };
}
const json = (r) => { try { return JSON.parse(r.out); } catch { return null; } };
const uniq = (xs) => [...new Set(xs)];
const HAS = (provider) => !run(PROVIDERS[provider].cmd, ['--version'], { timeout: 10000 }).gone;
// Read before the --trim exit below, which needs them too.
const plugin = readJson(path.join(ROOT, '.claude-plugin', 'plugin.json')) || {};
const market = readJson(path.join(ROOT, '.claude-plugin', 'marketplace.json')) || {};
const pluginId = `${plugin.name}@${market.name}`;
const codexHome = process.env.CODEX_HOME || path.join(HOME, '.codex');
// Codex's plugin list is asked once per run: the trim and the check both ask.
// Declared here, not next to trimPlan, because the --trim exit runs first.
let codexPlugin;
const codexPluginState = () => (codexPlugin ??= pluginState('codex', codexHome));
if (args.trim) { trim(every('--keep')); process.exit(0); }
if (args['move-state']) process.exit(moveState(mainCheckout(project)));
if (args.init) process.exit(init());

const rows = [];
const add = (section, check, need, state, found, fix = '') => rows.push({ section, check, need, state, found, fix });

// ---- 1. machine -------------------------------------------------------------
const NODE_MIN = 20;
const nodeMajor = Number(process.versions.node.split('.')[0]);
add('Machine', `Node ${NODE_MIN} or later`, 'required', nodeMajor >= NODE_MIN ? 'ok' : 'missing', process.versions.node,
  nodeMajor >= NODE_MIN ? '' : `Install Node ${NODE_MIN} or later from https://nodejs.org, then run this again`);

const gitV = run('git', ['--version']);
const hasGit = gitV.ok;
add('Machine', 'git', 'required', hasGit ? 'ok' : 'missing', hasGit ? gitV.out.replace(/^git version /, '') : 'not found',
  hasGit ? '' : 'Install git from https://git-scm.com');

// The signed-in GitHub account, read once. Section 2 reports on it; the git
// identity fix below offers its noreply address.
const ghV = run('gh', ['--version']);
const hasGh = ghV.ok;
const ghUser = hasGh ? run('gh', ['api', 'user']) : null;
const user = ghUser ? json(ghUser) : null;

const inRepo = hasGit && run('git', ['rev-parse', '--show-toplevel']).ok;
const gitName = hasGit ? run('git', ['config', 'user.name']).out : '';
const gitEmail = hasGit ? run('git', ['config', 'user.email']).out : '';
if (gitName && gitEmail) add('Machine', 'git identity', 'required', 'ok', `${gitName} <${gitEmail}>`);
else {
  // The login and id come from GitHub and go into a command, so they are checked like any other name.
  const account = plain(user?.login) && Number.isInteger(user?.id) ? user : null;
  const name = account ? (plain(account.name) ? account.name : account.login) : '<your name>';
  const email = account ? `${account.id}+${account.login}@users.noreply.github.com` : '<your email>';
  add('Machine', 'git identity', 'required', hasGit ? 'missing' : 'unknown',
    !hasGit ? 'git not found' : [gitName ? '' : 'no user.name', gitEmail ? '' : 'no user.email'].filter(Boolean).join(', '),
    [gitName ? '' : `git config --global user.name "${name}"`, gitEmail ? '' : `git config --global user.email "${email}"`].filter(Boolean).join(' ; ')
      + (account ? '' : ' (sign in to gh first and run this again to be offered your GitHub noreply address)'));
}

// Claude Code sends every tool's schema at the start of every session, and no
// skill here uses these. A settings file that denies one leaves it out. Claude
// Code adds the deny lists of its settings files together, so the project's
// file and the user's count as one. Both are only read: the user-level file is
// the owner's, and the script prints nothing from either but these names. The
// numbers are in "Settings the factory relies on" in harness/docs/t3.md.
const UNUSED_TOOLS = readPage('claude').items.filter((i) => i.deny).map((i) => i.id);
const claudeHome = process.env.CLAUDE_CONFIG_DIR || path.join(HOME, '.claude');
const settingsFiles = [['the project file', path.join(project, '.claude', 'settings.json')], ['the user-level file', path.join(claudeHome, 'settings.json')]].map(([name, file]) => {
  const data = readJson(file);
  const deny = data?.permissions?.deny;
  return { name, deny: Array.isArray(deny) ? deny : [], broken: data === null && fs.existsSync(file) && readText(file)?.trim() !== 'null' };
});
const kept = UNUSED_TOOLS.filter((t) => !settingsFiles.some((f) => f.deny.includes(t)));
add('Machine', `Unused Claude Code tools denied (${UNUSED_TOOLS.length})`, 'optional', kept.length ? 'missing' : 'ok',
  [kept.length ? `${kept.length} of ${UNUSED_TOOLS.length} not denied: ${kept.join(', ')}` : `all ${UNUSED_TOOLS.length} denied`,
    ...settingsFiles.filter((f) => f.broken).map((f) => `${f.name} cannot be read as JSON`)].join('; '),
  kept.length ? 'Only if you use Claude Code: the factory-setup skill shows the list and the measured numbers, then asks you: "Unused tools" in harness/skills/factory-setup/machine.md' : '');

// What --trim would still add. It reads only, as every line here does.
const untrimmed = ['claude', 'codex'].filter((p) => HAS(p)).flatMap((p) => {
  const plan = trimPlan(p);
  const n = plan.problem ? 0 : plan.add.length + plan.seats.filter((x) => x.text).length;
  return plan.problem ? [`${p}: ${plan.problem}`] : n ? [`${p}: ${n} to add`] : [];
});
add('Context', 'Unused tools and skills off in this project', 'optional', untrimmed.length ? 'missing' : 'ok',
  untrimmed.join('; ') || 'nothing left to add',
  untrimmed.length ? 'The factory-setup skill shows what it would write and asks: "Context trim" in harness/skills/factory-setup/project.md' : '');

// ---- 2. GitHub --------------------------------------------------------------
add('GitHub', 'GitHub CLI (`gh`)', 'required', hasGh ? 'ok' : 'missing',
  hasGh ? (ghV.out.match(/gh version (\S+)/) || [])[1] || 'found' : 'not found', hasGh ? '' : 'Install it from https://cli.github.com');

const signedIn = !!user?.login;
add('GitHub', 'Signed in', 'required', signedIn ? 'ok' : hasGh && !ghUser.slow ? 'missing' : 'unknown',
  signedIn ? `as ${text(user.login)}` : !hasGh ? 'gh not found' : ghUser.slow ? 'GitHub did not answer in time' : 'not signed in, the token no longer works, or GitHub cannot be reached',
  signedIn ? '' : hasGh && ghUser.slow ? 'Check the network, then run this again' : 'gh auth login');

// Scopes come from the status text of the active account. Only the scopes
// line and the token's type are read: the masked token is never printed.
const SCOPES = [
  ['repo', 'required', 'opens, comments on and merges PRs, and reads branch protection'],
  ['workflow', 'optional', 'pushes a PR that edits a workflow file'],
];
let scopes = null;
let tokenType = null;
if (signedIn) {
  const st = run('gh', ['auth', 'status']);
  // Several hosts and accounts can be signed in. Read the one that answered above.
  const host = process.env.GH_HOST || 'github.com';
  const mine = `${st.out}\n${st.err}`.split(/\n(?=.*Logged in to )/).filter((b) => b.includes(`Logged in to ${host} account ${user.login} `) || b.includes(`Logged in to ${host} as ${user.login} `));
  const active = mine.find((b) => /Active account:\s*true/.test(b)) || mine[0] || '';
  const line = active.match(/Token scopes:\s*(.*)/);
  // Only the type at the start of the masked token is read.
  tokenType = (active.match(/Token:\s*(github_pat_|gh[a-z]_)/) || [])[1];
  if (line) scopes = line[1].split(',').map((s) => s.trim().replace(/^['"]|['"]$/g, '')).filter(Boolean);
}
for (const [scope, need, why] of SCOPES) {
  const check = `Token scope \`${scope}\` (${why})`;
  if (!signedIn) add('GitHub', check, need, 'unknown', 'not signed in', 'Sign in first, then run this again');
  else if (!scopes) add('GitHub', check, need, 'unknown', 'this token does not list its scopes',
    'A fine-grained token shows no scopes. The repository line below says what it may do here');
  else add('GitHub', check, need, scopes.includes(scope) ? 'ok' : 'missing', scopes.join(', ') || 'no scopes',
    scopes.includes(scope) ? '' : `gh auth refresh -s ${scope}`);
}

const repoView = signedIn && inRepo
  ? run('gh', ['repo', 'view', '--json', 'nameWithOwner,defaultBranchRef,viewerPermission,hasIssuesEnabled,squashMergeAllowed,mergeCommitAllowed,rebaseMergeAllowed'])
  : null;
const repo = repoView ? json(repoView) : null;
const slug = repo?.nameWithOwner;
const branch = repo?.defaultBranchRef?.name;
const mayWrite = ['ADMIN', 'MAINTAIN', 'WRITE'].includes(repo?.viewerPermission);
if (slug) add('GitHub', 'Repository, with write access', 'required', mayWrite ? 'ok' : 'missing', `${slug}, permission ${repo.viewerPermission}`,
  mayWrite ? '' : `This account can only read ${slug}. Ask its owner for write access`);
else if (!inRepo) add('GitHub', 'Repository, with write access', 'required', hasGit ? 'missing' : 'unknown', hasGit ? 'not a git checkout' : 'git not found',
  'Run this inside the project\'s checkout, or pass --project <dir>');
else add('GitHub', 'Repository, with write access', 'required', signedIn && !repoView.slow ? 'missing' : 'unknown',
  !signedIn ? 'not signed in' : repoView.slow ? 'GitHub did not answer in time' : 'gh finds no GitHub repository for this checkout',
  !signedIn ? 'Sign in first, then run this again' : 'Check `git remote -v` points at a GitHub repository this account can open');

// Screenshots go on a PR with `gh --attach` (skills/principles/visual-proof.md),
// which needs a new enough gh, write access and a token type it accepts.
const ghVersion = (ghV.out.match(/gh version (\d+\.\d+\.\d+)/) || [])[1];
const attachMin = tokenType === 'ghu_' ? '2.103.2' : '2.99.0';
const newEnough = ghVersion && ghVersion.localeCompare(attachMin, undefined, { numeric: true }) >= 0;
const attach = [
  [!hasGh ? 'missing' : !ghVersion ? 'unknown' : newEnough ? 'ok' : 'missing', !hasGh ? 'gh not found' : `gh ${ghVersion || 'version not shown'}`,
    `Upgrade gh to ${attachMin} or later from https://cli.github.com`],
  [!slug ? 'unknown' : mayWrite ? 'ok' : 'missing', !slug ? 'write access not known' : mayWrite ? 'write access' : `read only (${repo.viewerPermission})`,
    slug ? `Ask the owner of ${slug} for write access` : 'Settle the repository line above first'],
  [['gho_', 'ghp_', 'github_pat_', 'ghu_'].includes(tokenType) ? 'ok' : 'unknown', `token type ${tokenType || 'not shown'}`,
    signedIn ? 'Uploads are known to work with a gho_, ghp_, github_pat_ or ghu_ token' : 'Sign in first, then run this again'],
];
const attachOff = attach.filter(([state]) => state !== 'ok');
add('GitHub', 'Screenshots attached to PRs (`gh --attach`)', 'optional',
  attachOff.some(([state]) => state === 'missing') ? 'missing' : attachOff.length ? 'unknown' : 'ok',
  attach.map(([, found]) => found).join(', '), attachOff.map(([, , fix]) => fix).join('. '));

const PROFILE = 'docs/agents/factory.md';
const template = readText(path.join(ROOT, 'templates', 'factory.md')) || '';
const profile = readText(path.join(project, PROFILE));
// The draft needs only what is known by now, so it skips the slower checks.
if (args['draft-profile']) { process.stdout.write(draftProfile()); process.exit(0); }

// ---- 3. skills reachable ----------------------------------------------------
const marketRepo = (String(plugin.repository || '').match(/github\.com\/([^/]+\/[^/.]+)/) || [])[1];
const linkCmd = `node ${repoPath}/scripts/install.mjs --project ${projectPath} --harness`;

// A skills folder counts when the manager is in it and the scripts can be
// found from there, as skills/principles/locations.md says.
function folder(dir) {
  const skill = path.join(dir, 'factory');
  if (!fs.existsSync(path.join(skill, 'SKILL.md'))) return null;
  const local = (readText(path.join(skill, 'local.md')) || '').match(/^- repo: `(.+?)`/m);
  const leads = (local && fs.existsSync(path.join(local[1], 'scripts', 'lib.mjs')))
    || fs.existsSync(path.join(dir, '..', 'scripts', 'lib.mjs'));
  return { dir: posix(dir), leads };
}
// What an agent's own plugin list says about this plugin: `on`, `off`
// (listed, but not installed or not enabled), `absent`, `unclear`, or `no-cli`.
// An agent that never ran on this machine has no plugins, and asking its
// CLI would make it create its own state folder. So it is not asked.
function pluginState(cmd, cliHome) {
  if (!fs.existsSync(cliHome)) return run(cmd, ['--version']).gone ? 'no-cli' : 'absent';
  const r = run(cmd, ['plugin', 'list', '--json'], { timeout: 10000 });
  if (r.gone) return 'no-cli';
  const data = json(r);
  if (!r.ok || data === null) return 'unclear';
  const all = [];
  const walk = (v) => { if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') { all.push(v); Object.values(v).forEach(walk); } };
  walk(data);
  const mine = all.filter((p) => [p.id, p.name].some((n) => typeof n === 'string' && (n === plugin.name || n.startsWith(plugin.name + '@'))));
  const flags = mine.flatMap((p) => [p.enabled, p.installed]).filter((f) => typeof f === 'boolean');
  if (flags.includes(true)) return 'on';
  if (flags.length) return 'off';
  return mine.length ? 'unclear' : 'absent';
}
const reach = [];
function agent(name, cmd, cliHome, dirs, installFix, offFix = installFix) {
  const found = dirs.map(folder).filter(Boolean);
  const good = found.find((f) => f.leads);
  const p = cmd ? pluginState(cmd, cliHome) : 'none';
  let state = 'missing', what, fix = installFix;
  if (p === 'on') { state = 'ok'; what = `plugin ${pluginId}`; fix = ''; }
  else if (good) { state = 'ok'; what = `skills folder ${good.dir}`; fix = ''; }
  else if (found.length) { what = `${found[0].dir} holds the skills, but its \`local.md\` does not lead to the scripts`; fix = linkCmd; }
  else if (p === 'no-cli') { what = `\`${cmd}\` not found`; fix = `Only if you use ${name}: install it, then ${installFix}`; }
  else if (p === 'off') { what = `plugin ${pluginId} is listed, but not installed and enabled`; fix = offFix; }
  else if (p === 'unclear') { state = 'unknown'; what = `\`${cmd} plugin list\` gave no clear answer`; fix = `Run \`${cmd} plugin list\` and look for ${plugin.name}. To install: ${installFix}`; }
  else what = cmd ? 'no plugin and no skills folder' : 'no skills folder';
  add('Skills', `Reachable in ${name}`, 'optional', state, what, fix);
  reach.push(state);
}
const at = (...p) => path.join(...p, 'skills');
agent('Claude Code', 'claude', claudeHome, [at(project, '.claude'), at(HOME, '.claude')],
  `claude plugin install ${plugin.name} --marketplace ${marketRepo}`, `claude plugin enable ${pluginId}`);
agent('Codex', 'codex', codexHome, [at(project, '.agents'), at(HOME, '.agents'), at(HOME, '.codex')],
  `codex plugin marketplace add ${marketRepo} ; codex plugin add ${pluginId}`);
agent('agents that read `.agents/skills`', null, null, [at(project, '.agents'), at(HOME, '.agents')], linkCmd);
// Antigravity's own global folder. Its documents name no other one, so a skills
// folder elsewhere in the home folder does not count. It has no command to ask.
// No run has shown it loading from there, so it stays out of `reach`: it cannot
// satisfy the required line below by itself.
const gem = folder(at(HOME, '.gemini', 'config'));
add('Skills', 'Reachable in Antigravity, from every project', 'optional', gem?.leads ? 'ok' : 'missing',
  gem?.leads ? `skills folder ${gem.dir}` : gem ? `${gem.dir} holds the skills, but its \`local.md\` does not lead to the scripts` : 'no skills folder',
  gem?.leads ? '' : `Only if you use Antigravity. Installing into its global folder is your decision: node ${repoPath}/scripts/install.mjs --target ~/.gemini/config/skills --harness`);
const anyReach = reach.includes('ok');
add('Skills', 'Reachable in at least one agent', 'required', anyReach ? 'ok' : reach.includes('unknown') ? 'unknown' : 'missing',
  anyReach ? 'yes' : 'no agent on this machine can be shown to load the skills',
  anyReach ? '' : 'Use one fix from the lines above, then restart the agent session');

// ---- 4. locations -----------------------------------------------------------
const SCRIPTS = ['scripts/install.mjs', 'harness/scripts/gate.mjs', 'harness/scripts/runlog.mjs'];
const lost = SCRIPTS.filter((s) => !fs.existsSync(path.join(ROOT, s)));
add('Locations', 'Factory scripts', 'required', lost.length ? 'missing' : 'ok', lost.length ? `${repoPath} lacks ${lost.join(', ')}` : `${repoPath}/scripts and ${repoPath}/harness/scripts`,
  lost.length ? 'This copy of the repository is incomplete. Install it again' : '');

// ---- 5. providers -----------------------------------------------------------
// Which agents are signed in. Only a yes or no is taken from each status
// command: its text can hold an email address, which is never printed.
const said = (r) => { const t = `${r.out}\n${r.err}`; return r.ok && /logged in/i.test(t) && !/not logged in/i.test(t); };
const AGENTS = [
  ['Claude Code (Anthropic)', 'anthropic', 'claude', ['auth', 'status'], (r) => json(r)?.loggedIn === true, 'claude auth login', claudeHome],
  ['Codex (OpenAI)', 'openai', 'codex', ['login', 'status'], said, 'codex login', codexHome],
  // Cursor runs models from several providers, so it cannot count as one of its own.
  ['Cursor (several providers)', null, 'cursor-agent', ['status'], said, 'cursor-agent login', null],
].map(([name, provider, cmd, statusArgs, yes, login, cliHome]) => {
  // As with the plugin lists: an agent that never ran here is not signed in, and is not asked.
  if (cliHome && !fs.existsSync(cliHome)) return { name, provider, login, state: run(cmd, ['--version']).gone ? 'not found' : 'not signed in' };
  const r = run(cmd, statusArgs, { timeout: 10000 });
  return { name, provider, login, state: r.gone ? 'not found' : yes(r) ? 'signed in' : 'not signed in' };
});
const signed = AGENTS.filter((a) => a.state === 'signed in');
const providers = uniq(signed.map((a) => a.provider).filter(Boolean));
const GATE = 'The merge gate needs a reviewer from another provider than the builder\'s (condition 7 in the `factory-ship` skill)';
const other = AGENTS.filter((a) => a.state !== 'signed in' && a.provider && !providers.includes(a.provider)).map((a) => `\`${a.login}\``);
add('Providers', 'Two providers signed in', 'required', providers.length >= 2 ? 'ok' : 'unknown',
  `${AGENTS.map((a) => `${a.name}: ${a.state}`).join('; ')}; Antigravity and others: not checked here, the app's own list of providers is the answer`,
  providers.length >= 2 ? '' : `${GATE}. ${other.length ? `Sign in to another provider (${other.join(' or ')}), or let` : 'Let'} the setup skill ask the harness which providers it can run${signed.some((a) => !a.provider) ? ', Cursor\'s among them' : ''}`);
add('Providers', 'A provider other than the builder\'s can run a review', 'required', 'unknown', 'signed in is not able to run, and a script cannot start a worker',
  `${GATE}. The factory-setup skill asks the harness and, on a yes, proves it with one small read-only run`);

// On Linux, Codex runs each command of a worker inside a sandbox that needs
// its own user namespace. Where AppArmor refuses that to a program without a
// profile, a Codex worker can run no command at all, so it can review nothing.
const codexState = AGENTS.find((a) => a.login === 'codex login').state;
if (process.platform === 'linux' && codexState !== 'not found' && fs.existsSync(codexHome)) {
  const box = run('codex', ['sandbox', '--', 'echo', 'ok']);
  const check = 'Codex can run a command in its sandbox';
  // AppArmor is the cause only when the system restricts user namespaces and
  // bwrap failed in the way that restriction makes it fail.
  const restricted = (readText('/proc/sys/kernel/apparmor_restrict_unprivileged_userns') || '').trim() === '1';
  const refused = /RTM_NEWADDR|setting up uid map|No permissions to create new namespace|creating new namespace failed/i.test(`${box.out}\n${box.err}`);
  if (box.ok && /^ok$/m.test(box.out)) add('Providers', check, 'optional', 'ok', 'a test command ran inside it');
  else if (restricted && refused) add('Providers', check, 'optional', 'missing',
    'the sandbox cannot start: this system refuses it a user namespace, so a Codex worker can run no command',
    `\`node ${repoPath}/harness/scripts/setup.mjs --codex-apparmor\` prints an AppArmor profile that allows it. The factory-setup skill shows it, and the two steps that need sudo are yours`);
  else add('Providers', check, 'optional', 'unknown', box.slow ? 'the test command did not finish in time' : 'the test command failed for a reason the script does not know',
    'Run `codex sandbox -- echo ok` and read the error');
}

// ---- 6. harness settings ----------------------------------------------------
add('Harness', 'Settings the factory relies on', 'optional', 'unknown', 'a script cannot read a harness\'s settings',
  'The factory-setup skill goes through them with you: "Settings the factory relies on" in harness/docs/t3.md');

// ---- 7. project profile -----------------------------------------------------
const draftCmd = `node ${repoPath}/harness/scripts/setup.mjs --draft-profile --project ${projectPath}`;
if (profile === null) add('Project', `Profile \`${PROFILE}\``, 'optional', 'missing', 'no profile: the factory guesses the commands and runs in pilot mode',
  `\`${draftCmd}\` prints a draft. The factory-setup skill asks for the rest and writes it on a yes`);
else {
  const mode = (profile.match(/\*\*Mode:\*\*\s*(pilot|steady)\b(?!\s*\|)/) || [])[1];
  add('Project', `Profile \`${PROFILE}\``, 'optional', mode ? 'ok' : 'missing', mode ? `present, mode ${mode}` : 'present, but its Mode line is not filled in',
    mode ? '' : `Set the Mode line in ${PROFILE} to \`pilot\`. Only the owner moves it to \`steady\``);
}
if (profile !== null) policyOverrides(profile);
settingsFile(mainCheckout(project));
const absent = [fs.existsSync(path.join(topFolder(), 'AGENTS.md')) ? '' : 'AGENTS.md', decisionRecord(topFolder()) ? '' : 'decision record'].filter(Boolean);
add('Project', 'Agent instructions and a decision record', 'optional', absent.length ? 'missing' : 'ok', absent.length ? `no ${absent.join(', no ')}` : 'both present',
  absent.length ? 'The factory-setup skill shows them and writes them on a yes: "Project files" in harness/skills/factory-setup/project.md' : '');
add('Project', 'The checks catch a wrong change', 'optional', 'unknown', 'a script does not run a project\'s commands',
  'The factory-setup skill runs them on a yes: "Verification" in harness/skills/factory-setup/project.md');
// The checks the last five pull requests ran, as GitHub reports them. The
// protection line names them too, so they are read here, once.
const PR_CHECKS = 'Checks that run on pull requests';
const PR_FIX = 'A builder learns it is wrong from these checks. Setup changes no code: adding a check that runs on every pull request is a task you can give /factory';
const textList = (xs) => xs.map(text).join(', ');
let prNames = [];
let prCount = 0;
if (!slug) add('Project', PR_CHECKS, 'optional', 'unknown', 'the repository could not be read', 'Fix the GitHub lines above, then run this again');
else {
  const listed = run('gh', ['pr', 'list', '--repo', slug, '--state', 'all', '--limit', '5', '--json', 'number,statusCheckRollup']);
  const prs = listed.ok ? json(listed) : null;
  if (!Array.isArray(prs)) add('Project', PR_CHECKS, 'optional', 'unknown', 'the pull requests could not be read', 'Fix the GitHub lines above, then run this again');
  else {
    prCount = prs.length;
    prNames = uniq(prs.flatMap((p) => (p.statusCheckRollup || []).map((c) => c.name || c.context).filter(Boolean)));
    if (prNames.length) add('Project', PR_CHECKS, 'optional', 'ok', `${textList(prNames)}, reported on the last ${prCount} pull requests`);
    else if (prCount) add('Project', PR_CHECKS, 'optional', 'missing', `the last ${prCount} pull requests reported no checks`, PR_FIX);
    else {
      // No pull request yet: the workflow files say what will run.
      let files = [];
      try { files = fs.readdirSync(path.join(topFolder(), '.github', 'workflows')).filter((f) => /\.ya?ml$/.test(f)).sort(); } catch { /* no folder */ }
      if (files.length) add('Project', PR_CHECKS, 'optional', 'unknown', `no pull request yet; workflow files: ${textList(files)}`,
        'Open a pull request, then run this again: the checks it ran are named here');
      else add('Project', PR_CHECKS, 'optional', 'missing', 'no pull request yet, and no workflow file', PR_FIX);
    }
  }
}
if (inRepo) hotFiles(topFolder());

// ---- 8. repository guards ---------------------------------------------------
if (!slug || !branch) {
  add('Guards', 'Default branch protected', 'optional', 'unknown', 'the repository could not be read', 'Fix the GitHub lines above, then run this again');
  add('Guards', 'Tracker labels', 'optional', 'unknown', 'the repository could not be read', 'Fix the GitHub lines above, then run this again');
} else {
  const settings = `the settings of ${plain(slug) ? slug : 'the repository'}`;
  const named = (xs) => xs.map(text).join(', ');
  const base = `repos/${slug}/branches/${encodeURIComponent(branch)}`;
  // A command is offered only when every name in it is plain. Otherwise the fix is by hand.
  const canCommand = plain(slug) && plain(branch) && want.every(plain);
  const classic = run('gh', ['api', `${base}/protection`]);
  const rules = json(run('gh', ['api', `repos/${slug}/rules/branches/${encodeURIComponent(branch)}`]));
  const ruleChecks = uniq((Array.isArray(rules) ? rules : []).filter((r) => r.type === 'required_status_checks')
    .flatMap((r) => r.parameters?.required_status_checks || []).map((c) => c.context));
  const check = `\`${plain(branch) ? branch : 'default branch'}\` protected: checks required, administrators included`;
  // Which checks to require is the owner's call. The script only says what
  // the last pull requests ran, as text: a check seen on the default branch
  // can be one that runs after a merge, and requiring it would block every PR.
  // The names come from the Project section's pull request line.
  const nameThem = () => {
    const ran = named(prNames);
    return `Name the checks a pull request must pass, then run this again with --require-check <name>, once per check${ran ? `. The last pull requests ran: ${ran}` : ''}`;
  };
  const bypass = `A ruleset can let administrators bypass it, and a script cannot read that list. In ${settings}, under Rules, confirm the bypass list is empty`;
  const p = classic.ok ? json(classic) : null;
  if (p) {
    const rsc = p.required_status_checks;
    const own = uniq([...(rsc?.contexts || []), ...(rsc?.checks || []).map((c) => c.context)]);
    const have = uniq([...own, ...ruleChecks]);
    const admins = p.enforce_admins?.enabled === true;
    const lacking = want.filter((w) => !have.includes(w));
    const fixes = [];
    if (lacking.length) fixes.push(rsc && canCommand
      ? `gh api -X POST ${base}/protection/required_status_checks/contexts ${lacking.map((n) => `-f "contexts[]=${n}"`).join(' ')}`
      : `In ${settings}, open the rule for the default branch, turn on "Require status checks to pass" and add: ${named(lacking) || 'the checks you named'}`);
    else if (!have.length) fixes.push(nameThem());
    if (!admins) fixes.push(canCommand ? `gh api -X POST ${base}/protection/enforce_admins`
      : `In ${settings}, open the rule for the default branch and turn on "Do not allow bypassing the above settings"`);
    // A check that only a ruleset requires is not known to hold for administrators.
    const leans = want.length ? want.some((w) => !own.includes(w)) : !own.length;
    const found = `requires ${have.length ? named(have) : 'no checks'}; administrators ${admins ? 'included' : 'exempt'}`;
    if (!fixes.length && leans) add('Guards', check, 'optional', 'unknown', `${found} in the branch rule, but the checks come from a ruleset`, bypass);
    else add('Guards', check, 'optional', fixes.length ? 'missing' : 'ok', found, fixes.join(' ; '));
  } else if (/Branch not protected/i.test(classic.out + classic.err)) {
    const lacking = want.filter((w) => !ruleChecks.includes(w));
    if (ruleChecks.length && !lacking.length) add('Guards', check, 'optional', 'unknown', `a ruleset requires ${named(ruleChecks)}`, bypass);
    else if (ruleChecks.length) add('Guards', check, 'optional', 'missing', `a ruleset requires ${named(ruleChecks)}`,
      `Add ${named(lacking) || 'the checks you named'} to that ruleset, in ${settings} under Rules`);
    else {
      const found = 'not protected: the merge gate has no required check to read';
      if (!want.length) add('Guards', check, 'optional', 'missing', found, nameThem());
      else if (!canCommand) add('Guards', check, 'optional', 'missing', found,
        `In ${settings}, add a rule for the default branch that requires the checks you named and does not allow bypassing`);
      else add('Guards', check, 'optional', 'missing', found,
        `gh api -X PUT ${base}/protection -F "required_status_checks[strict]=false" ${want.map((n) => `-f "required_status_checks[contexts][]=${n}"`).join(' ')} -F "enforce_admins=true" -F "required_pull_request_reviews=null" -F "restrictions=null"`);
    }
  } else add('Guards', check, 'optional', 'unknown', classic.slow ? 'GitHub did not answer in time' : 'branch protection could not be read',
    `Only an administrator can read it. Ask one to confirm, in ${settings}, that the default branch requires its checks, for administrators too`);

  // Label names: the defaults from the template, or what the profile says is
  // used here. A cell that only says the line is open is not a name.
  const OPEN = /^(not set|none|same|n\/a|-)?$/i;
  const labelRows = (text) => [...(text || '').matchAll(/^\| `([^`]+)` \|([^|\n]*)\|/gm)].map((m) => [m[1], m[2].trim().replace(/^`|`$/g, '')]);
  const usedHere = new Map(labelRows(profile).filter(([, used]) => !OPEN.test(used)));
  const labels = labelRows(template).map(([name]) => usedHere.get(name) || name);
  if (!repo.hasIssuesEnabled) add('Guards', 'Tracker labels', 'optional', 'ok', 'issues are off in this repository, so tickets are files and need no labels');
  else {
    const list = plain(slug) ? run('gh', ['label', 'list', '--repo', slug, '--limit', '500', '--json', 'name']) : { ok: false };
    const there = (json(list) || []).map((l) => l.name);
    const absent = labels.filter((l) => !there.includes(l));
    const odd = absent.filter((l) => !plain(l)).length;
    if (!list.ok) add('Guards', 'Tracker labels', 'optional', 'unknown', 'the labels could not be read', `Open the labels page in ${settings} and compare with: ${named(labels)}`);
    else add('Guards', 'Tracker labels', 'optional', absent.length ? 'missing' : 'ok',
      absent.length ? `${absent.length} of ${labels.length} absent: ${named(absent)}` : `all ${labels.length} present`,
      [...absent.filter(plain).map((l) => `gh label create "${l}" --repo ${slug}`),
        ...(odd ? [`${odd} name${odd > 1 ? 's' : ''} in the profile's "Used here" column hold${odd > 1 ? '' : 's'} characters that are not safe in a command: correct the column, or create the label by hand in ${settings}`] : [])].join(' ; '));
  }
}

// ---- 9. automation ----------------------------------------------------------
// Only the events of each active webhook are read. A webhook's address can
// carry a token, so it is never asked for.
// Every page, one line of events per active webhook.
const hooks = slug ? run('gh', ['api', '--paginate', `repos/${slug}/hooks`, '--jq', '.[] | select(.active) | .events | join(",")']) : null;
const firing = hooks?.ok ? hooks.out.split('\n').filter((l) => l.split(',').some((e) => e === 'pull_request' || e === '*')).length : null;
const WIRE = 'The factory-setup skill wires harness/templates/automation/pr-opened.md on a yes';
if (firing === null) add('Automation', 'A webhook fires when a PR opens', 'optional', 'unknown',
  slug ? 'the webhooks could not be read: that needs an administrator' : 'the repository could not be read', slug ? `${WIRE}, with an administrator's token` : 'Fix the GitHub lines above, then run this again');
else if (!firing) add('Automation', 'A webhook fires when a PR opens', 'optional', 'missing', 'no webhook: a PR opened outside the skills gets no review until someone starts one', WIRE);
else add('Automation', 'A webhook fires when a PR opens', 'optional', 'unknown', `${firing} webhook${firing > 1 ? 's fire' : ' fires'} on pull requests. A script cannot tell that it starts the review task`,
  'The factory-setup skill finds the task in the harness\'s list. Do not add a second webhook before that: two would start two reviews');
add('Automation', 'Daily triage is scheduled', 'optional', 'unknown', 'a script cannot see a harness\'s schedule',
  'The factory-setup skill reads the harness\'s task list and offers harness/templates/automation/daily-triage.md on a yes');

// ---- 10. run log ------------------------------------------------------------
// Checked without writing: the file, or the nearest folder that exists above it.
const logFile = runlogFile();
const isDir = (p) => { try { return fs.statSync(p).isDirectory(); } catch { return false; } };
const may = (p, mode) => { try { fs.accessSync(p, mode); return true; } catch { return false; } };
const logIsDir = isDir(logFile);
const logThere = fs.existsSync(logFile);
const logText = logIsDir ? null : readText(logFile);
let logDir = path.dirname(logFile);
while (!fs.existsSync(logDir) && path.dirname(logDir) !== logDir) logDir = path.dirname(logDir);
const blocked = logIsDir ? 'it is a folder: the run log is a file'
  : logThere && logText === null ? 'it cannot be read'
    : !logThere && !isDir(logDir) ? `${posix(logDir)} is a file where a folder is needed` : '';
// runlog.mjs reads the file before it closes a row, and appends to it, so it needs both.
const canLog = !blocked && (logThere ? may(logFile, fs.constants.R_OK | fs.constants.W_OK) : may(logDir, fs.constants.W_OK | fs.constants.X_OK));
const logLines = (logText || '').split('\n').filter(Boolean);
add('Run log', 'A row can be written', 'required', canLog ? 'ok' : 'missing',
  `${posix(logFile)}${process.env.AGENT_RUNLOG ? ' (from AGENT_RUNLOG)' : ''}, ${blocked || (logText !== null ? `${logLines.length} lines` : 'made with the first row')}`,
  canLog ? '' : blocked && !logThere || logIsDir ? 'Set AGENT_RUNLOG to a file in a folder you can write'
    : blocked ? `Make ${shown(logFile, 'the run log')} readable and writable by you, or set AGENT_RUNLOG to another file`
    : `Make ${shown(logText !== null ? logFile : logDir, 'the run log\'s folder')} writable, or set AGENT_RUNLOG to a file you can write`);

// ---- 11. test run -----------------------------------------------------------
// The task is the setup test: the PR it makes is what setup-test.mjs checks.
const TEST_TASK = '/factory Setup test run. This task tests the factory itself, so run every step of the normal path and skip none for being small. First read the project\'s notes file, docs/agents/factory.md: if it is missing, stop and say that setup\'s files are not on this branch yet. Add the file docs/agents/setup-test.md holding one line with today\'s date. File an issue for it, unless .factory sets File issues to off. Build it on a branch with the first model row for its seat in .factory; if you use another row, say which in the PR on a line "Model row: <provider> <model>, because <reason>". Have it reviewed by a model from another provider, post the verdict on the PR, run the gate script, set the at-gate label, and log the build and the review in the run log, each with its token count. Then stop: do not merge. Title the PR "Setup test run" and say in it that it is a setup test, to be closed without merging.';
const TEST_NAME = 'The setup test run passed its checks';
const TEST_CHECKER = `node ${repoPath}/harness/scripts/setup-test.mjs`;
if (!slug) add('Test run', TEST_NAME, 'optional', 'unknown', 'the repository could not be read', 'Fix the GitHub lines above, then run this again');
else {
  let result = null;
  try {
    result = checkSetupTest({ project });
  } catch (e) {
    add('Test run', TEST_NAME, 'optional', 'unknown', text(e.message), TEST_CHECKER);
  }
  if (result && !result.pr) add('Test run', TEST_NAME, 'optional', 'missing', 'no setup test PR yet',
    `After setup's files are merged into ${branch ?? 'the default branch'}, in a fresh session type: ${TEST_TASK}`);
  else if (result) {
    const n = result.pr.number;
    const notOk = result.rows.filter((r) => r.state !== 'ok').map((r) => text(r.check));
    if (!notOk.length) add('Test run', TEST_NAME, 'optional', 'ok', `PR #${n} passed all ${result.rows.length} checks`);
    else add('Test run', TEST_NAME, 'optional', 'missing', `PR #${n}: not ok: ${notOk.join('; ')}`,
      `\`${TEST_CHECKER} --pr ${n}\` shows each check`);
  }
}

// ---- the project's .factory ---------------------------------------------------
// git is asked, never the text of a file: a later "!" line takes a rule back.
// The project's .gitignore counts, and so does the repository's info/exclude:
// .factory is this machine's own file, so this checkout's exclude file is a
// right place for its rule. A global exclude does not count: it is not in the
// repository. -v prints "<source>:<line>:<pattern>".
function ignoredByProject(main, name) {
  const hit = /^(.+?):\d+:(?!!)/.exec(run('git', ['check-ignore', '--no-index', '-v', name], { cwd: main }).out);
  return !!hit && (hit[1] === '.gitignore' || hit[1].endsWith('info/exclude'));
}
// The file that holds this checkout's ignore lines: the project's .gitignore
// when it has one, else the info/exclude file of the repository's common git
// folder. Called only inside a repository. Its folder is made when a line is written.
function ignoreFile(main) {
  const own = path.join(main, '.gitignore');
  if (fs.existsSync(own)) return own;
  return path.join(path.resolve(main, run('git', ['rev-parse', '--git-common-dir'], { cwd: main }).out), 'info', 'exclude');
}
// The name a note or a message shows for that file: relative to the checkout.
function ignoreName(main, file) { return posix(path.relative(main, file)); }
// The file itself is tracked: the owner shares it. Files tracked inside the old
// folder are not that choice.
function committedSettings(main) {
  return run('git', ['ls-files', '--', '.factory'], { cwd: main }).out === '.factory';
}

// The name is the settings file's (skills/dispatch/dot-factory.md). It was a
// folder of local state, which moves to .factory-state/.
function settingsFile(main) {
  const found = main && fs.lstatSync(path.join(main, '.factory'), { throwIfNoEntry: false });
  const folder = found?.isDirectory();
  // git ignores it by default. A committed one is the owner's choice to share.
  const inGit = found && !folder && run('git', ['rev-parse', '--git-dir'], { cwd: main }).ok;
  const committed = inGit && committedSettings(main);
  const loose = inGit && !committed && !ignoredByProject(main, '.factory');
  add('Project', 'Settings file `.factory`', 'optional', found && !folder && !loose ? 'ok' : 'missing',
    folder ? 'the old state folder holds the name' : loose ? 'present, but git does not ignore it'
      : committed ? 'committed: shared with the project' : found ? 'present' : 'none: each seat runs on the model of the session that starts it',
    folder ? `node ${repoPath}/harness/scripts/setup.mjs --move-state --project ${projectPath}`
      : loose ? 'Add the line `.factory` to `.gitignore`, or to `.git/info/exclude` when the project has no `.gitignore`. To share the file instead, commit it'
        : found ? '' : 'The factory-setup skill asks for your models and a mode, then writes it: "Project files" in harness/skills/factory-setup/project.md');
}

// Adds lines at the end of a file, keeping every line it had.
function appendLines(file, lines) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const before = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  fs.writeFileSync(file, `${before}${before && !before.endsWith('\n') ? '\n' : ''}${lines.join('\n')}\n`);
}

// Moves, never overwrites: a file already in the new folder stays, and its old
// twin stays where it was, so no ledger is lost.
function moveState(main) {
  const old = main && path.join(main, '.factory');
  if (!old || !fs.lstatSync(old, { throwIfNoEntry: false })?.isDirectory()) {
    console.log('Nothing to move: there is no `.factory/` folder.');
    return 0;
  }
  const next = path.join(main, '.factory-state');
  const there = fs.lstatSync(next, { throwIfNoEntry: false });
  if (there && !there.isDirectory()) { console.error('`.factory-state` exists and is not a folder: nothing was moved.'); return 1; }
  fs.mkdirSync(next, { recursive: true });
  const kept = fs.readdirSync(old).filter((name) => {
    if (fs.lstatSync(path.join(next, name), { throwIfNoEntry: false })) return true;
    fs.renameSync(path.join(old, name), path.join(next, name));
    return false;
  });
  // Outside git nothing can be committed, so there is no rule to write. The
  // settings file's line goes last.
  const inGit = run('git', ['rev-parse', '--git-dir'], { cwd: main }).ok;
  const ignore = inGit ? ignoreFile(main) : null;
  const wanted = !inGit ? [] : [['.factory-state', '.factory-state/'], ...(committedSettings(main) ? [] : [['.factory', '.factory']])];
  // The old folder is gone before git is asked about the file's name.
  if (!kept.length) fs.rmdirSync(old);
  const missing = wanted.filter(([name]) => !ignoredByProject(main, name));
  const lines = missing.map(([, line]) => line);
  if (lines.length) appendLines(ignore, lines);
  const still = missing.filter(([name]) => !ignoredByProject(main, name)).map(([name]) => name);
  if (still.length) {
    console.error(`git still does not ignore ${still.join(', ')} by ${ignoreName(main, ignore)}. Fix that file by hand.`);
    return 1;
  }
  if (kept.length) {
    console.error(`Left in \`.factory/\`, because \`.factory-state/\` has the same name: ${kept.map(text).join(', ')}. Merge them by hand, then run this again.`);
    return 1;
  }
  console.log(`Moved \`.factory/\` to \`.factory-state/\`.${lines.length ? ` Added to ${ignoreName(main, ignore)}: ${lines.join(', ')}.` : ''}`);
  return 0;
}

// ---- the project's policy overrides ------------------------------------------
// A project's copy of a policy file goes stale when the core file gains a
// section, a column or a row (docs/specs/modular-load/policy.md). The lines are
// read as launch.mjs reads them. Only names from the core file are printed.
function policyOverrides(profileText) {
  // Each heading of a Markdown file with the lines under it.
  const parts = (md) => {
    const out = [{ level: 0, title: '', lines: [] }];
    let fenced = false;
    for (const line of md.split('\n')) {
      if (/^\s*(```|~~~)/.test(line)) fenced = !fenced;
      const h = !fenced && line.match(/^(#+)\s+(.*?)\s*$/);
      if (h) out.push({ level: h[1].length, title: h[2], lines: [] });
      else out.at(-1).lines.push(line);
    }
    return out;
  };
  const table = (part) => {
    const [head = [], , ...body] = part.lines.filter((l) => l.trim().startsWith('|'))
      .map((l) => l.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => c.trim()));
    return { head, names: body.map((c) => c[0].replace(/[*`]/g, '').trim()) };
  };
  const all = parts(profileText.replace(/<!--[\s\S]*?-->/g, ''));
  const from = all.findIndex((p) => p.title === 'Policy');
  if (from < 0) return;
  const lines = [...all[from].lines];
  // A deeper heading is part of the section, and is not an override line.
  for (let i = from + 1; i < all.length && all[i].level > all[from].level; i++) lines.push('#', ...all[i].lines);
  lines.map((l) => l.trim()).filter(Boolean).forEach((line, i) => {
    const [, name, file] = line.match(/^- \*\*([A-Za-z0-9_-]+\.md):\*\* +([A-Za-z0-9_.][A-Za-z0-9_./-]*)$/) || [];
    if (!name || file.includes('..')) return add('Project', 'Policy override line', 'optional', 'missing', `line ${i + 1} under "## Policy" is not an override line: launch.mjs stops on it`,
      `In ${PROFILE}, write it as - **<file>.md:** <path inside the project>`);
    const check = `Policy override \`${name}\``;
    const base = readText(path.join(ROOT, 'skills', 'policy', name));
    if (base === null) return add('Project', check, 'optional', 'missing', `no core file skills/policy/${name}, so nothing reads this line`, `Name a file of ${repoPath}/skills/policy, or remove the line`);
    let copy = null;
    try {
      const [root, at] = [project, path.join(project, file)].map((p) => fs.realpathSync(p));
      if (at.startsWith(path.join(root, path.sep))) copy = readText(at);
    } catch { /* not there */ }
    if (copy === null) return add('Project', check, 'optional', 'missing', `${file} cannot be read inside the project`, `Copy ${repoPath}/skills/policy/${name} to that path, or remove the line`);
    const theirs = parts(copy);
    const lacks = parts(base).filter((p) => p.level === 2).flatMap((p) => {
      const found = theirs.find((t) => t.title === p.title);
      if (!found) return [`section "## ${p.title}"`];
      const [want, have] = [table(p), table(found)];
      const rowsHere = have.names.map((n) => n.toLowerCase());
      return [
        ...want.head.filter((c) => !have.head.includes(c)).map((c) => `column "${c}" in "## ${p.title}"`),
        ...want.names.filter((n) => !rowsHere.includes(n.toLowerCase())).map((n) => `row "${n}" in "## ${p.title}"`),
      ];
    });
    add('Project', check, 'optional', lacks.length ? 'missing' : 'ok',
      lacks.length ? `${file} lacks: ${lacks.join('; ')}` : `${file} has every section, column and row of the core file`,
      lacks.length ? `Add them to ${file} from ${repoPath}/skills/policy/${name}` : '');
  });
}

// ---- the AppArmor profile for Codex's sandbox --------------------------------
// The path is found on this machine, never written in the repository. Version
// folders become * so the profile survives an upgrade of Node or of Codex.
function codexProfile() {
  const ancestors = (p) => { const out = []; for (let d = path.dirname(p); d !== path.dirname(d); d = path.dirname(d)) out.push(d); return out; };
  const bin = (process.env.PATH || '').split(path.delimiter).map((d) => path.join(d, 'codex')).find((f) => fs.existsSync(f));
  let dir = bin ? path.dirname(fs.realpathSync(bin)) : '';
  while (dir && path.dirname(dir) !== dir && !fs.existsSync(path.join(dir, 'node_modules', '@openai'))) dir = path.dirname(dir);
  const scope = path.join(dir, 'node_modules', '@openai');
  const found = (fs.existsSync(scope) ? fs.readdirSync(scope) : []).flatMap((pkg) => {
    const vendor = path.join(scope, pkg, 'vendor');
    return (fs.existsSync(vendor) ? fs.readdirSync(vendor) : []).map((triple) => path.join(vendor, triple, 'codex-resources', 'bwrap'));
  }).find((f) => fs.existsSync(f));
  if (!found) { console.error('Codex\'s bundled bwrap was not found from the `codex` on PATH. Find it with: find / -path "*codex-resources/bwrap" 2>/dev/null'); process.exit(1); }
  if (/[\s"{}\[\]*?,#^]/.test(found)) { console.error('The path of Codex\'s bwrap holds characters an AppArmor profile cannot take as they are: ' + found); process.exit(1); }
  const ownedByRoot = [found, ...ancestors(found)].every((p) => fs.statSync(p).uid === 0);
  const glob = posix(found).replace(/\/versions\/node\/[^/]+\//, '/versions/node/*/').replace(/\/vendor\/[^/]+\//, '/vendor/*/');
  return [
    '# Lets the bwrap bundled with the Codex CLI create user namespaces, which its',
    '# sandbox needs. Some Linux systems refuse them to any program without a',
    '# profile like this one (kernel.apparmor_restrict_unprivileged_userns=1).',
    '# What it allows: that program, and every program it starts, may hold all',
    '# capabilities inside their own user namespace, as on a Linux without the',
    '# restriction. The system\'s bwrap-userns-restrict profile shows a stricter',
    '# form, which takes the capabilities away from what bwrap starts.',
    ...(ownedByRoot ? [] : [
      '# Warning: this path is owned by you, not by root. Anything that runs as',
      '# you can put a program there and use this profile.']),
    'abi <abi/4.0>,',
    'include <tunables/global>',
    '',
    `profile codex-bwrap ${glob} flags=(unconfined) {`,
    '  userns,',
    '',
    '  include if exists <local/codex-bwrap>',
    '}',
    '',
  ].join('\n');
}

// ---- the draft profile ------------------------------------------------------
// Fills the template with what the repository shows. A line it could not
// detect keeps the template's own words, so the owner sees what is still open.
function draftProfile() {
  let text = template.replace(/^> [\s\S]*?\n\n/m, '');
  const set = (label, value) => {
    if (!value) return;
    const re = new RegExp(`^(- \\*\\*${label}:\\*\\*).*$`, 'm');
    if (!re.test(text)) { console.error(`templates/factory.md has no "${label}" line: update draftProfile in harness/scripts/setup.mjs`); process.exit(2); }
    text = text.replace(re, (_, head) => `${head} ${value}`);
  };
  const cmd = (purpose, value, note) => {
    if (!value) return;
    const re = new RegExp(`^\\| ${purpose} \\| \\|$`, 'm');
    if (!re.test(text)) { console.error(`templates/factory.md has no "${purpose}" command row: update draftProfile in harness/scripts/setup.mjs`); process.exit(2); }
    text = text.replace(re, `| ${purpose} | \`${value}\`${note ? ` (${note})` : ''} |`);
  };
  const here = (...names) => names.find((n) => fs.existsSync(path.join(project, n)));
  const top = hasGit ? run('git', ['rev-parse', '--show-toplevel']).out : '';

  set('Name', slug ? slug.split('/')[1] : path.basename(top || project));
  set('Default branch', branch || (hasGit ? run('git', ['symbolic-ref', '--short', 'refs/remotes/origin/HEAD']).out.replace(/^origin\//, '') : ''));
  set('Spec', here('docs/spec.md', 'SPEC.md', 'docs/specs'));
  set('Glossary', here('docs/glossary.md', 'GLOSSARY.md', 'CONTEXT.md'));
  set('Decision records', here('decisions.md', 'docs/decisions.md', 'docs/adr', 'docs/decisions'));
  set('Docs paths', ['README.md', 'CHANGELOG.md'].filter((f) => here(f)).join(', '));
  set('Checks folder', here('checks') ? 'checks/' : '');
  set('Kind', repo?.hasIssuesEnabled ? 'GitHub issues' : here('docs/tickets') ? 'committed files in `docs/tickets/`' : '');

  const pkg = readJson(path.join(project, 'package.json'));
  if (pkg) {
    const pm = here('pnpm-lock.yaml') ? 'pnpm' : here('yarn.lock') ? 'yarn' : here('bun.lock', 'bun.lockb') ? 'bun' : 'npm';
    const script = (...names) => { const n = names.find((x) => pkg.scripts?.[x]); return n ? `${pm} run ${n}` : ''; };
    cmd('Install', { pnpm: 'pnpm install --frozen-lockfile', yarn: 'yarn install --frozen-lockfile', bun: 'bun install', npm: here('package-lock.json') ? 'npm ci' : 'npm install' }[pm]);
    cmd('Type check', script('typecheck', 'type-check', 'check-types', 'tsc'));
    cmd('Lint', script('lint'));
    cmd('Unit tests', script('test'));
    // Only a project with one test script, and no placeholder, names a single-file command.
    const testScripts = Object.keys(pkg.scripts || {}).filter((n) => /^(test|e2e)([:_.-]|$)/.test(n));
    const placeholder = String(pkg.scripts?.test || '').includes('no test specified');
    if (testScripts.length === 1 && testScripts[0] === 'test' && !placeholder) {
      const note = 'from the one test script. Confirm it';
      const runTest = pm === 'npm' ? 'npm run test --' : `${pm} run test`;
      cmd('One test file', `${runTest} <file>`, note);
      cmd('Full suite', `${pm} run test`, note);
    }
    cmd('Run the app', script('dev', 'start'));
    cmd('Build', script('build'));
  } else if (here('Cargo.toml')) {
    cmd('Type check', 'cargo check'); cmd('Lint', 'cargo clippy'); cmd('Unit tests', 'cargo test'); cmd('Build', 'cargo build');
    const note = 'from the default test command. Confirm it';
    cmd('One test file', 'cargo test <test name>', note); cmd('Full suite', 'cargo test', note);
  } else if (here('go.mod')) {
    cmd('Type check', 'go vet ./...'); cmd('Unit tests', 'go test ./...'); cmd('Build', 'go build ./...');
    const note = 'from the default test command. Confirm it';
    cmd('One test file', 'go test <package folder of the file>', note); cmd('Full suite', 'go test ./...', note);
  }

  // One allowed method is the answer. With several, look at how the last PRs landed.
  const allowed = [['squash', repo?.squashMergeAllowed], ['merge', repo?.mergeCommitAllowed], ['rebase', repo?.rebaseMergeAllowed]].filter((m) => m[1]).map((m) => m[0]);
  if (allowed.length === 1) set('Merge method', allowed[0]);
  else if (branch) {
    const log = run('git', ['log', '-40', '--first-parent', '--format=%P|%s', `origin/${branch}`]);
    const lines = (log.ok ? log.out : '').split('\n').filter(Boolean).map((l) => l.split('|'));
    const merges = lines.filter(([parents, subject]) => parents.includes(' ') && /^Merge pull request #/.test(subject || '')).length;
    const squashes = lines.filter(([parents, subject]) => !parents.includes(' ') && /\(#\d+\)$/.test(subject || '')).length;
    if (merges !== squashes && (merges || squashes)) {
      const seen = merges > squashes ? 'merge' : 'squash';
      set('Merge method', `${seen} (how the last PRs landed${allowed.length ? `; the repository also allows ${allowed.filter((a) => a !== seen).join(' and ')}` : ''}. Confirm it)`);
    }
  }
  set('Mode', 'pilot. Leave it as pilot until one ticket has gone the whole way. Only the owner changes this line');
  return text;
}

// ---- the context trim ---------------------------------------------------------
// ---- hot files ----------------------------------------------------------------
// The files most changes edit: threads that run at once meet there. One change
// is one commit on the current branch's own line, so a merged PR counts once.
// It reads the history and proposes; it changes no code.
function hotFiles(top) {
  const log = run('git', ['-c', 'core.quotePath=false', 'log', '--first-parent', '--diff-merges=first-parent', '--no-renames', '--name-only', '--format=%x01', '-n', '200'], { cwd: top });
  const changes = log.out.split('\x01').map((c) => c.split('\n').filter(Boolean)).filter((c) => c.length);
  if (!log.ok || changes.length < 10) {
    return add('Project', 'Hot files', 'optional', 'unknown', log.ok ? `only ${changes.length} changes in the history: too few to tell` : 'the history could not be read',
      'Run this again once the project has ten changes in its full history');
  }
  const count = new Map();
  for (const file of changes.flat()) count.set(file, (count.get(file) || 0) + 1);
  // Hot: in a fifth of the changes or more. A file git no longer tracks, or
  // already merges by keeping both sides, is no longer a place to collide.
  // Git is asked about the most changed first, and no more once five are found:
  // one bulk commit can put hundreds of files over the line.
  const over = [...count].filter(([, n]) => n * 5 >= changes.length).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const live = (file) => run('git', ['--literal-pathspecs', 'ls-files', '--error-unmatch', '--', file], { cwd: top }).ok
    && !run('git', ['check-attr', 'merge', '--', file], { cwd: top }).out.endsWith(': union');
  const hot = [];
  for (const entry of over) if (hot.length < 5 && live(entry[0])) hot.push(entry);
  if (!hot.length) return add('Project', 'Hot files', 'optional', 'ok', `no file is in a fifth of the last ${changes.length} changes`);
  for (const [file, n] of hot) {
    add('Project', `Hot file \`${text(file)}\``, 'optional', 'missing', `changed by ${n} of the last ${changes.length} changes`,
      `${hotFix(top, file)}. Setup changes no code: "Hot files" in harness/skills/factory-setup/project.md`);
  }
}

// The start of a file only: a hot file may be a large bundle.
function firstBytes(file, size) {
  let fd;
  try {
    fd = fs.openSync(file, 'r');
    const buffer = Buffer.alloc(size);
    return buffer.toString('utf8', 0, fs.readSync(fd, buffer, 0, size, 0));
  } catch { return ''; } finally { if (fd !== undefined) fs.closeSync(fd); }
}

// The usual fix for each kind of hot file, told by its name or its first lines.
function hotFix(top, file) {
  const name = file.toLowerCase();
  // A mark a generator leaves: its tag, its warning, or a comment saying so.
  const marked = () => { const head = firstBytes(path.join(top, file), 1000); return /@generated|DO NOT EDIT/.test(head) || /^\s*(<!--|\/\/|\/\*|#)\s*generated by /im.test(head); };
  if (/(^|\/)(package-lock\.json|pnpm-lock\.yaml|yarn\.lock|bun\.lockb?|cargo\.lock|go\.sum|poetry\.lock|uv\.lock|gemfile\.lock|composer\.lock)$/.test(name)) return 'A lockfile stays committed: after a conflict, run the install again instead of merging it by hand';
  if (/(^|\/)(dist|build|generated|__generated__)\/|\.(min|generated)\./.test(name) || marked()) return 'A generated file is not committed: build it where it is used';
  if (/(^|\/)(changelog|changes|history|news)(\.\w+)?$|(^|\/)decisions\.md$/.test(name)) return 'Mark an append-only file `merge=union` in `.gitattributes`, so git keeps both sides';
  if (/schema/.test(name)) return 'A schema change is one new migration file, never an edit to a shared one';
  if (/(^|\/)(locales?|i18n|translations?|lang)\/|\.(po|arb|strings)$/.test(name)) return 'Split the translations by domain, one file each, found by folder';
  if (/(^|\/)(index|mod|__init__|routes?|router|urls|commands?|registry|container|providers?|exports)\.\w+$/.test(name)) return 'A central list becomes discovery by file name or folder';
  return 'If each change adds an entry here, make it discovery by file name or folder; if not, split the file by domain';
}

// ---- the project's own files (--init) -----------------------------------------
// The models come from the harness's report and the rows from the owner's
// choices: no model is named in this repository. The preview and the write
// build the same text, so the table shown is the table written.
function topFolder() {
  const r = run('git', ['rev-parse', '--show-toplevel']);
  return r.ok ? r.out : project;
}
function decisionRecord(top) {
  return ['decisions.md', 'docs/decisions', 'docs/adr'].find((p) => fs.existsSync(path.join(top, p)));
}

// A name that may stand in a table cell.
function cellWord(v) { return typeof v === 'string' && /^[\w./:@[\]-]+$/.test(v); }

// What can run a worker now, from the harness's report: provider -> model ->
// its reasoning levels, and how many models the report did not name.
function readReport(file) {
  const data = readJson(path.resolve(file));
  if (!Array.isArray(data?.providers)) usage(`--report ${file}: not JSON with a "providers" list`);
  const can = new Map();
  const unnamed = new Map();
  const words = ['low', 'medium', 'high', 'xhigh', 'max'];
  for (const p of data.providers) {
    if (p?.canRunChildTask !== true || !cellWord(p.providerInstanceId)) continue;
    const models = can.get(p.providerInstanceId) || new Map();
    for (const m of p.models || []) {
      if (!cellWord(m?.id)) continue;
      const option = (m.options || []).find((o) => /effort|reasoning|thought|thinking/i.test(o?.id) && (o.values || []).some((v) => words.includes(v)));
      models.set(m.id, words.filter((w) => option?.values.includes(w)));
    }
    can.set(p.providerInstanceId, models);
    if (p.omittedModels > 0) unnamed.set(p.providerInstanceId, p.omittedModels);
  }
  return { can, unnamed };
}

// The modes of "Modes" in project.md, and the values of each switch.
function switchPolicy() {
  const page = (...p) => readText(path.join(ROOT, ...p));
  const bare = (s) => s.replace(/`/g, '');
  const modes = tableUnder(page('harness', 'skills', 'factory-setup', 'project.md'), 'Modes')
    .map(({ Mode, For, ...values }) => ({ name: Mode, values: Object.fromEntries(Object.entries(values).map(([k, v]) => [k, bare(v)])) }));
  const values = new Map(tableUnder(page('skills', 'policy', 'switches.md'), 'Switches')
    .map((r) => [r.Switch, [...r['Values, most careful first'].matchAll(/`([^`]+)`/g)].map((m) => m[1])]));
  return { modes, values };
}

function readChoices(file, report, seats) {
  if (!file) return {};
  const choices = readJson(path.resolve(file));
  const bad = (why) => usage(`--choices: ${why}`);
  const object = (v) => v && typeof v === 'object' && !Array.isArray(v);
  if (!object(choices)) bad(`${file} is not a JSON object`);
  const only = (o, keys, where) => Object.keys(o).forEach((k) => keys.includes(k) || bad(`unknown key "${k}"${where}`));
  only(choices, ['models', 'councils', 'mode', 'switches', 'commit', 'agents', 'skip', 'leaveOut'], '');
  // leaveOut: models whose quick check failed. No row copied with --from may bring one back.
  if (choices.leaveOut !== undefined && !Array.isArray(choices.leaveOut)) bad('leaveOut must be a list of { provider, model }');
  for (const row of choices.leaveOut || []) {
    if (!object(row)) bad('leaveOut must be a list of { provider, model }');
    only(row, ['provider', 'model'], ' in a row of leaveOut');
    if (![row.provider, row.model].every((v) => typeof v === 'string' && v)) bad('each row of leaveOut needs a provider and a model');
    const kept = [...(choices.models || []), ...(choices.councils || [])].some((r) => r.provider === row.provider && r.model === row.model);
    if (kept) bad(`${text(row.provider)} ${text(row.model)} is in leaveOut and in a row: leave it in one place`);
  }
  for (const [list, keys] of [['models', ['seat']], ['councils', []]]) {
    for (const row of choices[list] || []) {
      only(row, [...keys, 'provider', 'model', 'default', 'highest'], ` in a row of ${list}`);
      if (list === 'models' && !seats.includes(row.seat)) bad(`no seat "${row.seat}": the seats are ${seats.join(', ')}`);
      if (!report) bad('a model row needs --report, so it is checked against what can run');
      const levels = report.can.get(row.provider)?.get(row.model);
      const name = `${text(row.provider)} ${text(row.model)}`;
      if (!levels) bad(`${name} cannot run now, or the report does not name it`);
      const [from, to] = [row.default || '', row.highest || ''];
      if (!levels.length && (from || to)) bad(`${name} has no reasoning levels: leave default and highest out`);
      if (levels.length && !(levels.includes(from) && levels.includes(to))) bad(`${name}: default and highest must each be one of ${levels.join(', ')}`);
      if (levels.indexOf(from) > levels.indexOf(to)) bad(`${name}: the default is above the highest`);
    }
  }
  only(choices.agents || {}, ['project', 'check', 'never'], ' in agents');
  (choices.skip || []).forEach((f) => ['.factory', 'AGENTS.md', 'decisions.md'].includes(f) || bad(`nothing to skip is called "${f}"`));
  return choices;
}

// The template with its three tables filled. Its comments stay.
function settingsText(choices) {
  const template = readText(path.join(ROOT, 'templates', 'dot-factory.md'));
  const { modes, values } = switchPolicy();
  const mode = choices.mode ? modes.find((m) => m.name.toLowerCase() === String(choices.mode).toLowerCase()) : modes[0];
  if (!mode) usage(`--choices: no mode "${choices.mode}": the modes are ${modes.map((m) => m.name).join(', ')}`);
  const switches = Object.fromEntries(tableUnder(template, 'Switches').map((r) => [r.Switch, r.Value]));
  Object.assign(switches, mode.values);
  for (const [name, value] of Object.entries(choices.switches || {})) {
    if (!(name in switches)) usage(`--choices: no switch "${name}"`);
    const ok = name === 'Protected branches' ? plain(String(value).replace(/,/g, ' '))
      : name === 'Threads at most' ? /^([1-9]\d*|fleet)$/.test(value) : values.get(name)?.includes(value);
    if (!ok) usage(`--choices: "${value}" is not a value of ${name}`);
    switches[name] = String(value);
  }
  const line = (cells) => `|${cells.map((c) => (c ? ` ${c} ` : ' ')).join('|')}|`;
  const fill = (md, heading, rows) => md.replace(new RegExp(`(\\n## ${heading}\\n[\\s\\S]*?\\n\\|---[^\\n]*\\n)(?:\\|[^\\n]*\\n)+`), (_, head) => `${head}${rows.map(line).join('\n')}\n`);
  const cells = (r) => [r.provider, r.model, r.default, r.highest];
  const models = tableUnder(template, 'Models').flatMap(({ Seat }) => {
    const mine = (choices.models || []).filter((r) => r.seat === Seat);
    return mine.length ? mine.map((r) => [Seat, ...cells(r)]) : [[Seat, '', '', '', '']];
  });
  let out = fill(template, 'Models', models);
  if (choices.councils?.length) out = fill(out, 'Councils', choices.councils.map(cells));
  out = fill(out, 'Switches', Object.entries(switches));
  // The notes go under "## Notes", after the template's comment, which is the last thing in the file.
  return choices.notes ? `${out.replace(/\n*$/, '\n')}\n${choices.notes}\n` : out;
}

// --from <file>: the model rows and notes of another project's .factory that
// can run now. Returns the choices with them merged in, and the line that says
// what was copied. A row the owner typed in --choices for a seat wins over the
// copied rows for that seat; the same holds for councils.
function copyFrom(file, report, seats, choices) {
  const md = readText(path.resolve(file));
  if (md === null) usage(`--from ${file}: the file cannot be read`);
  const clean = md.replace(/<!--[\s\S]*?-->/g, '');
  let seatRows;
  let poolRows;
  try {
    seatRows = seats.flatMap((seat) => modelRows(clean, seat).map((r) => ({ ...r, seat })));
    poolRows = modelRows(clean, null);
  } catch (e) {
    usage(`--from ${file}: ${e.message}`);
  }
  // A row that cannot run now is dropped. One with reasoning levels the model no longer offers is dropped too,
  // unless the model has no levels at all: then it is copied without its reasoning cells.
  const left = (r) => (choices.leaveOut || []).some((x) => x.provider === r.provider && x.model === r.model);
  const copy = (where, r) => {
    const name = `${where} ${text(r.provider)} ${text(r.model)}`;
    if (left(r)) { console.log(`Not copied from ${file}: ${name}: its quick check failed.`); return null; }
    const levels = report.can.get(r.provider)?.get(r.model);
    if (!levels) { console.log(`Not copied from ${file}: ${name}: it cannot run now.`); return null; }
    if ([r.usual, r.highest].some((v) => v && !levels.includes(v))) {
      if (levels.length) { console.log(`Not copied from ${file}: ${name}: its reasoning level is not one it offers now.`); return null; }
      return { provider: r.provider, model: r.model, default: '', highest: '' };
    }
    return { provider: r.provider, model: r.model, default: r.usual, highest: r.highest };
  };
  const modelsOut = seatRows.flatMap((r) => { const c = copy(r.seat, r); return c ? [{ seat: r.seat, ...c }] : []; });
  const councilsOut = poolRows.flatMap((r) => { const c = copy('council pool', r); return c ? [c] : []; });
  // The notes: the text under "## Notes" up to the next "## " heading.
  const lines = clean.split('\n');
  const at = lines.findIndex((l) => /^## Notes\s*$/.test(l));
  let notes = '';
  if (at >= 0) {
    const rest = lines.slice(at + 1);
    const end = rest.findIndex((l) => l.startsWith('## '));
    notes = (end < 0 ? rest : rest.slice(0, end)).join('\n').trim();
  }
  const merged = {
    ...choices,
    models: seats.flatMap((seat) => {
      const mine = (choices.models || []).filter((r) => r.seat === seat);
      return mine.length ? mine : modelsOut.filter((r) => r.seat === seat);
    }),
    councils: choices.councils?.length ? choices.councils : councilsOut,
    notes,
  };
  const noteLines = notes ? notes.split('\n').length : 0;
  return {
    choices: merged,
    line: `Copied from ${file}: ${modelsOut.length} model rows, ${councilsOut.length} council rows, ${noteLines} lines of notes.`,
  };
}

// What an existing .factory lacks, and its rows that cannot run now.
function settingsGaps(md, report) {
  const template = readText(path.join(ROOT, 'templates', 'dot-factory.md'));
  const out = ['Models', 'Councils', 'Switches', 'Notes'].filter((h) => !md.split('\n').includes(`## ${h}`)).map((h) => `no "## ${h}" section`);
  // Model rows are read only by the shared reader: a bad row is a gap with its message.
  const read = (seat) => {
    try { return modelRows(md, seat); } catch (e) { out.push(e.message); return null; }
  };
  const seats = [];
  for (const { Seat } of tableUnder(template, 'Models')) {
    const rows = read(Seat);
    if (rows?.length === 0) out.push(`no model for the ${Seat} seat`);
    seats.push(...(rows || []).map((r) => [`${Seat} seat`, r]));
  }
  const pool = read(null);
  if (pool?.length === 0) out.push('no council pool');
  const have = tableUnder(md, 'Switches').map((r) => r.Switch);
  for (const { Switch, Value } of tableUnder(template, 'Switches')) if (!have.includes(Switch)) out.push(`no row "${Switch}": it takes its default, ${Value}`);
  if (!report) return [...out, 'models not checked: give --report'];
  const rows = [...seats, ...(pool || []).map((r) => ['council pool', r])];
  for (const [where, r] of rows) {
    if (report.can.get(r.provider)?.has(r.model)) continue;
    const name = `${where}: ${text(r.provider)} ${text(r.model)}`;
    out.push(report.unnamed.has(r.provider) ? `${name} is not named in the report: search for it before you call it gone` : `${name} cannot run now: propose a replacement`);
  }
  return out;
}

function reportLines(report, choices, seats) {
  console.log('\nModels that can run now:\n\n| Provider | Model | Reasoning levels |\n|---|---|---|');
  for (const [provider, models] of report.can) for (const [model, levels] of models) console.log(`| ${provider} | ${model} | ${levels.join(', ') || 'none'} |`);
  for (const [provider, n] of report.unnamed) console.log(`Not complete: ${provider} has ${n} more that the report does not name.`);
  if (!choices.models?.length) return;
  const first = seats.flatMap((s) => { const r = choices.models.find((x) => x.seat === s); return r ? [[s, r.model]] : []; });
  const count = new Set([...report.can.values()].flatMap((m) => [...m.keys()])).size;
  for (const model of uniq(first.map(([, m]) => m))) {
    const share = first.filter(([, m]) => m === model).map(([s]) => s);
    if (share.length < 2) continue;
    console.log(count < seats.length ? `Only ${count} model${count === 1 ? '' : 's'} can run, so the ${share.join(' and ')} seats share ${model}.`
      : `The ${share.join(' and ')} seats share ${model}, though ${count} models can run. Recommend a different one for each, unless the owner chose this.`);
  }
  const without = [...report.can.keys()].filter((p) => report.can.get(p).size && !(choices.councils || []).some((r) => r.provider === p));
  if (without.length) console.log(`No council row for: ${without.join(', ')}.`);
}

function init() {
  const top = topFolder();
  const main = mainCheckout(project);
  const seats = tableUnder(readText(path.join(ROOT, 'templates', 'dot-factory.md')), 'Models').map((r) => r.Seat);
  const report = args.report ? readReport(args.report) : null;
  let choices = readChoices(args.choices, report, seats);
  const skip = new Set(choices.skip || []);
  console.log(`Project files for ${posix(top)}. ${args.apply ? 'Writing.' : 'Nothing is written without --apply.'}`);
  if (main && path.resolve(main) !== path.resolve(top)) console.log(`This is a worktree. .factory and its ignore line go to the main checkout, ${posix(main)}: that copy is the one that counts. AGENTS.md, decisions.md and .gitattributes go to this worktree, ${posix(top)}, on its branch.`);
  // --from is read only when there is no .factory yet: an existing one is never changed.
  let copied = null;
  if (args.from && main && fs.lstatSync(path.join(main, '.factory'), { throwIfNoEntry: false })) console.log('--from not used: .factory exists');
  else if (args.from) { copied = copyFrom(args.from, report, seats, choices); choices = copied.choices; }
  if (report) reportLines(report, choices, seats);
  if (copied) console.log(copied.line);

  // Each write: { root, file, show, append }.
  const writes = [];
  const create = (root, name, textOut) => writes.push({ root, name, textOut });
  const append = (root, name, line) => writes.push({ root, name, textOut: line, append: true });
  const note = (name, why) => console.log(`\n${name}: ${why}`);
  const there = (p) => fs.lstatSync(p, { throwIfNoEntry: false });

  const settings = main && there(path.join(main, '.factory'));
  const inGit = main && run('git', ['rev-parse', '--git-dir'], { cwd: main }).ok;
  if (!main) note('.factory', 'not written: this repository has no main checkout');
  else if (settings?.isDirectory()) note('.factory', 'not written: the old state folder holds the name. Run --move-state first');
  else if (settings) {
    note('.factory', 'exists, kept as it is. Only the owner edits it.');
    for (const gap of settingsGaps(readSettings(main).text || '', report)) console.log(`  - ${gap}`);
    if (args.choices) console.log(`  Rows from your choices, for the owner to paste:\n\n${settingsText(choices).replace(/<!--[\s\S]*?-->\n*/g, '')}`);
  } else if (skip.has('.factory')) note('.factory', 'skipped');
  else create(main, '.factory', settingsText(choices));
  // The ignore line, for a new file and for one that is there but loose.
  const keptLocal = settings ? settings.isFile() && !committedSettings(main) : writes.some((w) => w.name === '.factory');
  if (inGit && keptLocal && !choices.commit && !ignoredByProject(main, '.factory')) append(main, ignoreName(main, ignoreFile(main)), '.factory');

  const agents = choices.agents || {};
  const fact = (v) => String(v || 'not set').replace(/\s+/g, ' ').trim();
  if (there(path.join(top, 'AGENTS.md'))) note('AGENTS.md', 'exists, kept as it is');
  else if (skip.has('AGENTS.md')) note('AGENTS.md', 'skipped');
  else create(top, 'AGENTS.md', readText(path.join(ROOT, 'templates', 'agents.md')).replace(/<(project|check|never)>/g, (_, k) => fact(agents[k])));

  const record = decisionRecord(top);
  const union = 'decisions.md merge=union';
  if (record && record !== 'decisions.md') note('decisions.md', `not written: ${record} holds the records, and stays as it is`);
  else if (skip.has('decisions.md')) note('decisions.md', 'skipped');
  else {
    if (record) note('decisions.md', 'exists, kept as it is');
    else create(top, 'decisions.md', readText(path.join(ROOT, 'templates', 'decision.md')));
    if (!(readText(path.join(top, '.gitattributes')) || '').split('\n').includes(union)) append(top, '.gitattributes', union);
  }

  let failed = 0;
  for (const w of writes) {
    const full = path.join(w.root, w.name);
    if (!mayWriteTo(full, w.root)) { note(w.name, 'not written: it is a link, or lies outside the project or in a user-level folder'); failed++; continue; }
    note(w.name, w.append ? `add the line \`${w.textOut}\`` : `new\n\n\`\`\`\`markdown\n${w.textOut}\`\`\`\``);
    if (!args.apply) continue;
    if (w.append) appendLines(full, [w.textOut]);
    else fs.writeFileSync(full, w.textOut, { flag: 'wx' });
    if (w.append && w.textOut === '.factory' && !ignoredByProject(w.root, '.factory')) { note(w.name, 'git still does not ignore .factory. Fix that file by hand'); failed++; }
  }
  if (!writes.length) console.log('\nNothing to write.');
  return failed ? 1 : 0;
}

// What each provider's page says to turn off, set in the project's own files.
// A value the project already has stays. docs/agents/context-trim.json records
// every item offered, so one the owner removed or kept is not added again.
function trimRecord() { return path.join(project, 'docs', 'agents', 'context-trim.json'); }

// A write may only land inside the project, never through a link that leads out
// of it, and never in an agent's user-level folder.
function mayWriteTo(file, root = project) {
  const real = (p) => (fs.existsSync(p) ? fs.realpathSync(p) : path.join(real(path.dirname(p)), path.basename(p)));
  const under = (child, dir) => child === dir || child.startsWith(dir + path.sep);
  let isLink = false;
  try { isLink = fs.lstatSync(file).isSymbolicLink(); } catch { /* not there */ }
  const at = real(file);
  const home = [process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude'), process.env.CODEX_HOME || path.join(os.homedir(), '.codex')];
  return !isLink && under(at, real(root)) && !home.some((d) => under(at, real(d)));
}

// The index just inside the JSON object or array that `keys` leads to. The text
// is known to parse.
function jsonOpening(textIn, keys) {
  let i = 0;
  const space = () => { while (/\s/.test(textIn[i])) i++; };
  const str = () => { const from = i++; while (textIn[i] !== '"') i += textIn[i] === '\\' ? 2 : 1; return JSON.parse(textIn.slice(from, ++i)); };
  const skip = () => {
    let depth = 0;
    do {
      if (textIn[i] === '"') { str(); continue; }
      if ('{['.includes(textIn[i])) depth++;
      else if ('}]'.includes(textIn[i])) depth--;
      i++;
    } while (depth > 0 || (i < textIn.length && !',}]'.includes(textIn[i])));
  };
  space();
  for (const key of keys) {
    i++;
    for (;;) {
      space();
      const name = str();
      space(); i++; space();
      if (name === key) break;
      skip(); space(); i++;
    }
  }
  return i + 1;
}

// Adds entries at the top of an object or array, so no line already there changes.
function jsonInsert(textIn, keys, entries) {
  const at = jsonOpening(textIn, keys);
  const empty = /^\s*[}\]]/.test(textIn.slice(at));
  const pad = '  '.repeat(keys.length + 1);
  return `${textIn.slice(0, at)}\n${entries.map((e) => pad + e).join(',\n')}${empty ? `\n${pad.slice(2)}` : ','}${textIn.slice(at)}`;
}

function tomlAdd(textIn, items) {
  let out = textIn;
  const tables = new Map();
  for (const { id, value } of items) {
    const dot = id.lastIndexOf('.');
    const table = dot < 0 ? '' : id.slice(0, dot);
    tables.set(table, [...(tables.get(table) || []), `${id.slice(dot + 1)} = ${value}`]);
  }
  for (const [table, lines] of tables) {
    const rows = out.split('\n');
    const { headers } = readToml(out);
    if (table && headers.has(table)) rows.splice(headers.get(table) + 1, 0, ...lines);
    else if (table) { out = `${out.replace(/\n*$/, '')}${out.trim() ? '\n\n' : ''}[${table}]\n${lines.join('\n')}\n`; continue; }
    // A key outside any table goes before the first one, or it would join it.
    else if (headers.size) rows.splice(Math.min(...headers.values()), 0, ...lines, '');
    else { out = `${out.replace(/\n*$/, '')}${out.trim() ? '\n' : ''}${lines.join('\n')}\n`; continue; }
    out = rows.join('\n');
  }
  return out;
}

// One definition file per seat that runs as a subagent, from templates/seats/.
// The file names no model or reasoning: the lead passes both from .factory when it starts the seat.
// Only for a provider whose page shows a subagent was started by that name.
function seatFiles(provider, offered) {
  if (provider !== 'claude') return [];
  return ['junior', 'review-voice'].map((seat) => {
    const id = `seat:${seat}`;
    const file = `.claude/agents/${seat}.md`;
    const full = path.join(project, file);
    // A link is never written, a dangling one included: the owner's link stays as it is.
    let isLink = false;
    try { isLink = fs.lstatSync(full).isSymbolicLink(); } catch { /* not there */ }
    if (isLink) return { id, seat, file, note: 'a link, left as it is', open: true };
    if (fs.existsSync(full)) return { id, seat, file, note: 'already there' };
    if (offered.includes(id)) return { id, seat, file, note: 'not written: you removed it' };
    const source = readText(path.join(ROOT, 'templates', 'seats', `${seat}.md`));
    const [, head, body] = source.match(/^---\n([\s\S]*?)\n---\n\n?([\s\S]*)$/);
    const field = (name) => head.match(new RegExp(`^${name}: (.*)$`, 'm'))[1];
    const textOut = ['---', `name: ${seat}`, `description: ${field('description')}`, `tools: ${field('tools')}`, '---', '', body].join('\n');
    return { id, seat, file, text: textOut, note: 'new; the lead passes the model and reasoning from .factory' };
  });
}

// What a run would do for one provider. Writes nothing.
function trimPlan(provider, keep = []) {
  const page = readPage(provider);
  if (!page.file) return { page, add: [], seats: [], none: page.none };
  const full = path.join(project, page.file);
  const old = readText(full);
  const offered = readJson(trimRecord())?.[provider] || [];
  let have = () => null;
  if (old?.trim() && page.kind === 'json') {
    const data = readJson(full);
    const deny = data?.permissions?.deny;
    const object = (v) => v && typeof v === 'object' && !Array.isArray(v);
    if (!object(data) || (data.permissions !== undefined && !object(data.permissions)) || (deny !== undefined && !Array.isArray(deny))) {
      return { page, add: [], seats: [], problem: `${page.file} is not the JSON a settings file holds: fix it by hand` };
    }
    have = (item) => (item.deny ? (deny || []).includes(item.id) || null : item.id in data ? JSON.stringify(data[item.id]) : null);
  } else if (old?.trim()) {
    const { keys } = readToml(old);
    // A table written inline, or as one value, is the project's own too.
    have = (item) => {
      const parts = item.id.split('.');
      return parts.map((_, i) => keys.get(parts.slice(0, i + 1).join('.'))).find((v) => v !== undefined) ?? null;
    };
  }
  const plan = { page, full, old, offered, add: [], there: [], theirs: [], left: [], held: [], seats: seatFiles(provider, offered) };
  // The factory may be a Codex plugin here: its `plugins._default` line would turn its skills off.
  const factoryPlugin = provider === 'codex' ? codexPluginState() : null;
  const held = factoryPlugin === 'on' || factoryPlugin === 'unclear';
  for (const item of page.items) {
    const value = have(item);
    if (held && item.id.startsWith('plugins._default')) plan.held.push({ ...item, state: factoryPlugin });
    else if (value !== null) (item.deny || value === JSON.stringify(item.value) || value === item.value ? plan.there : plan.theirs).push(item);
    else if (offered.includes(item.id) || keep.includes(item.id)) plan.left.push(item);
    else plan.add.push(item);
  }
  return plan;
}

function trimmed({ page, old, add }) {
  if (!old?.trim()) {
    if (page.kind === 'toml') return tomlAdd('', add);
    const data = Object.fromEntries(add.filter((i) => !i.deny).map((i) => [i.id, i.value]));
    const deny = add.filter((i) => i.deny).map((i) => i.id);
    return `${JSON.stringify(deny.length ? { ...data, permissions: { deny } } : data, null, 2)}\n`;
  }
  if (page.kind === 'toml') return tomlAdd(old, add);
  const data = JSON.parse(old);
  let out = old;
  const top = add.filter((i) => !i.deny).map((i) => `${JSON.stringify(i.id)}: ${JSON.stringify(i.value)}`);
  const deny = add.filter((i) => i.deny).map((i) => JSON.stringify(i.id));
  if (deny.length && data.permissions?.deny) out = jsonInsert(out, ['permissions', 'deny'], deny);
  else if (deny.length && data.permissions) out = jsonInsert(out, ['permissions'], [`"deny": [${deny.join(', ')}]`]);
  else if (deny.length) top.push(`"permissions": { "deny": [${deny.join(', ')}] }`);
  return top.length ? jsonInsert(out, [], top) : out;
}

function trim(keep) {
  const providers = args.provider ? [args.provider] : Object.keys(PROVIDERS).filter((p) => p === 'antigravity' || !readPage(p).file || HAS(p));
  const known = providers.flatMap((p) => [...readPage(p).items.map((i) => i.id), ...seatFiles(p, []).map((x) => x.id)]);
  const odd = keep.find((k) => !known.includes(k));
  if (odd) usage(`--keep ${odd}: no list has that item`);
  console.log(`Context trim for ${posix(project)}. ${args.apply ? 'Writing.' : 'Nothing is written without --apply.'}`);
  const record = readJson(trimRecord()) || {};
  if (fs.existsSync(trimRecord()) && !readJson(trimRecord())) usage('docs/agents/context-trim.json cannot be read as JSON: fix it first');
  const before = JSON.stringify(record);
  const write = (full, textOut) => { fs.mkdirSync(path.dirname(full), { recursive: true }); fs.writeFileSync(full, textOut); };
  const shownItem = (i, kind) => (i.deny ? `deny ${i.id}` : `${i.id} = ${kind === 'toml' ? i.value : JSON.stringify(i.value)}`);
  for (const provider of providers) {
    const plan = trimPlan(provider, keep);
    console.log(`\n${PROVIDERS[provider].name}`);
    if (plan.none) { console.log(`  ${plan.none}`); continue; }
    if (plan.problem) { console.log(`  ${plan.problem}`); continue; }
    // Only the seat files this run writes are checked: a link left as it is is no write.
    const seats = plan.seats.filter((x) => x.text && !keep.includes(x.id));
    const targets = [plan.full, ...seats.map((x) => path.join(project, x.file)), trimRecord()];
    if (!targets.every((f) => mayWriteTo(f))) { console.log('  nothing written: a file here is a link, or lies outside the project or in a user-level folder'); continue; }
    console.log(`  ${plan.page.file}: ${plan.add.length ? '' : 'nothing to add'}`);
    for (const i of plan.add) console.log(`    add ${shownItem(i, plan.page.kind)}`);
    for (const i of plan.theirs) console.log(`    kept your value of ${i.id}`);
    for (const i of plan.left) console.log(`    left on: ${i.id}`);
    for (const i of plan.held) console.log(`    left out ${i.id}: the factory may be installed as a Codex plugin here (\`codex plugin list\` says ${i.state}), and this line would turn its skills off`);
    for (const x of plan.seats) console.log(`  ${x.file}: ${keep.includes(x.id) ? 'not written: kept off' : x.note}`);
    if (plan.page.owner) console.log(`  Only you can set these; setup never writes them:\n    ${plan.page.owner.replace(/\n/g, '\n    ')}`);
    if (!args.apply) continue;
    // Line endings stay as the file had them.
    const crlf = plan.add.length && fs.existsSync(plan.full) && fs.readFileSync(plan.full, 'utf8').includes('\r\n');
    if (plan.add.length) write(plan.full, crlf ? trimmed(plan).replace(/\n/g, '\r\n') : trimmed(plan));
    for (const x of seats) write(path.join(project, x.file), x.text);
    record[provider] = uniq([...plan.offered, ...[...plan.add, ...plan.there, ...plan.theirs, ...plan.left].map((i) => i.id),
      ...plan.seats.filter((x) => !x.open).map((x) => x.id)]).sort();
  }
  if (args.apply && JSON.stringify(record) !== before) {
    write(trimRecord(), `${JSON.stringify(record, null, 2)}\n`);
    console.log('\nWrote docs/agents/context-trim.json: what was offered, so a removed item stays removed.');
  }
}

// ---- output -----------------------------------------------------------------
const failed = rows.filter((r) => r.need === 'required' && r.state === 'missing');
if (args.json) console.log(JSON.stringify({ project: posix(project), repository: slug || null, rows }, null, 2));
else {
  const cell = (s) => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
  console.log(`Setup check for ${posix(project)}${slug ? ` (${slug})` : ''}\n`);
  console.log('| Section | Check | Need | State | Found | Fix |\n|---|---|---|---|---|---|');
  for (const r of rows) console.log(`| ${r.section} | ${cell(r.check)} | ${r.need} | ${r.state} | ${cell(r.found)} | ${cell(r.fix)} |`);
  const n = (state) => rows.filter((r) => r.state === state).length;
  console.log(`\n${n('ok')} ok, ${n('missing')} missing (${failed.length} required), ${n('unknown')} unknown.`);
  console.log(failed.length ? 'A required line is missing. Fix it, then run this again.' : 'Nothing required is missing.');
}
process.exit(failed.length ? 1 : 0);
