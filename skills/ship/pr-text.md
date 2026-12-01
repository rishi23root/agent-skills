# The shape of PR text

For `ship` and for `review`'s comments (decision #112). A reader must be able
to stop above the first `<details>` and know what happened and what is asked
of them. Nothing is dropped: the full evidence sits below, collapsed. This
changes where text is shown, not what proof is required. Write it all under
`../principles/terse-output.md`, but keep each line of the top part a whole
sentence, so it reads alone.

## The top part

Everything above the first `<details>`. At most ten lines, not counting
blank ones. A line is one short sentence, not a paragraph.

Nothing that changes the reader's decision is only in a collapsed block. A
check that failed or did not run (`../principles/evidence.md`), an unmet gate
condition, a review that fell short of what was called for, and a full
sentence of warning about risk or an irreversible step all stay on top.

GitHub renders Markdown inside a block only with a blank line after
`</summary>` and one before `</details>`.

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

**Closing keywords** (decision #124). GitHub reads `close`, `fix` or
`resolve`, in any of their forms, before an issue number or link as an order
to close that issue. It does so mid-sentence and in a collapsed table, and a
"not" in front does not stop it. So write one only before an issue this PR
closes. For any other issue, put other words between: "PR #12, still open,
is for issue #9". Commit messages follow the same rule, because a merged one
closes issues too.

Check after you open the PR, after each body edit and again just before a
merge: `gh pr view <PR> --json closingIssuesReferences` lists only the issues
this PR is meant to close, and none when there is no such issue. An extra
one: reword the body and read the list again. It may not show what a commit
message will close, so read those too before a merge.

Then these blocks, collapsed, in this order:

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
provider as the author, says so here. Everything else is collapsed: `Level:`,
`Voices:`, findings with their commands and output, `PASS` or `FAIL` for each
project check, the attack lines, the suspicion count and earlier rounds' findings. The
`Factory-Review:` line comes last, outside every block, as
`../review/verdict.md` says. The round table stays open under the result:
the record is edited in place, so it is what the owner reads.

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
