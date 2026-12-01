# After a run: closing rows, reading the log, reflecting

Read "Closing a row" when a PR closes, or a merged change is reverted or
holds a defect. Read the rest when a lesson has shown up three times in the
log, the owner has corrected the same mistake twice, or the owner asks for a
retro.

## Closing a row

A row starts `pending`. Close it when the PR closes, with the outcome the
review and the merge gave:

```
node <repo>/harness/scripts/runlog.mjs close --ticket <link> --outcome merged --rounds 1
```

A merged change later taken out, or found to hold a defect: close the same
ticket again with `--outcome reverted` (the change was taken out) or
`--outcome defect-after-merge` (it stayed in, with a defect), and no
`--rounds`. The script takes both only on a ticket with rows already closed
as `merged`, and changes only those rows.

## Reading the log

`node <repo>/harness/scripts/runlog.mjs summary` gives, per task type and
model: runs, the share merged without a send-back, the share of merged PRs
that stayed good, and the medians of tokens, first-turn context, context at
the first worker, context at the end and replies, each over the rows that
have it. Ten rows is the minimum before a number changes a rule. Smoke test
lines are left out of `summary` and `audit`.

`stayed good` counts each ticket once and shows the counts, as `80% (8/10)`.
A PR counts as good until a row says otherwise, so the number is only as
true as the care taken to log reverts and defects.

`runlog.mjs audit` lists rows that cannot be trusted as they stand: no
ticket, a `DONE` with no tokens or minutes, a row `pending` for more than 14
days. The script stores one provider name per family: `claude` and
`claudeAgent` as `anthropic`, `codex` as `openai`, `antigravity` as `google`.

## Reflect: turning lessons into changes

It proposes changes and makes none until the owner agrees.

### 1. Collect

Read `runlog.mjs summary` and `runlog.mjs audit`, the lessons, the review
findings on the PRs involved, and the handoff notes. Read a transcript only
for the run that went wrong, and only the part around the mistake.

### 2. Filter

Keep a finding only when all three are true:

1. It will still be true in six months, not about one ticket.
2. It would change what a future agent does.
3. It points at a skill, script or check that the runs actually used.

### 3. Pick the strongest fix

Fix a class of mistake at the highest rung that can hold it:

1. A **mechanism**: a validator check, a script, a hook, a required CI check,
   a type. Nothing has to remember it.
2. A **project check**: one file in the project's checks folder that the
   reviewer applies to every diff.
3. A **principle or skill line**: prose. Only when 1 and 2 cannot express the
   rule, and written once.

What a linter or a test could enforce never becomes prose.

### 4. Propose

Give the owner three lists and wait:

- **Accepted:** the change, the file it goes in, and the evidence (rows,
  findings, PR links).
- **Rejected:** what you considered and dropped, with the filter it failed.
- **Backlog:** right, but not worth doing yet, or needs a tool you lack.

### 5. Test the change

A skill change is tested blind before it merges: scenarios are in `evals/`
and the method in `evals/README.md`, in the factory repository (found as
`../principles/locations.md` says). Record the result there. A change that
did not move a result is removed.
