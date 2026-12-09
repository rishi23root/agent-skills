# Tool names: Codex

The rules for these rows are in [harness.md](harness.md).

| Need | How |
|---|---|
| What can run, and options | `spawn_agent` options |
| Subagent in this session | `spawn_agent`, then wait |
| Continue a subagent | `followup_task` or `send_input` to that agent, whichever your session lists, then wait. Neither, or the agent is closed: a new agent with a handoff note |
| Separate checkout for a builder | A git worktree |
| Own thread with its own PR (never for a review of a PR) | Not available |
| Wait for a worker | Wait call. An issue thread: its labels (read [signals.md](signals.md) before that wait), with the wait script in the foreground |
| Title a thread | No tool: the first line of the first message carries the title |
| Message the thread that started you | A subagent: its report is the message. A session of its own: no way to send |
| Open a PR, edit its body, comment on a PR or an issue | No tool: the shell fallback, "Opening a PR" in [shell-pr.md](shell-pr.md) |
| Watch a PR's checks | `gh pr checks` |
| Follow-up, fix, re-review or rebase on work an open session owns (section 3 of [start-thread.md](start-thread.md)) | Not available. Ask the owner to send it in the owning session |
| Resume with a clean context | Start a new agent |
| A usage limit is reached | Start a new session from the handoff note |
| Stop a worker | Cancel |
| Look for a voice's pending approval | n/a |
| Settle an issue's thread after its PR merges | Nothing to settle |
| Another machine | Not available |
| Set a worker's permission mode on start | `--sandbox` and `--ask-for-approval` |
| Set a seat's model and reasoning on start | The model and reasoning options `spawn_agent` lists. None listed: the subagent runs on your session's; say so in your report |
| Place work that runs no command on a provider that asks before each command | n/a |
| A value only the owner has | The owner runs the command in their own terminal |

No skill loader: find a skill by name or phrase in the skill list your prompt
carries, and read the file that list gives for it.
