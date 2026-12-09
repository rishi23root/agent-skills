# Tool names: None: no orchestration tools, or any other harness

The rules for these rows are in [harness.md](harness.md).

| Need | How |
|---|---|
| What can run, and options | Nothing to query |
| Subagent in this session | Do read-only work in this session. A build: ask the owner to open a session ([roles.md](roles.md)) |
| Continue a subagent | n/a: there is no subagent. A harness that has them but cannot continue one: a new one with a handoff note |
| Separate checkout for a builder | A git worktree you create |
| Own thread with its own PR (never for a review of a PR) | Ask the owner to open a session |
| Wait for a worker | n/a. A session the owner opened: its labels (read [signals.md](signals.md) before that wait) |
| Title a thread | No tool: the first line of the first message carries the title |
| Message the thread that started you | No way to send: the label says it |
| Open a PR, edit its body, comment on a PR or an issue | No tool: the shell fallback, "Opening a PR" in [shell-pr.md](shell-pr.md) |
| Watch a PR's checks | `gh pr checks` |
| Follow-up, fix, re-review or rebase on work an open session owns (section 3 of [start-thread.md](start-thread.md)) | Ask the owner to send it in the owning session |
| Resume with a clean context | New session, read the handoff note |
| A usage limit is reached | Start a new session from the handoff note |
| Stop a worker | n/a |
| Look for a voice's pending approval | n/a |
| Settle an issue's thread after its PR merges | n/a |
| Another machine | Not available |
| Set a worker's permission mode on start | n/a |
| Set a seat's model and reasoning on start | n/a: there is no subagent |
| Place work that runs no command on a provider that asks before each command | n/a |
| A value only the owner has | The owner runs the command in their own terminal |

No skill loader: find a skill by name or phrase in your skill list, else in the
`description` of the skills in the folders your harness reads, and nowhere else.
