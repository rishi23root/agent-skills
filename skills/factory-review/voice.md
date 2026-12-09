# Review voice

The reviewer is independent and starts clean.
Check every command and write first, at every mode (`../principles/command-check.md`).

## Start-up

Before you read the diff, read [attacks.md](attacks.md),
`../principles/independent-review.md`, `../principles/evidence.md` and
`../principles/command-check.md`.

## Where a voice reads

Every voice reads only inside its own workspace: a sandbox may not see a
file outside it, or may ask a person before each such read, and a voice that
waits on a person stops the review.

## Two axes

Report spec and standards separately, with separate scores. Read the full diff.
For a project rule in an index, doc or eval, search its heading or row and
read that section in full, not the rest of the file; the rest adds context
without helping. Read `../principles/bounded-output.md` when a command's output
would be long. Bound other output.

**Spec.** Does the diff do what your brief's task and plan ask? Answer each
acceptance point: `<n>. met` or `not met`, and where in the diff. Then
`Unasked:` each change the plan did not ask for, and `Missing:` each thing it
asked for that the diff lacks; `None` is valid. No plan in your brief is itself a
Critical finding, no run needed: it blocks, so you do not approve. Never make
a plan from the diff.
- Every acceptance point is met, with evidence (`../principles/evidence.md`).
  Run each check yourself when you can: the author's pasted output tells you
  what to run, not the result.
- A visible change has screenshots: read `../principles/visual-proof.md` when
  the change is visible, for the ones it asks for, and open each, on the PR
  or in your pack. Missing ones are an unmet check.
- A claimed gain has before and after numbers, or the PR labels it reasoned.
  Neither is an unmet check (read `../principles/be-empirical.md` when a
  gain is claimed).
- Search the decision record for the diff's files. A new entry unlike the
  diff, or an old one broken with no new entry, is an unmet check.
- Nothing was built that the plan did not ask for.
- Edits stay inside `Touches`, or are ones `factory-ship`'s docs pass allows, if
  the PR says one ran.
- Tests are at the agreed seam.

**Standards.** Is it safe and sound?
- Bugs: wrong results, unhandled cases, races.
- Security: input handling, authorization, secrets.
- Load: work inside loops, unbounded reads, missing limits.
- Tests: a behaviour that changed with no test that would catch a regression
  (read `../principles/test-behaviour.md` when you judge the tests).
- Lean: code a higher rung of the ladder would avoid, a copy of an existing
  function, an import around a group's entry file
  (read `../principles/smallest-change.md` when you judge code).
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
Findings, verdicts and PR comments are terse and name people by role. Read
`../principles/terse-output.md` and `../principles/roles.md` before you write
them. A finding is:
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

## Reviewing as a worker

A review started for you runs as a subagent of the PR's thread, from your
brief alone. Never edit the branch, push, post,
fix or start anything. You may run checks and the product in a worktree of
the PR's head commit, on the port and database the ticket names in
`Runs on`; remove it when you finish.

Your report opens with the two `Worst` lines ("Findings"), then the result in
one or two lines: the verdict, a score out of 10, how many findings block,
`no ticket` if there is none, and the commit reviewed with its patch id, the first field of
`gh pr diff <PR> | git patch-id --stable`.
Below it come `Level:`, `Voices:` if you wrote one, the point answers with
`Unasked:` and `Missing:`, the findings with their commands and output, the axes still apart, one `PASS` or `FAIL` line per
project check, the attack lines and the suspicion count. Keep those labels
exact. It has no `Factory-Review:` line: the PR's thread sets that from the
voices' verdicts.
Write `Level: <level>, author <level>`
in your report.

## Reviewing from a pack

A sandboxed reviewer may have no network, code host, new processes or outside
reads, so its brief names a review pack.
First check that the
pack's head and patch id are the ones your brief names: a verdict on any
other is void. Run each check in the head worktree yourself when you can.
When you cannot, its pack output stands in: a script ran it on this head,
outside the sandbox. The thread adds any screenshot `screenshots/` lacks.
Write one line per check: `ran` or `read from the pack`. A failure on the
head but not on the base is this change's; on both, it is the base's.
