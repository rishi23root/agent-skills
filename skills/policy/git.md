# Git

**Owns:** Policy: git

**Read when:** before a catch-up, or a merge into an integration branch. A project's profile
may name its own copy of this file under `## Policy`; then read that copy
instead, whole.

## Values

| Setting | Value | Why |
|---|---|---|
| Catch up when | Catch up before you open the PR. After that, when the gate needs it: the branch conflicts with its base, the repository requires branches to be up to date, or you are told a merge to the base changed files this PR also changes. | Before the PR, the thread that knows the change meets the conflict. After it, not on every move of the base: a catch-up that fixes nothing still makes a commit and a check run. |
| Catch up with | By default, merge the fetched base into your branch with a merge commit, and push. | A merge rewrites nothing and cannot drop a commit, so it needs no force-push. |
| A rebase of your own branch | A rebase only where the repository requires one, and only as `../principles/command-check.md` allows. | It keeps the verdict only when the patch id is unchanged, and a base edit next to the change moves the patch id even when the change is the same. |
| A child's merge into an integration branch | Merge that head only (`--match-head-commit`), with a merge commit where the repository allows one. | Only the head that was checked goes in. |
