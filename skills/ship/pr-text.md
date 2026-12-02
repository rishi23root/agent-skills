# The shape of PR text

For `ship` and for `review`'s comments. A reader must be able to stop above
the first `<details>` and know what happened and what is asked of them. The
full evidence sits below, collapsed: nothing is dropped, and the proof
required is the same. Write it all under `../principles/terse-output.md`.
Above the first `<details>`, each sentence is whole, so it reads alone.

## The top part

Everything above the first `<details>`. In a comment it is at most ten lines,
not counting blank ones, and a line is one short sentence, not a paragraph. A
PR body's top has no line cap: its parts have their own limits.

Nothing that changes the reader's decision is only in a collapsed block. A
check that failed or did not run (`../principles/evidence.md`), an unmet gate
condition, a review that fell short of what was called for, and a full
sentence of warning about risk or an irreversible step all stay on top.

GitHub renders Markdown inside a block only with a blank line after
`</summary>` and one before `</details>`.

### Read at a glance

The top part is read in one look, so each piece of it stays small. This section
is about the PR body's top part and its tables, and verdict and gate comments
follow their own sections below.

- A sentence of "What this PR does", and any other line or bullet on top, has
  at most 30 words and one fact per subject. Count them. One that runs over
  keeps its fact and moves the rest to a block.
- A table cell, on top or in a block, has at most 20 words and one fact per
  subject. The long notes of a block table's row go in a bullet list in the
  next block, so nothing is dropped.
- Each part on top has at most six bullets, numbered items or table rows.
- A list on top names at most six PRs or issues. A longer list becomes a
  count ("9 small PRs"), and the list goes in a block.
- Rounds, voices and scores go in the review row of the table, as one clause,
  or in a block, never in the risk bullet.

## The PR body

A reader first asks what the PR changes. A body can meet every limit and still
not say it. So the top part has these parts, in this order, with headings
between them:

1. **The state, and who it waits on.** The first line, as a heading or one bold
   sentence: "Ready for the owner's merge word", or "Not ready to merge: one
   check fails". Edit it and the table of part 5 when the state changes.
2. **What this PR does**, under that heading. Say what was true before and what
   is true now, in plain words a reader outside the work understands. One
   change: one short paragraph. A run's final PR: one numbered item for each
   change, of two to four sentences. More than six changes: group those that
   belong together, and list each in a block. No ticket number is the subject
   of a sentence. A word only this repository uses comes with its meaning. The
   ticket link goes here.
3. **What the owner must decide or do**, as short bullets under its own
   heading. Nothing is asked: leave the part out.
4. **What to know before merging:** the risk level and what can break, any
   second approval `../principles/human-gates.md` asks and why, any gap in the
   review, and anything not live yet. Second approvals, and the issues a final
   PR left out, get one bullet for each PR or issue, so no line carries them
   all. When that would pass the part's six bullets, give a count and put the
   list in a block.
5. **Where it stands**, a small table: the build, the checks and the review.
   Each check has its result and its number. When rows run out, passing checks
   share one. A check that failed or did not run keeps its own row.

Everything else is collapsed.

**Lines a script reads** go in the last block, `Run details`, each in its exact
form at the start of its line. On top they push the explanation down. When a
second approval is asked, `Needs second approval: <why>` is such a line. A PR
with no such line has no such block.

**Closing keywords.** GitHub reads `close`, `fix` or `resolve`, in any of
their forms, before an issue number or link as an order to close that issue,
even mid-sentence, in a collapsed table or after a "not". So write one only
before an issue this PR closes. For any other issue, put other words
between: "PR #12, still open, is for issue #9". Commit messages follow the
same rule, because a merged one closes issues too.

Check after you open the PR, after each body edit and again just before a
merge: `gh pr view <PR> --json closingIssuesReferences` lists only the issues
this PR is meant to close, and none when there is no such issue. An extra
one: reword the body and read the list again. It may not show what a commit
message will close, so read those too before a merge.

A run's final PR has its own outline:
[integration-branch.md](integration-branch.md), rule 10. Any other PR has
these blocks, collapsed, in this order:

1. **Problem.** Broken or missing behaviour, plus the ticket link.
2. **Change.** Behaviour diff as tight bullets, and file notes. Note whether a
   docs pass ran.
3. **Proof.** Commands and quoted output (fail then pass for bugs). For UI,
   what `../principles/visual-proof.md` asks for.
4. **Merge danger.** Breakage risk and rollback ("None" only after checking).
5. **Try before merging.** Manual checks for the owner. After a send-back,
   add what changed since the last round and what is risky in that change.
6. **Not included.** Expected items left out (omit when none).

Example:

````markdown
### Ready for the owner's merge word

### What this PR does

Before, an exported report garbled any name with an accent, such as "Zoë". Now
the file keeps every name as it was typed. Closes #41.

### What you need to do

- Merge it, or send it back.

### Before merging, know this

- **Risk: low.** Only the export file changes.

### Where it stands

| Step | Result |
|---|---|
| Build | done, nothing left out |
| Checks | unit tests passed, 48 of 48; the accented export failed before, passes now |
| Review | approved by 3 of 3 reviewers |

<details>
<summary>Problem</summary>

Accented names came out garbled (#41).

</details>

<details>
<summary>Change</summary>

- Export writes UTF-8.
- No docs pass: nothing user-facing changed.

</details>

<details>
<summary>Proof</summary>

```
$ node --test export.test.mjs
# pass 48
# fail 0
```

</details>

<details>
<summary>Merge danger</summary>

Low. Rollback: revert the merge.

</details>

<details>
<summary>Try before merging</summary>

Export one accented name and open the file.

</details>
````

## Verdict comments

The result comes first, in one or two lines: the verdict, the commit, how many
findings block, and what happens next. A send-back names what blocks. A
review that fell short of its `Voices:` or `Level:` line, or ran on the same
provider as the author, says so here. The round table stays open under the
result. Everything else is collapsed: `Level:`, `Voices:`, findings with
their commands and output, `PASS` or `FAIL` for each project check, the
attack lines, the suspicion count and earlier rounds' findings. The
`Factory-Review:` line comes last, outside every block.

````markdown
**Approve** at <short commit>, round 2 of 4: no blocking findings, 1 minor.
**Next:** the owner may merge once the gate is met.

| Voice | Round 1 | Round 2 |
|---|---|---|
| <provider> <model> | 6/10 send-back | 9/10 approve |
| <provider> <model> | 8/10 approve | 9/10 approve |
| <provider> <model> | not run | 9/10 approve |

<details>
<summary>Review evidence</summary>

Level: senior, author mid
Voices: 3, ordinary change

- 1 [Important] `file:line` - problem; case: fix, in <commit>
- 2 [Minor] `file:line` - problem; case: decline, <reason from the code>
- Suspicions: 0

</details>

Factory-Review: APPROVE <head commit> patch <patch id>
````

## Gate and other comments

Every other comment you post on a PR takes the same shape: the result in one
or two lines, then any evidence collapsed. A gate comment says whether the
gate is met, names each unmet condition with its reason, and says what the
owner must do. The per-condition detail and the gate script's output are
collapsed. A comment of one or two lines needs no block.
