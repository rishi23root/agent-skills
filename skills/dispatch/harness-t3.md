# Tool names: T3 Code

The rules for these rows are in [harness.md](harness.md).

| Need | How |
|---|---|
| What can run, and options | `orchestrator_capabilities`, once per thread |
| Subagent in this session | `delegate_task` for another provider or a separate checkout. The native subagent tool for the same provider |
| Continue a subagent | `t3_thread_send` to its `childThreadId`, else a new one. Native: your agent's page |
| Separate checkout for a builder | `isolation: "worktree"` on `delegate_task` |
| Own thread with its own PR (never for a review of a PR) | `t3_thread_launch` with a worktree `workspaceStrategy` |
| Wait for a worker | A delegate, or a send that returns a `taskId`: follow the `next` it returns. An issue thread: its labels, never `t3_thread_wait` (read [signals.md](signals.md) before that wait; run its script as a background command and call `t3_background_wait` on it). After `stalled`, `t3_thread_read` the thread: `pendingRequestCount` above 0 means it waits on a person |
| Title a thread | `title` on `t3_thread_launch`. Your own: `t3_thread_update` with `action: "rename"` |
| Message the thread that started you | `t3_thread_send` to the thread id in the line T3 puts above your first message ("the agent in T3 thread ... sent this message"). No such line: send nothing. T3 sends only when that thread's permission mode is not broader than yours: a refused send is no error |
| Open a PR, edit its body, comment on a PR or an issue | `pull_request_create` (it pushes the branch, which must be checked out in a worktree of the repository; `draft: true` for a PR that starts as a draft: read `../factory-ship/SKILL.md` when you open one), `pull_request_update` for the title or body, `pull_request_respond` for a PR comment, `comment_on_issue` for an issue. Each takes the text as an argument: write no file. Only without them, read [shell-pr.md](shell-pr.md) for the shell fallback |
| Watch a PR's checks | `watch_pull_request`, then end the turn |
| Follow-up, fix, re-review or rebase on work an open session owns (read section 3 of [start-thread.md](start-thread.md) before one) | `t3_thread_send` to the owning thread. `t3_thread_launch` only when no open thread owns it |
| Resume with a clean context | `t3_thread_send` with fresh context, pointing at the handoff note |
| A usage limit is reached | The thread can resume by itself when the allowance returns, or be snoozed until then. A fallback model on another subscription can be set in the thread settings |
| Stop a worker | `task_cancel` |
| Look for a voice's pending approval | `t3_thread_read` on the voice's thread about two minutes after its start, then every five minutes while it runs. `pendingRequestCount` above 0 twice, five minutes apart: `task_cancel` the voice. No `task_status` on it while it runs |
| Settle an issue's thread after its PR merges | `t3_thread_organize` |
| Another machine | Only an environment that is linked. Pass its environment id. A thread on a machine that is not linked cannot be read: its labels still show its state |
| Set a worker's permission mode on start | `runtimeMode` on `delegate_task` or `t3_thread_launch` |
| Set a seat's model and reasoning on start | `delegate_task`: `target.model`, and the reasoning in `target.options` under the id `orchestrator_capabilities` lists. Left out: yours. Native: your agent's page |
| Place work that runs no command (a docs lookup, a spec or review voice on a pack) on a provider that asks before each command, such as Antigravity with no `auto` in its list | `delegate_task` with `runtimeMode: "auto-accept-edits"` set by hand, never full access, and a brief that forbids commands and edits (read "A voice that runs nothing" in [choose-model.md](choose-model.md) before you write it). Work that runs commands goes to the next candidate at `auto`. Tell the owner the missing `auto` is theirs to fix on that machine: you never change the machine setting or raise your own mode |
| A value only the owner has | `request_secret` |
