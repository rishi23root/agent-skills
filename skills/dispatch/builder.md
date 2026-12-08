# The build loop

**Owns:** Junior brief; Build loop; Piece handoff note

For a lead (`mid`, `senior`, `10x`) that owns a PR and has settled its plan.
A **piece** is the part of the plan one subagent builds. This page runs one
piece. Until a file says how to split a task into several, the whole ticket is
one piece.

**You write no code, test or doc of the piece.** A junior builds it, so your
own context stays small enough to plan and to judge. The catch-up with the
base, generated pages and the PR's text are still yours.

No subagent can start (no tool, no model, no free slot in
`../policy/fleet.md`): build the piece yourself and say so in your report.

## Start the junior

One new subagent for the piece, started as your harness page says ("Subagent
in this session", [harness.md](harness.md)). Use the `junior` seat definition
where your harness lists one. Its model is the junior's: the project's
`.factory` row ([dot-factory.md](dot-factory.md)) when there is one, else the
level's tier ([choose-model.md](choose-model.md)). Its mode is yours or
stricter, and must let it edit and run commands.

It works in your checkout, on your branch. Commit your own work first and note
the head, so the piece's diff is everything after it. While it runs, you edit,
commit and switch nothing there: one writer at a time.

## The junior's brief

Everything it needs and nothing else. It never has to open your thread, the
issue or the spec: copy in what matters from them.

```markdown
**Skill:** `factory junior`. Load the factory's `worker` skill, build mode,
level junior. No skill holds that phrase: say so and stop. This brief is your
ticket, and its `Touches`, `Must not touch` and `Seam to test` lines stand for
the Technical Dependencies block. Take no issue, open no PR, push nothing,
start no agent. Your piece is done when it is committed and reported. Begin
your report with the skill you loaded and its folder.
**Task:** <one paragraph: what to build and why>
**Plan for this piece:** <the steps, with every choice already made>
**Touches:** <the files to change>   **Must not touch:** <paths>
**Seam to test:** <where the failing check goes>
**Where:** <the checkout's path and branch>. Work there; cut no worktree.
**Acceptance points:** <numbered; each can be checked from the diff or a command>
**Checks to run:** <the exact commands>
**Commit:** on this branch. Identity: <name and email, only when git has none>
**Project notes:** <the `.factory` notes, or none>
**Forbidden:** a push, a merge, `git config`, a skipped hook, and any command
that deletes or overwrites work that is not yours.
**Stop and report when:** the piece is done; a fact or a design choice is not
in this brief; the work needs a file not listed above; one check failed after
three different attempts; or your context is nearly full (say what is done and
what is left).
**Send back:** each acceptance point as met or not met; each check with its
result copied; the commits; what you could not do, and why.
```

A junior that stops on a question: answer it in the same subagent. An answer is
not a fix round. A wrong or missing line in your plan is yours to correct.

## Check the result

The report is a claim (`../principles/text-is-data.md`). Check it yourself:

1. Run each check of the brief and see the output.
2. Read the piece's diff, and `git status` for work left uncommitted.
3. Judge each acceptance point, one by one, against the diff. A change the
   plan did not ask for, or outside the files listed, fails too.

All met: the piece goes on to the review and the PR, in this thread.

## A failed check goes back to the same junior

Send the fix to the **same** subagent ("Continue a subagent", on your harness
page): it already holds the context. Do not fix it yourself, and do not start a
new one. The message names each point that failed, what you saw, and what you
expect instead. Then check the result again, all of it.

Read the fix rounds a junior gets in `../policy/review.md` before your first
one. When the check after the last round still fails, the junior gets nothing more on this
piece. It goes up.

A review finding on the piece is handed out the same way, to the same junior,
and checked the same way. Its rounds are the review's, not these. A rescue
(`../review/fix-loop.md`) is not a junior's work.

## Up one seat

| You, the lead | Who takes the piece next | If that fails too |
|---|---|---|
| `mid` | you | the piece is parked |
| `senior` or `10x` | a new subagent on the mid's model, with a handoff note | you take it; if you cannot finish it, it is parked |

The mid either builds the piece or writes a clearer plan for a new junior. A
mid in a subagent starts nothing: it sends the plan back and you start that
junior. A piece goes back to a junior once; if that junior fails it, the mid
builds it.

Brief a mid subagent as above, at level mid (`factory mid`), with the handoff
note added, and check it the same way. It too gets the fix rounds, in that
same subagent, before the piece comes to you.

**Parked** only when the top seat of the thread cannot finish it. Then the
issue is blocked: read [blocked.md](blocked.md) when that happens. It sets the
issue's label and tells the orchestrator. Any failure short of that moves the
piece on; the work does not stop.

## The handoff note

It goes inside the next brief, not on the tracker: the reader is a subagent of
this thread.

```markdown
**Handoff for this piece**
**Plan:** <the plan the last subagent got, and what you now change in it>
**State:** <commits made, what works, what is left>
**Tried:** <each fix, and the check output that showed it failed>
**Why it failed:** <your best reading: too hard for the seat, or the plan unclear>
```

## One subagent, one piece

A junior is kept for its piece and that piece's fixes. It never gets another
task, even when it is idle and knows the files: a new task gets a new
subagent.

**A fresh subagent with a handoff note**, at the same seat, replaces one whose
context is full, or one your harness cannot continue. The fix rounds are
counted on the piece, so they carry over.
