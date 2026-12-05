---
name: review
description: Independent review on spec and standards, with a capped fix loop.
metadata:
  layer: "2"
  role: procedure
  requires: "dispatch"
  reads: "principles"
---

# review

**Owns:** Findings and verdict; Reviewer's level (section "Who reviews", and level.md); Review pack (sections "Reviewing from a pack" and "Recording the verdict", and council.md, section "Where a voice reads")

The reviewer is independent and starts clean (`../principles/independent-review.md`).
Check every command and write first, at every mode (`../principles/command-check.md`).

## Typed by the owner, with no ticket

Review the PR the owner names, else the current branch against its base. With
no ticket, the goal is the task as the owner gave it: check that, and say there
is no ticket. No task either: "no ticket: spec axis not checked". Start the
voices [pattern.md](pattern.md) calls for as subagents here, and weigh them as
[council.md](council.md) says. None can start and you wrote the change: say so
and stop. Record the verdict on the PR if there is one, else tell the owner.

## Who reviews

Every voice reviews one seat above the author, at every risk: that seat
catches what the author's seat misses. Write `Level: <level>, author <seat>`
in your report. The two axes, project checks and attacks are the same at
every level. The level adds the questions the author's seat tends not to ask,
and a higher level asks the lower levels' questions too. It raises what you
look for, not what you must prove: "Proof by run" still decides what blocks.

| Level | Author | The author's seat tends to miss | So you also ask |
|---|---|---|---|
| `mid` | `junior` | The cause, and the code around the ticket | Is the cause fixed, or only the symptom? Does the change fit the code it sits in? Is the test on behaviour, at the seam the ticket names? |
| `senior` | `mid` | What lies outside the feature | Does it agree with the spec, and use its terms? Does it hold where it meets other modules, shared data and work in flight? Can it be merged, and rolled back, safely? |
| `10x` | `senior` | Whether the design is the right kind | Would a different shape make this simpler? What could be deleted? What here is expensive to reverse? |

A level is the bar you judge with, not a seat: load no seat's skill, even when
a brief says to, and say so in your report. A top-session seat reviewing the
seat below it does the same.

Each voice runs on the size its row in [pattern.md](pattern.md) gives; "the
level's" is at least the tier `../dispatch/helpers.md` gives the level, and at
least the author's model. [level.md](level.md) has the other cases and the
brief. At least one voice is from another provider
(`../principles/independent-review.md`). Before you review, pick the row and
write the `Voices:` line ([council.md](council.md)); a council voice skips
this. No other provider above these floors and the quota floor: a fresh agent
on the strongest model reports "same provider" (`ship`, gate condition 7).

## Two axes

Report spec and standards separately, with separate scores. Read the full diff.
For a project rule in an index, doc or eval, search its heading or row and
read that section in full, not the rest of the file; the rest adds context
without helping (`../principles/bounded-output.md`). Bound other output.

**Spec.** Does the diff do what your brief's goal and the ticket ask? Say where
the diff and the goal differ.
- Every acceptance check is met, with evidence (`../principles/evidence.md`).
  Run each check yourself when you can: the author's pasted output tells you
  what to run, not the result.
- A visible change has the screenshots `../principles/visual-proof.md` asks
  for: open each, on the PR or in your pack. Missing ones are an unmet check.
- A claimed gain has before and after numbers, or the PR labels it reasoned.
  Neither is an unmet check (`../principles/be-empirical.md`).
- Nothing was built that the ticket did not ask for.
- Edits stay inside `Touches`, or are ones `ship`'s "Docs pass" allows, if
  the PR says one ran.
- Tests are at the agreed seam.

**Standards.** Is it safe and sound?
- Bugs: wrong results, unhandled cases, races.
- Security: input handling, authorization, secrets.
- Load: work inside loops, unbounded reads, missing limits.
- Tests: a behaviour that changed with no test that would catch a regression
  (`../principles/test-behaviour.md`).
- Lean: code that a higher rung of `../principles/smallest-change.md` would
  have avoided.
- Attacks: when a user can reach the change (a screen, a command, an API, an
  input file), try to break it with every attack in [attacks.md](attacks.md).

**Project checks.** When the repository has a checks folder (the profile names
it; default `checks/`), apply every file in it to the diff. Each file is one
rule. Report one line per file: `PASS`, or `FAIL` with `file:line` for each
place it fails. A `FAIL` is at least an Important finding.

Skip style: a formatter owns it. Report only what you would stop a merge for
or want fixed soon; a reviewer asked to find something always finds
something. Block only for a problem this change causes, or a bug a user
would hit; one already in the base gets one line and does not block.

## Findings

Every report opens, before any list, with the worst thing found on each side,
one line each: `Worst, spec:` and `Worst, standards:`; `None` is valid.
Findings, verdicts and PR comments follow `../principles/terse-output.md` and
name people by role (`../principles/roles.md`):
`[Severity] file:line - problem; case (input, state or sequence)`.

| Severity | Meaning | Effect |
|---|---|---|
| **Critical** | Wrong behaviour, data loss, a security hole, an unmet acceptance check or a missed goal | Blocks |
| **Important** | A real defect or missing test that is not yet causing harm | Blocks |
| **Minor** | Worth fixing, safe to merge without | Does not block |

**Proof by run.** A Critical or Important finding blocks only when you ran
something and saw it fail. Give the exact command, its output, and the output
the ticket needs. Reading the diff is enough for five kinds only: an edit
outside `Touches`, an acceptance check with no evidence, a part of the goal
the diff does not do, a `FAIL` from a project check, and a security, data-loss
or money defect you can point to in the diff and explain with a concrete
input or sequence. Any other finding not proved by a run is a **suspicion**:
list it, say what you tried; it does not block. End with a count of them.

## Verdict

Exactly one. **Approve:** no Critical or Important findings; Minor notes are
the author's to act on or not. **Send back:** at least one Critical or
Important finding; list them. **Comment:** only for a review that does not
gate a merge (an early look, a decision, a spec voice); never on a PR
waiting at the gate, which accepts only an approval.

## Recording the verdict

A reviewer started by another session returns its report as text ("Reviewing
as a worker"). The PR's own thread puts each voice's report in the PR's one
record as it came back, its verdict never rewritten. Whoever posts reads
[verdict.md](verdict.md) first and posts as it says.

## The fix loop

After the voices answer, the PR's thread follows [fix-loop.md](fix-loop.md).
Sent back by anyone: first label it `changes-asked` (`tickets`).

## Reviewing as a worker

A review started for you runs as a subagent of the PR's thread, from your
brief alone. You read, run and report. Never edit the branch, push, post,
fix or start anything. You may run checks and the product in a worktree of
the PR's head commit, on the port and database the ticket names in
`Runs on`; remove it when you finish.

Your report opens with the two `Worst` lines ("Findings"), then the result in
one or two lines: the verdict, a score out of 10, how many findings block, and
the commit reviewed with its patch id, the first field of
`gh pr diff <PR> | git patch-id --stable`.
Below it come `Level:`, `Voices:` if you wrote one, the findings with their
commands and output, the axes still apart, one `PASS` or `FAIL` line per
project check, the attack lines and the suspicion count. Keep those labels
exact. It has no `Factory-Review:` line: the PR's thread sets the record's
line from the voices' verdicts.

## Reviewing from a pack

A reviewer in a sandbox may have no network, no code host, no way to start a
process and no reads outside its workspace, so its brief names a review pack
([council.md](council.md), "Where a voice reads"). First check that the
pack's head and patch id are the ones your brief names: a verdict on any
other is void. Run each check in the head worktree yourself when you can.
When you cannot, its output in the pack stands in for your run: a script ran
it on this head, outside the sandbox. The PR's thread copies screenshots in.
Write one line per check: `ran` or `read from the pack`. A failure on the
head but not on the base is this change's; on both, it is the base's.
