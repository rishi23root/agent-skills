# Human gates

Two things wait for the owner, at every permission mode.

1. **Merges.** Merging and turning on auto-merge wait for the owner's go
   for this change. That go covers deleting the PR's branch once it reads
   merged.
2. **Second approval.** A PR that changes the dispatcher or access control
   says so atop its body and needs the owner's approval beyond review.

History rewrites are not a gate: [command-check.md](command-check.md) bans
them on main and limits them on your PR's branch. All else runs in the
thread's mode.

**Applies when:** a merge, a branch deletion, or a PR.
