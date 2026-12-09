---
name: factory-review
description: Independent review on spec and standards, with a capped fix loop. Answers to "factory review".
metadata:
  layer: "2"
  role: procedure
  requires: ""
  reads: "dispatch principles policy"
---

# factory-review

**Owns:** Findings and verdict (voice.md, sections "Findings", "Verdict"); Reviewer's level (section "Who reviews", and level.md); Review pack (section "Recording the verdict", and voice.md, sections "Where a voice reads", "Reviewing from a pack", and council.md, section "Where a voice reads")

The reviewer is independent and starts clean (`../principles/independent-review.md`).
Check every command and write first, at every mode (`../principles/command-check.md`).

## What a voice reads

The two axes, the findings format, the verdict and the report are in
[voice.md](voice.md). Read it when you review a diff yourself, or before you
weigh a voice's report.

## Typed by the owner, with no ticket

Review the PR the owner names, else the current branch against its base. With
no ticket, the goal is the task as the owner gave it: check that, and say there
is no ticket. No task either: there is no plan, so no voice approves. Start the
voices [pattern.md](pattern.md) calls for as subagents here, and weigh them as
[council.md](council.md) says. None can start and you wrote the change: say so
and stop. Record the verdict on the PR if there is one, else tell the owner.

## Who reviews

Every voice reviews one level above the author, at every risk: that level
catches what the author's level misses. `senior` is the highest review level: a
`senior` or `10x` author is reviewed at it by an agent that wrote none of the
change.
The two axes, project checks and attacks are the same at
every level. The level adds the questions the author's level tends not to ask,
and a higher level asks the lower levels' questions too. It raises what you
look for, not what you must prove: "Proof by run" in [voice.md](voice.md)
still decides what blocks.

| Level | Author | The author's level tends to miss | So you also ask |
|---|---|---|---|
| `mid` | `junior` | The cause, and the code around the ticket | Is the cause fixed, or only the symptom? Does the change fit the code it sits in? Is the test on behaviour, at the seam the ticket names? |
| `senior` | `mid`, `senior` or `10x` | What lies outside the feature. Whether the design is the right kind | Does it agree with the spec, and use its terms? Does it hold where it meets other modules, shared data and work in flight? Can it be merged, and rolled back, safely? Would a different shape make this simpler? What could be deleted? What here is expensive to reverse? |

A level is the bar you judge with, not a role you take: load no `factory-worker`
skill, even when a brief says to, and say so in your report. A top-session
worker reviewing the level below it does the same. The risk rating comes from
the brief or ticket; do not re-derive it.

Each voice runs on the size its row in [pattern.md](pattern.md) gives; "the
level's" is at least the tier `../dispatch/choose-model.md` gives the level, and at
least the author's model, frontier at most. [level.md](level.md) has the other cases and the
brief. At least one voice is from another provider
(`../principles/independent-review.md`). Before you review, pick the row and
write the `Voices:` line ([council.md](council.md)); a council voice skips
this. No other provider above these floors and the quota floor: a fresh agent
on the strongest model reports "same provider" (a gap at `factory-ship`'s merge gate).

## Recording the verdict

A reviewer started by another session returns its report as text
([voice.md](voice.md), "Reviewing as a worker"). The PR's own thread puts each
voice's report in the PR's one record as it came back, its verdict never
rewritten. Whoever posts reads [verdict.md](verdict.md) first.

## The fix loop

After the voices answer, the PR's thread must read its row in
`../policy/review.md`: its rounds say whether a new round may start.
Sent back by anyone: first label it `changes-asked` (`tickets`), then read
[fix-loop.md](fix-loop.md).
