# Command check

Check each command and write first, at every mode. Change only your own
work: your worktree, your PR's branch, and named uncommitted writes in
the main checkout. Stop and report before anything irreversible or
beyond that.

- **main**: never rewrite or push to it, even on the owner's word.
- **Your PR branch**: rebase and force-push only to fix conflicts and
  keep it usable. Never drop a commit you did not make.
- **Never**: change git config or abuse the system (sudo, skip hooks).

Named commands are examples, not the rule.

**Applies when:** any command or write.
