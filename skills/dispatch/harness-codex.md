# Tool names: Codex

The rules for these rows are in [harness.md](harness.md).

| Need | How |
|---|---|
| What can run, and options | `spawn_agent` options |
| Subagent in this session | `spawn_agent`, then wait |
| Separate checkout for a builder | A git worktree |
| Own thread with its own PR (never for a review of a PR) | Not available |
| Wait for a worker | Wait call |
| Watch a PR's checks | `gh pr checks` |
| Follow-up, fix, re-review or rebase on work an open session owns (section 3 of [SKILL.md](SKILL.md)) | Not available. Ask the owner to send it in the owning session |
| Resume with a clean context | Start a new agent |
| A usage limit is reached | Start a new session from the handoff note |
| Stop a worker | Cancel |
| Settle an issue's thread after its PR merges | Nothing to settle |
| Another machine | Not available |
| Set a worker's permission mode on start | `--sandbox` and `--ask-for-approval` |
| A value only the owner has | The owner runs the command in their own terminal |
