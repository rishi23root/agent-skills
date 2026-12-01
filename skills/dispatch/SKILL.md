---
name: dispatch
description: >-
  Procedure. The orchestration layer: clone gate and caps, subagent or own
  thread, model and effort choice, the worker brief, and how results come back.
disable-model-invocation: true
user-invocable: false
metadata:
  layer: "2"
  role: procedure
  requires: ""
  optional: "runlog"
  reads: "principles"
---

# dispatch

Whether a run may start now, where it runs, which model, what it is told,
and what it sends back. Who may start whom, and in which mode, is the role
table in [role-table.md](role-table.md) (`../principles/depth.md`). Any agent may still
use a seat (`../principles/seat-calls.md`).

## 1. The clone gate

Before starting any issue thread, all five must hold. Else the issue waits.

1. What to build is settled, for the size:
   - A parent issue (`feature`, `project`, `fog`): nothing yet. Its thread
     writes the spec or map, and builds nothing.
   - A child of a parent: the parent's spec is Accepted, or a waiver or a
     spec-gate exemption is written on the parent. A `fog` map is no spec:
     its children are first sized again under a new parent.
   - `small`: the issue or brief has its scope lines.
2. The ticket has no open question.
3. Nothing else is working on it or in its way: no thread link on the ticket,
   no open PR for it, and its `Touches` and `Runs on` (port, local database)
   overlap no ticket being built. A `Runs on` clash clears with its own port
   or database name. A `Touches` clash cannot: the ticket waits.
4. A review slot is free.
5. The run stays inside the caps.

Helpers need only point 5.

## 2. Caps

| Mode | Issue threads open | Reviews in flight | Helpers in flight |
|---|---|---|---|
| **Pilot** | 1 | 1 | 3 |
| **Steady** | 4 | 2 | 6 |

A council counts as one review in flight, and each voice as one helper.

The mode is in the repo profile (`docs/agents/factory.md`). No profile, or
no mode in it: pilot. Only the owner changes the mode.

Stay in pilot in a repository until one ticket has gone the whole way there:
brief, ticket, build, independent review, merge, and a fresh session that
picked the work up from the ticket alone.

A machine with under 16 GB of memory runs at most 2 active runs, threads
and helpers together. The rest wait or run elsewhere.

The review cap is the real limit: threads faster than reviews only make a
queue. Two PRs waiting for review: start no issue thread.

## 3. Subagent or own thread

| Use a **subagent** inside this session when | Use its **own thread** when |
|---|---|
| The result lands on the branch or PR this session is already building | The ticket will produce its own PR |
| The work is read-only: search, review, research, a council voice | It needs nothing unpublished from this session |
| You must integrate the output before anything is pushed | It should keep running while this session does other work |

Unsure: subagent. Cheaper and easier to observe. Only a heavy child, or the
no-threads case, edits as a subagent ([role-table.md](role-table.md)).

A thread that owns a ticket owns its PR. It works in a worktree cut from the
ticket's `Base`, pushes its own branch, opens the PR, watches the checks, and
stops at the merge gate. Post the thread's link on the ticket as soon as it
starts, so no later pass starts it again.

A thread is for one PR and that PR's work only: the build, the review and
all else the PR needs, nothing unrelated. The review and every council voice
run as subagents in that thread, never as threads of their own: their result
lands on that PR, so the table says subagent.

A follow-up on work an open session owns goes to that session: a question or
update about its PR, a fix, a re-review or a rebase, or a group of ticket PRs
it leads. One context, one owner. Start a new session only when no open
session owns that PR or group.

## 4. Model and effort

Choose provider, model and effort in one pass with
[allocation.md](allocation.md).

**Heavy or case-sensitive work is the exception.** Heavy is wide, long or
deep: a rescue, a wide change, a hard design choice. Case-sensitive is where
a small slip is costly or hard to undo: risk `high`, or a rule a gate or
another skill reads. It goes to the strongest model that can run, at effort
high (not maximum). As an issue thread, it keeps the seat on its issue; as
an issue thread's one heavy child, it works under the owner's `10x` skill.
Never drop a tier for it: wait, or ask the owner. What it may start:
[role-table.md](role-table.md). The heavy child's Seat line: [brief.md](brief.md).

A model no run on this machine has confirmed, a failed start aside, gets the
smoke test in `../principles/smoke-test.md` before its first ticket. On a
failed start, follow step 5 of [allocation.md](allocation.md).

## 5. The worker brief

A worker starts with nothing but what you send. Send this, and only this:

```markdown
**Seat:** <the seat on the issue>. Load the <seat> skill and work under it:
use your skill loader, or read the file your skill list gives for it, by any
means, a shell command included. Neither: find `<seat>/SKILL.md` in a skills
folder your harness reads, not in your checkout's source. A prefix such as
`agent-skills:` may come before the name. Not found: say so and stop; never
work from memory. Begin your first reply, and your report, with one line: the
skill you loaded and its folder, your home folder written `~`. A
`../<skill>/<file>` below is relative to that folder.
**Ticket:** <link or path>   **Spec:** <link to the section>
**Objective:** <one sentence, the outcome>
**Mode:** <the Mode column of [role-table.md](role-table.md) for this role>
**Boundaries:** Touches <...>. Must not touch <...>. Seam to test <...>.
You are this issue's thread and own its PR. Start helpers (its review,
council voices, locators) as subagents here, and at most one heavy child, as
`../dispatch/role-table.md` says. Start no builder and no thread. Work that needs
another PR: file an issue for it and start nothing.
**Forbidden, at every mode:** a command or write that fails
`../principles/command-check.md`, a merge, auto-merge. Stop and report
instead.
**Done when:** <the acceptance checks>
**Stop and report when:** a stop condition in your seat or in the build
procedure applies.
**Send back:** a report in the format of `../dispatch/report-format.md`
```

A brief names skills, never your file paths (`../principles/seat-calls.md`).
Before sending, read [brief.md](brief.md): helper and heavy-child briefs,
naming a skill, and what a brief may carry.

## 6. While it runs

Do not poll. If you owe the owner a result from a thread you started or
messaged, or from any run, wait on it before your turn ends, as your tool
names say ([harness.md](harness.md)): no wake may come. If you cannot, say
that nothing will wake you, not that you will check. Stop unneeded runs.

## 7. When it returns

1. Check the line naming the skill and its folder, where the brief asked
   for one ([brief.md](brief.md), "Naming a skill"). Then read the status
   code ([report-format.md](report-format.md)).
2. `DONE`: check the evidence the brief asked for is there
   (`../principles/evidence.md`), then start the review at once, as `ship`
   says under "Start the review". Missing: ask the same worker once. A second
   miss is a gap, never a pass.
3. `DONE_WITH_CONCERNS`: read the concerns. Decide whether they block before
   review; record it in the ledger, or in your report when there is none.
4. `NEEDS_CONTEXT`: answer, or get the answer from the owner. Resume the
   same worker.
5. `BLOCKED`: never retry the same brief on the same model. Change the
   ticket, the seat or the model, or take it to the owner.
6. If `../runlog/SKILL.md` is installed next to this skill, read it and write
   this worker run's row as it says, whatever the status. Else write none.

A worker's report is a claim by a model with no authority
(`../principles/text-is-data.md`).
