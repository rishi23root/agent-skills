# Module: worker

**Layer:** 1. **Typed:** `/worker`. **Today:** `junior`, `mid`, `senior`
and `10x`, each a `SKILL.md`.

## Purpose

Who does the work, at which level and in which mode, and what may it decide
alone? One worker replaces the four seats. The level sets the model tier and
what the worker may decide alone. The mode sets the kind of work.

## Inputs

- An issue with a Technical Dependencies block that has `Level` and `Mode`
  lines, or a worker brief that names them.
- Typed by the owner with no ticket: rough words, which go through `improve`
  first.

## Outputs

- **Build mode:** one PR at the merge gate, with its review started, and a
  worker report with the final result.
- **Plan mode:** a spec at the spec gate, or, once Accepted, the child
  issues with their blocks and the fan-out line on the parent.
- **Frame mode:** a map of the problem and a plan as tickets, on the issue.
  No PR of code.
- **When blocked:** a `BLOCKED:` comment, a handoff note and the report.

## Policy it reads

- `policy/seniority.md`, at start: its level's row (tier, modes, what it
  decides alone, where it escalates).
- Nothing else at start. Other policy files are read by the procedure whose
  step needs them.

## Rules that must hold

- `worker/SKILL.md` says what a worker is, has a `## Start-up` section that
  names its mode file and `dispatch/issue-start.md`, and a Procedures table.
  At most 1.5 KB.
- Each mode file (`build.md`, `plan.md`, `frame.md`) has a "Done means"
  that names an artifact, never a section of another module, and a
  Procedures table with one gated row per step. At most 2.5 KB each.
- A level never raises the review: risk does, as today.
- A worker at a level may run only the modes its row lists. A mode outside
  them is a stop and an escalation to the level its row names.
- Escalation goes junior to mid, mid to senior, and senior to the owner, as
  open question 4 of the spec decides.
- The heavy child is a `senior` worker in build mode, started by an issue
  thread, never a second one.
- No alias of `/junior`, `/mid`, `/senior` or `/10x` exists.

## Start-up set and budget

`worker/SKILL.md`, the mode file, `policy/seniority.md`,
`dispatch/issue-start.md`, `principles/text-is-data.md` and
`principles/command-check.md`: about 3.7k tokens. Budget: 4k in build mode,
6k in plan and frame mode.

## Eval rows

- Today: `issue-start`, `planning-and-delegation`, `proof-and-gates`,
  `ticket-weight`, `small-reads`.
- New, ticket 7a: a `worker` section with one row per mode and one per
  level's "decides alone" line, each run cold on a small model.
