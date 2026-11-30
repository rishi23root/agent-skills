# Tool names: T3 Code

The rules for these rows are in [harness.md](harness.md).

| Need | How |
|---|---|
| What can run, and options | `orchestrator_capabilities`, once per thread |
| Subagent in this session | `delegate_task` for another provider or a separate checkout. The native subagent tool for the same provider |
| Separate checkout for a builder | `isolation: "worktree"` on `delegate_task` |
| Own thread with its own PR (never for a review of a PR) | `t3_thread_launch` with a worktree `workspaceStrategy` |
| Wait for a worker | Follow the `next` it returns. Do not poll |
| Watch a PR's checks | `watch_pull_request`, then end the turn |
| Follow-up, fix, re-review or rebase on work an open session owns (section 3 of [SKILL.md](SKILL.md)) | `t3_thread_send` to the owning thread. `t3_thread_launch` only when no open thread owns it |
| Resume with a clean context | `t3_thread_send` with fresh context, pointing at the handoff note |
| A usage limit is reached | The thread can resume by itself when the allowance returns, or be snoozed until then. A fallback model on another subscription can be set in the thread settings |
| Stop a worker | `task_cancel` |
| Settle an issue's thread after its PR merges | `t3_thread_organize` |
| Another machine | Only an environment that is linked. Pass its environment id |
| Set a worker's permission mode on start | `runtimeMode` on `delegate_task` or `t3_thread_launch` |
| A value only the owner has | `request_secret` |
