# Module: dispatch

**Layer:** 2. **Typed:** no. **Today:** `SKILL.md`, `allocation.md`,
`harness.md`, `harness-t3.md`, `helpers.md`, `issue-start.md`,
`report-format.md`, `role-table.md`.

## Purpose

Who may start whom, on which model, with which brief, and how an issue
thread starts. Today it holds seven unrelated things in 54 KB; after the
split each thread reads the one file for its step.

## Inputs

- An approved issue (`issue-start.md`).
- A step that needs a helper, a heavy child or an issue thread.

## Outputs

- A worker brief (`brief.md`), a helper brief and its reply
  (`helper-start.md`), a worker report and the final result
  (`report-format.md`).

## Policy it reads

- `policy/fleet.md`, before any start.
- `policy/models.md`, when it chooses a model.
- `policy/seniority.md`, for a heavy child's level and tier.

## Rules that must hold

- `SKILL.md` is an index of at most 1.5 KB.
- One file per role (`role-orchestrator.md`, `role-issue-thread.md`,
  `role-helper.md`), each at most 1 KB. A thread reads its own.
- One file per harness. A thread reads its own harness's file, at most
  4.25 KB. T3 Code's "The waiting helper" moves to `waiting-helper.md`.
- `issue-start.md` stays where it is, at most 3.75 KB, with bounded tracker
  reads. "A follow-up", "3. After the merge" and step 6, "Stuck", move to
  gated files (ticket 9).
- No value of a policy file is restated here.
- `brief.md` keeps the blanks `launch.mjs` fills, or the script changes in
  the same PR.

## Start-up set and budget

- An issue thread: `issue-start.md` only, at most 3.75 KB, about 1.4k tokens.
- The orchestrator: the harness index and its harness file, about 2k.
  `role-orchestrator.md` is read when it starts a thread.
- A thread that starts a helper: `helper-start.md`, at its step.

## Eval rows

- Today: `issue-start`, `roles`, `helper-delegation`, `waiting-helper`,
  `mode-list`, `thread-reads`, `harness-sections`, `launch-script`,
  `provider-health`, `antigravity-voices`.
- New, ticket 4: a thread on T3 Code reads `harness-t3.md` and no other
  harness file.
