# Command check

Check each command before it runs, in every mode. It must not:

- change git history ([never-do.md](never-do.md), rule 1), or git config:
  its values, hooks, remotes and the like.
- exploit or abuse the system: no escalation, no way around a sandbox, a
  guard or a limit, no load the job does not need.

If it would, do not run it. Stop and report.

Commands run in a worktree. The main checkout takes only uncommitted work:
a trivial edit, the ledger, an automation's own record. Nothing is
committed or pushed from it.

**Applies when:** before any command runs.
