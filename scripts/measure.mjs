#!/usr/bin/env node
// Prints the repository's size numbers (#164): tracked files, skill-text bytes
// and each area. What a thread reads is load.mjs's report.
//
//   node scripts/measure.mjs          one line per number
//   node scripts/measure.mjs --json   the same as one JSON object
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { ROOT, parseArgs } from './lib.mjs';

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
};

if (json) {
  console.log(JSON.stringify(out, null, 2));
} else {
  console.log(`tracked-files ${out.trackedFiles}`);
  console.log(`tracked-bytes ${out.trackedBytes}`);
  console.log(`skill-text-bytes ${out.skillTextBytes}`);
  for (const a of out.areas) console.log(`area ${a.name} ${a.files} ${a.bytes}`);
}
