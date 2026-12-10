#!/usr/bin/env node
// Makes the skills visible to an agent by linking (or copying) each skill
// folder into a skills directory you name. It never picks a directory itself.
//
//   node scripts/install.mjs --project <project dir> [--harness] [--copy] [--dry-run]
//   node scripts/install.mjs --target <skills dir>   [--harness] [--copy] [--dry-run]
//   node scripts/install.mjs (--project <dir> | --target <dir>) --remove
//
// --harness also installs the optional harness add-on (harness/skills/). The
// core runs without it. --remove takes out both.
//
// --owner "<name>" records the name chat may use for the owner, as the
// `owner:` line of local.md (skills/principles/roles.md). A later run without
// it keeps the line.
//
// --project covers every agent in one project: it installs into
// <project>/.claude/skills (the only folder Claude Code reads) and
// <project>/.agents/skills (read by Codex, Cursor, Antigravity, Gemini CLI,
// Copilot, OpenCode and Windsurf). --target names one skills folder yourself.
//
// Examples of a target: <project>/.claude/skills (one project only),
// ~/.claude/skills, ~/.agents/skills, ~/.cursor/skills.
//
// --project also puts the two seat files (.claude/agents/ in this repository)
// into <project>/.claude/agents, the only folder Claude Code reads them from.
// --target never does: it names a skills folder only.
//
// An install also removes a folder it made earlier under a name that is no longer a skill (a renamed skill's old folder).
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, SKILLS, HARNESS_SKILLS, loadSkills, ownerIn, parseArgs, posix } from './lib.mjs';

const args = parseArgs(process.argv.slice(2));
const named = (v) => typeof v === 'string';
if (named(args.project) === named(args.target)) {
  console.error('Give one of: --project <project dir> (all agents in that project) or --target <skills dir>');
  console.error('Try it in one project first: node scripts/install.mjs --project <project> --harness --dry-run');
  process.exit(1);
}
if ('owner' in args && !(named(args.owner) && /^[^\r\n]*\S[^\r\n]*$/.test(args.owner))) {
  console.error('--owner needs a name on one line: --owner "<name>"');
  process.exit(1);
}
const targets = named(args.project)
  ? ['.claude', '.agents'].map((d) => path.resolve(args.project, d, 'skills'))
  : [path.resolve(args.target)];
const dry = !!args['dry-run'];
const say = (m) => console.log((dry ? '[dry run] ' : '') + m);
const core = loadSkills().filter((s) => !s.missing);
const addOn = loadSkills(HARNESS_SKILLS).filter((s) => !s.missing);
const skills = args.harness || args.remove ? [...core, ...addOn] : core;

// A link is read with lstat and readlink, never realpath: a link whose
// target moved or was deleted (a dangling link) is still ours to repair or
// remove, and realpath would throw on it.
const present = (p) => { try { fs.lstatSync(p); return true; } catch { return false; } };
const linkTarget = (p) => {
  try { return fs.lstatSync(p).isSymbolicLink() ? path.resolve(path.dirname(p), fs.readlinkSync(p)) : null; }
  catch { return null; }
};
const isOurLink = (p) => {
  const to = linkTarget(p);
  return !!to && [SKILLS, HARNESS_SKILLS].some((r) => to.startsWith(r + path.sep));
};
const isOurCopy = (p) => fs.existsSync(path.join(p, '.agent-skills-copy'));

// Seat files: the subagent definitions Claude Code reads from <project>/.claude/agents.
const SEAT_SRC = path.join(ROOT, '.claude', 'agents');
const SEAT_MARK = '<!-- installed by agent-skills/scripts/install.mjs -->\n';
const seatNames = named(args.project) && fs.existsSync(SEAT_SRC)
  ? fs.readdirSync(SEAT_SRC).filter((f) => f.endsWith('.md')).sort() : [];
const seatDir = named(args.project) ? path.resolve(args.project, '.claude', 'agents') : null;
const seatIsOurs = (p) => {
  const to = linkTarget(p);
  if (to) return to.startsWith(SEAT_SRC + path.sep);
  try { return fs.readFileSync(p, 'utf8').endsWith(SEAT_MARK); } catch { return false; }
};

// Names of every skill, core and add-on, so an add-on installed earlier is never pruned.
const known = new Set([...core, ...addOn].map((s) => s.dir));
function prune(target) {
  if (!fs.existsSync(target)) return;
  for (const name of fs.readdirSync(target)) {
    if (known.has(name)) continue;
    const dest = path.join(target, name);
    if (isOurLink(dest)) { say('remove old link ' + dest); if (!dry) fs.unlinkSync(dest); }
    else if (isOurCopy(dest)) { say('remove old copy ' + dest); if (!dry) fs.rmSync(dest, { recursive: true }); }
  }
}

if (args.remove) {
  for (const target of targets) for (const s of skills) {
    const dest = path.join(target, s.dir);
    if (isOurLink(dest)) { say('unlink ' + dest); if (!dry) fs.unlinkSync(dest); }
    else if (isOurCopy(dest)) { say('remove copy ' + dest); if (!dry) fs.rmSync(dest, { recursive: true }); }
    else if (present(dest)) say('left alone (not installed by this script): ' + dest);
  }
  for (const target of targets) prune(target);
  for (const f of seatNames) {
    const dest = path.join(seatDir, f);
    if (!present(dest)) continue;
    if (seatIsOurs(dest)) { say('remove seat file ' + dest); if (!dry) fs.unlinkSync(dest); }
    else say('left alone (not installed by this script): ' + dest);
  }
  process.exit(0);
}

// Refuse to overwrite anything this script did not put there.
const clashes = [
  ...targets.flatMap((target) => skills.map((s) => path.join(target, s.dir))).filter(
    (p) => present(p) && !isOurLink(p) && !isOurCopy(p)),
  ...seatNames.map((f) => path.join(seatDir, f)).filter((p) => present(p) && !seatIsOurs(p)),
];
if (clashes.length) {
  console.error('These already exist and were not installed by this script. Nothing was changed:');
  for (const c of clashes) console.error('  ' + c);
  process.exit(1);
}

// Read before any copy is replaced. Every note gets the same line, so a skill
// added later has it too.
const owner = args.owner?.trim() || targets.flatMap((target) => skills.map((s) => path.join(target, s.dir, 'local.md')))
  .filter((f) => fs.existsSync(f)).map((f) => ownerIn(fs.readFileSync(f, 'utf8'))).find(Boolean);

const localNote = [
  '# Local paths',
  '',
  '> Written by `scripts/install.mjs`. Machine-specific, not in git.',
  '',
  `- repo: \`${posix(ROOT)}\``,
  ...(owner ? [`- owner: ${owner}`] : []),
  '',
].join('\n');

for (const target of targets) {
prune(target);
if (!dry) fs.mkdirSync(target, { recursive: true });
for (const s of skills) {
  const src = path.join(s.root, s.dir);
  const dest = path.join(target, s.dir);
  if (args.copy) {
    say('copy ' + s.dir);
    if (!dry) {
      fs.rmSync(dest, { recursive: true, force: true });
      fs.cpSync(src, dest, { recursive: true });
      fs.writeFileSync(path.join(dest, '.agent-skills-copy'), 'installed by agent-skills/scripts/install.mjs\n');
      fs.writeFileSync(path.join(dest, 'local.md'), localNote);
    }
  } else {
    if (isOurLink(dest) && linkTarget(dest) === path.resolve(src)) say('already linked ' + s.dir);
    else {
      // Ours but pointing elsewhere, such as a skill that moved into harness/: relink it.
      if (isOurLink(dest)) { say('relink ' + s.dir); if (!dry) fs.unlinkSync(dest); }
      else say('link ' + s.dir);
      if (!dry) fs.symlinkSync(src, dest, 'junction');
    }
    if (!dry) fs.writeFileSync(path.join(src, 'local.md'), localNote);
  }
}
say(`${skills.length} skills ${args.copy ? 'copied' : 'linked'} into ${target}`);
}
if (seatNames.length) {
  if (!dry) fs.mkdirSync(seatDir, { recursive: true });
  for (const f of seatNames) {
    const src = path.join(SEAT_SRC, f);
    const dest = path.join(seatDir, f);
    if (present(dest)) { say('replace seat file ' + f); if (!dry) fs.unlinkSync(dest); } else say('seat file ' + f);
    if (dry) continue;
    if (args.copy) fs.writeFileSync(dest, fs.readFileSync(src, 'utf8').replace(/\n*$/, '\n') + SEAT_MARK);
    else fs.symlinkSync(src, dest, 'file');
  }
  say(`${seatNames.length} seat files ${args.copy ? 'copied' : 'linked'} into ${seatDir}`);
}
say('Typed by you: ' + skills.filter((s) => s.typed).map((s) => '/' + s.dir).join(' '));
say('Restart the agent session so it sees them.');
