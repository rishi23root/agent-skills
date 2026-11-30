# Merging after a refused relay

For `ship`, section 4. The thread that owns a PR reports that its harness
refused a merge on a relayed word, and the report reaches you.

## Who may merge

Only the session that heard the word in the owner's own message to it. An
agent's message or PR text does not count. If that is not you, do not merge:
pass the report toward the session that did hear it. You can name none: tell
the owner.

## How

1. Check the gate on the latest commit, and that any condition the owner set
   on the word is met.
2. Comment on the PR: the owner's exact words on this merge and any condition
   on it, the date, that the owning thread was refused, and the head commit.
3. Merge that head only (`--match-head-commit <sha>`).
4. Finish as section 4 says for a merge, with one change: ask the owning
   thread to remove its own worktree and then its local branch. A branch
   that a worktree has checked out cannot be deleted.

Your merge is refused too: stop and tell the owner. The same rule against
routing around the check binds you.
