# Tool names: Claude Code

The rules for these rows are in [harness.md](harness.md).

| Need | How |
|---|---|
| What can run, and options | The Agent tool's listed agent types and models |
| Subagent in this session | Agent tool |
| Separate checkout for a builder | `isolation: "worktree"` on the Agent tool |
| Own thread with its own PR (never for a review of a PR) | Not available. Use a subagent, or ask the owner to open a session |
| Wait for a worker | The tool returns when the agent finishes |
| Watch a PR's checks | `gh pr checks` when asked |
| Follow-up, fix, re-review or rebase on work an open session owns (section 3 of [SKILL.md](SKILL.md)) | `SendMessage` to the owning agent when this session started it. Otherwise ask the owner to send it in the owning session |
| Resume with a clean context | Start a new agent with the handoff note |
| A usage limit is reached | Start a new session from the handoff note |
| Stop a worker | Stop the agent |
| Settle an issue's thread after its PR merges | Nothing to settle: the session ends |
| Another machine | Not available |
| Set a worker's permission mode on start | `permissionMode` in the agent definition, or `--permission-mode` on its own session |
| A value only the owner has | The owner runs the command in their own terminal |
