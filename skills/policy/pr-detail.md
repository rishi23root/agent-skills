# PR detail

**Owns:** Policy: pr-detail

**Read when:** before you write a PR body's collapsed blocks, a closing keyword
or a PR comment. A project's profile may name its own copy of this file under
`## Policy`; then read that copy instead, whole.

## Collapsed blocks

GitHub renders Markdown inside a block only with a blank line after
`</summary>` and one before `</details>`.

**Lines a script reads** go in the last block, `Run details`, each in its exact
form at the start of its line. On top they push the explanation down. When a
second approval is asked, `Needs second approval: <why>` is such a line. So
is each seat-start line of the PR's run, `Seat start: ...`, as it was
printed. A PR with no such line has no such block.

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
`../factory-ship/run-final.md`. Any other PR has
these blocks, collapsed, in this order:

```markdown
1. **Problem.** Broken or missing behaviour, plus the ticket link.
2. **Change.** Behaviour diff as tight bullets, and file notes. Note whether a
   docs pass ran.
3. **Proof.** Commands and quoted output (fail then pass for bugs). For UI,
   what `../principles/visual-proof.md` asks for.
4. **Merge danger.** Breakage risk and rollback ("None" only after checking).
5. **Try before merging.** Manual checks for the owner. After a send-back,
   add what changed since the last round and what is risky in that change.
6. **Not included.** Expected items left out (omit when none).
```

## Comments

### Verdict comments

The result comes first, in one or two lines: the verdict, the commit, how many
findings block, and what happens next. A send-back names what blocks. A
review that fell short of its `Voices:` or `Level:` line, or ran on the same
provider as the author, says so here. The round table stays open under the
result. Everything else is collapsed: `Level:`, `Voices:`, findings with
their commands and output, `PASS` or `FAIL` for each project check, the
attack lines, the suspicion count and earlier rounds' findings. The
`Factory-Review:` line comes last, outside every block.

### Gate and other comments

Every other comment you post on a PR takes the same shape: the result in one
or two lines, then any evidence collapsed. A gate comment says whether the
gate is met, names each unmet condition with its reason, and says what the
owner must do. The per-condition detail and the gate script's output are
collapsed. A comment of one or two lines needs no block.
