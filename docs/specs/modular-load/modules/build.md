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

## Start-up set and budget

`build/SKILL.md`, at most 5 KB, about 1.9k tokens. It is read in build mode
before the first edit, inside the 4k budget's room.

## Eval rows

- Today: the proof rows of `proof-and-gates`, `small-reads`.
- New, ticket 5: a cold small-model run in build mode that reads no `ship`
  or `review` file before its first edit.
