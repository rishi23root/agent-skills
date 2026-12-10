# The go-ahead, and `/factory #N`

On "go ahead on #N", `/factory #N` or a standing grant that covers #N, read
the issue, its comments and its linked PRs. You build nothing here.

1. **Taken?** A thread link that still counts
   (`../dispatch/issue-start.md`), a label that says a thread holds it (`in-progress`, `under-review`, `changes-asked`, `at-gate`, `blocked`, `paused`) or an open PR for
   it (an open final PR of a run is not one): report that link and start
   nothing. So two go-aheads start one thread.
2. **Approve.** No Technical Dependencies block: say so and start nothing.
   Record a go-ahead, or a standing grant that covers #N, and set
   `ready-for-agent`, as `../tickets/states.md` says. Only the
   owner approves: `/factory #N` alone is not a go-ahead. With no label and
   no grant, ask "Go ahead on #N?" and start nothing.
3. **Start.** One request that needs two or more PRs: read `../factory-ship/run.md`
   first. Read `Start work` in `../dispatch/switches.md` before you start one:
   the `ready-for-agent` label alone may not be the word to start. Start one
   issue thread at the level and mode on the issue, with the brief of
   `../dispatch/brief.md`, through the harness add-on's launch script,
   `launch.mjs`, when it is installed (`../principles/locations.md` says
   where). Write the `seatLine` it prints in this thread before the start,
   and give `--why` when it refuses without one. With no launch script, copy
   the level's row from `../policy/seniority.md` into the brief. A `small`
   issue starts once the
   clone gate passes. A parent's thread writes the spec or map and files the
   children; a child it marks `ready-for-agent` starts the same way, with no
   go-ahead of its own. A gate or cap that does not pass leaves the issue
   `ready-for-agent`: say what it waits for. No threads in this harness: run
   it as one subagent in its own checkout, or give the owner `/factory-worker #N` to
   type in a new session and leave the labels: that session takes the issue.
4. Unless you handed it to the owner, post the run's link on the issue and set
   `in-progress` in its place. The thread owns its work to the merge gate. You
   check what it returns, and merge as [orchestrator.md](orchestrator.md),
   section 5, says.
