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
| `fleet.md` | tables | 1.5 KB | before a thread, review or helper | `launch.mjs`, `wait.mjs` |
| `git.md` | table | 1.5 KB | before a catch-up or a child merge | none |
| `models.md` | tables | 2 KB | choosing a model | `launch.mjs` (`## Tiers`, in order) |
| `pr-detail.md` | prose | 4 KB | writing collapsed blocks, a closing keyword or a comment | none |
| `pr.md` | prose | 4 KB | opening a PR or writing on one | none |
| `review.md` | tables | 5 KB | picking a row, counting rounds | none |
| `seniority.md` | tables | 3 KB | picking tier and effort | `launch.mjs` |
| `switches.md` | table | 2 KB | reading a project's switches | `launch.mjs` |

## A project's own copy

A project's profile may replace a file here whole, with a line
`- **<file>.md:** <path inside the project>` under `## Policy`. The copy keeps
the core file's headings and columns, and its rows may differ.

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
   prose for `pr.md` and `pr-detail.md`.
