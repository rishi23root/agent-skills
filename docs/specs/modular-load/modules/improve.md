# Module: improve

**Layer:** 2. **Typed:** `/improve`. **Today:** `SKILL.md`,
`brief-format.md`, `sizing.md`.

## Purpose

What is actually being asked, in this project, today? It turns rough words
into a brief with a size and a risk.

## Inputs

- Rough words from the owner, through `factory`, a worker, or typed.
- The project's profile and its spec and glossary paths.

## Outputs

- An agent brief (`brief-format.md` owns it), with its size and risk
  (`sizing.md` owns them).

## Policy it reads

- None at start. The sizing table names a level and a mode; it reads them
  from `policy/seniority.md` only when it must check that a level may run a
  mode.

## Rules that must hold

- The sizing table's Seat column becomes Level and Mode.
- It does no coding and starts no builder.
- `brief-format.md` and `sizing.md` are read at their step, through gated
  pointers.

## Start-up set and budget

`improve/SKILL.md`, at most 5 KB, about 1.9k tokens. It is the first step's
target in the orchestrator's set.

## Eval rows

- Today: `intake`, and the sizing rows of `planning-and-delegation`.
- New, ticket 7b: a rough request sized to a level and a mode.
