# Recording the verdict

For `review`'s "Recording the verdict". Read this before you post.

Post findings and verdict on the PR, not in chat. A council posts once: the
synthesizer's comment, naming the voices ([council.md](council.md)). Keep
prose terse. Keep exact: `Level:`, `Voices:`, `PASS`/`FAIL`, the suspicion
count and the final line, with the commit reviewed and its patch id:

```
Factory-Review: APPROVE <head commit> patch <patch id>
```

The patch id is the first field of `gh pr diff <PR> | git patch-id --stable`.
Use `SEND-BACK` or `COMMENT` in place of `APPROVE` as needed. The merge gate
reads this line. A verdict covers a patch, not a commit: a catch-up merge
or the owner's rebase that leaves the diff unchanged keeps the patch id, and
the verdict stands. Any change to the diff voids it, and the new diff is
reviewed. When the reviewer's GitHub account differs from the author's, also
submit a normal GitHub review.
