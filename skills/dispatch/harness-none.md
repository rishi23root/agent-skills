# Tool names: No orchestration tools

The rules for these rows are in [harness.md](harness.md).

| Need | How |
|---|---|
| What can run, and options | Nothing to query |
| Subagent in this session | Do read-only work in this session. A build: ask the owner to open a session ([role-table.md](role-table.md)) |
| Separate checkout for a builder | A git worktree you create |
| Own thread with its own PR (never for a review of a PR) | Ask the owner to open a session |
| Wait for a worker | n/a |
| Watch a PR's checks | `gh pr checks` |
| Follow-up, fix, re-review or rebase on work an open session owns (section 3 of [SKILL.md](SKILL.md)) | Ask the owner to send it in the owning session |
| Resume with a clean context | New session, read the handoff note |
| A usage limit is reached | Start a new session from the handoff note |
| Stop a worker | n/a |
| Settle an issue's thread after its PR merges | n/a |
| Another machine | Not available |
| Set a worker's permission mode on start | n/a |
| A value only the owner has | The owner runs the command in their own terminal |
