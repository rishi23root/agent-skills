---
name: policy
description: >-
  Reference. The values the owner tunes, one file each.
disable-model-invocation: true
user-invocable: false
metadata:
  layer: "2"
  role: policy
  requires: ""
---

# policy

One file per value the owner tunes.

## The files

| File | Format | Size cap | Read by skills, at which step | Read by scripts |
|---|---|---|---|---|
| `budgets.md` | tables: `## Ratio` (Characters per token), `## Budgets` (Thread type, Entry files, First step, Budget), where First step is the Procedures row whose target joins the set; plan mode names two rows, and `load.mjs` counts the larger set | 1 KB | nobody at run time | `load.mjs`, `validate.mjs` |

## The format of a policy file

Every policy file has these, in this order:

1. A `# ` heading with the tunable's name.
2. An `**Owns:**` line directly under it: `**Owns:** Policy: <name>`. Each
   name joins the artifact list in `validate.mjs`.
3. A `**Read when:**` line: the one step at which a thread reads it. Then
   this fixed sentence, word for word, so a thread never needs a second file
   to learn the override rule: "A project's profile may name its own copy of
   this file under `## Policy`; then read that copy instead, whole."
4. Its sections, each a `## ` heading with at most one table under it, or
   prose for `pr.md`.

Rules for the tables, because scripts read them:

- **The heading and the column names are the interface.** A script finds a
  table by its heading and a value by its column name, never by position.
  Renaming either is a change to the scripts too, in the same PR.
- **A cell holds one value**, in every table a script reads. A number is digits. A tier is `frontier`,
  `workhorse` or `fast`. An effort is `low`, `medium`, `high` or `xhigh`. A
  rule that depends on risk gets its own column, such as "Effort at risk
  high", not words inside a cell. This ends the prose parsing that
  `launch.mjs` does today ("or high when risk is high").
- `review.md`'s `## Rows` table is the one exception: no script parses its
  cells, and its cells keep today's words ("3 in each of three stages"). Its
  `## Limits` table follows the rule.
- **A Why column or a Notes line** carries the reason in a full sentence.
  The decision behind it stays in `docs/decisions/`.
- **A script that finds another shape stops** with exit code 2 and names
  the file and the heading, as `launch.mjs` does today. It never guesses.
  A row the script needs and does not find, such as the issue's level or
  the fleet mode, stops it the same way, naming the row.
