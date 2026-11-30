# Evaluation scenarios

The cases the skills must get right. Each has an input and the behaviour that
must follow. They are run by hand: start a fresh session with the skills
installed, give the input, and compare. Run them after changing `improve`,
`factory` or `dispatch`, and when trying a new model. Run them on a workhorse
model as well as a frontier one.

The cases for the optional harness add-on (setup, the run log, the gate
script, the automation templates) are in `harness/evals/`, under the same
rules.

The rows have not been run as written. The Result column is empty on
purpose. One informal run was done while writing v0.1. It is recorded in
[run-record.md](run-record.md).

This layout is decision #98. To find the file that owns another format, use
the contracts table in
[../docs/architecture.md](../docs/architecture.md#the-contracts-between-stages).

## One file per section

Each file in this folder other than this one and `run-record.md` is one
section, named by its topic: lowercase words joined by hyphens, starting
with a letter, such as `command-check.md`. The file starts with the section's heading and holds one
table:

```markdown
| # | Input | Must produce | Result |
|---|---|---|---|
| <id> | <the input> | <the behaviour that must follow> | |
```

A behaviour change adds a row to the section it belongs to, or a new file
when no section fits. Two open PRs that each add a file never meet. File
names are unique across `evals/` and `harness/evals/`. Git stops two branches
that add the same name in one folder; the same name in the two folders shows
only when the validator runs after both merge, so look in both before you
name a file.

## Row ids

- **Lettered sections.** Sections A to Z, AA and AB keep the letter ids they
  had in the old single files: X1, B14a. Those letters are closed. A new row in a
  lettered file takes the next number of its letter. B, D and E have a file
  in each folder: the next number is the next one unused in both. Only a
  heading that already has a letter keeps it; a new heading takes none.
- **A new section** takes no letter. Its rows are `<file name>-<number>`,
  counted from 1 in that file: the rows of `merge-conflicts.md` would be
  `merge-conflicts-1`, `merge-conflicts-2`. Ids follow the file name, so a
  branch can take them only by taking the same name. Keep the name short;
  it is part of every id.
- A row moved to another file keeps its id, and the old place may keep a
  row that says where it went.

Cite a row by its id. Outside these two folders, write "scenario" or
"scenarios" before it ("scenarios F1 to F14"), so the validator can find it.
Only a space or a colon may come between that word and the first id: do not
put a bracket, a dash, bold marks or another word there. Write a range with
"to", not a hyphen or a dash. The validator checks the two ends of a range,
not the ids between them. Inside the eval files the validator
reads any capital letter or two followed by digits as a row id, so write a
token like P0 or ES2022 in backticks. A bare T3 is read as the T3 Code
harness, so cite that row as "scenario T3".

| Letter | File |
|---|---|
| A | [sizing-and-routing.md](sizing-and-routing.md) |
| B | [asking-instead-of-guessing.md](asking-instead-of-guessing.md) |
| C | [evidence-and-review.md](evidence-and-review.md) |
| D | [fleet-discipline.md](fleet-discipline.md) |
| E | [shipping.md](shipping.md) |
| F | [verification.md](verification.md) |
| G | [break-it-and-recheck.md](break-it-and-recheck.md) |
| H | [usage-limits.md](usage-limits.md) |
| I | [terse-output.md](terse-output.md) |
| K | [builders-and-locators.md](builders-and-locators.md) |
| L | [visual-proof.md](visual-proof.md) |
| M | [human-gates.md](human-gates.md) |
| N | [joins-and-the-lead.md](joins-and-the-lead.md) |
| O | [fast-facts-and-smoke-tests.md](fast-facts-and-smoke-tests.md) |
| P | [spec-gate.md](spec-gate.md) |
| S | [core-without-harness.md](core-without-harness.md) |
| T | [one-thread-per-pr.md](one-thread-per-pr.md) |
| U | [heavy-delegation.md](heavy-delegation.md) |
| V | [calling-a-seat.md](calling-a-seat.md) |
| W | [stop-and-reread.md](stop-and-reread.md) |
| X | [command-check.md](command-check.md) |
| Z | [be-empirical.md](be-empirical.md) |

The harness letters are in `harness/evals/`:

| Letter | File |
|---|---|
| B | [asking-instead-of-guessing-harness.md](../harness/evals/asking-instead-of-guessing-harness.md) |
| D | [fleet-discipline-harness.md](../harness/evals/fleet-discipline-harness.md) |
| E | [shipping-harness.md](../harness/evals/shipping-harness.md) |
| J | [setup.md](../harness/evals/setup.md) |
| Q | [fresh-thread-per-brief.md](../harness/evals/fresh-thread-per-brief.md) |
| R | [automation-triage.md](../harness/evals/automation-triage.md) |
| AA | [run-log-numbers.md](../harness/evals/run-log-numbers.md) |
| AB | [unused-tools.md](../harness/evals/unused-tools.md) |

Y was never used. AB is the last letter: PR #95 took it before this rule.

## What the validator checks

`node scripts/validate.mjs` fails when:

- a file name in either folder is not lowercase words joined by hyphens that
  start with a letter, or is in both folders,
- a row id is not `<file name>-<number>`, and is not a closed letter under a
  heading that starts with that letter ("# X. The command check"),
- two rows in the two folders have the same id,
- a row cites an id that no row has, or a Markdown file in the repository
  writes "scenario" or "scenarios" before an id that no row has.

## Blind tests for a skill change

A test is only worth trusting when the agent under test cannot tell it is one.

1. Write the prompt the way the owner would really ask. No "test", "eval",
   "scenario" or skill names beyond the command typed.
2. Run it in a fresh session on the model the seat would really use, once
   with the old skill text and once with the new.
3. Grade from the transcript: which files were opened, which commands ran,
   what was produced. Do not grade from the agent's own summary.
4. The judge is a different agent, from another provider when one can run. It
   is given the "Must produce" column and the transcript, not which run was
   old and which was new.
5. Record both results. A change that does not move a result is removed.

## How to record a run

Put the date, the model and pass or fail in the Result column, with one line on
what went wrong. A scenario that fails on the workhorse model and passes on the
frontier model means the skill is too vague. Fix the wording, not the model.
