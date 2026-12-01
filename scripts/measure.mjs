#!/usr/bin/env node
// Prints the repository's size numbers (#164): tracked files, skill-text bytes,
// each area, and what each role reads on a standard run.
//
//   node scripts/measure.mjs          one line per number
//   node scripts/measure.mjs --json   the same as one JSON object
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { ROOT, parseArgs } from './lib.mjs';

const words = (s) => s.trim().split(/\s+/);
// A read-list name is a path under skills/, unless it starts with harness/.
// P: stands for principles/.
const expand = (s) => words(s).map((n) => (n.startsWith('harness/') ? n : 'skills/' + n.replace(/^P:/, 'principles/')));

// A role's list holds only the files its standard run always reads, on T3 Code
// with the add-on. A change that moves a file or a read path edits the list.
const builder = (seat) => expand(`
  ${seat}/SKILL.md dispatch/issue-start.md P:text-is-data.md P:seat-calls.md build/SKILL.md P:command-check.md
  P:bounded-output.md P:test-behaviour.md P:smallest-change.md P:evidence.md dispatch/report-format.md ship/SKILL.md
  ship/pr-text.md P:terse-output.md P:roles.md P:human-gates.md dispatch/harness.md dispatch/harness-t3.md P:depth.md
  review/SKILL.md P:independent-review.md review/level.md review/council.md dispatch/SKILL.md dispatch/role-table.md
  dispatch/allocation.md harness/skills/runlog/SKILL.md harness/skills/runlog/health.md P:locations.md
  dispatch/brief.md review/verdict.md review/fix-loop.md
`);

const ROLES = {
  orchestrator: expand(`
    factory/SKILL.md dispatch/issue-start.md tickets/SKILL.md P:text-is-data.md dispatch/role-table.md
    dispatch/SKILL.md P:depth.md P:seat-calls.md dispatch/allocation.md harness/skills/runlog/SKILL.md
    harness/skills/runlog/health.md P:locations.md dispatch/brief.md P:command-check.md dispatch/harness.md
    dispatch/harness-t3.md factory/orchestrator.md factory/owner-reply.md P:terse-output.md
    dispatch/report-format.md P:evidence.md ship/SKILL.md review/verdict.md review/SKILL.md
    P:independent-review.md P:human-gates.md
  `),
  junior: builder('junior'),
  mid: builder('mid'),
  'mid-feature-parent': expand(`
    mid/SKILL.md dispatch/issue-start.md P:text-is-data.md P:seat-calls.md spec/SKILL.md tickets/SKILL.md
    tickets/ticket-format.md dispatch/role-table.md P:command-check.md dispatch/report-format.md
    P:human-gates.md P:terse-output.md P:evidence.md
  `),
  'senior-project-parent': expand(`
    senior/SKILL.md dispatch/issue-start.md P:text-is-data.md P:seat-calls.md P:command-check.md spec/SKILL.md
    tickets/SKILL.md tickets/ticket-format.md dispatch/role-table.md dispatch/SKILL.md P:depth.md
    dispatch/report-format.md P:human-gates.md P:terse-output.md P:evidence.md
  `),
  'review-voice': expand(`
    review/SKILL.md P:independent-review.md P:command-check.md review/level.md P:bounded-output.md
    P:test-behaviour.md P:smallest-change.md P:terse-output.md P:roles.md review/verdict.md ship/pr-text.md
    P:evidence.md
  `),
};

// First match wins. A file no area claims counts as "Everything else".
const AREAS = [
  ['skills/', ['skills/']],
  ['harness/skills/', ['harness/skills/']],
  ['docs/decisions/', ['docs/decisions/']],
  ['docs/contracts/', ['docs/contracts/']],
  ['evals/ and harness/evals/', ['evals/', 'harness/evals/']],
  ['harness/docs/, docs/research/, templates', ['harness/docs/', 'docs/research/', 'templates/', 'harness/templates/']],
  ['Scripts and their tests', ['scripts/', 'harness/scripts/']],
  ['Everything else', ['']],
];

const { json } = parseArgs(process.argv.slice(2));

const missing = [...new Set(Object.values(ROLES).flat())].filter((f) => !fs.existsSync(path.join(ROOT, f)));
if (missing.length) {
  for (const f of missing) console.error(`measure: listed file does not exist: ${f}`);
  process.exit(1);
}

const size = (f) => fs.statSync(path.join(ROOT, f)).size;
const total = (files) => ({ files: files.length, bytes: files.reduce((sum, f) => sum + size(f), 0) });

const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: ROOT, encoding: 'utf8' }).split('\0').filter(Boolean);
const areaOf = (f) => AREAS.find(([, prefixes]) => prefixes.some((p) => f.startsWith(p)))[0];
const areas = AREAS.map(([name]) => ({ name, ...total(tracked.filter((f) => areaOf(f) === name)) }));
const all = total(tracked);
const out = {
  trackedFiles: all.files,
  trackedBytes: all.bytes,
  skillTextBytes: total(tracked.filter((f) => ['skills/', 'harness/skills/'].includes(areaOf(f)))).bytes,
  areas,
  roles: Object.entries(ROLES).map(([name, files]) => ({ name, ...total(files) })),
};

if (json) {
  console.log(JSON.stringify(out, null, 2));
} else {
  console.log(`tracked-files ${out.trackedFiles}`);
  console.log(`tracked-bytes ${out.trackedBytes}`);
  console.log(`skill-text-bytes ${out.skillTextBytes}`);
  for (const a of out.areas) console.log(`area ${a.name} ${a.files} ${a.bytes}`);
  for (const r of out.roles) console.log(`role ${r.name} ${r.files} ${r.bytes}`);
}
