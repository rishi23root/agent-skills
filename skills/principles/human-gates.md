# Human gates

Two things wait for the owner, in any thread mode.

1. **History and merges.** Rewriting git history (rebase, reset,
   force-push, amending a pushed commit, deleting a branch), merging, and
   turning on auto-merge stop at a supervised prompt for the owner's word.
   All else runs in the thread's mode.
2. **Second approval.** A PR that changes the dispatcher or access control
   (permissions, auth, merge gate, code owners, tool-access settings) says
   so atop its body and needs the owner's explicit approval beyond review.

**Applies when:** a git command, a merge, or a PR.
