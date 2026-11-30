# Reflect: turning lessons into changes

Run when a lesson has shown up three times in the log, the owner has
corrected the same mistake twice, or the owner asks for a retro. It proposes
changes and makes none until the owner agrees.

## 1. Collect

Read `runlog.mjs summary` and `runlog.mjs audit`, the lessons, the review
findings on the PRs involved, and the handoff notes. Read a transcript only
for the run that went wrong, and only the part around the mistake.

## 2. Filter

Keep a finding only when all three are true:

1. It will still be true in six months, not about one ticket.
2. It would change what a future agent does.
3. It points at a skill, script or check that the runs actually used.

## 3. Pick the strongest fix

Fix a class of mistake at the highest rung that can hold it:

1. A **mechanism**: a validator check, a script, a hook, a required CI check,
   a type. Nothing has to remember it.
2. A **project check**: one file in the project's checks folder that the
   reviewer applies to every diff.
3. A **principle or skill line**: prose. Only when 1 and 2 cannot express the
   rule, and written once.

What a linter or a test could enforce never becomes prose.

## 4. Propose

Give the owner three lists and wait:

- **Accepted:** the change, the file it goes in, and the evidence (rows,
  findings, PR links).
- **Rejected:** what you considered and dropped, with the filter it failed.
- **Backlog:** right, but not worth doing yet, or needs a tool you lack.

## 5. Test the change

A skill change is tested blind before it merges: scenarios are in `evals/`
and the method in `evals/README.md`, in the factory repository (found as
`../principles/locations.md` says). Record the result there. A change that
did not move a result is removed.
