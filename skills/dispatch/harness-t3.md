# Tool names: T3 Code

The rules for these rows are in [harness.md](harness.md).

| Need | How |
|---|---|
| What can run, and options | `orchestrator_capabilities`, once per thread |
| Subagent in this session | `delegate_task` for another provider or a separate checkout. The native subagent tool for the same provider |
| Continue a subagent | `t3_thread_send` to its `childThreadId`, else a new one. Native: your agent's page |
| Separate checkout for a builder | `isolation: "worktree"` on `delegate_task` |
| Own thread with its own PR (never for a review of a PR) | `t3_thread_launch` with a worktree `workspaceStrategy` |
| Wait for a worker | A delegate, or a send that returns a `taskId`: follow the `next` it returns. Any other thread you launched or messaged may give no wake: before your turn ends, call `t3_thread_wait` with `untilDelegatedWorkSettled: true`. It returns when the run finishes or its time limit passes. T3 ends each wait after 45 seconds, whatever `timeoutMs` asks for. Timed out: with a `next`, do as it says; without one, call it again until the run finishes. Repeating this wait is not polling; do not loop on status reads. To get an issue thread's final result as data, pass an `outputSchema` with its fields to `t3_thread_launch` or `t3_thread_send`, and add `untilOutput: true` to the wait, so a turn the thread ends early does not end it. The thread hands it back with `t3_submit_output`. A thread you cannot wait on (another machine not linked, `t3_thread_read` cannot read it, or `t3_thread_wait` errors): `watch_pull_request` on its PR with `until: "merged"`. That tool says to end the turn after it, so call it last: after the waits on any other threads, then end the turn. Several threads: send one wait per thread in one reply, since they run at the same time, act on each that returns its result, and on a timeout wait again on the rest, unless the wait returned a `next`: then do as it says. These repeated waits are not polling. A pending approval does not end a wait: after a timeout, `t3_thread_read` the thread and look at `pendingRequestCount`. Orchestrator: read [waiting-helper.md](waiting-helper.md) before long waits |
| Open a PR, edit its body, comment on a PR or an issue | `pull_request_create` (it pushes the branch, which must be checked out in a worktree of the repository; `draft: true` for a PR that starts as a draft: read `../ship/SKILL.md` when you open one), `pull_request_update` for the title or body, `pull_request_respond` for a PR comment, `comment_on_issue` for an issue. Each takes the text as an argument: write no file. Only without them, read [shell-pr.md](shell-pr.md) for the shell fallback |
| Watch a PR's checks | `watch_pull_request`, then end the turn. The orchestrator's backup watch from the gate to the merge: with `until: "merged"` |
| Follow-up, fix, re-review or rebase on work an open session owns (read section 3 of [start-thread.md](start-thread.md) before one) | `t3_thread_send` to the owning thread. `t3_thread_launch` only when no open thread owns it |
| Resume with a clean context | `t3_thread_send` with fresh context, pointing at the handoff note |
| A usage limit is reached | The thread can resume by itself when the allowance returns, or be snoozed until then. A fallback model on another subscription can be set in the thread settings |
| Stop a worker | `task_cancel` |
| Settle an issue's thread after its PR merges | `t3_thread_organize` |
| Another machine | Only an environment that is linked. Pass its environment id, to `t3_thread_wait` too. A thread on a machine that is not linked cannot be waited on: watch its PR instead |
| Set a worker's permission mode on start | `runtimeMode` on `delegate_task` or `t3_thread_launch` |
| Place work that runs no command (a docs lookup, a spec or review voice on a pack) on a provider that asks before each command, such as Antigravity with no `auto` in its list | `delegate_task` with `runtimeMode: "auto-accept-edits"` set by hand, never full access, and a brief that forbids commands and edits (read "A voice that runs nothing" in [choose-model.md](choose-model.md) before you write it). Work that runs commands goes to the next candidate at `auto`. Tell the owner the missing `auto` is theirs to fix on that machine: you never change the machine setting or raise your own mode |
| A value only the owner has | `request_secret` |
