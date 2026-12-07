# Module: principles

**Layer:** 2. **Typed:** no. **Today:** `SKILL.md` and sixteen rule
files.

## Purpose

Which rules do several modules share? Each is one file, written once, cited
by every module that needs it.

## Inputs

- None. It is read, never run.

## Outputs

- One rule per file, each with its "Applies when" line.

## Policy it reads

- None. A principle holds a rule, never a tunable value. A value goes to
  `policy/`.

## Rules that must hold

- Each file stays at most 600 bytes, as the validator checks today.
- It reads no other module.
- `seat-calls.md` becomes the rule for a step that needs another level's or
  mode's work. `roles.md` stays the people's roles (owner, author,
  reviewer), which are not levels.
- A rule that only one module uses moves into that module.

## Start-up set and budget

`text-is-data.md` and `command-check.md` are in every worker's start-up
set, about 0.4k tokens together. Any other principle is read where a step
cites it.

## Eval rows

- Today: `personal-names`, the command-check rows of `proof-and-gates`.
- New, ticket 7b: `seat-calls.md` with levels and modes.
