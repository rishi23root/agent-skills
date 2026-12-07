# Migration: tickets 3 to 10

Part of [the spec](README.md). Read it when you file or build one of the
tickets below.

## What changed from the plan on #271

- **Ticket 3 is two PRs.** 3a moves the values that scripts read, so
  `launch.mjs` and `load.mjs` change with them. 3b moves the values only
  skills read. One PR for both would touch about thirty files and two
  scripts at once.
- **Ticket 7 is two PRs.** 7a adds `worker` beside the seats, and 7b removes
  the seats and rewires every citation. The old commands still go in one
  release: the release is the final PR, which carries both.
- **The order moves the worker forward.** Ticket 5, the artifact pass,
  edits each seat's "Done means". Ticket 7 deletes the seat files. So 7
  runs first, and 5 then cleans the files that remain, once.
- **Ticket 8 runs before ticket 5** for the same reason: 5 rewrites links
  into `integration-branch.md`, which 8 splits.
- **Ticket 8 also splits `tickets/SKILL.md`**: "States" and "PR labels" are
  read for one section today.
- **Ticket 6 runs right after ticket 4**, so the voice card exists before
  ticket 5 removes a voice's links into `review/SKILL.md`.

Ticket 1 is #275, with its PR #277 and the follow-ups in #276. Ticket 2 is
this spec.

## The order

3a, 3b, 4, 6, 7a, 7b, 8, 5, 9, 10. All go into `feature/modular-load`, one
PR each, and the owner reviews one final PR into `main`.

**Fan-out.** One at a time, in that order, because most of them touch
`dispatch/`, `ship/` or a script that the next one touches too. One
exception: ticket 6 may run beside ticket 4. Ticket 4 touches `dispatch/`
and `launch.mjs`; ticket 6 touches `review/`, `review-pack.mjs` and one row
of `policy/budgets.md`.

**What holds after every merge into the integration branch.**
`node scripts/validate.mjs` passes, `node --test scripts/*.test.mjs
harness/scripts/*.test.mjs` passes, `launch.test.mjs` starts a sample
issue, and `node scripts/load.mjs` runs (it warns until ticket 10). No
skill file points to a file that is gone. So `main` works whenever the
final PR merges, and a run cut short could merge any prefix.

## The tickets

Each line below is what the ticket's PR changes. The Seat line is for
filing: tickets filed before 7b lands still use seats.

### 3a. Policy files that scripts read

- **Seat:** mid. **Risk:** high (scripts that gate every start).
- **Moves:** caps to `policy/fleet.md`; "Seat to tier" to
  `policy/seniority.md`, as a `## Seats` table of today's four seats with an
  "Effort at risk high" column; the budgets and the ratio to
  `policy/budgets.md`; the tier-to-model table to `harness/policy/models.md`.
  Adds `policy/SKILL.md`. Each old place points to the new file.
- **`launch.mjs`:** reads caps from `policy/fleet.md` `## Caps`, tier and
  effort from `policy/seniority.md` `## Seats` by column (no prose parsing),
  and the model from `harness/policy/models.md`. Resolves a project's
  override of `fleet.md` and `seniority.md`. New tests for each, and for a
  malformed override (exit 2).
- **`load.mjs`:** reads its thread types and budgets from
  `policy/budgets.md`.
- **`validate.mjs`:** accepts `skills/policy` as a folder with a `SKILL.md`
  and role `policy` at layer 2, with no `requires`; adds the policy artifact
  names; checks each policy file's Owns line, Read-when line and fixed
  override sentence, and its size cap.
- **Also:** `templates/factory.md` gets `## Policy`; `AGENTS.md` says no
  model names in `skills/` (tiers only) in place of naming
  `allocation.md`; `setup.mjs` warns on a stale override.
- **Evals:** `launch-script` rows that name where caps or tiers are read;
  a new row: a project override changes the printed cap.

### 3b. Policy files that only skills read

- **Seat:** mid. **Risk:** normal.
- **Moves:** `policy/models.md` (tiers, helper tiers, quota floor, tier
  drops, effort ceiling, families); `policy/review.md` (the pattern table);
  `policy/pr.md` (the shape of PR text); `policy/git.md` (catch-up, rebase,
  force-push, child merge). `allocation.md` is then empty of values.
- **Scripts:** comments in `gate.mjs` and `review-pack.mjs` that point to a
  moved part. No logic change.
- **Evals:** `review-pattern`, `pr-text`, `catch-up` and `review-ladder`
  rows that name a file. Their behaviour is unchanged.

### 4. Split `dispatch`

- **Seat:** mid. **Risk:** high.
- **Splits:** as [modules.md](modules.md) says for `dispatch`. `allocation.md`
  and `helpers.md` go. `SKILL.md` becomes an index.
- **`launch.mjs`:** the worker brief from `dispatch/brief.md`, the issue
  thread's mode from `dispatch/role-issue-thread.md`, and its list of what
  the caller still checks names the new files.
- **`validate.mjs`:** none beyond the moved Owns lines.
- **Evals:** `roles`, `helper-delegation`, `waiting-helper`, `mode-list` and
  `harness-sections` rows that name a moved file.

### 6. A review voice card

- **Seat:** mid. **Risk:** high (every review depends on it).
- **Adds:** `review/voice.md`, at most 3 KB, as [modules.md](modules.md)
  says. Starting voices, recording the verdict, the fix loop and the recheck
  stay with the PR's thread.
- **Scripts:** `review-pack.mjs` points a voice to `voice.md`; the review
  voice's entry in `policy/budgets.md` becomes `review/voice.md`.
- **Evals:** `review-pack-screenshots`, `review-pattern`; a new row: a voice
  given only `voice.md`, `attacks.md` and a pack returns a valid verdict,
  cold, on a small model.

### 7a. The `worker` skill, beside the seats

- **Seat:** senior. **Risk:** high.
- **Adds:** `worker/SKILL.md`, `build.md`, `plan.md` and `frame.md`, each
  under its cap in [modules.md](modules.md). `policy/seniority.md` gains
  `## Levels` (Level, Tier, Effort, Effort at risk high, Modes, Decides
  alone, Escalates to) and, if open question 2 takes (a), `## Old Seat
  lines`. `tickets/ticket-format.md` gains the `Level` and `Mode` lines.
- **`launch.mjs`:** reads `Level` and `Mode`, prints `level` and `mode`,
  and reads a `Seat` line as open question 2 decides. Takes the level list
  from `policy/seniority.md`, not from `role: seat` folders.
- **`validate.mjs`:** `worker` joins `MODEL_INVOKED`, with role `worker` at
  layer 1.
- **`load.mjs`:** the three worker modes join `policy/budgets.md`.
- **Evals:** a new `worker` section: one row per mode, and one per level's
  "decides alone" line.

### 7b. Remove the seats

- **Seat:** senior. **Risk:** high (hard to undo once released).
- **Removes:** `skills/junior`, `skills/mid`, `skills/senior`, `skills/10x`,
  and the `## Seats` table.
- **Rewires:** every citation of a seat in `factory`, `spec`, `tickets`,
  `improve/sizing.md`, `review` (the level table names levels),
  `principles/seat-calls.md`, `dispatch`, `README.md`,
  `docs/architecture.md` and `AGENTS.md`.
- **`launch.mjs`:** drops `seats()`. **`validate.mjs`:** drops the `seat`
  role and `escalates`, and the four seats from `MODEL_INVOKED`.
  **`runlog.mjs`:** `level` and `mode` fields; old rows keep `seat`.
- **Also:** `node scripts/graph.mjs` and `node scripts/site.mjs`; evals that
  name a seat.

### 8. Split the files read for one section

- **Seat:** junior. **Risk:** normal.
- **Splits:** `ship/integration-branch.md` into `run.md`, `run-child.md`,
  `run-orchestrator.md` and `run-final.md`; `tickets/SKILL.md` "States" and
  "PR labels" into their own files; what a run needs from
  `harness/docs/t3.md` into `dispatch/harness-t3.md`, so no skill sends a
  run to the setup doc. Every sentence stays whole.
- **`launch.mjs`:** the list of what the caller checks names the new files.
- **`validate.mjs`:** none beyond the moved Owns lines.

### 5. Procedures pass artifacts

- **Seat:** mid. **Risk:** high (every thread's path changes).
- **Changes:** each mode file's "Done means" names an artifact. The
  Procedures table alone sends a thread to `ship` or `review`, at the step
  that needs it. The orchestrator's brief notes stop naming the review row.
  Every link that quotes another module's section by name or number goes:
  20 by name and 14 by number on #271's count, counted again after ticket 8.
- **Scripts:** none.
- **Evals:** `small-reads`, `planning-and-delegation`, `open-a-pr`; a cold
  small-model run per mode.

### 9. Bounded tracker reads

- **Seat:** junior. **Risk:** normal.
- **Changes:** `issue-start` reads the issue, the newest comments that
  matter (`FOLLOW-UP:`, `MERGED:`, `BLOCKED:` and links) and the state of
  linked PRs, not their bodies. Thread reads are capped as
  `principles/bounded-output.md` says. `issue-start.md` ends at 3 KB or
  less.
- **Scripts:** none.
- **Evals:** `issue-start`, `thread-reads`.

### 10. The validator holds the line

- **Seat:** mid. **Risk:** high.
- **`validate.mjs` fails on:** a link that quotes another module's section,
  outside an Owns line; a number from a policy table written outside
  `policy/` beside that row's or that column's name, in one sentence or
  table row; an ungated pointer outside an entry file's `## Start-up`
  section; and `load.mjs --check` over budget, which now exits 1.
- **Removes:** `## Old Seat lines`, if open question 2 took (a).
- **Release:** raises `version` in `.claude-plugin/plugin.json`, and runs
  `graph.mjs` and `site.mjs`.
- **Tests:** one failing fixture per rule in `validate.test.mjs`.
