# Role: issue thread

Before you start any run, read [roles.md](roles.md): the rules every role
shares.

| Role | What it is | May start | Builds | Mode |
|---|---|---|---|---|
| **Issue thread** | One approved issue, or one group of them, and its one PR, at the level and mode on the issue | Helpers. At most one heavy child | Its own PR, in its own worktree | Fully on its own |

## What an issue thread leaves

- A `small` issue: its PR, at the merge gate, whatever the level. The thread
  runs the review's fix loop itself; no level above it takes the PR over.
- A `feature`, `project` or `fog` parent issue: the spec or the map on the
  parent, and one child issue per PR. It builds none of the children. The
  orchestrator starts a thread for each child once the child is approved.
