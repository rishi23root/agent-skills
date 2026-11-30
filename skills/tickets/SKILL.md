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
---

# tickets

A ticket is ready when a builder with a clean context can finish it without
asking anything and without colliding with another builder.

## Slicing

1. **Vertical slices.** Each ticket delivers one thin behaviour through every
   layer it needs and can be checked alone. No schema-only, API-only or
   UI-only tickets.
2. **One sitting.** Aim for 100 to 200 changed lines and one PR. A bigger
   slice is cut by behaviour, not by layer.
3. **Walking skeleton first.** The first ticket makes the thinnest end-to-end
   path work. Later tickets widen it.
4. **Blocking edges.** State what blocks each ticket, with the tracker's
   native blocking links when it has them. The unblocked tickets are the
   frontier; only the frontier is built.
5. **Durable wording.** The body describes behaviour and acceptance, so it
   stays true after a refactor. File paths appear only in the Technical
   Dependencies block.

## Marking a ticket ready

Read the code the ticket will change. Then add the block from
[ticket-format.md](ticket-format.md) and the `ready-for-agent` label. Read
that format once per run and reuse it for every ticket you mark; read it
again if your context was summarised since.

A ticket is not ready if any of these is true:

- It has no `Touches` or no `Seam to test`.
- Its `Touches` overlaps a ticket that is being built now.
- It starts a server or uses a local database and has no `Runs on` line.
- A ticket that blocks it is still open and it does not name that ticket's
  branch as its base.
- It contains a question.

Risk `high`: `senior` checks the block before the label goes on.

## One PR per ticket, a join, or a batch

By default each ticket gets its own PR against the base branch: a small PR is
reviewed well and can be reverted alone.

In a `feature`, you may join slices instead, but only slices that would leave
the base broken or misleading if one merged without the rest, not slices
merely related. Cut one integration branch from the base. Each ticket's PR
targets it and is reviewed as usual. One last PR takes the integration branch
to the base, reviewed and gated like any other. Every merge, into either
branch, is still the owner's call. Write on the parent ticket which you chose,
and why, before the first builder starts.

A batch is not a join. A join is one feature split over several PRs; a batch
is several small issues in one PR. Batch 2 to 6 issues only when all of these
hold:

- Each is `trivial` or `small`, risk `normal`.
- One kind of change: doc or typo fixes, lint, dependency bumps, or one rule
  edit across files. Issues that look alike but need different fixes are not
  one kind.
- One area, one owner, one review level.
- No blocking edges between them. None needs a spec or an owner decision, and
  none may stall.
- About 300 changed lines or fewer in all.

An issue that breaks a condition keeps its own PR; the rest may still batch
if two or more are left.

`improve` proposes the batch at triage. One batch ticket lists each issue with
its acceptance check and carries these lines, so the builder reads them:

- One branch, one PR, one thread. One commit per issue, so each reverts
  alone. The PR body gives the batch's reason and one `Closes #n` per issue.
- Review checks every item.
- An item that review sends back leaves the batch. The PR thread reverts it
  in a new commit, drops its `Closes #n` and reports it to its manager, who
  gives it its own ticket, thread and PR. The rest is not held.

Every merge is still the owner's call. Write on the batch ticket that you
chose a batch, and why, before the build starts.

## Triage of an issue that already exists

Verify the claim before sizing it: reproduce the bug, or find the place in the
spec the request stands on. Then move it to exactly one state:

| State label | Meaning |
|---|---|
| `needs-triage` | Nobody has looked yet |
| `needs-info` | Waiting on the reporter. Say exactly what is needed |
| `ready-for-agent` | Has the full block. A builder can start |
| `ready-for-human` | Needs a person: a decision, access, or a judgment call |
| `wontfix` | Out of scope or already covered. Say why |

Label names can differ per repository; the mapping is in the repo profile,
`docs/agents/factory.md`.

## No tracker

Tickets are files in `docs/tickets/`, one per ticket, same format, blocking
edges in the block. Commit them to the base branch before any builder starts:
a builder works in its own worktree, where a file not in git does not exist.
