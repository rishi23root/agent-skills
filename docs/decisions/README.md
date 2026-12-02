# Decisions

A decision file says why a rule exists and what would change it. The rule
itself lives in its owner file, the one whose `**Owns:**` line names it (see
"The contracts between stages" in
[../architecture.md](../architecture.md#the-contracts-between-stages)). Read a
decision when you change the rule it records, not before.

Only decisions that guard safety or that the owner reads at the gate keep a
file. A record whose rule sits fully in an owner file is deleted, and its
number stays closed.

## Names

- **A decision** is named by the issue or PR that made it: `gh-<number>.md`,
  cited as "decision #<number>". Issues and PRs share one sequence of numbers
  on GitHub, so names taken from them never repeat. Use the issue's number
  when the issue has one PR. When it has, or may have, more than one, use the
  PR's number: two open PRs for one issue would otherwise both take its
  number and meet in one file.
- **Closed numbers.** The plain numbers 1 to 38 of the old Decisions table
  have no files and cannot be used again. Every deleted `gh-` record is on the
  `CLOSED_GH` list in `scripts/validate.mjs`: a new file under one of those
  numbers fails.

## A decision file

```markdown
# Decision #<number>

<What was decided, and the file that now holds the rule> (<date>)

**Why:** <the reason, and the evidence for it>

**What would change it:** <the result that would reopen it, or n/a>
```

A decision that changes an earlier one names it in its own text, as decision
#155 names the Antigravity full-access rule it removes.

## How to cite one

Write "decision" or "decisions", then each number in digits: "decision #113",
"decisions #113 and #155". The validator checks every number in a list joined
by commas, spaces, "and", "or", "to", a slash or an en dash with no spaces
around it. Of a range it checks the two ends, not the numbers between. A date
right after the word is read as a date.

It cannot see these, so do not write them: a number in words, a range with a
hyphen or with a spaced dash, and a bracket, bold marks or another word
between "decision" and its number.

## What the validator checks

`node scripts/validate.mjs` fails when:

- a file in this folder other than `README.md` is not named `gh-<number>.md`,
  or takes a closed number,
- a file's heading does not match its name, or it lacks one of its three parts,
- a Markdown file in the repository cites, in a form above, a decision that
  has no file.
