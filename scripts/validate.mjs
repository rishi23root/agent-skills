#!/usr/bin/env node
// Checks every skill against the repo's rules and builds the skill graph from
// skill metadata: docs/skill-graph.md. The graph is not committed: it is in
// .gitignore, so two skill PRs never meet in it. The core is
// skills/.
// The optional harness add-on is harness/skills/: a harness skill may read
// core skills, and no core skill may reference the harness. It also checks
// the decision files, the Owns lines and that every cited decision exists.
//
//   node scripts/validate.mjs            check only
//   node scripts/validate.mjs --write    check, and write docs/skill-graph.md to read
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ROOT, SKILLS, HARNESS_SKILLS, loadSkills, ownerIn, parseArgs } from './lib.mjs';
import { POINTER, blocks, sentenceStarts, readBudgets, startPaths, ungated, overBudget } from './load.mjs';

const args = parseArgs(process.argv.slice(2));
const LIMITS = { descChars: 300, commandDescTotal: 2000, lines: 170, bytes: 9000 };
const LAYERS = { 0: 'Manager', 1: 'Worker', 2: 'Procedures' };
const PROCEDURES = 2;
// The procedures the owner may also type. Each says what it does when typed
// with no ticket. Every other procedure is loaded only.
const TYPED_PROCEDURES = ['factory-improve', 'factory-review', 'factory-spec', 'factory-ship', 'factory-handoff'];
// The skills an agent may load through its harness's skill loader, as well as
// by path: the manager, the worker and the typed procedures. Named, not taken
// from the layer. Every other skill sets disable-model-invocation: true and is
// read by path only. Each one listed costs its description in every session.
const MODEL_INVOKED = ['factory', 'factory-worker', 'factory-improve', 'factory-review', 'factory-ship', 'factory-spec', 'factory-handoff'];
// `steps` names the skills read at a later, gated step. It is an edge like
// `requires` and `reads`, so the layer and cycle checks cover all three.
const stepsOf = (s) => (s?.fm?.data.metadata?.steps || '').split(/\s+/).filter(Boolean);
const edgesOf = (s) => [...(s?.requires || []), ...stepsOf(s), ...(s?.reads || [])];

// A folder with no SKILL.md is not a skill. One that holds only the ignored
// local.md is left over from a renamed skill: it is noted and skipped. Any
// other such folder is an error. Neither reaches the checks below.
const errors = [];
const warn = [];
const err = (skill, msg) => errors.push(`${skill}: ${msg}`);
const rel = (p) => path.relative(ROOT, p).split(path.sep).join('/');
const load = (root, prefix) => {
  const out = [];
  for (const s of loadSkills(root)) {
    s.label = prefix + s.dir;
    if (!s.missing) { out.push(s); continue; }
    const files = fs.readdirSync(path.join(root, s.dir));
    if (files.every((f) => f === 'local.md')) warn.push(`${rel(root)}/${s.dir}/ has no SKILL.md, only an ignored local.md: skipped. It is left over from a renamed skill; delete the folder`);
    else err(s.label, 'folder has no SKILL.md');
  }
  return out;
};
const skills = load(SKILLS, '');
const harness = load(HARNESS_SKILLS, 'harness/');
const byName = new Map(skills.map((s) => [s.dir, s]));
const harnessByName = new Map(harness.map((s) => [s.dir, s]));
for (const h of harness) if (byName.has(h.dir)) err(h.label, 'has the same name as a core skill');
// A harness skill is installed next to the core skills, so its ../x/ links
// resolve in either folder. A core skill's resolve in the core only.
const where = (s, target) => [SKILLS, ...(s.root === HARNESS_SKILLS ? [HARNESS_SKILLS] : [])].find((r) => fs.existsSync(path.join(r, target))) || SKILLS;
const refFiles = (s) => fs.readdirSync(path.join(s.root, s.dir)).filter((f) => f.endsWith('.md') && !['SKILL.md', 'local.md'].includes(f));

// ---- per-skill checks -------------------------------------------------------
for (const s of [...skills, ...harness]) {
  const isHarness = s.root === HARNESS_SKILLS;
  const err = (_, msg) => errors.push(`${s.label}: ${msg}`);
  if (!s.fm) { err(s.dir, 'no frontmatter'); continue; }
  const d = s.fm.data;
  if (s.name !== s.dir) err(s.dir, `name "${s.name}" does not match its folder`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s.dir) || s.dir.length > 64) err(s.dir, 'name must be lowercase letters, digits and hyphens, 64 max');
  if (!s.description) err(s.dir, 'no description');
  if (s.description.length > LIMITS.descChars) err(s.dir, `description is ${s.description.length} chars (limit ${LIMITS.descChars})`);
  const invoked = !isHarness && MODEL_INVOKED.includes(s.dir);
  if (invoked && 'disable-model-invocation' in d) err(s.dir, 'is in MODEL_INVOKED: remove disable-model-invocation so agents can load it');
  if (!invoked && d['disable-model-invocation'] !== 'true') err(s.dir, 'must set disable-model-invocation: true (only MODEL_INVOKED skills are listed to the model)');
  if (!(s.layer in LAYERS)) err(s.dir, 'metadata.layer must be 0, 1 or 2');
  if (s.role === 'worker' && s.layer !== 1) err(s.dir, 'a worker is at layer 1');
  // The harness add-on has no typed list: each of its skills says whether it is typed.
  const mayType = isHarness ? s.typed : s.layer < PROCEDURES || TYPED_PROCEDURES.includes(s.dir);
  if (!mayType && s.typed) err(s.dir, 'this procedure is loaded only: set user-invocable: false, or add it to TYPED_PROCEDURES');
  if (mayType && !s.typed) err(s.dir, 'the manager, the worker and the typed procedures must stay user-invocable');
  if (s.layer === PROCEDURES && s.typed && s.dir !== 'factory-improve' && !s.body.includes('## Typed by the owner, with no ticket')) err(s.dir, 'a typed procedure needs a "## Typed by the owner, with no ticket" section');

  const lines = s.text.trimEnd().split('\n').length;
  const bytes = Buffer.byteLength(s.text);
  if (lines > LIMITS.lines) err(s.dir, `SKILL.md is ${lines} lines (limit ${LIMITS.lines}); move detail to a reference file`);
  if (bytes > LIMITS.bytes) err(s.dir, `SKILL.md is ${bytes} bytes (limit ${LIMITS.bytes})`);
  if (/—/.test(s.text)) warn.push(`${s.dir}: contains an em-dash`);

  // Dependency edges point down the layers only (same layer allowed for
  // procedures). A harness skill may use any core skill or harness skill.
  for (const [kind, deps] of [['requires', s.requires], ['steps', stepsOf(s)], ['reads', s.reads]]) {
    for (const dep of deps) {
      const t = byName.get(dep) || (isHarness ? harnessByName.get(dep) : undefined);
      if (!t) { err(s.dir, `${kind} "${dep}", which does not exist${harnessByName.has(dep) ? ' in the core: a core skill may not use the harness add-on' : ''}`); continue; }
      if (dep === s.dir) err(s.dir, `${kind} itself`);
      if (isHarness) continue;
      const ok = t.layer > s.layer || (s.layer === PROCEDURES && t.layer === PROCEDURES);
      if (!ok) err(s.dir, `${kind} "${dep}" (layer ${t.layer}) from layer ${s.layer}; edges must point down`);
    }
  }
  // `optional` names an add-on skill read only when it is installed next to
  // this one. It must be a harness skill, and adds no edge to the core graph.
  for (const o of s.optional) {
    if (isHarness) err(s.dir, 'only a core skill declares optional add-on skills');
    else if (byName.has(o)) err(s.dir, `optional "${o}" is a core skill: use requires or reads`);
    else if (fs.existsSync(HARNESS_SKILLS) && !harnessByName.has(o)) err(s.dir, `optional "${o}", which is not a harness skill`);
  }

  // Every ../x/ reference in the body must be declared, and the file must exist.
  const refs = [...s.body.matchAll(/\.\.\/([a-z0-9-]+)\/([A-Za-z0-9._-]+)/g)];
  for (const [, target, file] of refs) {
    const optional = s.optional.includes(target);
    const home = optional ? HARNESS_SKILLS : where(s, target);
    if (!(optional && !fs.existsSync(HARNESS_SKILLS)) && !fs.existsSync(path.join(home, target, file))) err(s.dir, `links to ../${target}/${file}, which does not exist`);
    if (target === s.dir) continue; // a brief template names its own siblings
    const declared = file === 'SKILL.md' ? [...s.requires, ...stepsOf(s), ...s.optional] : edgesOf(s);
    if (!declared.includes(target)) err(s.dir, `uses ../${target}/${file} but does not declare "${target}" in metadata.${file === 'SKILL.md' ? 'requires' : 'requires or reads'}`);
  }
  // Links from this skill's reference files must point at files that exist.
  for (const f of refFiles(s)) {
    const refText = fs.readFileSync(path.join(s.root, s.dir, f), 'utf8');
    for (const [, target, file] of refText.matchAll(/\.\.\/([a-z0-9-]+)\/([A-Za-z0-9._-]+)/g)) {
      if (!fs.existsSync(path.join(where(s, target), target, file))) err(s.dir, `${f} links to ../${target}/${file}, which does not exist`);
    }
  }
  // The core installs and runs without the harness add-on, so no core file
  // names a path inside it.
  if (!isHarness) {
    for (const f of ['SKILL.md', ...refFiles(s)]) {
      const lines = fs.readFileSync(path.join(s.root, s.dir, f), 'utf8').split('\n');
      lines.forEach((line, i) => { if (/(^|[^A-Za-z0-9_-])harness\//.test(line)) err(s.dir, `${f}:${i + 1} references harness/; the core may not depend on the harness add-on`); });
    }
  }
  // Every declared dependency must actually be used.
  // A worker's mode files are part of its text: its rows live there.
  const text = [s.body, ...(s.role === 'worker' ? refFiles(s).map((f) => fs.readFileSync(path.join(s.root, s.dir, f), 'utf8')) : [])].join('\n');
  for (const dep of [...edgesOf(s), ...s.optional]) {
    if (!text.includes(`../${dep}/`) && !text.includes('`' + dep + '`')) err(s.dir, `declares "${dep}" but never uses it`);
  }
  // Local reference files linked as [x](file.md) must exist.
  for (const [, file] of s.body.matchAll(/\]\((?!https?:)([A-Za-z0-9._-]+\.md)\)/g)) {
    if (file === 'local.md') continue;
    if (!fs.existsSync(path.join(s.root, s.dir, file))) err(s.dir, `links to ${file}, which does not exist`);
  }
}

// ---- whole-graph checks -----------------------------------------------------
const commandTotal = [...skills, ...harness].filter((s) => s.typed).reduce((n, s) => n + s.description.length, 0);
if (commandTotal > LIMITS.commandDescTotal) errors.push(`descriptions of typed skills total ${commandTotal} chars (limit ${LIMITS.commandDescTotal})`);

// Cycle check over requires, steps and reads.
const state = new Map();
const visit = (n, trail) => {
  if (state.get(n) === 2) return;
  if (state.get(n) === 1) { errors.push(`cycle: ${[...trail, n].join(' -> ')}`); return; }
  state.set(n, 1);
  for (const d of edgesOf(byName.get(n))) visit(d, [...trail, n]);
  state.set(n, 2);
};
for (const n of byName.keys()) visit(n, []);

// Every procedure must be reachable from the manager. The policy folder is
// exempt: it holds values, and a skill points at one file of it when a step
// needs the value.
const reach = new Set();
const walk = (n) => { if (reach.has(n)) return; reach.add(n); for (const d of edgesOf(byName.get(n))) walk(d); };
walk('factory');
for (const s of byName.values()) if (s.role !== 'policy' && !reach.has(s.dir)) err(s.dir, 'is not reachable from factory');

// ---- principles: one rule per file, written once ----------------------------
const PRINCIPLE_BYTES = 600;
const pdir = path.join(SKILLS, 'principles');
if (fs.existsSync(pdir)) {
  const index = byName.get('principles')?.body || '';
  for (const f of fs.readdirSync(pdir).filter((x) => x.endsWith('.md') && !['SKILL.md', 'local.md'].includes(x))) {
    const text = fs.readFileSync(path.join(pdir, f), 'utf8').replace(/\r\n/g, '\n');
    const bytes = Buffer.byteLength(text);
    if (bytes > PRINCIPLE_BYTES) err('principles', `${f} is ${bytes} bytes (limit ${PRINCIPLE_BYTES}); a principle is one rule`);
    if (!text.includes('**Applies when:**')) err('principles', `${f} has no "**Applies when:**" line`);
    if (!index.includes(`(${f})`)) err('principles', `${f} is not listed in the index in SKILL.md`);
    if (!skills.some((s) => s.dir !== 'principles' && s.body?.includes(`../principles/${f}`))) err('principles', `${f} is cited by no skill; cite it or delete it`);
  }
}

// ---- policy: the values the owner tunes, one file each ----------------------
// The format is skills/policy/SKILL.md. A thread reads one file alone, so each
// carries the override rule itself.
for (const s of skills) if (s.role === 'policy' && (s.layer !== PROCEDURES || s.requires.length || s.reads.length)) err(s.dir, 'a policy folder is at layer 2 and loads and reads no skill');
const POLICY_BYTES = 2048;
const POLICY_LARGER = { 'seniority.md': 3072, 'pr.md': 4096, 'pr-detail.md': 4096, 'review.md': 5120 };
const OVERRIDE = "A project's profile may name its own copy of this file under `## Policy`; then read that copy instead, whole.";
const poldir = path.join(SKILLS, 'policy');
if (fs.existsSync(poldir)) {
  for (const f of fs.readdirSync(poldir).filter((x) => x.endsWith('.md') && !['SKILL.md', 'local.md'].includes(x))) {
    const text = fs.readFileSync(path.join(poldir, f), 'utf8').replace(/\r\n/g, '\n');
    const bytes = Buffer.byteLength(text);
    const limit = POLICY_LARGER[f] || POLICY_BYTES;
    if (bytes > limit) err('policy', `${f} is ${bytes} bytes (limit ${limit})`);
    const owns = `**Owns:** Policy: ${f.slice(0, -3)}`;
    if (text.split('\n').filter((l) => l.trim())[1]?.trimEnd() !== owns) err('policy', `${f} needs "${owns}" directly under its heading`);
    // The line may wrap, so its whole paragraph is read as one.
    const readWhen = text.split(/\n\s*\n/).find((p) => p.startsWith('**Read when:**'));
    if (!readWhen?.replace(/\s+/g, ' ').includes(OVERRIDE)) err('policy', `${f} needs a "**Read when:**" line with the override sentence, word for word: ${OVERRIDE}`);
  }
}

const lf = (file) => fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n').split('\n');
// A fence closes only on the same character, at least as long as the opening
// one, with nothing after it: a shorter or other fence inside is text.
// fenceTracker().next(line) is true for a fence line and for a line inside one.
const fenceTracker = () => {
  let open = null;
  return {
    next(line) {
      const m = line.match(/^\s*(`{3,}|~{3,})(.*)$/);
      if (!open) return m ? ((open = { ch: m[1][0], len: m[1].length }), true) : false;
      if (m && m[1][0] === open.ch && m[1].length >= open.len && !m[2].trim()) open = null;
      return true;
    },
  };
};
// ---- brief templates: a skill is named, never addressed by a path ------------
// A sender cannot know the receiver's folders, so no template leaves a
// "<path>/" for it to fill in, or writes where a skill sits under a home folder
// (skills/dispatch/helper-start.md, "Naming a skill").
const SENDER_PATH = /<[^<>]*path[^<>]*>\/|~\/\S*skills\/[a-z0-9-]+\/SKILL\.md/i;
const markdownUnder = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir, { withFileTypes: true }) : []).flatMap((e) => {
  const p = path.join(dir, e.name);
  if (e.isDirectory()) return e.name === 'node_modules' ? [] : markdownUnder(p);
  return e.name.endsWith('.md') && e.name !== 'local.md' ? [p] : [];
});
for (const file of [SKILLS, path.join(ROOT, 'harness')].flatMap(markdownUnder)) {
  fs.readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
    if (SENDER_PATH.test(line)) errors.push(`${path.relative(ROOT, file).split(path.sep).join('/')}:${i + 1}: a sender's path to a file; name the skill, and write other files as ../<skill>/<file>`);
  });
}

// ---- model names: a project names its models, no file a run reads does -------
// A project's .factory names them (skills/dispatch/dot-factory.md). Examples
// stay in harness/docs/. local.md describes one machine and is not committed.
const MODEL_NAME = /\b(?:claude[- ](?:opus|sonnet|haiku|fable|\d)|(?:opus|sonnet|haiku|fable)[- ]?\d|gpt-?(?:\d|oss)|gemini[- ](?:\d|pro\b|flash\b)|grok[- ]?\d|composer-\d|qwen|llama[- ]?\d)/i;
// A family's bare name, capitalised: as a word it is rarely anything else here.
const FAMILY_NAME = /\b(?:Opus|Sonnet|Haiku|Fable|Gemini \d)\b/;
const filesUnder = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir, { withFileTypes: true }) : []).flatMap((e) => {
  const p = path.join(dir, e.name);
  return e.isDirectory() ? filesUnder(p) : e.name === 'local.md' ? [] : [p];
});
for (const file of [SKILLS, path.join(ROOT, 'harness', 'policy'), path.join(ROOT, 'templates')].flatMap(filesUnder)) {
  fs.readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
    if (MODEL_NAME.test(line) || FAMILY_NAME.test(line)) errors.push(`${rel(file)}:${i + 1}: names a model; write a tier or a seat. A project's .factory names models, and examples go in harness/docs/`);
  });
}

// A brief template is a code block. None of them addresses a skill by its file:
// no SKILL.md, and no "<skill>/<file>" but "../<skill>/<file>", which is read
// from the folder the receiver itself loaded.
const SKILL_PATH = new RegExp(`SKILL\\.md|(?<![\\w./-])(?:\\./)?(?:skills/(?:${[...byName.keys()].join('|')})\\b|(?:${[...byName.keys()].join('|')})/[\\w-]+\\.md)`);
// The automation prompts in harness/templates/ are briefs too.
for (const file of [SKILLS, path.join(ROOT, 'harness')].flatMap(markdownUnder)) {
  const fence = fenceTracker();
  lf(file).forEach((line, i) => {
    if (fence.next(line) && SKILL_PATH.test(line)) errors.push(`${rel(file)}:${i + 1}: a skill's file path in a brief template; name the skill by its phrase (skills/dispatch/helper-start.md)`);
  });
}
// A seat file is a whole brief, so every line counts, not only fenced ones. A
// bare name (`review`, or "review skill") may load a provider's own skill.
const SKILL_NAMES = [...byName.keys()].join('|');
const BARE_SKILL = new RegExp(`\`(?:${SKILL_NAMES})\`|\\b(?:${SKILL_NAMES}) skill\\b`);
for (const file of markdownUnder(path.join(ROOT, 'templates', 'seats'))) {
  lf(file).forEach((line, i) => {
    if (SKILL_PATH.test(line) || BARE_SKILL.test(line)) errors.push(`${rel(file)}:${i + 1}: a seat file names a skill by its path or bare name; name it by its phrase (skills/dispatch/helper-start.md, "Naming a skill")`);
  });
}

// ---- phrases: each is in its skill's description ----------------------------
const PHRASES = 'skills/dispatch/helper-start.md';
const phraseRows = fs.existsSync(path.join(ROOT, PHRASES)) ? [...fs.readFileSync(path.join(ROOT, PHRASES), 'utf8').matchAll(/^\| `(factory [a-z0-9]+)` \| `([a-z-]+)` \|/gm)] : [];
if (!phraseRows.length) errors.push(`${PHRASES}: has no row of the phrase table`);
for (const [, phrase, name] of phraseRows) {
  // Only a skill an agent may load can be found by its phrase.
  if (!MODEL_INVOKED.includes(name) || !byName.get(name)?.description?.includes(`"${phrase}"`)) errors.push(`${PHRASES}: the description of "${name}" must hold "${phrase}", and the skill must be in MODEL_INVOKED`);
  for (const s of [...skills, ...harness]) if (s.dir !== name && s.description?.includes(`"${phrase}"`)) err(s.label, `its description holds "${phrase}", which is ${name}'s`);
}

// ---- decisions: one file each, every cited one exists -----------------------
// The format is docs/decisions/README.md. Every plain number is closed: the
// old table's 1 to 38 are all deleted or never used (37). A decision is
// gh-<issue or PR>.md, cited as "decision #<n>".
// A deleted record keeps its number: a new file under it would give one number two meanings.
const CLOSED_GH = [81, 82, 83, 86, 87, 88, 89, 90, 92, 93, 97, 98, 101, 106, 109, 110, 112, 118, 124, 129, 137, 142, 143, 144, 152];
const DECISION_DIRS = ['docs/decisions'];
const decisions = new Map();
for (const dir of DECISION_DIRS) {
  const abs = path.join(ROOT, dir);
  if (!fs.existsSync(abs)) continue;
  for (const f of fs.readdirSync(abs).filter((x) => x !== 'README.md')) {
    const where = `${dir}/${f}`;
    const m = f.match(/^(?:([1-9]\d*)|gh-([1-9]\d*))\.md$/);
    if (!m || !fs.statSync(path.join(abs, f)).isFile()) { errors.push(`${where}: only README.md and decision files, named <number>.md or gh-<issue or PR>.md, belong here`); continue; }
    if (m[1]) errors.push(`${where}: plain numbers are closed; name a new decision gh-<issue or PR>.md`);
    if (m[2] && CLOSED_GH.includes(Number(m[2]))) errors.push(`${where}: gh-${m[2]} is a deleted record; its number is closed, so name a new decision gh-<issue or PR>.md`);
    const did = m[1] || '#' + m[2];
    if (decisions.has(did)) errors.push(`${where}: decision ${did} is also ${decisions.get(did)}`);
    else decisions.set(did, where);
    const text = fs.readFileSync(path.join(abs, f), 'utf8').replace(/\r\n/g, '\n');
    if (!text.startsWith(`# Decision ${did}\n\n`)) errors.push(`${where}: must start with "# Decision ${did}"`);
    for (const part of ['**Why:** ', '**What would change it:** ']) if (!text.includes(`\n\n${part}`)) errors.push(`${where}: has no "${part.trim()}" part`);
  }
}
// Every "decision N", "decisions N and M" or "decision #N" in a Markdown file
// must name a decision that has a file. templates/ is for other projects. The
// forms it reads are in docs/decisions/README.md. A date is not a number.
const CITED = '(?!\\d{4}-\\d\\d-\\d\\d)#?\\d+';
const citedDecisions = new RegExp(`\\bdecisions?(?:\\s+|(?=#))(${CITED}(?:(?:,\\s*|[–/]|\\s+)(?:and\\s+|or\\s+|to\\s+)?${CITED})*)`, 'gi');
const mdFiles = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
  // A review pack built in this checkout holds other commits' copies of it.
  if (['.git', 'node_modules', 'templates'].includes(e.name) || e.name.startsWith('.review-pack-')) return [];
  const p = path.join(dir, e.name);
  return e.isDirectory() ? mdFiles(p) : e.name.endsWith('.md') ? [p] : [];
});
for (const file of mdFiles(ROOT)) {
  const text = fs.readFileSync(file, 'utf8').replace(/`/g, ''); // "decision `35`" cites too
  for (const m of text.matchAll(citedDecisions)) {
    for (const [cited] of m[1].matchAll(/#?\d+/g)) {
      if (decisions.has(cited)) continue;
      const line = text.slice(0, m.index).split('\n').length;
      errors.push(`${rel(file)}:${line} cites decision ${cited}, which has no file in ${DECISION_DIRS.join(' or ')}`);
    }
  }
}

// ---- contracts: each artifact owned once, by an Owns line -------------------
// The file that holds an artifact's rule names it on one line directly under
// its first heading: "**Owns:** <artifact>", or "<artifact> (section
// "<heading>")", several split by "; ". An owner outside skills/ and harness/
// is an item in the list under the contracts heading of docs/architecture.md,
// whose text is the format (decision #164). A new artifact adds its name here.
const ARTIFACTS = [
  'Agent brief', 'Calling a mode or naming a skill in a brief', 'Decision record', 'Eval scenario',
  'Findings and verdict', 'Handoff note', 'Integration branch', 'Task split', 'Starting from an issue number',
  'Issue states, who approves, and the issue for work found on the way', 'Locator map', 'Merge ask',
  'Merge gate', 'Owner reply', 'Picking the lead', 'Project settings file', 'Policy: budgets', 'Policy: fleet', 'Policy: git', 'Policy: models', 'Policy: pr', 'Policy: pr-detail', 'Policy: review', 'Policy: seniority', 'Policy: switches', 'Project switches', 'PR labels', 'Project check', 'Project decision record', 'Reader reply', 'Repo profile', 'Seat start',
  "Reviewer's level", 'Review pack', 'Review pattern', 'When a review starts, and who starts it', 'Review voices', 'Roles',
  'A rule shared by several skills', 'Size and risk', 'Spec', 'Ticket and its Technical Dependencies block',
  'Thread signals', 'Worker brief', 'Worker report and status code',
  'Build loop', 'Junior brief', 'Piece handoff note',
];
const ARCH = 'docs/architecture.md';
const CONTRACTS_HEADING = '## The contracts between stages';
const known = new Map(ARTIFACTS.map((a) => [a.toLowerCase(), a]));
const owners = new Map(ARTIFACTS.map((a) => [a.toLowerCase(), []])); // artifact, lowercase -> where it is owned
const own = (name, where) => {
  const key = name.toLowerCase();
  if (!known.has(key)) errors.push(`${where}: owns "${name}", which is not an artifact in the list in scripts/validate.mjs`);
  else owners.get(key).push(where);
};
// A "#" line inside a code fence is not a heading.
const headingsOf = (file) => {
  const fence = fenceTracker();
  return lf(file).filter((l) => !fence.next(l) && /^#+ /.test(l)).map((l) => l.replace(/^#+ /, '').trim());
};
// An item is a name, then in brackets the sections that own it. A file named
// in the brackets holds a part too, and each heading after it is one of its
// sections. The brackets take only these forms, so nothing in them goes
// unchecked, and every file and section named must exist.
const HEAD = '"[^"]+"';
const SECTIONS = `sections? ${HEAD}(?:(?:, | and )${HEAD})*`;
const REF = '(?:\\.\\./[a-z0-9-]+/)?[A-Za-z0-9._-]+\\.md';
const PART = `(?:${SECTIONS}|${REF}(?:, ${SECTIONS})?)`;
const BRACKETS = new RegExp(`^${PART}(?:,? and ${PART})*$`);
const ownsItems = (text, where, file) => {
  for (const item of text.split(';').map((x) => x.trim())) {
    const m = item.match(/^([^()]+?)(?:\s+\((.+)\))?$/);
    if (!m || (m[2] !== undefined && !BRACKETS.test(m[2]))) { errors.push(`${where}: "${item}" must be <artifact>, or <artifact> (section "<heading>"), and a second file as "and <file>, section "<heading>""`); continue; }
    own(m[1], where);
    let part = file;
    for (const [, heading, ref] of (m[2] || '').matchAll(new RegExp(`"([^"]+)"|(${REF})`, 'g'))) {
      if (ref) {
        part = path.join(path.dirname(file), ref);
        if (!fs.existsSync(part)) errors.push(`${where}: "${m[1]}" names ${ref}, which does not exist`);
      } else if (fs.existsSync(part) && !headingsOf(part).includes(heading)) errors.push(`${where}: "${m[1]}" names section "${heading}", which ${rel(part)} has no heading for`);
    }
  }
};
for (const file of mdFiles(ROOT)) {
  const lines = lf(file);
  const at = lines.flatMap((l, i) => (/^\*\*Owns:\*\*/.test(l) ? [i] : []));
  if (!at.length) continue;
  const where = rel(file);
  if (!/^(skills|harness)\//.test(where)) { errors.push(`${where}:${at[0] + 1}: an Owns line outside skills/ and harness/; list this owner under "${CONTRACTS_HEADING}" in ${ARCH}`); continue; }
  const first = lines.findIndex((l) => /^# /.test(l));
  const under = first < 0 ? -1 : lines.findIndex((l, i) => i > first && l.trim());
  for (const i of at) {
    if (i !== under) errors.push(`${where}:${i + 1}: an Owns line goes directly under the file's first heading, one per file`);
    ownsItems(lines[i].replace(/^\*\*Owns:\*\*/, ''), `${where}:${i + 1}`, file);
  }
}
// The owners outside skills/ and harness/ are a list under the contracts
// heading. No table: a branch made before the contract files can merge a row
// back, where no reader looks for it. The section is found by its heading, so
// a missing heading fails: the checks would otherwise stop without a word.
const arch = fs.existsSync(path.join(ROOT, ARCH)) ? lf(path.join(ROOT, ARCH)) : [];
let inContracts = false;
let hasContracts = false;
const fence = fenceTracker();
arch.forEach((line, i) => {
  if (fence.next(line)) return;
  if (/^## /.test(line)) {
    inContracts = line.trimEnd() === CONTRACTS_HEADING;
    hasContracts ||= inContracts;
  } else if (!inContracts) return;
  else if (/^\s*\|/.test(line)) errors.push(`${ARCH}:${i + 1}: a table row; an owner here is a list item, and every other owner is an Owns line`);
  else if (/^\s*[-*] /.test(line)) {
    const m = line.match(/^- ([^:`]+): `([^`]+)`/);
    if (!m) { errors.push(`${ARCH}:${i + 1}: a list item here must be "- <artifact>: \`<owner file>\`"`); return; }
    own(m[1].trim(), `${ARCH}:${i + 1}`);
    // An owner here is a file or folder inside the repository and outside the
    // skill folders, whose owners are Owns lines, so one grep finds them.
    const p = path.posix.normalize(m[2]);
    if (path.isAbsolute(m[2]) || p === '.' || p === './' || p === '..' || p.startsWith('../') || /^(skills|harness)(\/|$)/.test(p)) errors.push(`${ARCH}:${i + 1}: the owner of "${m[1].trim()}", ${m[2]}, must be a path inside the repository and outside skills/ and harness/`);
    else if (!fs.existsSync(path.join(ROOT, m[2]))) errors.push(`${ARCH}:${i + 1}: the owner of "${m[1].trim()}", ${m[2]}, does not exist`);
  }
});
// A branch made before the Owns lines can bring a contract file back.
if (fs.existsSync(path.join(ROOT, 'docs/contracts'))) errors.push('docs/contracts/: gone since decision #164; make each file in it an Owns line in the owner file it names');
if (!hasContracts) errors.push(`${ARCH}: has no "${CONTRACTS_HEADING}" heading; its list names the owners outside skills/ and harness/, and no table row may come back under it`);
for (const [key, name] of known) {
  const where = owners.get(key);
  if (!where.length) errors.push(`artifact "${name}" has no owner: add "**Owns:** ${name}" under the first heading of the file that holds its rule, or list it under "${CONTRACTS_HEADING}" in ${ARCH}`);
  else if (where.length > 1) errors.push(`artifact "${name}" has ${where.length} owners, ${where.join(' and ')}; an artifact has one owner`);
}

// ---- eval scenarios: one file per section, unique ids, every cited row exists
// The format is evals/README.md. Section letters are closed; a new section's
// rows are <file name>-<n>. Both folders share one set of file names and ids.
const EVAL_DIRS = ['evals', 'harness/evals'];
// AB is PR #95's harness section, opened before this rule: the last letter.
const EVAL_LETTERS = 'A B C D E F G H I J K L M N O P Q R S T U V W X Z AA AB'.split(' ');
const EVAL_NOT_SECTIONS = ['README.md'];
const LETTER_ID = /^([A-Z]{1,2})\d+[a-z]?$/;
// A bare token that names something else, not a row: the T3 Code harness.
// Its row is cited with the cue, as "scenario T3".
const NOT_ROW_IDS = ['T3'];
const evalRows = new Map(); // id -> file:line
const evalStems = new Map(); // file name without .md -> folder/file
const evalTexts = []; // [file, lines with each defining id cell blanked]
const reEscape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
for (const dir of EVAL_DIRS) {
  const abs = path.join(ROOT, dir);
  if (!fs.existsSync(abs)) continue;
  for (const f of fs.readdirSync(abs).filter((x) => x.endsWith('.md'))) {
    const where = `${dir}/${f}`;
    const stem = f.slice(0, -3);
    if (f !== 'README.md') {
      // A letter first, as EVAL_ID reads it: a row of "2fa-1" would never be checked.
      if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(stem)) errors.push(`${where}: name must be lowercase words joined by hyphens, starting with a letter`);
      if (evalStems.has(stem)) errors.push(`${where}: ${evalStems.get(stem)} has the same name; names are unique across ${EVAL_DIRS.join(' and ')}`);
      else evalStems.set(stem, where);
    }
    const lines = fs.readFileSync(path.join(abs, f), 'utf8').replace(/\r\n/g, '\n').split('\n');
    // A section file starts with its heading, and every table in it is an
    // eval table, so no row can hide from the checks under another header.
    const isSection = !EVAL_NOT_SECTIONS.includes(f);
    if (isSection && !/^# \S/.test(lines[0])) errors.push(`${where}: must start with the section's "# " heading`);
    let inTable = false;
    let tables = 0;
    let section = ''; // the letter of the nearest heading, as "X" in "# X. The command check"
    lines.forEach((line, i) => {
      if (/^#+ /.test(line)) section = (line.match(/^#+ ([A-Z]{1,2})\. /) || [])[1] || '';
      if (!line.startsWith('|')) { inTable = false; return; }
      if (!inTable && !isSection) return;
      if (!inTable) {
        inTable = true;
        if (/^\|\s*#\s*\|/.test(line)) tables++;
        else errors.push(`${where}:${i + 1}: a table in a section file must have the header "| # | Input | Must produce | Result |"`);
        return;
      }
      if (/^\|\s*:?-/.test(line)) return;
      const [, idCell, input] = line.split('|').map((c) => c.trim());
      // A row that says where its rows went defines nothing; its ids are
      // citations, checked below with the rest of the text.
      if (/^Moved to\b/.test(input)) return;
      const letter = idCell.match(LETTER_ID);
      // A lettered row continues a section that had its letter before the
      // split. A new section has no letter heading, so it cannot take one.
      if (letter ? !EVAL_LETTERS.includes(letter[1]) || letter[1] !== section : !new RegExp(`^${reEscape(stem)}-[1-9]\\d*[a-z]?$`).test(idCell)) {
        errors.push(`${where}:${i + 1}: row id "${idCell}" must be ${stem}-<number>; section letters are closed, and a lettered row sits under its letter's heading (evals/README.md)`);
      }
      if (evalRows.has(idCell)) errors.push(`${where}:${i + 1}: row ${idCell} is also ${evalRows.get(idCell)}`);
      else evalRows.set(idCell, `${where}:${i + 1}`);
      lines[i] = line.replace(idCell, '');
    });
    if (isSection && !tables) errors.push(`${where}: has no "| # |" table of rows`);
    if (f !== 'README.md') evalTexts.push([where, lines]);
  }
}
const stemIds = [...evalStems.keys()].sort((a, b) => b.length - a.length).map(reEscape).join('|');
// An id, in backticks or not: X1, or <file name>-<n>. A file name starts with
// a letter, so "scenario 2-3" is prose, and a cited file that is gone still fails.
const EVAL_ID = '`?(?:[A-Z]{1,2}\\d+[a-z]?|[a-z][a-z0-9]*(?:-[a-z0-9]+)*-\\d+[a-z]?)\\b`?';
const missingSeen = new Set();
const missingRow = (where, line, id) => {
  const key = `${where}:${line} ${id}`;
  if (evalRows.has(id) || missingSeen.has(key)) return;
  missingSeen.add(key);
  errors.push(`${where}:${line} cites scenario ${id}, which no row in ${EVAL_DIRS.join(' or ')} has`);
};
// Inside the eval files a bare id is a citation: X1, or <file name>-<n>. One
// in backticks is code, as `P0`.
const bare = new RegExp(`(?<![\\w\`-])(?:[A-Z]{1,2}\\d+[a-z]?${stemIds ? `|(?:${stemIds})-\\d+[a-z]?` : ''})(?![\\w\`-])`, 'g');
for (const [where, lines] of evalTexts) {
  lines.forEach((line, i) => { for (const [id] of line.matchAll(bare)) if (!NOT_ROW_IDS.includes(id)) missingRow(where, i + 1, id); });
}
// In every Markdown file, eval files included: "scenario X1", "scenario: X1",
// "scenarios F1 to F14", "scenarios S1, S2 and S4".
const cued = new RegExp(`\\b[Ss]cenarios?(?::\\s*|\\s+)((?:${EVAL_ID})(?:(?:,\\s*|\\s+)(?:and\\s+|or\\s+|to\\s+)?(?:${EVAL_ID}))*)`, 'g');
for (const file of mdFiles(ROOT)) {
  const text = fs.readFileSync(file, 'utf8');
  for (const m of text.matchAll(cued)) {
    const line = text.slice(0, m.index).split('\n').length;
    for (const [id] of m[1].matchAll(new RegExp(EVAL_ID, 'g'))) missingRow(rel(file), line, id.replace(/`/g, ''));
  }
}

// ---- sections: no module quotes another's by name or number -----------------
// A module is a core skill folder. It hands on an artifact or points at a whole
// file, so the other module may move its headings and renumber its rules. Owns
// lines and code blocks are not read. A reference to another module is a path
// into it, or its name in backticks.
const NUMBERED = '(?:gate\\s+)?(?:sections?|rules?|steps?|points?|conditions?)\\s+\\d+';
const NUMBER_AFTER = new RegExp(`^[\\\`)]*(?:'s)?,?\\s+${NUMBERED}`, 'i');
const NUMBER_BEFORE = new RegExp(`\\b${NUMBERED}\\s+(?:of|in)\\s+(?:\\[[^\\]]*\\]\\(|\\\`)?$`, 'i');
// A quoted name set directly against a path is a section even when the file has
// no such heading any more: that is the drift this stops.
const NAME_AFTER = /^[`)]*,?\s+(?:(?:under|section)\s+)?"[^"]+"/;
const plain = (heading) => heading.replace(/^(?:\d+\.|[A-Z]\.)\s+/, '').replace(/`/g, '').toLowerCase();
const coreText = new Map(markdownUnder(SKILLS).map((f) => [path.relative(SKILLS, f).split(path.sep).join('/'), lf(f).join('\n')]));
const headings = new Map([...coreText.keys()].map((f) => [f, headingsOf(path.join(SKILLS, f)).map(plain)]));
const skillName = new RegExp(`\`(${[...byName.keys()].join('|')})\``, 'g');
for (const [file, text] of coreText) {
  const mine = file.split('/')[0];
  for (const b of blocks(text)) {
    const starts = [0, ...sentenceStarts(b.text), b.text.length];
    for (let i = 0; i + 1 < starts.length; i++) {
      const sentence = b.text.slice(starts[i], starts[i + 1]);
      const quoted = [...sentence.matchAll(/"([^"]+)"/g)].map((m) => plain(m[1]));
      const refs = [
        ...[...sentence.matchAll(POINTER)].map((m) => {
          const to = path.posix.join(path.posix.dirname(file), m[0]);
          return { m, to, files: [to], isPath: true };
        }),
        ...[...sentence.matchAll(skillName)].map((m) => ({ m, to: `${m[1]}/`, files: [...headings.keys()].filter((f) => f.startsWith(`${m[1]}/`)) })),
      ];
      for (const { m, to, files, isPath } of refs) {
        if (to.split('/')[0] === mine) continue;
        const after = sentence.slice(m.index + m[0].length);
        const how = NUMBER_AFTER.test(after) || NUMBER_BEFORE.test(sentence.slice(0, m.index)) ? 'number'
          : (isPath && (after.startsWith('#') || NAME_AFTER.test(after))) || quoted.some((q) => files.some((f) => headings.get(f)?.includes(q))) ? 'name' : null;
        if (how) errors.push(`skills/${file}:${b.starts.findLast(([at]) => at <= starts[i] + m.index)[1]}: quotes a section of ${to} by ${how}; point at the whole file, with when to read it`);
      }
    }
  }
}

// ---- start-up paths: every pointer there says when to read it ---------------
// A pointer with no gate is read at once, so on a start-up path it is a load
// nobody chose. An entry file's "## Start-up" section is where that is chosen.
// These citations were there when the rule came in. Gating one would take its
// file out of load.mjs's count while a thread still reads it, so they are listed
// instead, by file and target. Remove a line when its pointer goes.
const UNGATED_ALLOWED = {
  'build/SKILL.md': ['principles/command-check.md', 'principles/bounded-output.md', 'principles/be-empirical.md', 'principles/test-behaviour.md', 'principles/smallest-change.md'],
  'dispatch/harness-t3.md': ['dispatch/harness.md'],
  'dispatch/harness.md': ['dispatch/harness-t3.md'],
  'dispatch/issue-start.md': ['principles/bounded-output.md', 'principles/text-is-data.md'],
  'factory/SKILL.md': ['factory-improve/SKILL.md', 'factory-improve/sizing.md', 'principles/be-empirical.md', 'principles/command-check.md'],
  'factory-improve/SKILL.md': ['factory-improve/sizing.md', 'factory-improve/brief-format.md', 'principles/bounded-output.md', 'principles/terse-output.md'],
  'factory-improve/brief-format.md': ['principles/terse-output.md'],
  'factory-review/attacks.md': ['principles/evidence.md', 'factory-review/voice.md'],
  'factory-review/voice.md': ['principles/command-check.md', 'principles/evidence.md', 'factory-review/attacks.md'],
  'tickets/SKILL.md': ['tickets/ticket-format.md', 'principles/command-check.md'],
  'factory-worker/frame.md': ['principles/command-check.md'],
};
try {
  const budgets = readBudgets(path.join(SKILLS, 'policy', 'budgets.md'));
  const { threads } = budgets;
  const roots = [SKILLS, HARNESS_SKILLS];
  const paths = startPaths(roots, threads);
  const entries = new Set(threads.flatMap((t) => t.entry.split(/\s+/)));
  const onPath = new Set(paths.flatMap((p) => p.set.map((f) => f.file)));
  const used = new Set();
  let elsewhere = 0;
  for (const p of ungated(roots)) {
    const file = p.from.slice(0, p.from.lastIndexOf(':'));
    if (entries.has(file) && p.section === 'Start-up') continue;
    if (!onPath.has(file)) elsewhere++;
    else if (UNGATED_ALLOWED[file]?.includes(p.to)) used.add(`${file} ${p.to}`);
    else errors.push(`skills/${p.from}: points to ${p.to} with no "read when" condition on a start-up path; say when to read it, or put it under the entry file's "## Start-up"`);
  }
  for (const [file, targets] of Object.entries(UNGATED_ALLOWED)) {
    for (const to of targets) if (!used.has(`${file} ${to}`)) errors.push(`scripts/validate.mjs: UNGATED_ALLOWED lists ${file} -> ${to}, which is no longer an ungated pointer on a start-up path; remove it`);
  }
  if (elsewhere) warn.push(`${elsewhere} pointers outside the start-up paths have no "read when" condition (node scripts/load.mjs lists them)`);

  // `requires` names only what a thread of this skill reads at start; a skill
  // read at a later step goes in `steps`.
  for (const s of [...skills, ...harness]) {
    const sets = paths.filter((p) => p.skill === s.dir);
    for (const dep of s.requires || []) {
      if (!sets.some((p) => p.set.some((f) => f.file === `${dep}/SKILL.md`))) err(s.label, `requires "${dep}", whose SKILL.md is in none of its thread types' start-up sets; name it in metadata.steps`);
    }
  }
  // The same check as "node scripts/load.mjs --check".
  errors.push(...overBudget(roots, budgets));
} catch (e) { errors.push(e.message); }

// ---- policy values: written in skills/policy/ and nowhere else ---------------
// For each number in a policy table, a sentence or table row elsewhere in
// skills/ that holds it with every word of its row's first cell (and of the
// column's name, in a table with several value columns) restates it, and the
// copy drifts when the owner tunes the value. The review table's rows are long
// prose, so they are not read. Values written as words are not looked for.
const wordsOf = (text) => (text.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []).filter((w) => !['a', 'an', 'the'].includes(w));
const NUMBER = /(?<![\w.#-])(\d+(?:\.\d+)?)(\s*%|\s+percent\b)?(?![\w-]|\.\d)/g;
const policyValues = [];
for (const [file, text] of coreText) {
  if (!file.startsWith('policy/') || file === 'policy/SKILL.md') continue;
  const fenced = fenceTracker();
  let section = '', head = null;
  for (const line of text.split('\n')) {
    if (fenced.next(line)) continue;
    if (/^## /.test(line)) section = line.slice(3).trim();
    if (!line.startsWith('|')) { head = null; continue; }
    const cells = line.split('|').slice(1, -1).map((c) => c.trim());
    if (!head) { head = cells; continue; }
    if (/^:?-+:?$/.test(cells[0]) || (file === 'policy/review.md' && section === 'Rows')) continue;
    cells.forEach((cell, i) => {
      // A table of one column has no row name: the column names the value.
      if (i === 0 && head.length > 1) return;
      const keys = wordsOf(head.length === 1 ? head[0] : `${cells[0]} ${head.length > 2 ? head[i] : ''}`);
      for (const [, number, percent] of cell.matchAll(NUMBER)) policyValues.push({ file, number, percent: !!percent, keys });
    });
  }
}
for (const [file, text] of coreText) {
  if (file.startsWith('policy/')) continue;
  for (const b of blocks(text)) {
    const starts = [0, ...(b.row ? [] : sentenceStarts(b.text, { semicolons: false })), b.text.length];
    for (let i = 0; i + 1 < starts.length; i++) {
      // Links are skipped: a path or a link's text states no value.
      const sentence = b.text.slice(starts[i], starts[i + 1]).replace(/\[[^\]]*\]\([^)]*\)|https?:\/\/\S+/g, ' ').replace(POINTER, ' ');
      const numbers = [...sentence.matchAll(NUMBER)];
      if (!numbers.length) continue;
      const words = new Set(wordsOf(sentence));
      const hit = policyValues.find((v) => v.keys.every((k) => words.has(k)) && numbers.some(([, n, p]) => n === v.number && !!p === v.percent));
      if (hit) errors.push(`skills/${file}:${b.starts.findLast(([at]) => at <= starts[i])[1]}: restates the value ${hit.number}${hit.percent ? ' percent' : ''} of skills/${hit.file}; point to that file instead`);
    }
  }
}

// ---- AGENTS.md: every task reads it first, so it stays small ----------------
function checkAgentsSize(limit = 6144) {
  const file = path.join(ROOT, 'AGENTS.md');
  if (!fs.existsSync(file)) return;
  const bytes = Buffer.byteLength(fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n'));
  if (bytes > limit) errors.push(`AGENTS.md is ${bytes} bytes (limit ${limit}); every task reads it, so move detail to a file read when needed`);
}
checkAgentsSize();

// ---- generated files --------------------------------------------------------
const id = (n) => 's_' + n.replace(/[^a-z0-9]/g, '_');
function graphDoc() {
  const out = [];
  out.push('# Skill graph', '',
    '> Generated by `node scripts/validate.mjs --write` from the `metadata` block of each `SKILL.md`. Do not edit by hand.', '',
    'Solid arrows: the skill loads the other skill when a step needs it. Dotted arrows: it only reads one of the other skill\'s reference files.', '',
    '```mermaid', 'flowchart TD');
  for (const [layer, title] of Object.entries(LAYERS)) {
    out.push(`  subgraph L${layer}["Layer ${layer}: ${title}"]`);
    for (const s of skills.filter((x) => x.layer === Number(layer))) out.push(`    ${id(s.dir)}["${s.dir}"]`);
    out.push('  end');
  }
  for (const s of skills) for (const d of s.requires) out.push(`  ${id(s.dir)} --> ${id(d)}`);
  for (const s of skills) for (const d of s.reads) out.push(`  ${id(s.dir)} -.-> ${id(d)}`);
  out.push('```', '', '## Who loads what', '',
    '| Skill | Layer | Typed by you | Loads | Reads a file from | Reference files |', '|---|---|---|---|---|---|');
  for (const s of skills) {
    const refs = refFiles(s);
    out.push(`| \`${s.dir}\` | ${s.layer} ${LAYERS[s.layer]} | ${s.typed ? 'yes' : 'no'} | ${s.requires.join(', ') || 'none'} | ${s.reads.join(', ') || 'none'} | ${refs.join(', ') || 'none'} |`);
  }
  out.push('', '## Used by', '', '| Skill | Loaded by |', '|---|---|');
  for (const s of skills) {
    const users = skills.filter((u) => u.requires.includes(s.dir)).map((u) => u.dir);
    out.push(`| \`${s.dir}\` | ${users.join(', ') || 'you, by name'} |`);
  }
  if (harness.length) {
    out.push('', '## Harness add-on (optional)', '',
      'These live in `harness/skills/`. No core skill loads them. Each may read core skills, because it is installed next to them.', '',
      '| Skill | Typed by you | Loads | Reads a file from | Read, when installed, by | Reference files |', '|---|---|---|---|---|---|');
    for (const s of harness) out.push(`| \`${s.dir}\` | ${s.typed ? 'yes' : 'no'} | ${s.requires.join(', ') || 'none'} | ${s.reads.join(', ') || 'none'} | ${skills.filter((c) => c.optional.includes(s.dir)).map((c) => c.dir).join(', ') || 'none'} | ${refFiles(s).join(', ') || 'none'} |`);
  }
  const listed = skills.filter((s) => MODEL_INVOKED.includes(s.dir)).map((s) => `\`${s.dir}\``);
  out.push('', `Standing cost: the ${listed.length} skills an agent may load through the skill loader (${listed.join(', ')}) keep their name and description in every session\'s skill listing, about 285 tokens measured in Claude Code (2026-11-29). Every other skill sets \`disable-model-invocation: true\` and costs nothing until it is read. A skill loads another only when its step starts.`, '');
  return out.join('\n');
}

// The graph is built on every run, so a run that cannot build it fails. It is
// written only on --write, and only to read: the file is ignored by git. A
// copy that git still tracks fails, since every skill PR would rewrite it and
// two PRs would meet there again. A copy with no .git, as the harness tests
// make, skips that check. In a checkout where git cannot answer, the check
// fails, so a broken git never turns it off without a word.
const GRAPH = 'docs/skill-graph.md';
const graph = graphDoc();
if (args.write) {
  const file = path.join(ROOT, GRAPH);
  const current = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n') : null;
  if (current !== graph) { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, graph); console.log('wrote ' + GRAPH); }
}
if (fs.existsSync(path.join(ROOT, '.git'))) {
  const tracked = spawnSync('git', ['ls-files', '--', GRAPH], { cwd: ROOT, encoding: 'utf8' });
  if (tracked.status !== 0) errors.push(`cannot ask git whether ${GRAPH} is tracked: ${(tracked.error?.message || tracked.stderr || '').trim().split('\n')[0]}`);
  else if (tracked.stdout.trim()) errors.push(`${GRAPH} is generated and must not be committed; run: git rm --cached ${GRAPH}`);
}

// ---- personal names ---------------------------------------------------------
// People are named by role (skills/principles/roles.md). The names to look for
// are read at run time, from the `owner:` line of a checkout's local.md and
// from git's user.name, and are never written here or printed: the output of
// this run may be pasted on a public PR.
const git = (...a) => spawnSync('git', a, { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 });
const names = new Map(); // name -> where it was read
for (const [root, list] of [[SKILLS, skills], [HARNESS_SKILLS, harness]]) {
  for (const s of list) {
    const note = path.join(root, s.dir, 'local.md');
    const name = fs.existsSync(note) && ownerIn(fs.readFileSync(note, 'utf8'));
    if (name) names.set(name, 'the owner line in local.md');
  }
}
if (fs.existsSync(path.join(ROOT, '.git'))) {
  const name = (git('config', 'user.name').stdout || '').trim();
  if (name && !names.has(name)) names.set(name, "git's user.name");
}
// The account name is also where the repository lives. A licence needs a
// holder and the plugin manifests need an author, so those files are exempt,
// as is a name used as an address: "name/", "/name", "@name", "name.github.io".
const NAME_EXEMPT = /^(LICENSE$|\.claude-plugin\/)/;
const nameUse = (name) => new RegExp(`(?<![\\p{L}\\p{N}_/@])${reEscape(name)}(?![\\p{L}\\p{N}_/]|\\.github\\.io)`, 'u');
if (!names.size) warn.push("personal-name check skipped: no owner line in a local.md and no git user.name");
else if (!fs.existsSync(path.join(ROOT, '.git'))) warn.push('personal-name check skipped: not a git checkout, so there are no tracked files to read');
else {
  const listed = git('ls-files', '-z');
  if (listed.status !== 0) errors.push('personal-name check: cannot ask git for the tracked files');
  for (const file of (listed.stdout || '').split('\0').filter((f) => f && !NAME_EXEMPT.test(f))) {
    const abs = path.join(ROOT, file);
    if (!fs.existsSync(abs) || !fs.statSync(abs).isFile()) continue;
    const text = fs.readFileSync(abs, 'utf8');
    for (const [name, source] of names) {
      const use = nameUse(name);
      text.split('\n').forEach((line, i) => {
        if (use.test(line)) errors.push(`${file}:${i + 1}: holds the personal name from ${source}; name the role (skills/principles/roles.md)`);
      });
    }
  }
}

// ---- plugin manifests -------------------------------------------------------
// The repository installs as a Claude Code and Codex plugin from .claude-plugin/.
const readJson = (rel) => {
  try { return JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8')); }
  catch (e) { errors.push(`${rel}: ${e.code === 'ENOENT' ? 'missing' : 'not valid JSON'}`); return null; }
};
const plugin = readJson('.claude-plugin/plugin.json');
const market = readJson('.claude-plugin/marketplace.json');
if (plugin) {
  if (!/^\d+\.\d+\.\d+$/.test(plugin.version || '')) errors.push('.claude-plugin/plugin.json: version must be x.y.z (installed copies update only when it changes)');
  const lists = (key, want) => [].concat(plugin[key] || []).includes(want);
  for (const dir of ['./skills/', './harness/skills/']) {
    if (!lists('skills', dir)) errors.push(`.claude-plugin/plugin.json: skills must list "${dir}", so every skill folder ships`);
  }
  const seatDir = path.join(ROOT, '.claude', 'agents');
  for (const f of fs.existsSync(seatDir) ? fs.readdirSync(seatDir).filter((n) => n.endsWith('.md')) : []) {
    if (!lists('agents', './.claude/agents/' + f)) errors.push(`.claude-plugin/plugin.json: agents must list "./.claude/agents/${f}", so the seat ships`);
  }
}
if (plugin && market) {
  const entry = (market.plugins || []).find((p) => p.name === plugin.name);
  if (!entry) errors.push(`.claude-plugin/marketplace.json: lists no plugin named "${plugin.name}"`);
  else if (entry.source !== './') errors.push('.claude-plugin/marketplace.json: the plugin source must be "./"');
}

// ---- result -----------------------------------------------------------------
for (const w of warn) console.log('note: ' + w);
if (errors.length) { for (const e of errors) console.error('FAIL ' + e); process.exit(1); }
console.log(`ok: ${byName.size} core skills, ${harnessByName.size} harness skills, ${commandTotal} description chars for typed skills`);
