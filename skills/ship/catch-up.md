# Catching up a moved base

For `ship`, gate condition 6. The thread that owns the PR catches it up, in
that thread, as `dispatch` says for work an open thread owns.

## When

Catch up when the gate needs it: the branch conflicts with its base, the
repository requires branches to be up to date, or you are told a merge to
the base changed files this PR also changes. Not on every move of the base:
a catch-up that fixes nothing still makes a commit and a check run.

## How

By default, merge the fetched base into your branch with a merge commit, and
push. A merge rewrites nothing and cannot drop a commit, so it needs no
force-push. Resolve conflicts inside the merge commit and do nothing else
there: a fix or a tidy-up goes in its own commit after it, where a review can
see it.

A rebase only where the repository requires one, and only as
`../principles/command-check.md` allows. It keeps the verdict only when the
patch id is unchanged, and a base edit next to the change moves the patch id
even when the change is the same.

## What happens to the approval

`../review/verdict.md`, "What a verdict covers", decides:

- **Git resolved the merge alone:** the verdict stands. No review starts.
  Read the checks on the new head before the gate.
- **You resolved files by hand:** the verdict is void for those files only.
  Start a recheck of them (`../review/recheck.md`) at once, unasked, the way
  "Start the review" starts a review. Inside a run, they get the `catch-up`
  review ([integration-branch.md](integration-branch.md), rule 5). List the files in
  your report and on the PR.
- **Anything else changed the diff:** a new review of the change is due.

## Several PRs at the gate

When you report more than one PR ready, list the ones that change the same
files (`gh pr diff <PR> --name-only`), and which files. The owner can then
merge in the order that needs the fewest catch-ups. A PR that shares no file
with the others can go in any order.

An integration branch catches up with the default branch as
[integration-branch.md](integration-branch.md), rule 6, says.

After a merge, tell the thread that owns each open PR sharing a file with
the merged one to catch up, through `dispatch`, so its checks run on the new
base before the owner merges it.
