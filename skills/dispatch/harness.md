# Harness adapters

The procedure is the same everywhere. Only the tool names differ. Use the
column for the harness you are running in. If a tool in your column is not
available, fall to the last column. Do not switch provider or tool family
without telling the owner.

| Need | T3 Code | Claude Code | Codex | No orchestration tools |
|---|---|---|---|---|
| What can run, and options | `orchestrator_capabilities`, once per thread | The Agent tool's listed agent types and models | `spawn_agent` options | Nothing to query |
| Subagent in this session | `delegate_task` for another provider or a separate checkout. The native subagent tool for the same provider | Agent tool | `spawn_agent`, then wait | Do the work in this session, one ticket at a time |
| Separate checkout for a builder | `isolation: "worktree"` on `delegate_task` | `isolation: "worktree"` on the Agent tool | A git worktree | A git worktree you create |
| Own thread with its own PR | `t3_thread_launch` with a worktree `workspaceStrategy` | Not available. Use a subagent, or ask the owner to open a session | Not available | Ask the owner to open a session |
| Wait for a worker | Follow the `next` it returns. Do not poll | The tool returns when the agent finishes | Wait call | n/a |
| Watch a PR's checks | `watch_pull_request`, then end the turn | `gh pr checks` when asked | `gh pr checks` | `gh pr checks` |
| Follow-up on work an open session owns (section 3 of [SKILL.md](SKILL.md)) | `t3_thread_send` to the owning thread. `t3_thread_launch` only when no open thread owns it | `SendMessage` to the owning agent when this session started it. Otherwise ask the owner to send it in the owning session | Not available. Ask the owner to send it in the owning session | Ask the owner to send it in the owning session |
| Resume with a clean context | `t3_thread_send` with fresh context, pointing at the handoff note | Start a new agent with the handoff note | Start a new agent | New session, read the handoff note |
| A usage limit is reached | The thread can resume by itself when the allowance returns, or be snoozed until then. A fallback model on another subscription can be set in the thread settings | Start a new session from the handoff note | Start a new session from the handoff note | Start a new session from the handoff note |
| Stop a worker | `task_cancel` | Stop the agent | Cancel | n/a |
| Another machine | Only an environment that is linked. Pass its environment id | Not available | Not available | Not available |
| Set a worker's permission mode on start | `runtimeMode` on `delegate_task` or `t3_thread_launch` | `permissionMode` in the agent definition, or `--permission-mode` on its own session | `--sandbox` and `--ask-for-approval` | n/a |
| A value only the owner has | `request_secret` | The owner runs the command in their own terminal | The owner runs the command in their own terminal | The owner runs the command in their own terminal |

A missing mode falls back to the next stricter one, never a looser one. If
that mode stops to ask and nobody can answer, report the stall.

## Notes

- **A separate checkout is not optional for builders.** Two builders in one
  working tree overwrite each other.
- **Read-only workers** (search, review, research) do not need a worktree.
- **New top-level threads** are created only when the owner asked for threads,
  or the ticket owns a PR under the placement table in `SKILL.md`. "Parallel"
  and "delegate" do not by themselves mean a new thread.
