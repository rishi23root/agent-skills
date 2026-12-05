# Integration branch

**Owns:** Integration branch

How an orchestrator delivers one request that needs several PRs: each issue's
PR goes into one branch, and one last PR takes that branch to the default
branch. The owner then judges the parts together, once. Read it when you plan
a request's PRs, start or run such a branch, or merge into it. An issue
thread reads only the rule another file sends it to.

## Terms

- **Run:** one orchestrator delivering one request that needs two or more
  PRs.
- **Integration branch:** a branch, of any name (`feature/...`, `fix/...`),
  that the run's orchestrator cut from the default branch for the run, and
  the head of the run's own open **final PR** into the default branch. It is
  never the default branch, a protected or release branch, a branch people
  work on, or one that a deploy, a publish or a migration runs from.
- **Final PR:** the PR from the integration branch into the default branch.
- **Child PR:** an issue thread's PR whose base is the integration branch.
- **Group:** three or more approved issues built as one PR (rule 1).
- **Orchestrator:** here, the session the owner opened with `factory`, or one
  handed its run by a handoff note. Never the dispatcher, a seat, a helper or
  an issue thread.

## 1. How many PRs, and when a branch

Plan the PRs before the first issue starts.

1. **One issue, one PR.** The hard default. A request that needs one PR: that
   PR goes to the default branch, with no integration branch.
2. **Two or more PRs for one request:** an integration branch. An example is
   a feature whose parts are only usable, and only worth judging, together.
   Each issue is still one PR.
3. **A group.** Three or more issues that are all about the same thing share
   one PR. It is rare. It is allowed only when all four of these hold,
   written on the lead issue with the reason:
   - One sentence names the single cause, or the single change, that settles
     every one of them, and no issue asks for anything else.
   - They change the same files, so they could not be built at the same time
     anyway.
   - No issue's `Must not touch` names what another needs, and the PR stays a
     size one reviewer can judge whole ([SKILL.md](SKILL.md), section 1).
   - Each is approved on its own, has no thread link and no open PR, and has no
     open blocker outside the group.

   Any doubt: no group. Sharing a feature, a label or an area is not enough:
   that is case 2.

The owner's word for a request overrides. An issue with a PR already open
into the default branch finishes there. An issue is in one run at a time.

**How a group works.**

- **Not filed yet:** file one issue.
- **Filed:** you pick a lead and write `One PR with: #B, #C` on it. Its block
  gets the union of the members' `Touches`, `Must not touch`, `Seam to test`
  and `Runs on`, and the highest risk and seat. Write `Blocked by: #<lead>` on
  each member, so none starts alone. Note a change to a lead's block on the
  issue.
- **Thread:** one, started on the lead. It builds every member in the one PR.
- **Review:** one, as for any PR. It checks each member's acceptance on its
  own line. The group passes or fails as one: a PR at the cap is stuck
  (rule 7) with all its members.
- **Closing:** into the default branch, the body closes each member by
  keyword. Into an integration branch, you close the members first, then the
  lead, and take `ready-for-agent` off each.
- **The lead is dropped:** take the lead off the members' `Blocked by` lines.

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
clone gate and caps of `../dispatch/SKILL.md`.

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

Only you, the run's orchestrator, merge a child PR. You do not ask the owner.
Merge only when all of this is true, read just before the merge:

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

Merge that head only (`--match-head-commit`), with a merge commit where the
repository allows one, never by auto-merge or an override. The host or the
harness refuses: stop and tell the owner.

Then, in this order:

1. Read the PR back, and check the integration branch.
2. Close each of its issues, a group's members first, with a comment that
   starts `MERGED: <PR link>`. Take off `in-progress` and `ready-for-agent`.
3. Update the final PR's body (rule 10): its Small PRs table and its top.
4. Remove the child's branch and worktree ([SKILL.md](SKILL.md), section 4,
   "Before you remove"), and settle its thread as soon as it reports its
   cleanup.
5. Start what waited.

The branch's checks are red: no other child merges, and nothing starts but
the work that fixes or reverts it (rule 6).

## 5. Voices on a child

`../review/pattern.md` holds the rows: how many voices each takes, on which
size of model, what they are given and the bar.

- **A child PR** takes `early` when it is small, else `child`. The final PR's
  Small PRs table says how many voices ran. Fewer than its row calls for: the
  child is stuck (rule 7).
- **A follow-up, or a catch-up resolved by hand, inside a run** takes
  `catch-up`.
- **A change of the `irreversible` row** needs every voice of that row,
  always.

## 6. Conflicts, follow-ups and a moved base

They are fixed in the integration branch, so the final PR is clean. Never
rebase or force-push that branch.

**A child that conflicts with the branch** is caught up by its own thread
([catch-up.md](catch-up.md)). Files resolved by hand get the `catch-up` review
(rule 5), which reads those files and runs the checks. The record is
the normal one, with the verdict line on the new head.

**A follow-up** is work on a child already merged: a red check, a conflict
with the default branch, a finding on the final PR, a revert.

1. Write a comment on the child's issue that starts `FOLLOW-UP:` with what to
   do and why. Reopen the issue. Set `ready-for-agent` again with a link to
   the go-ahead the issue already has; under a grant, read first that it has
   not ended. Start a new thread on it as usual. Ask for no new go-ahead.
2. Do this only while the issue's `Base` is this run's branch and the final PR
   is open, and only for work inside the issue's `Touches`. Anything more is
   a new issue.
3. The thread's task, and its reviewer's Spec axis, is the newest
   `FOLLOW-UP:` comment that counts, not the issue's first acceptance. When
   one counts: `../dispatch/issue-start.md`, section 1.
4. Its PR is a child PR, reviewed as a follow-up (rule 5). At its merge,
   close the issue again.

A merged revert gets its `MERGED: <PR link>` comment like any child, but
leaves its issue open, as `needs-owner` and left out; a revert of a group does
that for every member. When two children conflict, the issue of the
one merged later takes the follow-up.

**The default branch moves.** Merge it into the integration branch only when
the final PR needs it and git resolves the merge alone. Otherwise a follow-up
does it:

1. Among the issues whose files conflict, take the one with the highest seat
   and risk whose `Must not touch` names none of them.
2. Add the conflicting files to its `Touches`, and note that on the issue.
3. Its follow-up does only that merge, and the fixes its review asks for. It
   goes in with a merge commit, since a squash would leave the conflict.
4. Its review reads only the files resolved by hand (`../review/recheck.md`),
   so what the default branch brought in does not count against `Touches`.

No such issue, or a repository that allows no merge commit: the final PR
cannot be made clean, so ask the owner.

## 7. Stuck work

An issue is stuck when its thread reports `BLOCKED` (a conflict it could not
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

## 8. Second approval

A child that needs one says so atop its body, and may merge into the
integration branch after review: it is not live there. The final PR's body
names each (rule 10). The merge ask names each on its own line, and its exact
reply names them too: `merge 200, second approval 186`. A bare `merge 200`
while one is open merges nothing: ask. The owner may take a child out
instead: a follow-up reverts it.

## 9. The final PR

It is ready when every issue is merged or left out and git merges it into the
default branch with no conflict. Its review takes the `final, one stage` or
the `final` row of `../review/pattern.md`, which gives the voices of each
stage, the bar and the cap. Every voice is fresh, with a clean context. The
review pack holds the request and the text of every issue, since the PR has no
closing keyword. In every stage the level is what `review` says for more than
one author (`../review/level.md`), and at least one voice is from a provider
that built none of it.

**The stages,** on the `final` row:

- **Stage 1, the parts together.** A normal review of the whole diff. Its
  spec axis is the request and the issues, and its `Touches` the merged
  issues' together. It looks hardest at what two children break together.
  Findings become follow-ups, until it clears. Stages 1 and 2 always record
  `Factory-Review: COMMENT`, cleared or not, so nothing reads the PR as
  approved yet; the comment's first line says the stage's result.
- **Stage 2, the result.** After stage 1 cleared: besides the diff, the
  voices run every issue's acceptance checks and the request's, and say
  whether the branch does what the owner asked. Findings become follow-ups,
  until it clears.
- **Stage 3, the final head.** After stage 2 cleared and the default branch
  is merged in clean: a normal review of the whole diff on that head, with
  the checks of stage 2 run again. It looks hardest at what the fixes since stage 1
  changed, and at the rollback. Findings become follow-ups, and stage 3 runs
  again on the new head. Only its record says `Factory-Review: APPROVE`, and
  that covers the head for gate conditions 3 and 7. It runs even when the
  stages before it asked for no change.

**The single stage,** on the `final, one stage` row. It does the work of all
the stages above on the head with the default branch merged in clean: a normal review of the whole
diff, with the spec axis and `Touches` of stage 1, that looks hardest at what
two children break together, runs every issue's acceptance checks and the
request's, and says whether the branch does what the owner asked. Findings
become follow-ups, and it runs again on the new head. Once it clears, its
record says `Factory-Review: APPROVE`, which covers the head for gate
conditions 3 and 7.

Each stage is a round of the fix loop, and so is each repeat of one. They
share the row's bar and its one cap (`../review/fix-loop.md`): at the cap,
tell the owner, as for any PR. A stage that cleared stays cleared when the
head moves: the stages after it read the new head. A voice that cannot run in
a stage is a gap for the owner under gate condition 7. A repeat of a stage is
a new round in the same record: each voice keeps one row and gains a cell, and
its latest cell is its verdict. The row is picked once, when the final review
first starts, and its follow-ups do not change it.

**The ask.** Mark the draft ready before you check the gate, so checks and
bots run on it. It then stands at the merge gate like any PR. Before the ask,
git must merge it clean into the default branch; if that stops being true,
withdraw the ask. Once the final ask is out, no child merges and the head does
not move. The ask ends with the owner's `merge` for it, with any other answer
that asks for a change, or when you tell the owner it is withdrawn. After
that, work goes on, and a new ask is made on the new head.

**The merge.** The default branch takes it only on the owner's word for this
PR, pinned to the head asked about. No standing grant, plan or earlier word
covers it.

**After the merge.** Before its branch is deleted (so before the merge, on a
host that deletes it by itself), close each left-out child PR. A left-out
issue that comes back later starts a new PR cut from the default branch, with
a new review and its own gate. Then read back every issue. Reopen any left-out
or reverted one that a commit message closed, as `needs-owner`. Post the
analysis (rule 11).

**Closed unmerged.** Reopen every child issue with a link to the PR, and label
it `needs-owner` and nothing else.

## 10. The final PR's body

In the shape of [pr-text.md](pr-text.md), with every part below, in this
order. The `Integration run` line starts its line: the launch script and an
issue thread know a final PR by it. Name issues with no closing keyword. Each
`<details>` follows pr-text.md's blank-line rule.

```markdown
## <the state, and who it waits on>

## What this PR does

1. **<the change>.** <what was true before, what is true now>

## <what the owner must decide or do>      left out when nothing is asked

- <one ask>

## Before merging, know this

- **Risk: <level>.** <what can break>
- **Second approval:** <one child that needs it, and why> | none      one bullet each
- **Left out:** <one issue left out, and why> | none                  one bullet each
- <a gap in the review, or something not live yet>

## Where it stands

| Step | Result |
|---|---|
| Build | <N> small PRs merged, <N> of <N> issues done |
| Checks on head <commit> | <each check, with its result> |
| Review | <the stage reached, the voices that ran, the verdict> |

<details><summary>Small PRs</summary>      one row per PR: its issues, what it
                                           does and why in plain words, review
                                           (voices that ran, verdict), gap left
<details><summary>Result against the request</summary>
<details><summary>Decisions taken for the owner</summary>
<details><summary>Follow-ups found, filed and not built</summary>
<details><summary>Merge danger and rollback</summary>
<details><summary>Try before merging</summary>
<details><summary>Run details</summary>    these three lines, as written here:
Needs second approval: <each child that does, and why> | none
**Integration run:** <branch>
**Orchestrator:** <the session that runs it>
```

## 11. Run analysis

After the final merge, post one comment on the final PR: agents started by
role and provider, models, time per PR, tokens by role, rounds per PR, the
findings a mid-size check missed and a top-tier voice caught, and what was
not measured. Write a number the harness cannot give as unknown.

## 12. What the owner hears

Stuck work (rule 7), what only the owner can do (rules 4, 8 and 9), and the
final ask. Nothing when the run starts, and nothing per child merge: the
final PR's table shows it.
