# Roles

Who may start whom, what each role builds, and in which mode. This is the one
table. Every other file that speaks about starting a run cites it and does not
restate it (decision #81).

| Role | What it is | May start | Builds | Mode |
|---|---|---|---|---|
| **Orchestrator** | The session that runs `factory`, or the dispatcher | An issue thread for an approved issue, inside the caps. Helpers | Nothing, a `trivial` change aside | Fully on its own |
| **Issue thread** | One approved issue and its one PR, under the seat on the issue | Helpers. At most one heavy child | Its own PR, in its own worktree | Fully on its own |
| **Helper** | A read-only subagent: a reader, locator, reviewer, council voice or synthesizer | Nothing | Nothing | Its parent's, or stricter. Read-only by its brief |

## No builder is ever a child

Work that needs another PR becomes another issue. Whoever finds it files it,
as `../tickets/SKILL.md`, "Work found on the way", says, and starts nothing
for it. Two runs edit without being an issue thread, and only these two:

- **The heavy child.** An issue thread's one heavy child builds a part of
  that thread's own PR, in its own worktree, under `10x`
  ([SKILL.md](SKILL.md) section 4). It starts helpers only, and never a
  second one. It opens no PR of its own.
- **A harness with no threads** (the last column of
  [harness.md](harness.md)). The issue runs as one subagent of the
  orchestrator in its own checkout, or in a session the owner opens. This is
  the one case where a builder is a child. In all else it is the issue
  thread.

## Who is which

- **Approved** means labelled `ready-for-agent`. Who may set that label,
  including the one case where a thread may set it on a child of its approved
  parent: `../tickets/SKILL.md`, "States". An agent starts a thread for no
  other issue.
- **A thread started on an approved issue** is that issue's thread, whatever
  skill its first message names. It loads the seat on the issue.
- **A session the owner opens** with `factory` is the orchestrator. Under a
  seat, it is the issue thread for its task.
- **Older names.** "Manager" in other files means the orchestrator. "Worker",
  as in the worker brief and the worker report, means an issue thread or a
  helper.

## What an issue thread leaves

- A `small` issue: its PR, at the merge gate.
- A `feature`, `project` or `fog` parent issue: the spec or the map on the
  parent, and one child issue per PR. It builds none of the children. The
  orchestrator starts a thread for each child once the child is approved.

## Modes

The Mode column is the loosest mode a run may start in. A stricter mode is
always allowed. Supervised is right when the owner is at the desk and
nothing runs unattended. No run starts above its parent's mode, so a
supervised orchestrator's threads and helpers are all supervised.

Nothing an agent starts runs with no limits. The one exception is a thread
the owner starts by hand, under the harness add-on's rule for it on its T3
page. How to set a mode on each start: [harness.md](harness.md).

A helper takes a real read-only lock where its harness has one and it writes
nothing. A T3 narrow mode pauses for a person; it is not a lock.

## Caps and limits

- The caps count open issue threads and helpers ([SKILL.md](SKILL.md)
  section 2).
- A run whose brief says to start nothing starts nothing and reports.
- An issue thread that needs work it may not start files an issue for it. A
  helper says so in its report. Neither starts it.
