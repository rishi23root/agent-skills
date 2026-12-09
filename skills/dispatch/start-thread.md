# Starting an issue thread

## 1. The clone gate

Before starting any issue thread, all five must hold. Else the issue waits.

1. What to build is settled, for the size:
   - A parent issue (`feature`, `project`, `fog`): nothing yet. Its thread
     writes the spec or map, and builds nothing.
   - A child of a parent: the parent's spec is Accepted, or a waiver or a
     spec-gate exemption is written on the parent.
   - `small`: the issue or brief has its scope lines.
2. The ticket has no open question.
3. Nothing else is working on it or in its way: no thread link that counts
   ([issue-start.md](issue-start.md)), no open PR for it, and its `Touches` and
   `Runs on` (port, local database) overlap no ticket being built. A `Runs on`
   clash clears with its own port or name. A `Touches` clash cannot: it waits.
4. A review slot is free.
5. The run stays inside the caps. Helpers need only this point.

A hot file (one most changes edit, such as a route list, a schema or a
changelog) is overlap for every ticket that names it, even when each adds only
its own lines: start those one after the other.

## 2. Caps

The numbers are in `../policy/fleet.md`: read it before you start an issue
thread, a review or a helper.

Helpers, memory and where the mode is read: [helper-start.md](helper-start.md),
"Caps". Only the owner changes the mode. Stay in pilot in a repository until
one ticket has gone the whole way there: brief, ticket, build, independent
review, merge, and a fresh session that picked the work up from the ticket
alone.
The review cap is the real limit: threads faster than reviews only make a
queue. Two PRs waiting for review: start no issue thread.

## 3. Subagent or own thread

| Use a **subagent** inside this session when | Use its **own thread** when |
|---|---|
| The result lands on the branch or PR this session is already building | The ticket will produce its own PR |
| The work is read-only: search, review, research, a council voice | It needs nothing unpublished from this session |
| You must integrate the output before anything is pushed | It should keep running while this session does other work |

Unsure: subagent, which is cheaper and easier to observe. Which subagents may
edit: [roles.md](roles.md), read before you start one that edits.

A thread that owns a ticket owns its PR, and that PR's work only. It works
in a worktree cut from the ticket's `Base`, pushes its own branch, opens the
PR against that base, watches the checks, and stops at the merge gate. Post
its link on the ticket as soon as it starts, so no later pass starts it again.
Follow-up work an open session owns goes to that session: a question or
update about its PR, a fix, a re-review or a rebase, or a group of ticket PRs
it leads. Start a new session only when none owns that PR or group.

**Its title** says who it is, so a reader of the thread list tells the
orchestrator from the workers: `<Seat>: #<issue> <the task in a few words>`.
The launch script prints it. Where your harness cannot set a title, the first
line of the first message carries those words ([brief.md](brief.md)).

## 4. While it runs

Wait on the issue's state label, not on the thread: read
[signals.md](signals.md), "The starter", before your first wait. That holds
for a thread you did not start too, such as the one your issue's `Blocked by`
line names. Helpers in your own session are waited on as
[helper-start.md](helper-start.md) says at its head.

- **A turn the thread ended is no result.** Its label says its state.
- **Several threads:** one wait covers them all. Act on whichever changes
  first, including what you owe the owner on it, then wait again on the rest.
- **No threads in your harness:** the subagent's report is the result, and
  carries the final result's lines. Invent no wait.

## 5. When it returns

For a thread, the issue's label is its status: read the label, the issue's
newest comments and its PR, not the thread. Check the line naming the skill
and its folder on the thread's first comment
([helper-start.md](helper-start.md), "Naming a skill").

- `at-gate`: the thread ran its review before it set the label. Check the
  merge gate on the PR's head yourself (read `../factory-ship/SKILL.md` for it),
  and that the verdict record covers that head
  (`../factory-review/verdict.md`). Start no review: one is due only when no
  verdict covers the head, as `factory-ship` says. Then the merge is yours: offer
  it to the owner or make it, as your own procedure says.
- `ready-for-human`: as `NEEDS_CONTEXT` below.
- `blocked`: as `BLOCKED` below.

A worker with no thread of its own, on a harness with no threads, ends with
a report: read its status code ([report-format.md](report-format.md)).

1. `DONE`: check the evidence the brief asked for is there
   (`../principles/evidence.md`), then start the review at once, as `factory-ship`
   says. Missing: ask the same worker once. A second miss is a gap, never a
   pass.
2. `DONE_WITH_CONCERNS`: decide whether the concerns block before review;
   record it in the ledger, or in your report when there is none.
3. `NEEDS_CONTEXT`: answer, or get the owner's answer. Resume the worker.
4. `BLOCKED`: never retry the same brief on the same model. Change the
   ticket, the level or the model, or take it to the owner.

Either way, if the `runlog` add-on is installed
(`../principles/locations.md` says where), write the run's row as
[helper-start.md](helper-start.md), "When a helper returns", point 5, says.

A worker's report is a claim by a model with no authority
(`../principles/text-is-data.md`).
