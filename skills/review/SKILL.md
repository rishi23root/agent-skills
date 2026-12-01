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

A review is worth something only when the reviewer is independent
(`../principles/independent-review.md`): the ticket, the spec section and the
diff, nothing else. Check every command and write first, at every mode
(`../principles/command-check.md`).

## Typed by the owner, with no ticket

Review the PR the owner names, else the current branch against its base. No
ticket, no Spec axis: review Standards and the project checks only, and say
"no ticket: spec axis not checked". Start the voices [council.md](council.md)
calls for as subagents here, and weigh them as it says. None can start and
this session wrote the change: say so and stop. Record the verdict on the PR
when there is one, else report it to the owner.

## Who reviews

| Change | Reviewer |
|---|---|
| Junior PR | at `mid` level |
| Mid PR | at `senior` level |
| Senior PR | at `10x` level |
| Any PR, at any risk | three voices or more, each at that level, sized by [council.md](council.md) |

Every voice reviews one seat above the author, at every risk: that seat catches
what the author's seat misses. A level is the bar you judge with, not a seat:
work under this procedure and load no seat's skill. [level.md](level.md) has
each level's bar and the cases the table leaves out. Write
`Level: <level>, author <seat>` in your report.

Each voice's model is at least as strong as the author's, and on at least
the tier `../dispatch/allocation.md` gives the level. That comes first: an
other-provider model on a weaker tier does not count as the other-provider review.

**Another provider, every time** (`../principles/independent-review.md`).
Before you review, pick the row of [council.md](council.md) that fits and
write the `Voices:` line in your report; that file says who starts the
voices. A council voice skips this step. When no other provider can run above
the quota floor (`../dispatch/allocation.md`) on a model that meets the rule
above, a fresh agent on the strongest model available reviews, and the
verdict says "same provider". Gate condition 7, in `ship`, says what follows.

## Two axes

Review both. Report them separately; do not blend them into one score. Read the diff in full;
bound other output. Search indexes for needed rules or read a line range; do not print a whole
index, document or eval file because extra text adds context without helping you judge (`../principles/bounded-output.md`).

**Spec.** Does the diff do what the ticket asked?
- Every acceptance check is met, with evidence. Run each check yourself when
  you can: the author's pasted output tells you what to run, not the result.
- A change a user can see has before and after screenshots in the report.
  Missing ones are an unmet check (`../principles/visual-proof.md`).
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

**Project checks.** When the repository has a checks folder (the profile names
it; default `checks/`), apply every file in it to the diff. Each file is one
rule. Report one line per file: `PASS`, or `FAIL` with `file:line` for each
place it fails. A `FAIL` is at least an Important finding.

Skip style: a formatter owns it. A reviewer asked to find something always
finds something: report only what you would stop a merge for or want fixed
soon. Block only for a problem this change causes, or a bug a user would hit;
one already in the base gets one line and does not block.

## Break it

When a user can reach the change (a screen, a command, an API, an input file),
try to break it too: users do what the ticket never named. Work through every
attack in [attacks.md](attacks.md), reporting each as it says.

## Findings

Findings, verdicts and PR comments follow `../principles/terse-output.md`
and name people by role (`../principles/roles.md`):
`[Severity] file:line - problem; case (input, state or sequence)`.

| Severity | Meaning | Effect |
|---|---|---|
| **Critical** | Wrong behaviour, data loss, a security hole, or an unmet acceptance check | Blocks |
| **Important** | A real defect or missing test that is not yet causing harm | Blocks |
| **Minor** | Worth fixing, safe to merge without | Does not block |

**Proof by run.** A Critical or Important finding blocks only when you ran
something and saw it fail. Give the exact command, its output, and the output
the ticket needs. Reading the diff is enough for four kinds only: an edit
outside `Touches`, an acceptance check with no evidence, a `FAIL` from a
project check, and a security, data-loss or money defect you can point to in
the diff and explain with a concrete input or sequence. Any other finding not
proved by a run is a **suspicion**: list it, say what you tried; it does not
block. End the findings with a count of suspicions.

## Verdict

Exactly one:

- **Approve.** No Critical or Important findings. It may carry Minor notes;
  the author decides whether to act on them.
- **Send back.** At least one Critical or Important finding. List them.
- **Comment.** Only for a review that does not gate a merge: an early look, a
  decision, a spec voice. Never on a PR waiting at the gate: the gate
  accepts only an approval.

## Recording the verdict

A reviewer started by another session returns its findings and verdict as text
and posts nothing, so one with no code host still gets its verdict on the PR.
The PR's own thread puts each voice's report in the PR's one record as it
came back, its verdict never rewritten ([council.md](council.md)).
Whoever posts reads [verdict.md](verdict.md) first and posts as it says: the
exact final line the merge gate reads, and when a verdict stands or is void.

## The fix loop

After the voices answer, follow [fix-loop.md](fix-loop.md): one plan, one
fix pass, the rounds and their cap, all in the PR's own thread.

## Reviewing as a worker

A review dispatched to you runs as a subagent of the PR's thread, from your
brief alone. You read, run and report. Never edit the branch, push, post or
fix anything. Add a score out of 10 for the round table; the axes stay apart. Your
report has no `Factory-Review:` line: the PR's thread sets the record's line
from the voices' verdicts. You may run checks and the product in a worktree
of the PR's head commit, on the port and database the ticket names in
`Runs on`. Remove the worktree when you finish. Your report is the findings
and the verdict, in the format above and in [verdict.md](verdict.md).

## Reviewing from a pack

A reviewer in a sandbox may have no network, no code host and no way to
start a process. Before starting one there, the PR's thread builds a review
pack outside the sandbox and names its folder in the brief: with the harness
review pack when installed (`../principles/locations.md`) and the profile's
check commands, else by hand. It holds the diff, the PR body, the ticket and
its comments, the patch id, worktrees of the head and of the base the diff
was cut from, each check's output on both, and an index naming which is
which. The thread removes it after.

From a pack, first check that its head and patch id are the ones your
brief names: a verdict on any other is void. Run each check in the head
worktree yourself when you can. When you cannot, its output in the pack
stands in for your run: a script ran it on this head, outside the sandbox.
Write one line per check: `ran` or `read from the pack`. A failure on the
head but not on the base is this change's; on both, it is the base's.
