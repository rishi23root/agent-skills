// The state labels two scripts read: launch.mjs and wait.mjs. What each one
// means is skills/tickets/states.md, "States".
export const STATES = ['needs-triage', 'needs-info', 'needs-owner', 'ready-for-agent', 'in-progress', 'blocked', 'paused', 'under-review', 'changes-asked', 'at-gate', 'ready-for-human', 'wontfix'];
// A thread is at work, so one of these held too long is a stall.
export const WORKING = ['in-progress', 'under-review', 'changes-asked'];
// A thread owns the issue: nothing else starts on it, or on its files.
export const HELD = [...WORKING, 'blocked', 'paused', 'at-gate'];

// Default name to the project's name, from the profile's "## Tracker" table.
export function labelNames(profile) {
  const names = Object.fromEntries(STATES.map((s) => [s, s]));
  const tracker = profile.split(/^## /m).find((part) => /^Tracker\s*$/m.test(part.split('\n')[0])) || '';
  for (const [, from, to] of tracker.matchAll(/^\|([^|\n]*)\|([^|\n]*)\|/gm)) {
    const [name, used] = [from, to].map((cell) => cell.replace(/`/g, '').trim());
    // A cell that only says the line is open is no label name, as in setup.mjs.
    if (STATES.includes(name) && !/^(not set|none|-|—)?$/i.test(used)) names[name] = used;
  }
  return names;
}
