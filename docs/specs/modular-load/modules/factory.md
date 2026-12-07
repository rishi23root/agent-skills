# Module: factory

**Layer:** 0. **Typed:** `/factory`. **Today:** `SKILL.md`,
`orchestrator.md`, `owner-reply.md`.

## Purpose

How much process does this task need, who works on it, and is the result
real? The orchestrator classifies, files issues, starts threads and relays
the owner's merge word. It builds nothing but a `trivial` change and a run's
opening commit and merges.

## Inputs

- The owner's words, any wording.
- A worker's report and its final result, from an issue thread.
- The owner's go-ahead and merge word.

## Outputs

- A brief, through `improve`, and issues filed with their Technical
  Dependencies block (`tickets`).
- A started issue thread, with the worker brief from `dispatch/brief.md`.
- A merge ask and an owner reply (`owner-reply.md`).
- For a run: the integration branch and its final PR (`ship`, run files).

## Policy it reads

- `policy/fleet.md`, before it starts a thread.
- `policy/seniority.md`, when it picks a level and a mode for an issue. It
  reads no worker mode file to do so.
- `policy/review.md` is not read here. The row is picked at the review step,
  by the PR's thread.

## Rules that must hold

- It reads one table to pick a level, not four seat files.
- Its brief notes name artifacts and boundaries, never a section of
  another module.
- It reads its own role file, `dispatch/role-orchestrator.md`, and its own
  harness's file, not the whole role index or every harness.
- Merging stays the owner's word; the merge relay keeps its Owns line.
- `SKILL.md` is at most 5.6 KB: "The go-ahead, and `/factory #N`" moves to
  `go-ahead.md`, read when the owner gives a go-ahead or types `/factory
  #N`, and "The ledger" moves to `orchestrator.md`.
- Its frontmatter: `requires: "improve"`, `steps: "worker spec tickets
  review ship"`, `reads: "dispatch principles policy"`.

## Start-up set and budget

`factory/SKILL.md` at most 5.6 KB, the harness index and its harness file
(at most 4.25 KB), `principles/text-is-data.md`, `be-empirical.md` and
`command-check.md`, and `improve` (its `SKILL.md`, `brief-format.md`,
`sizing.md` and the two principles they cite) as the first step: about
8.7k tokens. That is over the plan's 8k; open question 5 of the spec sets
the budget. `policy/fleet.md`, `policy/seniority.md` and
`dispatch/role-orchestrator.md` are read at the step that starts a thread
or picks a level. Ticket 5 adds the gates [../modules.md](../modules.md)
lists. `orchestrator.md` and `owner-reply.md` are
read at their step, through gated rows.

## Eval rows

- Today: `orchestrator`, `owner-reply`, `intake`, `planning-and-delegation`.
- New, ticket 7b: the orchestrator picks a level from `policy/seniority.md`
  and starts the thread without reading a worker file.
