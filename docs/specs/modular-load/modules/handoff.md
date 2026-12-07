# Module: handoff

**Layer:** 2. **Typed:** `/handoff`. **Today:** `SKILL.md`.

## Purpose

How does a fresh session continue the work without the old one's context?

## Inputs

- A thread near its context limit, a blocked thread, or the owner's ask.

## Outputs

- A handoff note, in the place the module says.

## Policy it reads

- None.

## Rules that must hold

- The note names the level and the mode in place of the seat.
- It is read only when its step comes: past about 60 percent of context,
  blocked, or asked. No mode file sends a thread here at start.

## Start-up set and budget

`handoff/SKILL.md`, 3.7 KB, about 1.4k tokens, at its step only.

## Eval rows

- Today: the handoff rows of `planning-and-delegation`.
- New, ticket 7b: a note written by a worker names its level and mode.
