# Integration run: a child PR

Rule numbers are the run's. Read [run.md](run.md) when you need a term, or
a rule this file does not hold: it says which file holds each.

## 5. Voices on a child

`../factory-review/pattern.md` holds the rows: how many voices each takes, on which
size of model, what they are given and the bar.

- **A child PR** takes `early` when it is small, else `child`. The final PR's
  Small PRs table says how many voices ran. Fewer than its row calls for: the
  child is stuck (rule 7).
- **A follow-up, or a catch-up resolved by hand, inside a run** takes
  `catch-up`.
- **A change of the `irreversible` row** needs every voice of that row,
  always.

**Checks before the voices.** A child's lead has checked each of its
pieces before its review, and the task's lead checks the child PR before it
merges ([run.md](run.md), "Who checks what").

## 6. Conflicts, follow-ups and a moved base

**A child that conflicts with the branch** is caught up by its own thread
([catch-up.md](catch-up.md)). Files resolved by hand get the `catch-up` review
(rule 5), which reads those files and runs the checks. The record is
the normal one, with the verdict line on the new head.

**A follow-up thread.** The thread's task, and its reviewer's Spec axis, is the newest
`FOLLOW-UP:` comment that counts, not the issue's first acceptance. When one counts: `../dispatch/follow-up.md`.
