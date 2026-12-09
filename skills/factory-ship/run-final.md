# Integration run: the final PR

Rule numbers are the run's. Read [run.md](run.md) when you need a term, or
a rule this file does not hold: it says which file holds each.

## 8. Second approval

A child that needs one says so atop its body, and may merge into the
integration branch after review: it is not live there. The final PR's body
names each (rule 10). The merge ask names each on its own line, and its exact
reply names them too: `merge 200, second approval 186`. A bare `merge 200`
while one is open merges nothing: ask. The owner may take a child out
instead: a follow-up reverts it.

## 9. The final PR

It is ready when every issue is merged or left out, git merges it into the
default branch with no conflict, and the task's lead has checked the whole
([run.md](run.md), "Who checks what"). Its review takes the `final, one stage`
or the `final` row of `../factory-review/pattern.md`, which gives the voices of each
stage, the bar and the cap. Every voice is fresh, with a clean context. The
review pack holds the request and the text of every issue, since the PR has no
closing keyword. In every stage the level is what `factory-review` says for more than
one author (`../factory-review/level.md`), and at least one voice is from a provider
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
share the row's bar and its one cap (`../factory-review/fix-loop.md`): at the cap,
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
covers it. One thing gives that word ahead: the project's
`Merge into a protected branch` switch. Read `../dispatch/switches.md` before
the ask; where it covers this PR, merge on it, with no ask.

**After the merge.** Before its branch is deleted (so before the merge, on a
host that deletes it by itself), close each left-out child PR. A left-out
issue that comes back later starts a new PR cut from the default branch, with
a new review and its own gate. Then read back every issue. Reopen any left-out
or reverted one that a commit message closed, as `needs-owner`. Post the
analysis (rule 11).

**Closed unmerged.** Reopen every child issue with a link to the PR, and label
it `needs-owner` and nothing else.

## 10. The final PR's body

In the shape of `../policy/pr.md`, with every part below, in this
order. The `Integration run` line starts its line: the launch script and an
issue thread know a final PR by it. Name issues with no closing keyword. Each
`<details>` follows the blank-line rule of `../policy/pr-detail.md`.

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
