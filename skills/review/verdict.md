# Recording the verdict

For `review`'s "Recording the verdict". Read this before you post.

Post findings and verdict on the PR, not in chat. A council posts once: the
synthesizer's comment, naming the voices ([council.md](council.md)). A
reviewer writes its report, and the poster any other comment, in the shape
[../ship/pr-text.md](../ship/pr-text.md) gives: the result first, the
evidence collapsed. Prose terse. Exact: `Level:`, `Voices:`, `PASS`/`FAIL`,
the suspicion count and the final line, with the commit reviewed and its patch
id:

```
Factory-Review: APPROVE <head commit> patch <patch id>
```

The patch id is the first field of `gh pr diff <PR> | git patch-id --stable`.
`SEND-BACK` or `COMMENT` replace `APPROVE` as needed. The merge gate reads
this line, and takes the first such line in a comment. So write it at the
start of its own line, outside every `<details>` and code block, and start no
other line of the comment with `Factory-Review:`. When the reviewer's GitHub account differs from the author's, also
submit a normal GitHub review.

## What a verdict covers

A verdict covers the PR's own change, not a commit. It stands when the head
moves only in these ways:

- **Catch-up merges git resolves alone.** Every commit since the reviewed
  one is a merge of the base that git redoes to the same result. The patch
  id may move, because the base edited lines next to the change; the change
  is the same. The checks still run on the new head, and catch what the two
  changes break only together.
- **A rebase that keeps the patch id.**

A catch-up merge with files resolved by hand voids the verdict for those
files only: a recheck of them is due ([recheck.md](recheck.md)). Any other
change to the diff voids it, and the new diff is reviewed.

To tell a merge git resolved alone, redo it: `git merge-tree --write-tree
--name-only <first parent> <second parent>` prints a tree, then the files
it could not merge. Those files were resolved by hand, even when the
resolution matches git's tree: in a delete or binary conflict that tree
already holds one side. `git diff --name-only <tree> <merge commit>` adds
the files edited by hand. Both lists empty: a clean merge. The harness gate
script does this for every merge since the reviewed commit.
