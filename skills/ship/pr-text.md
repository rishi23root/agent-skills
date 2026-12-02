# The shape of PR text

For `ship` and for `review`'s comments. A reader must be able to stop above
the first `<details>` and know what happened and what is asked of them. The
full evidence sits below, collapsed: nothing is dropped, and the proof
required is the same. Write it all under `../principles/terse-output.md`.
Each line of the top part is a whole sentence, so it reads alone.

## The top part

Everything above the first `<details>`. At most ten lines, not counting
blank ones. A line is one short sentence, not a paragraph.

Nothing that changes the reader's decision is only in a collapsed block. A
check that failed or did not run (`../principles/evidence.md`), an unmet gate
condition, a review that fell short of what was called for, and a full
sentence of warning about risk or an irreversible step all stay on top.

GitHub renders Markdown inside a block only with a blank line after
`</summary>` and one before `</details>`.

### Read at a glance

The top part is read in one look, so each line stays small. This section is
about the PR body's top part and its tables, and verdict and gate comments
follow their own sections below.

- A top line holds one fact per subject, in at most 30 words. Count them. A
  line the outline requires (Risk with its ask, Checks, Status) keeps its
  outline. A line that runs over keeps its fact and moves the rest to a block.
- A list on top names at most six PRs or issues. A longer list becomes a
  count ("9 small PRs"), and the list goes in a block. The `Needs second
  approval:` line is exempt, because the owner's reply must name each one.
- The Risk line holds the risk and the ask only. Rounds, voices and scores go
  in the Proof line (the Checks line of a final PR) as one clause, or in a block.
- A table in a block has cells of at most 20 words, one fact each. The long
  notes of a row go in a bullet list in the next block, so nothing is dropped.

## The PR body

On top, in this order:

1. `Needs second approval: <why>`, first, when
   `../principles/human-gates.md` asks.
2. **What:** one or two lines on what the change does, with the ticket link.
3. **Risk:** one line with the risk level, what can break, and **You:** what
   the owner must do.
4. **Proof:** one line for each check, with its result and its number. When
   they do not fit, join passing checks on one line. A check that failed or
   did not run keeps its own line.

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
   a note that screenshots were shown in chat
   (`../principles/visual-proof.md`).
4. **Merge danger.** Breakage risk and rollback ("None" only after checking).
5. **Try before merging.** Manual checks for the owner. After a send-back,
   add what changed since the last round and what is risky in that change.
6. **Not included.** Expected items left out (omit when none).

Example:

````markdown
**What:** The export keeps non-ASCII names. Closes #41.
**Risk:** low, only the export file changes. **You:** merge once reviewed.
**Proof:**
- Unit tests: passed, 48 of 48.
- Export of a file with accented names: failed before, passes now.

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
**Approve** at <short commit>, round 2 of 3: no blocking findings, 1 minor.
**Next:** the owner may merge once the gate is met.

| Voice | Round 1 | Round 2 |
|---|---|---|
| <provider> <model> | 6/10 send-back | 9/10 approve |
| <provider> <model> | 8/10 approve | 9/10 approve |
| <provider> <model> | no score, approve | 8/10 approve |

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
