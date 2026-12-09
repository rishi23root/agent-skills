# Tool names: Claude Code

The rules for these rows are in [harness.md](harness.md).

| Need | How |
|---|---|
| What can run, and options | The Agent tool's listed agent types and models |
| Subagent in this session | Agent tool |
| Continue a subagent | `SendMessage` to the agent's name or id. No such tool: a new agent with a handoff note |
| Separate checkout for a builder | `isolation: "worktree"` on the Agent tool |
| Own thread with its own PR (never for a review of a PR) | Not available. Use a subagent, or ask the owner to open a session |
| Wait for a worker | The tool returns when the agent finishes. An issue thread: its labels (read [signals.md](signals.md) before that wait), with the wait script as a background command |
| Title a thread | No tool: the first line of the first message carries the title |
| Message the thread that started you | A subagent: its report is the message. A session of its own: no way to send |
| Open a PR, edit its body, comment on a PR or an issue | No tool: the shell fallback, "Opening a PR" in [shell-pr.md](shell-pr.md) |
| Watch a PR's checks | `gh pr checks` when asked |
| Follow-up, fix, re-review or rebase on work an open session owns (section 3 of [start-thread.md](start-thread.md)) | `SendMessage` to the owning agent when this session started it. Otherwise ask the owner to send it in the owning session |
| Resume with a clean context | Start a new agent with the handoff note |
| A usage limit is reached | Start a new session from the handoff note |
| Stop a worker | Stop the agent |
| Look for a voice's pending approval | n/a |
| Settle an issue's thread after its PR merges | Nothing to settle: the session ends |
| Another machine | Not available |
| Set a worker's permission mode on start | `permissionMode` in the agent definition, or `--permission-mode` on its own session |
| Set a seat's model and reasoning on start | `model` and `effort` on the Agent tool. `model` takes the tool's short name for the row's model, from the list the tool gives. Either left out: the subagent runs on your model, at your level. The subagent's record shows both |
| Place work that runs no command on a provider that asks before each command | n/a |
| A value only the owner has | The owner runs the command in their own terminal |
