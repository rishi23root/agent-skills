# Roles

**Owns:** Roles

Who may start whom, what each role builds, and in which mode. This is the one
table. Read it before you start any run: an issue thread, a helper, a heavy
child or a worker. Every other file that speaks about starting a run cites it
and does not restate it.

## Procedures

Read the file of the role you need: what it may start, builds and runs in.

| Role | What it is | Its row |
|---|---|---|
| **Orchestrator** | The session that runs `factory`, or the dispatcher | [role-orchestrator.md](role-orchestrator.md) |
| **Issue thread** | One approved issue, or one group of them, and its one PR, at the level and mode on the issue | [role-issue-thread.md](role-issue-thread.md) |
| **Helper** | A read-only subagent: a junior on an errand, a reviewer or a council voice | [role-helper.md](role-helper.md) |

## What a child may edit

Work that needs another PR becomes another issue. Whoever finds it files it, as
`../tickets/states.md` says for work found on the way, and starts nothing for
it. A lead splits its own task inside its thread; it files sub-issues only as
`factory-worker` plan mode says, and starts no thread for them. An issue thread that
needs such work files the issue; a helper says so in its report. Three runs edit
without being an issue thread, and only
these three:

- **A piece's builder.** A junior an issue thread starts to build a piece of
  that thread's own PR, or the mid subagent that takes the piece over
  ([builder.md](builder.md)).

- **The heavy child.** An issue thread's one heavy child builds a part of
  that thread's own PR, in its own worktree, as a `senior` worker in build mode
  ([heavy-child.md](heavy-child.md)). It starts helpers only, and never a
  second one. It opens no PR of its own.
- **A harness with no threads**, where the "Own thread" row of your
  harness's page ([harness.md](harness.md)) says not available. The issue
  runs as one subagent of the orchestrator, in its own checkout. This is the
  one case where a whole issue is built in a child. In all else it is the issue thread,
  but where its harness lets a subagent start nothing, it reports its review
  as due and the orchestrator starts the review. With no subagents either,
  the orchestrator asks the owner to open a session for the issue, and
  builds nothing itself.

## Who is which

- **Approved** means labelled `ready-for-agent`. Who may set that label,
  including the one case where a thread may set it on a child of its approved
  parent: `../tickets/states.md` says. With no tracker, it means a brief
  the owner said go ahead on in the orchestrator's session. An agent starts a
  thread for nothing else.
- **A thread started on an approved issue** is that issue's thread, whatever
  skill its first message names. It loads `factory-worker`, at the level and mode on
  the issue.
- **A session the owner opens** with `factory` is the orchestrator. Under
  `factory-worker`, it is the issue thread for its task.
- **A run** is an orchestrator's delivery of one request that needs several
  PRs, on an integration branch (`factory-ship` owns it). The dispatcher never runs
  one. In one, the orchestrator's own commits are the branch's empty opening
  commit and its merges.
- **Older names.** "Manager" in other files means the orchestrator. A "top
  session" includes an issue thread: it starts its own review and answers to
  the owner. "Worker" means a run that can start nothing: a helper, or an
  issue run as a subagent that its harness lets start none. The worker brief
  and the worker report are what an issue thread gets and sends. The `factory-worker`
  skill keeps its own name: an issue thread works under it.

## Modes

The Mode column is the loosest mode a run may start in. A stricter mode is
always allowed. Supervised is right when the owner is at the desk and
nothing runs unattended. No run starts above its parent's mode, so a
supervised orchestrator's threads and helpers are all supervised. No role
and no thread runs with no limits, with no exception for any provider
(decision #155). How
to set a mode on each start: [harness-shared.md](harness-shared.md).

Read the provider's mode list from the harness before each start. Every
provider whose list has `auto` takes this table's mode, with no exception
for any provider. An issue thread that stops on a quota under the floor
([choose-model.md](choose-model.md), "Choosing a model", step 3), fails to start, or
stalls in its sandbox is restarted on another provider. Cancel the stopped
thread first, even when it looks idle: a thread stopped on a quota can
resume by itself, and two threads must never work one PR. The new thread
takes that provider's mode from this table, never a broader one.

A helper takes a real read-only lock where its harness has one and it writes
nothing. A T3 narrow mode pauses for a person; it is not a lock.

## Caps and limits

The caps count open issue threads ([start-thread.md](start-thread.md) section 2) and
helpers ([helper-start.md](helper-start.md), "Caps"). A run whose brief says to start
nothing starts nothing and reports.
