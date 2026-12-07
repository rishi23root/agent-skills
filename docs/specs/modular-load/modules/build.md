# Module: build

**Layer:** 2. **Typed:** no. **Today:** `SKILL.md`, `bugs.md`.

## Purpose

How is one ticket built and proved, in small steps, with evidence?

## Inputs

- A ready ticket, or a worker brief for one.

## Outputs

- Commits on the ticket's branch, with the proof the ticket asks for.
- The evidence lines of the worker report.

## Policy it reads

- `policy/git.md`, before its first commit.

## Rules that must hold

- It hands its commits and evidence to `ship`. It does not open the PR or
  start the review itself, and it names no section of `ship` or `review`.
- `bugs.md` is read only when the ticket is a bug.
- `SKILL.md` holds its opening, "Before you write anything", "The loop" and
  "Stop conditions", at most 3.5 KB. "Prove it", "Self-check, then commit"
  and "Report" are `finish.md`, read before the first commit.

## Start-up set and budget

`build/SKILL.md`, 3.24 KB after the move, and the four principles it needs
before the first edit (`bounded-output`, `be-empirical`, `test-behaviour`,
`smallest-change`, 1.82 KB): about 1.9k tokens, counted in build mode's
budget. Ticket 5 gates `attack-the-premise` and the helper pointer in "Stop
conditions". `finish.md` comes after the first edit, so no budget counts
it.

## Eval rows

- Today: the proof rows of `proof-and-gates`, `small-reads`.
- New, ticket 5: a cold small-model run in build mode that reads no `ship`
  or `review` file before its first edit.
