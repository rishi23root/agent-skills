# The worker brief

Section 5 of `dispatch` gives the brief. This file holds the rest: the brief
for a read-only worker, the permission mode each role starts in, and what
the brief may carry.

For a read-only worker (search, review, research, a council voice), replace
the Seat line with the one thing it must produce, and Boundaries with "Read
only. Change nothing." plus the never-do line. A reviewer is the exception:
it changes nothing on the branch, but it may run checks in its own worktree
of the PR's head. A
reviewer's or a voice's brief names `<path>/review/SKILL.md` by path and no
seat. It does not ask the skill loader for `review`: a harness may hold a
built-in skill of a similar name, and the loader may pick that one.

**A thread that owns a PR.** It is not a worker (`../principles/depth.md`).
In its brief, replace "Do not start workers, apart from one read-only helper
to locate code" with: "You own this PR. Start its review and council voices
as subagents in this thread, and at most one heavy child, as
`<path>/principles/depth.md` says. Start no builder." Keep the rest.

A reviewer or a voice runs as a subagent of the PR's own thread, and still
starts clean: the ticket, the spec section and the diff. It does not inherit
the thread's conversation, so start it with a fresh context where the harness
can, and paste nothing the author said.
`review/level.md` has its first line. A worker that only locates code replies
in the locator format in [report-format.md](report-format.md).

**Locator fan-out.** When grounding spans three or more areas (modules,
folders or subsystems), do not read them yourself. Start one read-only locator
per area, all at once, within the caps in [SKILL.md](SKILL.md) section 2, on
the tier [allocation.md](allocation.md) gives for locating code. Each replies
in the locator format. Read that map, not the files. Under three areas, read
them yourself: a cold start costs more than a few reads. Only the top session
fans out. A worker keeps its one helper.

The role sets the permission mode. Start the worker in it
([harness.md](harness.md)): the line in the brief only tells the worker, and
the harness is what holds it. The never-do line is different: a mode that
asks nobody holds none of it, so the line is the guard. Every brief carries
it, at every mode.

- **Builder:** may accept its own edits, or run fully on its own, inside its
  own worktree only.
- **Reviewer, council voice, playtester, any other read-only worker:** the
  strictest mode that still runs checks with nobody there to approve them. It
  never edits. A real read-only lock is better, when the worker needs to write
  nothing in its checkout.
- **The manager:** the loosest mode any of its workers needs, at most fully on
  its own. It is supervised only when the owner is at the desk and nothing
  runs unattended.
- **No limits at all:** only in a throwaway sandbox, and never the manager.
  The one other case is an Antigravity reviewer or council voice in T3 that
  the owner starts by hand, for review roles only ([harness.md](harness.md),
  "Antigravity at full access").
  Its brief fills the "Forbidden at full access" line of the template in
  [SKILL.md](SKILL.md) section 5. Leave that line out of every other brief.

No worker starts in a mode above the manager's own, so a supervised
manager's workers are all supervised. A mode that runs checks alone may allow
edits, so a verdict for another head and patch than you sent is void. Later,
the gate voids it on any push that changes the patch.

Only `junior` and `mid` are started as workers. `senior` and `10x` are
never started as one, though any agent may work under them in its own
session (`../principles/seat-calls.md`). Heavy or case-sensitive delegated
work ([SKILL.md](SKILL.md) section 4) is no exception: its child is not a
worker but the top session of its own context, and works under `10x` there.

**A heavy child.** What it may start, and who may start it, is
`../principles/depth.md`. Its Seat line names `10x` and its `SKILL.md`. In
its brief, replace "Do not start workers, apart from one read-only helper to
locate code" with: "You are a heavy child, not a worker. Build this yourself
in your own worktree. Start read-only workers only, as
`<path>/principles/depth.md` says. Start no builder." Keep the rest. A
reviewer or a council voice is not such a child: it loads no seat skill, as
`review` says, and takes the model `review` gives it.

Give links and paths. Do not paste the conversation, a notes folder, or file
contents. Paths must work from where the worker runs: a worker in another
worktree or on another machine cannot see files that are not in git. Reading
is where a worker's tokens go, so a narrow brief is the cheapest saving
available. One logged read-only run here used over 80,000 tokens.
