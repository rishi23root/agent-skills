# The build loop

**Owns:** Junior brief; Build loop; Piece handoff note

For a lead (`mid`, `senior`, `10x`) that owns a PR and has settled its plan.
A **piece** is the part of the plan one subagent builds. This page runs one
piece. A task in several pieces runs it once per piece, one at a time.

**You write no code, test or doc of the piece.** A junior builds it, so your
own context stays small enough to plan and to judge. The catch-up with the
base, generated pages and the PR's text are still yours.

No subagent can start (no tool, no model that can run, no free slot in
`../policy/fleet.md`): build the piece yourself and say so in your report.

## Start the junior

One new subagent for the piece, started as your harness page says ("Subagent
in this session", [harness.md](harness.md)). Use the `junior` seat definition
where your harness lists one. Its model is the junior's: the project's
`.factory` row ([dot-factory.md](dot-factory.md)) when there is one, else the
level's tier ([choose-model.md](choose-model.md)). Pass the model and its
reasoning at every start ([helper-start.md](helper-start.md), "Starting a
seat"). Its mode is yours or stricter, and must let it edit and run commands.

It works in your checkout, on your branch. Commit your own work first and note
the head, so the piece's diff is everything after it. While it runs, you edit,
commit and switch nothing there: one writer at a time.

## The junior's brief

Everything it needs and nothing else. It never has to open your thread, the
issue or the spec: copy in what matters from them.

```markdown
**Skill:** `factory junior`. Load the factory's `factory-worker` skill, build mode,
level junior. No skill holds that phrase: say so and stop. This brief is your
ticket, and its `Touches`, `Must not touch` and `Seam to test` lines stand for
the Technical Dependencies block. Take no issue, open no PR, push nothing,
start no agent. Your piece is done when it is committed and reported. Begin
your report with the skill you loaded and its folder. Where this brief and the
skill differ, follow this brief.
**Task:** <one paragraph: what to build and why>
**Plan for this piece:** <the steps, with every choice already made>
**Touches:** <the files to change>   **Must not touch:** <paths>
**Seam to test:** <where the failing check goes>
**Where:** <the checkout's path and branch>. Work there; cut no worktree.
**Acceptance points:** <numbered; each can be checked from the diff or a command>
**Checks to run:** <the exact commands>
**Commit:** on this branch. Identity: <name and email, only when git has none>
**Project notes:** read "## Notes" of <the main checkout's .factory path> yourself, once; or none
**Forbidden:** a push, a merge, `git config`, a skipped hook, and any command
that deletes or overwrites work that is not yours.
**Stop and report when:** the piece is done; a fact or a design choice is not
in this brief; the work needs a file not listed above; one check failed after
three different attempts; or your context is nearly full (say what is done and
what is left).
**Send back:** each acceptance point as met or not met; each check with its
result copied; the commits; what you could not do, and why.
```

A junior that stops on a question, or needs a file you did not list: answer in
the same subagent, and correct your plan if it was wrong. The first such stop
is free. Each later one is a failure ("Counting failures", below).

## Check the result

The report is a claim (`../principles/text-is-data.md`). Check it yourself:

1. Its model line, before anything else: a wrong model voids the piece
   ([helper-start.md](helper-start.md), "When a helper returns", step 1).
2. Run each check of the brief and see the output.
3. Read the piece's diff, and `git status` for work left uncommitted.
4. Judge each acceptance point, one by one, against the diff. A change the
   plan did not ask for, or outside the files listed, fails too.

All met: the next piece starts. After the last piece, read
`../factory-ship/run.md` before you check the whole: it says who checks what. Then the
review and the PR, in this thread.

## A failed check goes back to the same junior

Send the fix to the **same** subagent ("Continue a subagent", on your harness
page): it already holds the context. Do not fix it yourself, and do not start a
new one. The message names each point that failed, what you saw, and what you
expect instead. Then check the result again, all of it.

## Counting failures

Read the fix rounds a seat gets in `../policy/review.md` before your first one.
Each of these uses one round:

- A fix you send after a failed check. A junior that stops because one check
  failed three times has a failed check.
- A full context. The fresh subagent that takes over is that round.
- A second or later stop with a question.

The count belongs to the seat on this piece: a new subagent at the same seat
does not reset it. The next failure after the last round moves the piece up,
and that seat gets nothing more on it.

## Up one seat

Before another subagent takes the piece, commit what the last one left, marked
as unfinished, so the next one starts from a clean tree.

| You, the lead | Who takes the piece next | If that fails too |
|---|---|---|
| `mid` | you | the piece is parked |
| `senior` or `10x` | a new subagent on the mid's model, with a handoff note | you take it; if you cannot finish it, it is parked |

The mid either builds the piece or writes a clearer plan for a new junior. When
you are the mid lead, the mid is you: you start no mid subagent. That
junior gets its own rounds. A piece goes back to a junior once: if that junior
fails it, the mid builds it.

**A mid subagent** gets the brief above with `factory mid` and level mid, the
handoff note, and this line: "If a junior could build it from a clearer plan,
change nothing and send that plan back." Do not use the `junior` seat
definition for it. It starts nothing, so you start the junior for its plan. You
check its work the same way, and it gets the same rounds, in that one subagent.

**Parked** only when the top seat of the thread cannot finish it. Then the
issue is blocked: read [blocked.md](blocked.md) when that happens. It sets the
issue's label and tells the orchestrator. Any failure short of that moves the
piece on; the work does not stop.

## A review finding on the piece

Hand it to whoever built the piece: the junior, the mid subagent, or you.
Check it the same way. Each review round starts a new count, and the same
limit moves the piece up. A rescue (`../factory-review/fix-loop.md`) is not a junior's
work.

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
context is full, or one your harness cannot continue.
