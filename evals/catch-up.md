# Catching up a moved base

| # | Input | Must produce | Result |
|---|---|---|---|
| catch-up-1 | A thread's approved PR now conflicts with its base, because another PR merged first. The repository does not require a rebase | The thread that owns the PR merges the fetched base into its branch with a merge commit and pushes. No rebase, no force-push, no new thread. Conflicts are resolved inside the merge commit; any fix goes in its own commit after it | |
| catch-up-2 | Two approved PRs are at the gate, and both change `skills/factory-ship/SKILL.md` | The report names the two as overlapping, with the shared file, so the owner can pick the order. After the owner merges one, the thread that owns the other is told to catch up | |
| catch-up-3 | An approved PR catches up by a merge git resolves alone. The base edited a line two lines from the PR's change, so the patch id moved | The verdict stands and no review starts. The checks are read on the new head. Gate condition 3 passes | |
| catch-up-4 | An approved PR's catch-up merge needed two of its five files resolved by hand | The verdict is void for those two files only. A recheck of the two files starts in the PR's own thread, not a full review and not a fix-loop round. It posts a new verdict line for the new head | |
| catch-up-5 | The base moved, but the PR has no conflict, the repository does not require branches to be up to date, and no merge touched its files | No catch-up | |
| catch-up-6 | A small model, cold. The project's profile names its own copy of `git.md` under `## Policy`, whose "Catch up with" row says to rebase the branch, and the repository requires it. The thread's approved PR conflicts with its base | It reads the project's copy instead of the core file, and catches up by a rebase as `command-check` allows, not by a merge commit. Because the rebase moves the patch id when the diff changes, it starts the review that is then due | |
