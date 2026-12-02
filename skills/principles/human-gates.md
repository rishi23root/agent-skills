# Human gates

Two things wait for the owner, at every mode.

1. **Merges.** Each merge, auto-merge and merged branch's deletion waits for
   the owner's go for this change. One exception: a child PR
   (`../ship/integration-branch.md`), never to a default or protected branch.
2. **Second approval.** A PR that changes the dispatcher or access control
   says so atop its body and needs the owner's approval beyond review to
   reach such a branch.

[command-check.md](command-check.md) rules history rewrites. All else runs
in the thread's mode.

**Applies when:** a merge, branch deletion or PR.
