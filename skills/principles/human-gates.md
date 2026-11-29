# Human gates

Two things wait for the owner, in any thread mode.

1. **Merges.** A merge, auto-merge and deleting a branch wait for the
   owner's go ([never-do.md](never-do.md), rule 2). The go to merge a PR
   covers deleting its branch once it reads merged. A prompt is an extra
   guard, not the rule.
2. **Second approval.** A PR that changes the dispatcher or access control
   says so atop its body and needs the owner's approval beyond review.

History changes are not a gate. They are banned. All else runs in the
thread's mode.

**Applies when:** a git command, a merge, or a PR.
