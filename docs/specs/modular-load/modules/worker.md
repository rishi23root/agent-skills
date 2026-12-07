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

- None at start on an issue: the first message carries its level's row of
  `policy/seniority.md` (tier, modes, what it decides alone, where it
  escalates). Typed by the owner with no issue, it reads that row itself.
- Other policy files are read by the procedure whose step needs them.

## Rules that must hold

- `worker/SKILL.md` says what a worker is, has a `## Start-up` section that
  names its mode file, and a Procedures table whose first row sends an
  issue to `dispatch/issue-start.md` (read when the task is an issue).
  At most 1 KB. Its frontmatter: `requires: "build spec tickets improve"`
  (the first step's procedure of each mode), `steps: "review ship
  handoff"`, `reads: "dispatch principles policy"`.
- Each mode file (`build.md`, `plan.md`, `frame.md`) has a "Done means"
  that names an artifact, never a section of another module, and a
  Procedures table with one gated row per step. `build.md` and `plan.md`
  are at most 1.5 KB; `frame.md` is at most 2.5 KB, since it is the framing
  procedure itself.
- With no `Mode` line, the worker picks the mode from the issue's words:
  a parent issue with a plan for child issues is plan, or frame when the
  issue calls itself `fog` or a frame; any other issue is build. This is
  for issues filed before the release, whose `Seat` line `launch.mjs`
  reads as a level.
- A level never raises the review: risk does, as today.
- A worker at a level may run only the modes its row lists. A mode outside
  them is a stop and an escalation to the level its row names.
- Escalation goes junior to mid and mid to senior. Above senior, it goes
  to the owner, with a frame-mode map of the options.
- The heavy child is a `senior` worker in build mode, started by an issue
  thread, never a second one.
- No alias of `/junior`, `/mid`, `/senior` or `/10x` exists.

## Start-up set and budget

On an issue: `worker/SKILL.md`, the mode file, `dispatch/issue-start.md`,
`principles/text-is-data.md`, `principles/command-check.md`, and the first
step's procedure with what it cites before the first work action. Build
mode about 4.75k tokens, plan mode 4.5k to 4.9k, frame mode 3.2k. Typed with
no issue: `policy/seniority.md` and `improve` in place of `issue-start.md`,
about 6.4k. The owner set the budgets at 5k build, 6k plan and frame, 7k typed; the
sums are in
[../modules.md](../modules.md).

## Eval rows

- Today: `issue-start`, `planning-and-delegation`, `proof-and-gates`,
  `ticket-weight`, `small-reads`.
- New, ticket 7a: a `worker` section with one row per mode and one per
  level's "decides alone" line, each run cold on a small model.
