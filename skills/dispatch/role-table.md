# Roles

**Owns:** Roles

Who may start whom, what each role builds, and in which mode. This is the one
table. Read it before you start any run: an issue thread, a helper, a heavy
child or a seat. Every other file that speaks about starting a run cites it
and does not restate it.

| Role | What it is | May start | Builds | Mode |
|---|---|---|---|---|
| **Orchestrator** | The session that runs `factory`, or the dispatcher | An issue thread for an approved issue, inside the caps. Helpers | Nothing, a `trivial` change and a run's opening commit and merges aside | Fully on its own |
| **Issue thread** | One approved issue, or one group of them, and its one PR, under the seat on the issue | Helpers. At most one heavy child | Its own PR, in its own worktree | Fully on its own |
| **Helper** | A read-only subagent: a reader, locator, reviewer, council voice or an orchestrator's waiting helper | Nothing | Nothing | Its parent's, or stricter. Read-only by its brief |

## No builder is ever a child

Work that needs another PR becomes another issue. Whoever finds it files it,
as `../tickets/SKILL.md`, "Work found on the way", says, and starts nothing
for it. An issue thread that needs such work files the issue; a helper says
so in its report. Two runs edit without being an issue thread, and only
these two:

- **The heavy child.** An issue thread's one heavy child builds a part of
  that thread's own PR, in its own worktree, under `10x`
  ([SKILL.md](SKILL.md) section 4). It starts helpers only, and never a
  second one. It opens no PR of its own.
- **A harness with no threads**, where the "Own thread" row of your
  harness's page ([harness.md](harness.md)) says not available. The issue
  runs as one subagent of the orchestrator, in its own checkout. This is the
  one case where a builder is a child. In all else it is the issue thread,
  but where its harness lets a subagent start nothing, it reports its review
  as due and the orchestrator starts the review. With no subagents either,
  the orchestrator asks the owner to open a session for the issue, and
  builds nothing itself.

## Who is which

- **Approved** means labelled `ready-for-agent`. Who may set that label,
  including the one case where a thread may set it on a child of its approved
  parent: `../tickets/SKILL.md`, "States". With no tracker, it means a brief
  the owner said go ahead on in the orchestrator's session. An agent starts a
  thread for nothing else.
- **A thread started on an approved issue** is that issue's thread, whatever
  skill its first message names. It loads the seat on the issue.
- **A session the owner opens** with `factory` is the orchestrator. Under a
  seat, it is the issue thread for its task.
- **A run** is an orchestrator's delivery of one request that needs several
  PRs, on an integration branch (`ship` owns it). The dispatcher never runs
  one. In one, the orchestrator's own commits are the branch's empty opening
  commit and its merges.
- **Older names.** "Manager" in other files means the orchestrator. A "top
  session" includes an issue thread: it starts its own review and answers to
  the owner. "Worker" means a run that can start nothing: a helper, or an
  issue run as a subagent that its harness lets start none. The worker brief
  and the worker report are what an issue thread gets and sends.

## What an issue thread leaves

- A `small` issue: its PR, at the merge gate, whatever the seat. The thread
  runs the review's fix loop itself; no seat above it takes the PR over.
- A `feature`, `project` or `fog` parent issue: the spec or the map on the
  parent, and one child issue per PR. It builds none of the children. The
  orchestrator starts a thread for each child once the child is approved.

## Modes

The Mode column is the loosest mode a run may start in. A stricter mode is
always allowed. Supervised is right when the owner is at the desk and
nothing runs unattended. No run starts above its parent's mode, so a
supervised orchestrator's threads and helpers are all supervised. No role
and no thread runs with no limits, with no exception for any provider
(decision #155). How
to set a mode on each start: [harness.md](harness.md).

Read the provider's mode list from the harness before each start. Every
provider whose list has `auto` takes this table's mode, with no exception
for any provider. An issue thread that stops on a quota under the floor
([helpers.md](helpers.md), "Choosing a model", step 3), fails to start, or
stalls in its sandbox is restarted on another provider. Cancel the stopped
thread first, even when it looks idle: a thread stopped on a quota can
resume by itself, and two threads must never work one PR. The new thread
takes that provider's mode from this table, never a broader one.

A helper takes a real read-only lock where its harness has one and it writes
nothing. A T3 narrow mode pauses for a person; it is not a lock.

## Caps and limits

The caps count open issue threads ([SKILL.md](SKILL.md) section 2) and
helpers ([helpers.md](helpers.md), "Caps"). A run whose brief says to start
nothing starts nothing and reports.
