# Module: tickets

**Layer:** 2. **Typed:** no. **Today:** `SKILL.md`, `ticket-format.md`.

## Purpose

How is the work cut into issues, one PR each, and which state is each issue
and PR in?

## Inputs

- An Accepted spec, or a feature's brief with its Interfaces and Seams.

## Outputs

- Child issues, each with its Technical Dependencies block, ready to be
  approved.
- Issue states and PR labels, as the thread moves.

## Policy it reads

- `policy/seniority.md`, when it writes a ticket's `Level` and `Mode` lines.

## Rules that must hold

- The Technical Dependencies block has `Level` and `Mode` lines in place of
  `Seat`. `launch.mjs` reads them.
- "States" and "PR labels" are their own files, each read at its step,
  with its part of the Owns line.
- Only the owner approves; this does not change.

## Start-up set and budget

`tickets/SKILL.md`, at most 3 KB after the split, and `ticket-format.md`,
2.8 KB, read before the first issue is filed: about 2.1k tokens. They are
the first step of a plan-mode worker on a feature, counted in its 6k
budget. `states.md` and `pr-labels.md` are read
by any thread only when it changes a state or a label.

## Eval rows

- Today: `ticket-weight`, `pr-labels`, `contract-rows`.
- New, ticket 7a: a ticket with `Level` and `Mode` lines passes
  `launch.mjs`.
