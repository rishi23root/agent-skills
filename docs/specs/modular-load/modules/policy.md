# Module: policy

**Layer:** 2. **Typed:** no. **Today:** new; its values sit in
`dispatch`, `review` and `ship`, and in `harness/docs/models.md`.

## Purpose

Which values may the owner tune, and where is each one? One small file per
tunable, so a change is one edit. The files, their format and their readers
are in [../policy.md](../policy.md).

## Inputs

- The owner's edit, or a project's override named in its profile.

## Outputs

- Values, read by skills at their step and by `launch.mjs`, `load.mjs` and
  `validate.mjs`.

## Policy it reads

- Itself only. It reads no other module.

## Rules that must hold

- One file per tunable. A value lives in one file, and no other file
  restates it. Ticket 10's validator rule enforces this.
- Every file has its Owns line, its Read-when line and the fixed override
  sentence.
- Tables use the column names the scripts read; prose only in `pr.md`.
- Each file stays under its size cap in [../policy.md](../policy.md).
- A file describes values, never the steps of a procedure.
- `SKILL.md` is the index for authors; no thread reads it at run time.

## Start-up set and budget

- `seniority.md` is in a typed worker's start-up set: at most 2 KB, about
  0.8k tokens. An issue thread gets its level's row in the first message
  instead, and the orchestrator reads it when it picks a level.
- `fleet.md` is read when the orchestrator starts a thread: at most 1.5 KB.
- The rest are read at their step.

## Eval rows

- Today: none directly; the rows of the modules whose values moved.
- New, ticket 3a: a project override of `fleet.md` changes the cap
  `launch.mjs` prints, and a malformed override stops it.
- New, ticket 10: a value restated outside `policy/` fails the validator.
