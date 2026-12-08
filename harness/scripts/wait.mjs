#!/usr/bin/env node
// Waits until a state label changes on one of a run's issues or PRs, so an
// orchestrator's waiting costs no model tokens (skills/dispatch/signals.md,
// "The starter"). It reads labels with the GitHub CLI (`gh`). It reads no
// thread, writes nothing and merges nothing. Run it in the project's checkout.
//
//   node harness/scripts/wait.mjs <number>[=<state>]... [--max <s>] [--every <s>]
//
// <state> is what the caller last saw, by its default name: a label that differs
// already returns at once. With none, the first read is the starting point, and
// one already closed returns at once.
// --max: the longest this call runs (540, under a caller's 10-minute shell
// limit). --every: seconds between reads (60).
//
// Prints one JSON object and exits 0:
//   { "result": "changed" | "stalled" | "timeout", "items": [...], "next": [...] }
// `next` is the arguments for the next wait. A stalled one carries @<time>
// there, so its clock starts again. Exit 2: the labels could not be read.
//
// A state is the item's state label, `closed` (a merged PR too), `none`, or
// two labels joined by "+". Stalled: one working label held longer than the
// row in skills/policy/fleet.md, "Limits", or in the project's own copy.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { labelNames, STATES, WORKING } from './states.mjs';

const REPO = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const ITEM = /^#?(\d+)(?:=([\w+-]+)(?:@(\d{4}-\d\d-\d\dT[\d:.]+Z))?)?$/;
const STALL_ROW = /^\|\s*Minutes on one working label before it is stalled\s*\|\s*(\d+(?:\.\d+)?)\s*\|/m;
const FAILURES = 3;

function fail(why) {
  console.log(JSON.stringify({ result: 'error', reason: why }));
  process.exit(2);
}

function parseCommand(args) {
  const options = { max: 540, every: 60, items: [] };
  for (let i = 0; i < args.length; i++) {
    const option = args[i].match(/^--(max|every)$/)?.[1];
    if (option) {
      options[option] = Number(args[++i]);
      // A day at most: a longer timer overflows and spins.
      if (!(options[option] > 0 && options[option] <= 86400)) return null;
      continue;
    }
    const [, number, state, ack] = args[i].match(ITEM) || [];
    if (!number || (ack && Number.isNaN(Date.parse(ack)))) return null;
    options.items.push({ number: Number(number), state, ack: ack ? Date.parse(ack) : 0 });
  }
  return options.items.length ? options : null;
}

const read = (file) => {
  try { return fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n'); } catch (e) {
    if (e.code === 'ENOENT') return '';
    return fail(`cannot read ${path.basename(file)}: ${e.message}`);
  }
};

function projectSettings() {
  const top = spawnSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' });
  const project = top.status === 0 ? top.stdout.trim() : process.cwd();
  const profile = read(path.join(project, 'docs', 'agents', 'factory.md'));
  const copy = profile.replace(/<!--[\s\S]*?-->/g, '').match(/^- \*\*fleet\.md:\*\*\s*`?([^`\s]+)/m)?.[1];
  const own = copy && !copy.includes('..') ? read(path.join(project, copy)) : '';
  const minutes = Number((own.match(STALL_ROW) || read(path.join(REPO, 'skills', 'policy', 'fleet.md')).match(STALL_ROW))?.[1]);
  if (!(minutes > 0)) fail('skills/policy/fleet.md has no stall time row');
  return { names: labelNames(profile), stall: minutes * 60000 };
}

// null: the call failed, which may pass.
function gh(args) {
  const r = spawnSync('gh', args, { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024, timeout: 60000 });
  return r.status === 0 ? r.stdout : null;
}

function stateOf(number, names) {
  const out = gh(['api', `repos/{owner}/{repo}/issues/${number}`]);
  let issue;
  try { issue = JSON.parse(out); } catch { return null; }
  if (!issue) return null;
  if (issue.state === 'closed') return 'closed';
  const has = (issue.labels || []).map((l) => l.name);
  return STATES.filter((s) => has.includes(names[s])).join('+') || 'none';
}

// When the label was last put on. null: it could not be read.
function labelledAt(number, label) {
  const out = gh(['api', '--paginate', `repos/{owner}/{repo}/issues/${number}/events`,
    '--jq', '.[] | select(.event == "labeled") | .created_at + "\\t" + .label.name']);
  if (out === null) return null;
  const times = out.split('\n').map((l) => l.split('\t')).filter(([, name]) => name === label).map(([at]) => Date.parse(at));
  return times.length ? Math.max(...times) : Date.now();
}

async function main() {
  const command = parseCommand(process.argv.slice(2));
  if (!command) {
    console.error('usage: wait.mjs <issue or PR number>[=<state>]... [--max <seconds>] [--every <seconds>]');
    process.exit(2);
  }
  const { names, stall } = projectSettings();
  const { items, max, every } = command;
  const end = Date.now() + max * 1000;
  const finish = (result, found) => {
    const next = items.filter((i) => i.state !== 'closed')
      .map((i) => (i.state ? `${i.number}=${i.state}${i.ack ? `@${new Date(i.ack).toISOString()}` : ''}` : String(i.number)));
    console.log(JSON.stringify({ result, items: found, next }, null, 2));
  };

  let failures = 0;
  let readOnce = false;
  for (;;) {
    const changed = [];
    const stalled = [];
    let missed = false;
    for (const item of items) {
      const now = stateOf(item.number, names);
      if (now === null) { missed = true; continue; }
      // Closed with no starting state is news too: it is never waited on again.
      if (item.state ? item.state !== now : now === 'closed') {
        changed.push({ number: item.number, state: now, was: item.state });
        item.ack = 0;
        item.since = undefined;
      }
      item.state = now;
      if (!WORKING.includes(now)) continue;
      item.since ??= labelledAt(item.number, names[now]) ?? undefined;
      if (item.since === undefined) { missed = true; continue; }
      const held = Date.now() - Math.max(item.since, item.ack);
      if (held >= stall) stalled.push({ item, said: { number: item.number, state: now, minutes: Math.floor((Date.now() - item.since) / 60000) } });
    }
    if (changed.length) return finish('changed', changed);
    if (stalled.length) {
      for (const { item } of stalled) item.ack = Date.now();
      return finish('stalled', stalled.map((s) => s.said));
    }
    failures = missed ? failures + 1 : 0;
    readOnce ||= !missed;
    const done = Date.now() + every * 1000 > end;
    if (failures >= FAILURES || (done && !readOnce)) fail('gh could not read the labels');
    if (done) return finish('timeout', []);
    await new Promise((resolve) => setTimeout(resolve, every * 1000));
  }
}

await main();
