# Role: issue thread

Before you start any run, read [roles.md](roles.md): the rules every role
shares.

| Role | What it is | May start | Builds | Mode |
|---|---|---|---|---|
| **Issue thread** | One approved issue, or one group of them, and its one PR, at the level and mode on the issue | Helpers. A piece's builder: a junior, or a mid on escalation. At most one heavy child. One PR runner at a time | Its own PR, in its own worktree. A lead hands the building to a junior | Fully on its own |

## Its piece's builder

A junior, or the mid that takes a piece over: a subagent that builds a piece of this thread's PR, in this thread's checkout.
It starts nothing, opens no PR, and runs in its lead's mode or stricter. Read
[builder.md](builder.md) before you start one.

## Its PR runner

A fresh subagent at the `junior` seat that opens this thread's PR, starts
the review voices the thread picked, and waits for them. It edits no file
and decides nothing. Read [pr-runner.md](pr-runner.md) before you start
one.

## What an issue thread leaves

- A `small` issue: its PR, at the merge gate, whatever the level. The thread
  runs the review's fix loop itself; no level above it takes the PR over.
- A `feature`, `project` or `fog` parent issue: the spec or the map on the
  parent, and one child issue per PR. It builds none of the children. The
  orchestrator starts a thread for each child once the child is approved.
