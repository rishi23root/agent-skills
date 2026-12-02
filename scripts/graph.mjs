#!/usr/bin/env node
// Builds docs/skill-graph.html: an interactive graph of who calls whom.
// Nodes: the core skills, and the skills of the optional harness add-on.
// Everything is read from the same files the agents read, so it cannot drift.
//
//   node scripts/graph.mjs           write the page
//   node scripts/graph.mjs --check   fail if the page on disk is stale
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, HARNESS_SKILLS, loadSkills, parseArgs, posix } from './lib.mjs';

const REPO = 'https://github.com/rishi23root/agent-skills';
const OUT = path.join(ROOT, 'docs', 'skill-graph.html');
const TEMPLATE = path.join(ROOT, 'scripts', 'graph.template.html');
const KIND = { manager: 'manager', 'front-door': 'front', seat: 'seat', procedure: 'procedure' };

const nodes = [];
const edges = [];
const edge = (from, to, type) => edges.push({ from, to, type });

// Every skill and the edges declared in its metadata.
const core = loadSkills().filter((s) => !s.missing);
const addon = loadSkills(HARNESS_SKILLS).filter((s) => !s.missing);
const addonNames = new Set(addon.map((s) => s.name));
for (const s of [...core, ...addon]) {
  const dir = path.dirname(s.file);
  const refs = fs.readdirSync(dir)
    .filter((f) => f.endsWith('.md') && f !== 'SKILL.md' && f !== 'local.md').sort();
  nodes.push({
    id: s.name, kind: s.root === HARNESS_SKILLS ? 'addon' : KIND[s.role] || 'procedure', label: s.name,
    desc: s.description, layer: s.layer,
    typed: s.typed,
    refs, url: `${REPO}/blob/main/${posix(path.relative(ROOT, s.file))}`,
  });
  for (const r of s.requires) edge(s.name, r, 'LOADS');
  for (const r of s.reads) edge(s.name, r, 'READS_FILE_FROM');
  for (const r of s.escalates) edge(s.name, r, 'ESCALATES_TO');
  // A checkout may lack the add-on; an edge to a missing node would break the page.
  for (const r of s.optional) if (addonNames.has(r)) edge(s.name, r, 'CAN_USE');
}
// The walkthrough runs in the view of the core skills, so it may name only those.
const skillNames = new Set(core.map((s) => s.name));

const template = fs.readFileSync(TEMPLATE, 'utf8').replace(/\r\n/g, '\n');

// The walkthrough's steps are written in the template. A {name} in a step is a
// skill the page lights, so a name that is not a skill would light nothing.
const walkBlock = template.match(/<script type="application\/json" id="walk-steps">([\s\S]*?)<\/script>/);
const walkErrors = [];
let steps = [];
if (!walkBlock) walkErrors.push('the walk-steps block is missing');
else {
  try { steps = JSON.parse(walkBlock[1]); } catch (e) { walkErrors.push(`the walk-steps block is not valid JSON: ${e.message}`); }
}
if (!walkErrors.length && (!Array.isArray(steps) || !steps.length)) walkErrors.push('the walk-steps block has no steps');
steps.forEach((step, i) => {
  const names = [...String(step.text || '').matchAll(/\{([^{}]*)\}/g)].map((m) => m[1]);
  if (!step.title || !names.length) walkErrors.push(`step ${i + 1} needs a title and a text that names at least one {skill}`);
  for (const name of names) {
    if (!skillNames.has(name)) walkErrors.push(`step ${i + 1} names "${name}", which is not a core skill in the graph`);
  }
});
if (walkErrors.length) {
  console.error(`scripts/graph.template.html, the walkthrough:\n  ${walkErrors.join('\n  ')}`);
  process.exit(1);
}

const data = JSON.stringify({ repo: REPO, nodes, edges }).replace(/</g, '\\u003c');
const html = template.replace('__DATA__', () => data);

if (parseArgs(process.argv.slice(2)).check) {
  const onDisk = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8').replace(/\r\n/g, '\n') : '';
  if (onDisk !== html) {
    console.error('docs/skill-graph.html is stale. Run: node scripts/graph.mjs');
    process.exit(1);
  }
  console.log('docs/skill-graph.html is up to date.');
} else {
  fs.writeFileSync(OUT, html);
  console.log(`Wrote docs/skill-graph.html: ${nodes.length} nodes, ${edges.length} edges.`);
}
