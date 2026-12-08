# Recording the verdict

Read this before you post a review.

A review has one record on the PR, never in chat: one comment the PR's
thread posts after the first round and edits in place after each later one,
never a new comment per round. It holds:

- a table of rounds: one row per voice, with its provider and model, and per
  round its score out of 10 and its verdict ("The table of voices" below). A
  voice that gave no score gets `no score`, never an invented one. A voice
  skipped or replaced is named, with why;
- each voice's headline for the latest round, and its report as it came
  back, collapsed;
- every finding's outcome, one line each ([council.md](council.md),
  "Weighing the answers"), the declined ones with their reasons;
- the `Factory-Review:` line, set from the voices' own verdicts
  ([council.md](council.md), "Independence").

The record and any other comment take the shape
`../policy/pr.md` and `../policy/pr-detail.md` give: the result first, the
evidence collapsed. These stay exact: `Level:`, `Voices:`, `PASS`/`FAIL`,
the suspicion count and the final line, with the commit reviewed and its
patch id:

```
Factory-Review: APPROVE <head commit> patch <patch id>
```

`voice.md` says how to get the patch id ("Reviewing as a worker"). `SEND-BACK` or `COMMENT` replace `APPROVE` as needed. The merge gate reads
the first such line in the newest comment that has one. So write it at the
start of its own line, outside every `<details>` and code block, and start
no other line of the comment with `Factory-Review:`. Every later verdict
line, a recheck's too, goes in the record, and no other comment carries one.
When the reviewer's GitHub account differs from the author's, also submit a
normal GitHub review.

## An answer with no points

A code voice's verdict with no `met` or `not met` for each acceptance point is
not a review. Ask that same voice once for the points, without saying what
verdict you expect; it is not a round. Still none: its approval counts for
nothing, so write `skipped: no point answers` in its cell and treat it as a
voice that could not run ([council.md](council.md), "How many voices"). A
send-back it gave stays. A `quick read` gives no verdict, so this does not
apply to it. A voice told there is no plan has no points to give.

## The table of voices

A voice's verdict is the word it gave. An answer that asks for changes, under
any name ("request changes", "approve with fixes"), is `send-back` in the
record, also with 0 blocking findings: nobody but that voice can say it meant
to approve. You may ask that same voice once to restate its verdict as
`voice.md`, "Verdict", defines it, and do not say which you expect. Only its new
answer changes its row, in a next column headed `Asked again`; the first
answer stays. Asking again is not a round.

The gate script fails condition 3 when the line says `APPROVE` and a row's
last verdict is not an approval. It reads the comment as GitHub renders it:
every table headed `Voice` on that page, but none inside a `<details>` block
or a code block. What an HTML comment holds is not on the page. It also fails
when it cannot read the page, or the page does not show the `APPROVE` line
outside those blocks. It reads each table and each row alone:

- One table, one row per voice. After `Voice`, and a `Provider` or `Model`
  column if there is one, each column is a round, a check or an `Asked
  again`, oldest first. A final PR's stages and rounds are columns of this
  table too, not more tables.
- A cell holds a score and one word, and nothing else: `9/10 approve`,
  `no score, approve`, `6/10 send-back`. With any other word the script does
  not count it as an approval.
- A cell with no verdict is empty, or is `not run`, `not asked`, `did not
  start`, `skipped` or `cancelled`, alone or with why after a colon or in
  brackets. It holds no score and no verdict. The row's earlier verdict then
  stands.
- A send-back is cleared only in its own row, by a later column. A voice
  rerun in a later round of one review (same provider and model, given its
  earlier verdict) keeps its row. "Fresh" means another stage's voice: it,
  like a replacement, has its own row and clears no other (`council.md`,
  "Independence").

A send-back the owner's written word cleared keeps its word, so the script
still fails there: the gate comment quotes the owner's words beside that
failure. The script cannot see whether a cell matches what the voice said:
whoever reads the gate compares it with the voice's own report.

## What a verdict covers

A verdict covers the PR's own change, not a commit. It stands when the head
moves only in these ways:

- **Catch-up merges git resolves alone.** Every commit since the reviewed
  one is a merge of the base that git redoes to the same result. The patch
  id may move, because the base edited lines next to the change. The checks
  still run on the new head, and catch what the two changes break only
  together.
- **A rebase that keeps the patch id.**

A catch-up merge with files resolved by hand voids the verdict for those
files only: a recheck of them is due ([recheck.md](recheck.md)). Any other
change to the diff voids it, and the new diff is reviewed.

To tell a merge git resolved alone, redo it: `git merge-tree --write-tree
--name-only <first parent> <second parent>` prints a tree, then the files it
could not merge. Those files were resolved by hand, even when the resolution
matches git's tree: in a delete or binary conflict that tree already holds
one side. `git diff --name-only <tree> <merge commit>` adds the files edited
by hand. Both lists empty: a clean merge. The harness gate script does this
for every merge since the reviewed commit.
