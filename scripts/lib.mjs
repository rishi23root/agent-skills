// Shared helpers for the factory scripts. No dependencies.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SKILLS = path.join(ROOT, 'skills');
// The optional harness add-on. No core skill loads it.
export const HARNESS_SKILLS = path.join(ROOT, 'harness', 'skills');
export const posix = (p) => p.split(path.sep).join('/');
// The owner's name in a local.md, or null. scripts/install.mjs writes the line
// and scripts/validate.mjs reads it.
export const ownerIn = (note) => note.match(/^- owner:[ \t]*(\S.*?)[ \t\r]*$/m)?.[1] || null;
// Where the harness run log is written. harness/scripts/runlog.mjs writes there
// and harness/scripts/setup.mjs checks it, so the path has one owner.
export const runlogFile = () => process.env.AGENT_RUNLOG || path.join(os.homedir(), 'agent-logs', 'task-stats.jsonl');

// Minimal frontmatter reader: top-level `key: value`, folded `>-` blocks,
// and one nested map (`metadata:`). That is all the skills use.
export function parseFrontmatter(text) {
  const m = text.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return null;
  const data = {};
  let key = null, folded = false, nested = null;
  for (const line of m[1].split('\n')) {
    if (!line.trim()) continue;
    const top = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    const sub = line.match(/^  ([A-Za-z0-9_-]+):\s*(.*)$/);
    if (top) {
      key = top[1]; nested = null; folded = false;
      const v = top[2];
      if (v === '>-' || v === '>' || v === '|') { folded = true; data[key] = ''; }
      else if (v === '') { nested = key; data[key] = {}; }
      else data[key] = unquote(v);
    } else if (nested && sub) {
      data[nested][sub[1]] = unquote(sub[2]);
    } else if (folded && key) {
      data[key] = (data[key] + ' ' + line.trim()).trim();
    }
  }
  return { data, body: m[2] };
}

const unquote = (v) => v.replace(/^"(.*)"$/, '$1').replace(/^'(.*)'$/, '$1');
const list = (v) => (v || '').split(/\s+/).filter(Boolean);

export function loadSkills(root = SKILLS) {
  if (!fs.existsSync(root)) return [];
  return fs.readdirSync(root, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => {
      const file = path.join(root, d.name, 'SKILL.md');
      if (!fs.existsSync(file)) return { dir: d.name, root, missing: true };
      // Normalise line endings so sizes are the same on Windows and Linux.
      const text = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
      const fm = parseFrontmatter(text);
      const meta = fm?.data.metadata || {};
      return {
        dir: d.name, root, file, text, fm,
        name: fm?.data.name,
        description: fm?.data.description || '',
        layer: Number(meta.layer),
        role: meta.role,
        typed: fm?.data['user-invocable'] !== 'false',
        requires: list(meta.requires),
        // Every skill it loads, at start (`requires`) or at a later step.
        loads: [...list(meta.requires), ...list(meta.steps)],
        reads: list(meta.reads),
        // Add-on skills this one reads only when they are installed next to it.
        optional: list(meta.optional),
        body: fm?.body || '',
      };
    })
    .sort((a, b) => a.layer - b.layer || a.dir.localeCompare(b.dir));
}

export function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const next = argv[i + 1];
      if (next === undefined || next.startsWith('--')) out[a.slice(2)] = true;
      else { out[a.slice(2)] = next; i++; }
    } else out._.push(a);
  }
  return out;
}

// Where the repository and an add-on skill are, seen from an installed
// skill's folder. The rule is skills/principles/locations.md, and
// scripts/locations.test.mjs builds the three install layouts (linked,
// copied, plugin) to check it. Paths are taken as written, never through
// realpath: an agent reads `../x` next to the link, not next to its target.
const REPO_NOTE = /^- repo:[ \t]*`([^`\r\n]+)`/m;
// { dir, by }: the `repo` line of local.md next to the skill (by 'local.md'),
// else the nearest folder at most three levels above the skill that holds
// scripts/lib.mjs (by 'plugin'). null: the scripts are not installed.
export function repoFor(skillDir) {
  try {
    const repo = fs.readFileSync(path.join(skillDir, 'local.md'), 'utf8').match(REPO_NOTE)?.[1];
    if (repo && fs.existsSync(path.join(repo, 'scripts'))) return { dir: path.resolve(repo), by: 'local.md' };
  } catch { /* no local.md: try the plugin layout */ }
  let dir = path.resolve(skillDir);
  for (let up = 0; up < 3; up++) {
    dir = path.dirname(dir);
    if (fs.existsSync(path.join(dir, 'scripts', 'lib.mjs'))) return { dir, by: 'plugin' };
  }
  return null;
}
// An add-on skill's folder (`runlog`, `factory-setup`): next to the skill, or
// in a plugin install under harness/skills/ of the repository. null: not
// installed. A clone found through local.md does not count: there the add-on
// is installed only when it was linked or copied next to the core skills.
export function addOnFor(skillDir, name) {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(name)) return null;
  const next = path.join(path.dirname(path.resolve(skillDir)), name);
  if (fs.existsSync(path.join(next, 'SKILL.md'))) return next;
  const repo = repoFor(skillDir);
  if (repo?.by !== 'plugin') return null;
  const inPlugin = path.join(repo.dir, 'harness', 'skills', name);
  return fs.existsSync(path.join(inPlugin, 'SKILL.md')) ? inPlugin : null;
}
