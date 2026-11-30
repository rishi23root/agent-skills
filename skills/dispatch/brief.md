# The worker brief

Section 5 of `dispatch` gives the brief. This file holds the rest: briefs for
a read-only worker, a PR thread and a heavy child, each role's permission
mode, and what a brief may carry.

For a read-only worker (search, review, research, a council voice), replace
the Seat line with the one thing it must produce, and Boundaries with "Read
only. Change nothing." Keep the Forbidden line: every brief carries it, at
every mode. With no Seat line, add the sentence under "Naming a skill" that
says where its `../` file is. A reviewer is the exception: it changes nothing on the branch,
but may run checks in its own worktree of the PR's head. A reviewer that
may run in a sandbox gets a review pack instead: its brief names the pack's
folder where it would name the PR, and says to return the findings and
verdict as text (`review`, "Reviewing from a pack"). A reviewer's or
voice's brief names the `review` skill and no seat, and opens with the lines
in `review/level.md`: it reads the skill's file and does not ask the loader,
since a harness may hold a built-in skill of a similar name.

**A thread that owns a PR.** Not a worker (`../principles/depth.md`). In its
brief, replace "Do not start workers, apart from one read-only helper to
locate code" with: "You own this PR. Start its review and council voices as
subagents in this thread, and at most one heavy child, as
`../principles/depth.md` says. Start no builder." Keep the rest.

A reviewer or voice runs as a subagent of the PR's thread and still starts
clean (`../principles/independent-review.md`): a fresh context where the
harness can, nothing of the thread's conversation. `review/level.md` has its
first line. A worker that only locates code replies in the locator format in
[report-format.md](report-format.md).

**Locator fan-out.** When grounding spans three or more areas (modules,
folders or subsystems), do not read them yourself. Start one read-only locator
per area, all at once, within the caps in [SKILL.md](SKILL.md) section 2, on
the tier [allocation.md](allocation.md) gives for locating code. Read their
map, not the files. Under three areas, read them yourself: a cold start costs
more than a few reads. Only the top session fans out; a worker keeps its one
helper.

The role sets the permission mode. Start the worker in it
([harness.md](harness.md)): the brief's line only tells the worker; the
harness holds it.

- **Builder:** may accept its own edits, or run fully on its own, inside its
  own worktree only.
- **Reviewer, council voice, playtester, any other read-only worker:** the
  strictest mode that still runs checks with nobody there to approve them.
  Never edits. A real read-only lock is better when the worker needs to write
  nothing in its checkout.
- **The manager:** the loosest mode any of its workers needs, at most fully on
  its own. Supervised only when the owner is at the desk and nothing runs
  unattended.
- **No limits at all:** only in a throwaway sandbox, and never the manager.
  The one other case is an Antigravity reviewer or council voice in T3 that
  the owner starts by hand, for review roles only ([harness.md](harness.md),
  "Antigravity at full access"). Its Forbidden line also names the
  full-access list ([SKILL.md](SKILL.md) section 5). Leave that list out of
  every other brief.

No worker starts above the manager's mode, so a supervised manager's workers
are all supervised. A mode that runs checks alone may allow edits, so a
verdict for another head and patch than you sent is void. Later, the gate
voids it on any push that changes the patch.

Only `junior` and `mid` start as workers. `senior` and `10x` never do, though
any agent may work under them in its own session
(`../principles/seat-calls.md`).

**A heavy child** ([SKILL.md](SKILL.md) section 4) is not a worker either: it
is the top session of its own context and works under `10x`. What it may
start, and who may start it: `../principles/depth.md`. Its Seat line names
the `10x` skill. In its brief, replace "Do not start workers, apart
from one read-only helper to locate code" with: "You are a heavy child, not a
worker. Build this yourself in your own worktree. Start read-only workers
only, as `../principles/depth.md` says. Start no builder." Keep the rest.
A reviewer or council voice is not such a child: it loads no seat skill, as
`review` says, and takes the model `review` gives it.

## Naming a skill

A brief names a skill; the receiver finds it in its own install. Your skills
folder may not be theirs: another machine, account, provider or plugin cache.
So write no skill's file path in a brief, a task or a thread's first message,
and no typed command: in a delegated message it arrives as plain text.

- **Other files** are written `../<skill>/<file>`, relative to the skill the
  receiver loaded. A brief that loads no skill replaces the Seat line, so it
  says: "`../<skill>/<file>` is `<skill>/<file>` in a skills folder your
  harness reads. Not found: say so and stop."
- **Check that line**, where the brief asked for one, atop the first reply or
  the report. It names the skill the brief named and its folder. Another
  skill, no line, or the skill source in the checkout being worked on: stop
  that worker; its work does not count. An install that links to a
  repository elsewhere is still an install.
- **Not found** is a good answer: the receiver did not improvise. Do not
  send it a path of yours. Give the role to a provider or session that has
  the skills, or tell the owner which one lacks them.

## What a brief may carry

Give links and paths to the work: the ticket, the spec, the pack, the files
at stake. Never paste the conversation, a notes folder or file contents.
These paths must work where the worker runs: a worker in another worktree
or on another machine cannot see files not in git. Reading is where a
worker's tokens go, so a narrow brief is the cheapest saving: one logged
read-only run here used over 80,000 tokens.
