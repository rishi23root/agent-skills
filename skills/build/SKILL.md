---
name: build
description: >-
  Procedure. Implements one ticket: failing check first, smallest change that
  passes, observed proof, self-check, commit, report.
disable-model-invocation: true
user-invocable: false
metadata:
  layer: "2"
  role: procedure
  requires: ""
  reads: "dispatch principles"
---

# build

One ticket, one branch, one small change, proven.

## Before you write anything

1. Read the ticket or brief fully. State its title and its acceptance checks
   back in one line each.
2. Confirm the scope is written down. Your edits stay inside `Touches`. If
   the work cannot be done inside it, stop and report. Do not widen it
   yourself.
   - A ticket carries its scope in the Technical Dependencies block.
   - A `small` brief has no ticket. Its scope is three **scope lines** added
     to the brief by whoever hands it to you, after reading the code:
     `Touches`, `Must not touch` and `Seam to test`.
   - If you are the top session and nobody has written them, read the code
     the change needs and write them into the brief before your first edit.
   - If you are a worker and they are missing, stop with `NEEDS_CONTEXT`.
3. Work in a worktree cut from the ticket's `Base`, or from the default
   branch when there is no ticket. Never build on the default branch itself.
   Check every command and write first (`../principles/command-check.md`).
   For a project rule in an index, doc or eval, search its heading or row
   and read that section in full, not the rest of the file; the rest adds
   context without helping (`../principles/bounded-output.md`). Bound other output.
   Read other files in full when you must follow, edit or judge.
   Never open the decision record (`decisions.md`) to build, not even to check;
   only a hunt for a regression's cause searches it.
   When grounding spans several areas, or you need only a verdict or
   conclusion from a check, CI or eval output or a long text, read
   `../dispatch/helper-start.md` first: it says what goes to a helper.
4. Run the existing checks once, before changing anything, so you know what
   was already failing. A change that claims a gain measures it now
   (`../principles/be-empirical.md`).

## The loop

1. **Red.** Write the check that shows the behaviour is missing, at the
   ticket's `Seam to test` (`../principles/test-behaviour.md`). For a bug,
   this is the reproduction. Run it and watch it fail for the right reason.
2. **Green.** Make the smallest change that passes, by the ladder in
   `../principles/smallest-change.md`.
3. **Refactor** only what you touched, and only while the checks stay green.
4. Repeat for the next acceptance check.

A bug whose cause you do not know: read [bugs.md](bugs.md) before your first
fix.

While you work, run the type check and the one test file often. Run the full
suite once, at the end.

## Prove it, commit, report

Read [finish.md](finish.md) before your first commit. For a change a user can
see, read it before your first edit.

## Stop conditions

Stop and report, with status `NEEDS_CONTEXT` or `BLOCKED`, when:

- A needed fact is missing.
- The work needs a file outside `Touches`.
- The same check has failed three times after three different attempts. After
  the second, read `../principles/attack-the-premise.md` and test the belief
  first. You may ask one read-only voice from another provider before a third
  try: read `../dispatch/helper-start.md` before you start it.
- You find the ticket or the spec is wrong.
