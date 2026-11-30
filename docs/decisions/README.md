# Decisions

One file per decision: what was decided, why, and what would change it. Read
a decision when you change the rule it records, not before. To find the file
that owns a rule, use the contracts table in
[../architecture.md](../architecture.md#the-contracts-between-stages). This
layout is decision #92.

Decisions that concern only the harness add-on are in
`harness/docs/decisions/`, under the same rules. One set of names covers both
folders.

## Names

- **Decisions 1 to 38** keep the numbers they had in the old Decisions table
  of `docs/architecture.md`: `<number>.md`, cited as "decision 35". These
  numbers are closed. Numbers 6, 15, 19, 23 and 24 are harness decisions.
  Number 37 was never used on `main`.
- **A new decision** is named by the issue or PR that made it:
  `gh-<number>.md`, cited as "decision #<number>". Issues and PRs share one
  sequence of numbers on GitHub, so names taken from them never repeat. Use
  the issue's number when the issue has one PR. When it has, or may have,
  more than one, use the PR's number: two open PRs for one issue would
  otherwise both take its number and meet in one file.

## A decision file

```markdown
# Decision #<number>

<What was decided, and the file that now holds the rule> (<date>)

**Why:** <the reason, and the evidence for it>

**What would change it:** <the result that would reopen it, or n/a>
```

A decision that changes an earlier one names it in its own text, as decision
36 names decision 27.

## How to cite one

Write "decision" or "decisions", then each number in digits: "decision 35",
"decisions 35 and 36", "decision #98". The validator checks every number in a
list joined by commas, spaces, "and", "or", "to", a slash or an en dash with
no spaces around it. Of a range it checks the two ends, not the numbers
between. A date right after the word is read as a date.

It cannot see these, so do not write them: a number in words, a range with a
hyphen or with a spaced dash, and a bracket, bold marks or another word
between "decision" and its number.

## What the validator checks

`node scripts/validate.mjs` fails when:

- two files in the two folders have the same name,
- a file in either folder other than `README.md` is not named `<number>.md` or
  `gh-<number>.md`, or a new file takes a closed number (37 included),
- a file's heading does not match its name, or it lacks one of its three parts,
- a Markdown file in the repository cites, in a form above, a decision that
  has no file.
