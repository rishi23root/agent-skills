---
name: tickets
description: >-
  Procedure. Slices a brief or spec into small vertical tickets with blocking
  edges and file ownership, and marks them ready for an agent.
disable-model-invocation: true
user-invocable: false
metadata:
  layer: "2"
  role: procedure
  requires: ""
  reads: "principles factory-ship factory-improve"
---

# tickets

A ticket is ready when a builder with a clean context can finish it without
asking anything and without colliding with another builder.

## Slicing

1. **Vertical.** Each ticket delivers one thin behaviour through every layer
   it needs, checkable alone. Never a schema-only, API-only or UI-only ticket.
2. **One sitting.** Aim for 100 to 200 changed lines and one PR. Cut a bigger
   slice by behaviour, not by layer, into pieces built inside one thread.
3. **Skeleton first.** The first ticket makes the thinnest end-to-end path
   work. Later ones widen it.
4. **Blocking edges.** Name what blocks each ticket, with native links when
   the tracker has them. Only the unblocked frontier is built.
5. **Durable wording.** The body holds behaviour and acceptance, so it stays
   true after a refactor. Paths appear only in Technical Dependencies.

## Marking a ticket ready

Read the code the ticket changes, then add the block from
[ticket-format.md](ticket-format.md). Read that format once per run and
reuse it for every ticket you mark; read it again after a summary. The `ready-for-agent` label goes on only as "States" says.

Its `Level` line names the lead's seat: read `../factory-improve/lead.md` when you
pick it.

Heavy or case-sensitive work gets the format's **Weight** line, and so does an
issue marked ready again as a rescue. No other ticket gets it, a risk `high`
one included.

A ticket is not ready if:

- It has no `Touches` or no `Seam to test`.
- Its `Touches` overlaps a ticket being built now.
- It starts a server or uses a local database and has no `Runs on` line.
- An open blocker's branch is not its `Base`. An open PR can be a blocker.
- It contains a question.

Risk `high`: `senior` checks the block before the label goes on.

## One PR per ticket

Each ticket gets its own PR: small PRs review well and revert alone. The only
exception is a group. Read `../factory-ship/run.md` when the work is a run, or you
would group tickets: it says when a group is allowed, and when a request with
several PRs goes through an integration branch.

## States

Read [states.md](states.md) when you set or check an issue's state or an
approval, find work on the way, or triage an issue.

## PR labels

Read [pr-labels.md](pr-labels.md) when you set or take off a PR's label.

## No tracker

Tickets are files in `docs/tickets/`, one per ticket, same format, blocking edges in the
block. Before any builder starts, commit them in a worktree, never the main
checkout (`../principles/command-check.md`), push that branch by name and
open its PR. Until it merges, each ticket's `Base` names that branch, since a
file not in git does not exist in a builder's worktree.
