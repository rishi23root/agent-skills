# Spec: a modular skill set, loaded in layers

**Status:** Draft

Issue #279, ticket 2 of the plan on #271. The owner's four decisions of
7 Dec 2026 on #279 are settled and are not reopened here: three seniority
levels, `/worker` in place of the four seat commands in one release with no
aliases, small tables for models and caps with prose for PR text, and a
project profile that may override any policy file.

This folder is the one place for the spec. Read this file first. The other
files are parts of it, each read when its question comes up:

| File | Read it when you need |
|---|---|
| [modules.md](modules.md) | the module list, the layer rule, what each of today's files becomes, and each thread type's start-up set and budget |
| [policy.md](policy.md) | the `policy/` folder: its files, their format, who reads each one, and how a project overrides one |
| [migration.md](migration.md) | the order of tickets 3 to 10, and what the scripts change at each step |
| [modules/README.md](modules/README.md) | the shape of a module spec, and the list of module specs |
| `modules/<module>.md` | the spec of one module, before its ticket changes it |

## Problem

The owner runs coding agents through these skills. Today a thread holds 43k
to 167k tokens at its first work action. About 31k of that is the harness
and cannot be cut here. Between 4k and 49k is skill text, and most of it is
read before the step that needs it (#271, plan comment, part 1). The static
gauge of #277 agrees: with today's text, every thread type can reach 62k to
75k tokens of skill text with no condition on the way.

The causes are structural (#271, part 2). Values the owner wants to tune are
spread through procedures: caps sit in `dispatch/SKILL.md` and
`dispatch/helpers.md`, models in `dispatch/allocation.md` and
`harness/docs/models.md`, review rounds in `review/pattern.md`, PR shape in
`ship/pr-text.md`. Changing one means finding every file that restates or
cites it. Procedures cite each other's sections by name or number, so a
thread that reads one file is pulled into the next. Four seat skills hold
the same agent at different models, and each one sends its thread to
`ship`, `review` and `dispatch` before any of those steps starts.

It matters now because every run pays for it, and because the owner is moving
to spec-driven development: each module needs a contract that a builder can
work against without reading the rest of the set.

## Behaviour

When this ships, these hold. The words are defined under "Terms" below.

1. **One file per tunable.** The owner changes how a PR works and reads, the
   git flow, how many runs and helpers start, the limits on model use, which
   model tier a seniority level gets, review rounds, or a thread type's
   budget by editing one file in `skills/policy/`. No other file restates the
   value. The full map is in [policy.md](policy.md).
2. **A project can override a policy file.** A project's profile
   (`docs/agents/factory.md`) may name its own copy of any policy file. A
   thread that reads that policy file reads the project's copy instead,
   whole. Of the scripts, only `launch.mjs` runs in a project and reads
   policy values, and it reads the project's copy of each file it uses
   (`fleet.md`, `seniority.md`). `load.mjs` and `validate.mjs` check this
   repository's own files. The safety rules are principles, not policy, so
   no override can relax them ([policy.md](policy.md)).
3. **One worker.** `/worker` replaces `/junior`, `/mid`, `/senior` and `/10x`
   in one release, with no aliases. A worker runs at one of three seniority
   levels, set by the issue's `Level` line, and in one of three modes, set by
   its `Mode` line: build, plan or frame.
4. **A thread reads only what its current step needs.** Each thread type's
   start-up set is derived from the text by `scripts/load.mjs`, and stays
   inside its budget in `policy/budgets.md`. The plan's budgets are 4k
   tokens for a worker in build mode, 6k in plan or frame mode, 4k for a
   review voice before its pack, 8k for the orchestrator and 1k for the
   always-loaded index; open question 5 sets the final ones. The set counts everything
   read before the first work action, the procedure of the first work step
   included (`build/SKILL.md` before the first edit, for example).
5. **Procedures pass artifacts.** A module names the artifact it takes and
   the artifact it hands on (a brief, a ticket, a PR, a verdict, a report).
   It never quotes another module's section by name or number. Each pointer
   to another file says when to read it.
6. **The line holds.** `scripts/validate.mjs` fails on a link into another
   module's section, on a policy value restated outside its file, on a
   pointer with no gate, and when a thread type is over its budget.
7. **Nothing a small model needs is cut.** Sentences stay whole. The saving
   comes from reading at the right step and from reading a small file in
   place of a large one. Cold runs of the existing eval rows on a small model
   still pass.

## Interfaces

These are the surfaces the tickets build to. Detail is in the part files.

- **Module.** A folder under `skills/` with a `SKILL.md`. Its spec is
  `modules/<module>.md`. The module list and the layer rule:
  [modules.md](modules.md).
- **`skills/policy/`.** A layer-2 folder with a `SKILL.md` index and one file
  per tunable: `fleet.md`, `seniority.md`, `models.md`, `review.md`, `pr.md`,
  `git.md` and `budgets.md`. Each file has an `**Owns:**` line, a "Read when"
  line with the fixed override sentence, and `##` sections of one table
  each, whose headings and column names are the interface. `pr.md` is
  prose with a body outline. Formats, readers and the override rule:
  [policy.md](policy.md).
- **Project override.** A `## Policy` section in the project's profile, one
  line per overridden file: `- **<file>:** <path in the project>`. The whole
  file is replaced, never merged row by row (open question 3).
- **Ticket block.** The Technical Dependencies block gets `**Level:**` and
  `**Mode:**` in place of `**Seat:**`. `harness/scripts/launch.mjs` reads both
  and prints `level` and `mode` in place of `seat`. The first message it
  writes carries the level's row of `policy/seniority.md` (tier, what the
  level decides alone, where it escalates), so an issue thread does not read
  that file at start.
- **Skill metadata.** `requires` lists only the skills whose `SKILL.md` is
  in the start-up set of at least one of the skill's thread types. A new
  key, `steps`, lists the skills whose `SKILL.md` it reads at a later,
  gated step. The layer rule and the cycle check run over `requires`,
  `steps` and `reads` together. `factory` becomes `requires: "improve"`,
  `steps: "worker spec tickets review ship"`, `reads: "dispatch principles
  policy"`. `worker` becomes `requires: "build spec tickets improve"` (the
  first step's procedure of each mode), `steps: "review ship handoff"`,
  `reads: "dispatch principles policy"`.
- **Entry files and `## Start-up`.** Each entry file (`worker/SKILL.md`,
  each mode file, `review/voice.md`, `factory/SKILL.md`) lists what a thread
  reads before its first step in a `## Start-up` section. That is the one
  place a pointer may stand with no gate. Everywhere else a pointer sits in a
  `## Procedures` row or in a sentence that says when to read it.
- **`scripts/load.mjs`.** Reads its thread types and budgets from
  `policy/budgets.md`: per thread type, its entry files, its first step (the
  Procedures row whose target joins the set) and its budget. Its entry files
  are `worker/SKILL.md` with a mode file, the review voice card and
  `factory/SKILL.md`. `--check` fails over budget once ticket 10 lands.
- **`scripts/validate.mjs`.** Knows the `policy` folder and the `worker`
  role, drops the `seat` role and `escalates`, and gains the rules of
  behaviour 6.
- **The harness's tier-to-model table** moves from `harness/docs/models.md`
  to `harness/policy/models.md`, which `launch.mjs` reads. The core never
  cites it: the rule that no core skill references the harness stands.

## Seams to test

| Behaviour | Highest seam | The check |
|---|---|---|
| 1. One file per tunable | The scripts that read the value, and the validator | Change a cap in `policy/fleet.md` in a test fixture: `launch.test.mjs` sees the new cap. `validate.mjs` fails on a fixture that restates a policy value in a skill file |
| 2. Project override | `launch.mjs` on a project with a profile, and a cold run for the files only skills read | `launch.test.mjs`: a profile whose `## Policy` names its own `fleet.md` and `seniority.md` changes the printed cap, tier and effort; an override with a bad path, a missing column or a missing row the script needs exits 2 and names it. `setup.test.mjs`: a stale override warns. Eval rows: an override of `pr.md`, `git.md` or `review.md` changes what a thread does |
| 3. One worker | The skill list and `launch.mjs` | `validate.mjs` passes with `worker` in `MODEL_INVOKED` and no seat folder. `launch.test.mjs`: an issue with `Level` and `Mode` lines prints them; one with only a `Seat` line follows open question 2 |
| 4. Budgets | `load.mjs --check` | Every thread type at or under its budget. In local runs, `--transcripts` shows the first runs after the release inside floor plus budget plus task reads |
| 5. Artifacts, not sections | `validate.mjs` | A fixture with a link to another module's section fails. A fixture with an ungated pointer fails |
| 6. The line holds | `validate.mjs` in CI | Each rule has a failing fixture in `validate.test.mjs` |
| 7. Clarity for small models | Eval rows, cold, on a small model | The rows each module spec lists pass after the ticket that changes that module |

## Acceptance

A stranger can run or observe each of these on the integration branch after
ticket 10, and on `main` after the final PR merges:

1. `node scripts/validate.mjs` passes, and `node --test scripts/*.test.mjs
   harness/scripts/*.test.mjs` passes.
2. `node scripts/load.mjs --check` exits 0, and its table shows every thread
   type at or under the budget in `skills/policy/budgets.md`.
3. `validate.mjs` reports no restated policy value, by the rule ticket 10
   defines in [migration.md](migration.md), and its tests show that rule
   failing on a restated value and passing on an unrelated number.
4. `skills/` has a `worker` folder and no `junior`, `mid`, `senior` or `10x`
   folder. The README's install section and `docs/index.html` name
   `/worker`.
5. `node harness/scripts/launch.mjs <issue>` on an approved issue with
   `Level` and `Mode` lines prints them, with the tier and effort from
   `policy/seniority.md` and the cap from `policy/fleet.md`.
6. No skill file quotes another module's section by name or number, outside
   `**Owns:**` lines: `validate.mjs` reports none.
7. The eval rows that the module specs list pass in a cold run on a small
   model, recorded as `evals/README.md` says.

## Out of scope

- **Project autonomy (#130).** Paused. The design leaves room: a project
  override can later carry a project's own level or mode rows. Nothing here
  designs it.
- **The harness floor** of about 31k tokens: the harness's own prompt and
  tool lists. The factory cannot cut it.
- **New review rules, caps or models.** Values move unchanged. Changing them
  is the owner's later edit of one file.
- **Rewording for shortness.** No sentence is shortened, and no article is
  dropped. Text moves; it is not compressed.
- **A new skill per policy, per role or per harness.** They are files in a
  module, not skills. Only `worker` is a new skill, and `policy` a new
  folder of the kind `principles` already is.
- **Aliases** for the old seat commands. Decided by the owner.
- **Bounding the harness's own output** beyond what ticket 9 reads.
- **Measuring cost in money.** Budgets are in tokens of skill text.

## Risks

- **The worker release is hard to undo** once installed copies have
  updated: the four seat folders are gone. Rollback is reverting the final
  PR and raising the plugin version again. The release is one final PR, so
  this is one revert.
- **Issues filed before the release** carry a `Seat` line. Open question 2
  decides how `launch.mjs` treats them.
- **A project override goes stale** when the core policy file gains a row or
  a column. `launch.mjs` refuses a file that lacks a column it reads, and
  `harness/scripts/setup.mjs` warns when an override lacks a row the core
  file has.
- **The restated-value rule sees digits only.** A value written as a word
  ("two rounds") escapes it. Reviews catch those; the rule catches the
  common case.
- **The gate test in `load.mjs` is a word rule** ("read" with "when", "if",
  "before", "only", "once" or "after"). Text can pass it and still pull a
  thread in. The transcript mode is the check on real runs.
- **A small model may miss a step** that used to be in front of it. The eval
  rows in each module spec are the guard, run cold after each ticket.
- **Two refactors meet in one file.** The order in [migration.md](migration.md)
  puts the worker before the artifact pass, so no ticket edits a seat file
  that a later one deletes.

## Open questions

Each has the writer's recommendation. None is answered by default: the
owner's answer closes it, and the spec records it under "Decisions".

1. **Names of the three levels.** (a) `junior`, `mid`, `senior`, where
   today's `10x` work becomes `senior` in frame mode. Familiar words, and
   today's seat lines map one to one except `10x`. (b) `level-1` to
   `level-3`: no history, but nothing reads as a person. (c) New names.
   **Recommended: (a).** The level is what a run may decide alone, and
   these words already say that in the evals and the issues.
2. **Issues filed before the release, with a `Seat` line.** (a)
   `launch.mjs` reads a `Seat` line as a level only, through a fixed table
   in `policy/seniority.md`: `junior` to junior, `mid` to mid, `senior` and
   `10x` to senior. A ticket block has no size line, so with no `Mode`
   line `launch.mjs` prints no mode, and the thread picks it from the
   issue's words as `issue-start` tells a parent from a `small` issue
   today: a parent issue with a plan for child issues is plan, or frame
   when the issue calls itself `fog` or a frame; any other issue is build. The table ships in the
   release and stays through one released version; a follow-up issue,
   filed with the release, removes it after the next version bump. (b)
   `launch.mjs` refuses an issue with no `Level` line, and the owner
   approves each such issue again after its block is edited.
   **Recommended: (a).** Editing an approved body voids its approval, so
   (b) costs a new approval for each open issue, in every project. The table
   maps data, not commands, so it is no alias of `/junior`.
3. **How an override applies.** (a) The project's file replaces the core
   file whole. (b) Row by row: the project's rows replace rows of the same
   name. **Recommended: (a).** The files are small, a whole file is what the
   owner reads, and there is no merge rule to get wrong. The cost is a stale
   copy, which `setup.mjs` warns about.
4. **Where a stuck spec gate goes at the top level.** Today `senior`
   escalates to `10x`. With three levels there is none above `senior`. (a)
   To the owner, with a frame-mode helper's map of the options attached. (b)
   To a council of frame-mode voices, then the owner. **Recommended: (a).** A
   question that survived two rounds is the owner's, and a council is
   already the spec procedure's tool before that point.

5. **The budgets.** Measured after every move this spec names, with every
   file read before the first work action counted, build mode needs 4.75k
   tokens, a worker typed with no issue 6.4k and the orchestrator 8.7k,
   against the plan's 4k and 8k and no plan budget for the typed worker
   ([modules.md](modules.md), "Start-up sets and budgets"). The rest of
   each gap is text a thread needs before that action. (a) Set the
   budgets to build 5k, plan and frame 6k, a worker typed with no issue
   7k, review voice 4k, orchestrator 9k, index 1k. Every set fits, with
   0.25k to 0.6k of room in the three tight ones. The orchestrator's 9k is
   above the 4k to 8k range the goal names. (b) Keep 4k and 8k, and close
   the gap by shortening text or by reading text after the step that
   needs it. That breaks the rule against cuts that hurt a small model.
   (c) Keep the plan's budgets, and 6k for the typed worker, as targets
   that `load.mjs --check` warns on, and fail only at option (a)'s
   numbers. **Recommended: (a).** It states what the named moves reach.
   For scale, #271 measured from transcripts a median of 17.7k tokens of
   factory text at a junior's first work action, and 11.3k to 20.9k for
   the orchestrator.

## Decisions

- **The spec is a folder, not one file.** The owner asked for a short spec
  per module. One file would hold twelve module specs and the project spec.
  The folder is still one place.
- **Modules are today's skill folders.** A split inside `dispatch`, `review`
  or `ship` makes reference files, not skills, as `AGENTS.md` says. The only
  new skill is `worker`.
- **`policy/` is a folder under `skills/`.** Installed skills reach it as
  `../policy/`, as they reach `../principles/`. A folder outside `skills/`
  would not be installed next to them.
- **Levels map to today's seats as junior, mid, senior plus 10x.** Today's
  tiers are workhorse, workhorse, frontier and frontier, and senior and 10x
  differ in the kind of work, which is now the mode.
  [Decision #279](../../decisions/gh-279.md) records the fold.
- **The worker comes before the artifact pass** (ticket 7 before ticket 5).
  The artifact pass would otherwise edit four seat files that ticket 7
  deletes.
- **The budget counts the first work step's procedure.** One boundary for
  every thread type: everything read before the first work action, with the
  citations that procedure makes before that action. The arithmetic in
  [modules.md](modules.md) moves sections to gated files and shortens no
  sentence.
- **Safety rules stay in `principles/`.** The command check, "the owner
  merges" and the force-push rules are not tunables, so they are not in a
  policy file, and no project override can relax them.
- **`policy/budgets.md` holds the ratio of 2.6 characters per token** next to
  the budgets, so the scripts and the owner read one number.

## Terms

- **Module:** a skill folder under `skills/`, with its `SKILL.md` and its
  reference files, and a spec in `modules/`.
- **Policy file:** a file in `skills/policy/` that holds one tunable's
  values, and nothing about how a step is done.
- **Level (seniority level):** what a worker may decide alone and which
  model tier it runs on. Three: see open question 1.
- **Mode:** the kind of work a worker does on an issue. Build: one PR. Plan:
  a spec or a map and its tickets, for a parent issue. Frame: a map of a
  foggy problem and a plan, with no build.
- **Thread type:** a kind of run with its own entry file: a worker in one
  mode, a review voice, the orchestrator.
- **Entry file:** the first skill file a thread type reads.
- **Start-up set:** the entry files, plus every file they point to without
  a gate (only in a `## Start-up` section, after ticket 10), followed
  through each file reached, plus the target of the first step's row and
  what that target points to without a gate. It is all a thread reads
  before its first work action. `load.mjs` derives it.
- **First step:** the Procedures row a thread type follows to its first
  work action, named per thread type in `policy/budgets.md`.
- **Gate (on a pointer):** a row of a `## Procedures` table, or a sentence
  that says when to read the file, as `load.mjs` defines it.
- **Budget:** the most tokens of skill text a thread type's start-up set may
  hold.
