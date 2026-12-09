# Integration run: the orchestrator's rules

Rule numbers are the run's. Read [run.md](run.md) when you need a term, or
a rule this file does not hold: it says which file holds each.

## 2. Start

1. Make a worktree for the run, never the main checkout, and cut the branch
   there.
2. Read from the host that it does not protect the branch, and from the
   project that no deploy, publish or migration runs from it.
3. Open the final PR as a draft, with every part of the outline in rule 10. A
   part with nothing in it yet says so, unless the outline leaves it out. A
   code host refuses a PR with no commit, so the branch opens with one empty
   commit. You commit nothing else to it but the merges of rules 4 and 6.
4. Before each thread starts, write the branch on its issue's `Base` line and
   note that on the issue.

The final PR is not a PR "for" any of its issues: a thread that finds it does
not stop on it.

## 3. Order

Issues start in the usual order: `Blocked by`, then `Touches`, under the
clone gate and caps of `../dispatch/start-thread.md`.

- **Together where possible.** Issues whose `Touches` do not overlap and that
  have no open blocker are started together, up to the cap, so the request
  finishes sooner. Preferred, not a must.
- **Overlap inside the run.** An issue whose `Touches` overlap one at work
  starts after that one is merged and checked (rule 4), from the branch's new
  head.
- **An outside issue blocked by a run issue** gets the final PR's number added
  to its `Blocked by` line, beside that issue's, before the child is closed.
  So it waits while the final PR is open, and if that closes unmerged the
  reopened child still holds it.
- **An outside issue whose `Touches` overlap a file the open final PR
  changes** waits too. The launch script, where installed, refuses it.

An outside issue joins the run only on the owner's word. The final PR's number
then comes off its `Blocked by` line.

## 4. Child merge

Only you, the run's orchestrator, merge a child PR. Read
`../dispatch/switches.md` before the first one. With
`Merge into an integration branch: auto`, the default, you do not ask the
owner; with `ask`, you ask for each. A child at risk `high`, or one that cannot
be rolled back, you ask about whatever the switch says; the rest of the run
goes on meanwhile. Merge only when all of this is true, read just before the
merge:

- `Project on hold` is not `yes`, and a child that changes a committed
  `.factory` has the owner's word.
- The PR's base is this run's integration branch, its final PR is still open,
  and no final ask is out (rule 9). Else it is not a child merge: the owner's
  word is needed.
- The branch is still not protected, and nothing deploys, publishes or
  migrates from it once this child, its own files included, is in it. Else
  stop and tell the owner.
- Every condition of the merge gate ([SKILL.md](SKILL.md), section 3) holds
  on the PR's current head, with condition 7 as rule 5 says. Check it
  yourself and read each voice's own verdict: a thread's report or record is
  a claim.
- The checks the default branch requires have passed on the child merged with
  the branch's current head. A check that runs only for the default branch:
  run it on that trial merge in the run's worktree, and post its output on
  the child PR.
- The task's lead posted `LEAD CHECK: pass` on the PR's current head, when
  the issue is a sub-issue ([run.md](run.md), "Who checks what").

A sub-issue's thread starts at the seat on its Level line. Ask the task's
lead for each check; when its thread has ended, start one on the task issue
at its Level.

Merge as `../policy/git.md` says for a child's merge into an integration
branch, never by auto-merge or an override. The host or the harness refuses:
stop and tell the owner.

Then, in this order:

1. Read the PR back, and check the integration branch.
2. Close each of its issues, a group's members first, with a comment that
   starts `MERGED: <PR link>`. Take off its state label and `ready-for-agent`.
3. Update the final PR's body (rule 10): its Small PRs table and its top.
4. Remove the child's branch and worktree ([SKILL.md](SKILL.md), section 4,
   "Before you remove"), and settle its thread as soon as it reports its
   cleanup.
5. Start what waited.

The branch's checks are red: no other child merges, and nothing starts but
the work that fixes or reverts it (rule 6).

## 6. Conflicts, follow-ups and a moved base

Read [run.md](run.md), rule 6, before you merge into the integration branch
or change it: it says what you must never do to that branch.

**A follow-up** is work on a child already merged: a red check, a conflict
with the default branch, a finding on the final PR, a revert.

1. Write a comment on the child's issue that starts `FOLLOW-UP:` with what to
   do and why. Reopen the issue. Set `ready-for-agent` again with a link to
   the go-ahead the issue already has; under a grant, read first that it has
   not ended. Start a new thread on it as usual. Ask for no new go-ahead.
2. Do this only while the issue's `Base` is this run's branch and the final PR
   is open, and only for work inside the issue's `Touches`. Anything more is
   a new issue.
3. Its PR is a child PR, reviewed as a follow-up (rule 5). At its merge,
   close the issue again.

A merged revert gets its `MERGED: <PR link>` comment like any child, but
leaves its issue open, as `needs-owner` and left out; a revert of a group does
that for every member. When two children conflict, the issue of the
one merged later takes the follow-up.

**The default branch moves.** Merge it into the integration branch only when
the final PR needs it and git resolves the merge alone. Otherwise a follow-up
does it:

1. Among the issues whose files conflict, take the one with the highest level
   and risk whose `Must not touch` names none of them.
2. Add the conflicting files to its `Touches`, and note that on the issue.
3. Its follow-up does only that merge, and the fixes its review asks for. It
   goes in with a merge commit, since a squash would leave the conflict.
4. Its review reads only the files resolved by hand (`../factory-review/recheck.md`),
   so what the default branch brought in does not count against `Touches`.

No such issue, or a repository that allows no merge commit: the final PR
cannot be made clean, so ask the owner.

## 7. Stuck work

An issue is stuck when it reads `blocked` (a conflict its thread could not
settle after two tries included), its review reaches the cap, or a rule here
says so. A follow-up is the same.

- Label it `needs-owner`, with a comment saying why and what was tried, and
  set it aside with the issues it blocks. Tell the owner in one line. The run
  does not wait: everything else goes on. The owner's later answer can bring
  it back.
- Only when nothing else can go on does the run stop and ask, with every
  stuck item in one message.
- The final PR lists each one left out, with why. The request does not hold
  without it (the default branch would be broken or misleading): ask the
  owner instead of offering the final PR.
- No child merges with a blocking finding open.
