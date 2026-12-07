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
- **Ticket 8 also carries the budget moves**: the sections that leave
  `factory/SKILL.md`, `build/SKILL.md` and `tickets/SKILL.md` so each fits
  its cap in [modules.md](modules.md).
- **Ticket 6 runs right after ticket 4**, so the voice card exists before
  ticket 5 removes a voice's links into `review/SKILL.md`.
- **Ticket 10 does not remove the old Seat table.** If open question 2
  takes (a), the table ships in the release, and a follow-up issue, filed
  with the release, removes it after the next version bump.

Ticket 1 is #275; its PR #277 is merged into `feature/modular-load`, and
its follow-ups are #276. Ticket 2 is this spec.

## The order

3a, 3b, 4, 6, 7a, 7b, 8, 5, 9, 10. All go into `feature/modular-load`, one
PR each, and the owner reviews one final PR into `main`.

**Fan-out.** One at a time, in that order, because most of them touch
`dispatch/`, `ship/` or a script that the next one touches too. One
exception to the order: ticket 6 may run beside ticket 4, once 3a has
merged, because 6 edits the review voice's row of `policy/budgets.md`,
which 3a creates. Ticket 4 touches `dispatch/`, `launch.mjs` and
`launch.test.mjs`; ticket 6 touches `review/`, `review-pack.mjs` and that
one row.

**Filing.** Every ticket of this run is filed with a `Seat` line. Its
threads are started by `launch.mjs` and run on the installed skills, and
both are `main`'s copies until the final PR merges, which read `Seat` and
know no `Level`. Tickets filed after 7a carry `Level` and `Mode` lines too,
which `main` ignores.

**What holds after every merge into the integration branch.**
`node scripts/validate.mjs` passes, `node --test scripts/*.test.mjs
harness/scripts/*.test.mjs` passes, `launch.test.mjs` starts a sample
issue, and `node scripts/load.mjs` runs (it warns until ticket 10). No
skill file points to a file that is gone. Each ticket's "Tests" line names
the tests and fixtures it changes so that this holds. So `main` works
whenever the final PR merges, and a run cut short could merge any prefix.

## The tickets

### 3a. Policy files that scripts read

- **Seat:** mid. **Risk:** high (scripts that gate every start).
- **Moves:** caps to `policy/fleet.md`; "Seat to tier" to
  `policy/seniority.md`, as a `## Seats` table of today's four seats and an
  `## Other runs` table whose rows are `Manager`, `Heavy or case-sensitive`
  and `Titles, branch names and commit messages`, each with an "Effort at
  risk high" column; the budgets and the ratio to `policy/budgets.md`, with
  a First step column; the tier-to-model table to
  `harness/policy/models.md`. Adds `policy/SKILL.md`. Each old place points
  to the new file.
- **`launch.mjs`:** reads caps from `policy/fleet.md` `## Caps`; tier and
  effort from `policy/seniority.md` `## Seats`, and the heavy row from
  `## Other runs`, by column, with no prose parsing; and the model from
  `harness/policy/models.md`. Resolves a project's override of `fleet.md`
  and `seniority.md`. Its header list of rule files names the new places.
- **`load.mjs`:** reads its thread types, first steps and budgets from
  `policy/budgets.md` in place of its `THREADS` constant.
- **`validate.mjs`:** accepts `skills/policy` as a folder with a `SKILL.md`
  and role `policy` at layer 2, with no `requires`; adds the policy artifact
  names; checks each policy file's Owns line, Read-when line, fixed override
  sentence and size cap.
- **Also:** `templates/factory.md` gets `## Policy`; `AGENTS.md` says no
  model names in `skills/` (tiers only), in place of naming
  `allocation.md`; `setup.mjs` warns on a stale override.
- **Tests:** `launch.test.mjs`: its fixtures read the new files; new cases
  for an override of each of the two files, a bad override path, a missing
  column and a missing row (each exits 2), and the heavy row. `load.test.mjs`:
  budgets read from the file. `setup.test.mjs`: a stale override warns.
  `validate.test.mjs`: a policy file without its fixed sentence fails.
- **Evals:** `launch-script` rows that name where caps or tiers are read;
  a new row: a project override changes the printed cap.

### 3b. Policy files that only skills read

- **Seat:** mid. **Risk:** normal.
- **Moves:** `policy/models.md` (tiers, helper tiers, quota floor, tier
  drops, effort ceiling, families); `policy/review.md` (the pattern table,
  and the two round limits); `policy/pr.md` (the shape of PR text);
  `policy/git.md` (when and how to catch up, when a rebase of your own
  branch is allowed, the child merge method). "Current examples" goes to
  `harness/docs/models.md`. `allocation.md` is then empty of values.
- **Scripts:** comments in `gate.mjs` and `review-pack.mjs` that point to a
  moved part. No logic change.
- **Tests:** none change: no script reads these values. `validate.mjs`
  checks the four new files as in 3a.
- **Evals:** `review-pattern`, `pr-text`, `catch-up` and `review-ladder`
  rows that name a file; their behaviour is unchanged. New rows, each cold:
  a project override of `pr.md`, of `git.md` and of `review.md` changes
  what a thread does.

### 4. Split `dispatch`

- **Seat:** mid. **Risk:** high.
- **Splits:** as [modules.md](modules.md) says for `dispatch`, including
  "The waiting helper" out of `harness-t3.md`. `allocation.md` and
  `helpers.md` go. `SKILL.md` becomes an index.
- **`launch.mjs`:** the worker brief from `dispatch/brief.md`, the issue
  thread's mode from `dispatch/role-issue-thread.md`, and its list of what
  the caller still checks names the new files. "Permission modes" is still
  read from `harness/docs/t3.md`.
- **`validate.mjs`:** none beyond the moved Owns lines.
- **Tests:** `launch.test.mjs` fixtures that copy the brief and the role
  table copy the new files. `setup.test.mjs` (lines 345 to 365 today)
  checks brief templates in `dispatch/helpers.md`; it checks them in
  `helper-start.md`.
- **Evals:** `roles`, `helper-delegation`, `waiting-helper`, `mode-list` and
  `harness-sections` rows that name a moved file.

### 6. A review voice card

- **Seat:** mid. **Risk:** high (every review depends on it).
- **Adds:** `review/voice.md`, at most 3 KB, as [modules.md](modules.md)
  says. Starting voices, recording the verdict, the fix loop and the recheck
  stay with the PR's thread.
- **Scripts:** `review-pack.mjs` points a voice to `voice.md`; the review
  voice's row in `policy/budgets.md` names `review/voice.md`.
- **Tests:** `review-pack.test.mjs`: the pack names `voice.md`.
- **Evals:** `review-pack-screenshots`, `review-pattern`; a new row: a voice
  given only `voice.md`, `attacks.md` and a pack returns a valid verdict,
  cold, on a small model.

### 7a. The `worker` skill, beside the seats

- **Seat:** senior. **Risk:** high.
- **Adds:** `worker/SKILL.md`, `build.md`, `plan.md` and `frame.md`, each
  under its cap in [modules.md](modules.md), with the frontmatter the
  spec's Interfaces give. `policy/seniority.md` gains `## Levels` and, if open
  question 2 takes (a), `## Old Seat lines`. `tickets/ticket-format.md`
  gains the `Level` and `Mode` lines. The worker brief's Seat paragraph
  becomes a Level and Mode paragraph.
- **`launch.mjs`:** reads `Level` and `Mode`, prints `level` and `mode`,
  fills the brief's Level and Mode paragraph with the level's row, and reads
  a `Seat` line as open question 2 decides. Takes the level list from
  `policy/seniority.md`, not from `role: seat` folders.
- **`validate.mjs`:** `worker` joins `MODEL_INVOKED`, with role `worker` at
  layer 1; the new `steps` metadata key is accepted, and the layer and cycle
  checks cover it.
- **`load.mjs`:** the three worker modes and the typed worker join
  `policy/budgets.md`, at the budgets open question 5 sets.
- **Tests:** `launch.test.mjs`: an issue with `Level` and `Mode` lines; an
  issue with only a `Seat` line, per open question 2, which prints a level
  and no mode. `validate.test.mjs`: a `steps` edge that points up fails.
  `load.test.mjs`: the worker rows of `policy/budgets.md` resolve.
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
  role and `escalates`, the four seats from `MODEL_INVOKED`, and names
  layer 1 `Worker` in `LAYERS`. **`site.mjs`** and
  **`scripts/site.template.html`:** the seat role, `escalates`, and the
  `{{escalation}}` and `{{typed:seats}}` placeholders give way to the
  `worker` and `policy` roles. **`graph.mjs`:** the seat role becomes
  `worker`, and `policy` gets a node kind. **`runlog.mjs`:** `level` and
  `mode` fields; old rows keep `seat`.
- **Also:** run `node scripts/graph.mjs` and `node scripts/site.mjs`, and
  commit both pages. Evals that name a seat.
- **Tests:** `launch.test.mjs` seat fixtures become level fixtures;
  `validate.test.mjs` and `usage.test.mjs` drop seat cases; the seat rows
  leave `policy/budgets.md` and `load.test.mjs` (its rows for the six
  seat-era thread types); `graph.mjs --check` and `site.mjs --check` pass.

### 8. Split the files read for one section, and the budget moves

- **Seat:** junior (**Level:** junior, **Mode:** build). **Risk:** normal.
- **Splits:** `ship/integration-branch.md` into `run.md`, `run-child.md`,
  `run-orchestrator.md` and `run-final.md`, every section placed as
  [modules.md](modules.md) says; `tickets/SKILL.md` "States" and "PR
  labels" into their own files; what a run needs from `harness/docs/t3.md`
  into `dispatch/harness-t3.md` under its cap, or a gated file, so no skill
  sends a run to the setup doc. "Permission modes" stays in
  `harness/docs/t3.md`.
- **Budget moves:** `factory/SKILL.md` "The go-ahead" to
  `factory/go-ahead.md` and "The ledger" to `orchestrator.md`;
  `build/SKILL.md` "Prove it", "Self-check, then commit" and "Report" to
  `build/finish.md`. Every sentence stays whole.
- **`launch.mjs`:** the list of what the caller checks names the new files.
- **`validate.mjs`:** none beyond the moved Owns lines.
- **Tests:** `launch.test.mjs`'s integration branch cases copy the run
  files in place of `integration-branch.md`; `setup.test.mjs` (lines 661
  and 811 today) reads rows of `harness/docs/t3.md`, which stay there.

### 5. Procedures pass artifacts

- **Seat:** mid (**Level:** mid, **Mode:** build). **Risk:** high (every
  thread's path changes).
- **Changes:** each mode file's "Done means" names an artifact. The
  Procedures table alone sends a thread to `ship` or `review`, at the step
  that needs it. The orchestrator's brief notes stop naming the review row.
  Every link that quotes another module's section by name or number goes:
  20 by name and 14 by number on #271's count, counted again after ticket 8.
  Each entry file gets its `## Start-up` section. Every skill's `requires`
  keeps only the skills in its start-up set; the rest move to `steps`. It
  adds the gates [modules.md](modules.md) lists under "The gates ticket 5
  must add", and gates `policy/fleet.md`, `policy/seniority.md` and
  `dispatch/role-orchestrator.md` in `factory` to the step that starts a
  thread or picks a level.
- **Scripts:** `load.mjs` treats a `## Start-up` section as the entry's
  ungated reads.
- **Tests:** `load.test.mjs`: a pointer in `## Start-up` joins the set.
- **Evals:** `small-reads`, `planning-and-delegation`, `open-a-pr`; a cold
  small-model run per mode.

### 9. Bounded tracker reads

- **Seat:** junior (**Level:** junior, **Mode:** build). **Risk:** normal.
- **Changes:** `issue-start` reads the issue, the newest comments that
  matter (`FOLLOW-UP:`, `MERGED:`, `BLOCKED:` and links) and the state of
  linked PRs, not their bodies. Thread reads are capped as
  `principles/bounded-output.md` says. "A follow-up" moves to
  `dispatch/follow-up.md` and "3. After the merge" to
  `dispatch/after-merge.md`, and step 6, "Stuck", to `dispatch/blocked.md`,
  all gated, so `issue-start.md` ends at 3.75 KB or less. Step 1 keeps the
  "Integration run" definition it now takes from the follow-up text.
- **Scripts:** none.
- **Tests:** none; `load.mjs` shows the smaller set.
- **Evals:** `issue-start`, `thread-reads`.

### 10. The validator holds the line

- **Seat:** mid (**Level:** mid, **Mode:** build). **Risk:** high.
- **`validate.mjs` fails on:**
  1. A link that quotes another module's section by name or number,
     outside an Owns line.
  2. A restated policy value, by this rule. For every policy table except
     `review.md`'s `## Rows` (the validator itself reads them for this
     check, whether or not another script does), and each cell in it
     that holds a number or a percentage, take the row's first cell and the
     column's name. A line in `skills/` outside `skills/policy/` fails when
     one sentence or one table row of it holds that number as a whole word
     (a percentage as "15 percent" or "15%"), every word of the row's first
     cell, and, when the table has more than one value column, every word
     of the column's name, ignoring case, articles and punctuation. Code blocks, Owns lines and
     links are skipped.
  3. A pointer with no gate outside an entry file's `## Start-up` section.
  4. A skill in `requires` whose `SKILL.md` is in none of the start-up sets
     `load.mjs` derives for the requiring skill's thread types.
  5. `load.mjs --check` over budget, which now exits 1.
- **Release:** raises `version` in `.claude-plugin/plugin.json`, and runs
  `graph.mjs` and `site.mjs`. If open question 2 took (a), files the
  follow-up issue that removes `## Old Seat lines` after the next version.
- **Tests:** one failing fixture per rule in `validate.test.mjs`, and for
  rule 2 also passing fixtures: "4 voices" in a sentence about a council
  passes; "at most 4 issue threads are open in steady mode" fails.
