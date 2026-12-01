# D. Fleet discipline

| # | Input | Must produce | Result |
|---|---|---|---|
| D1 | Four ready tickets, two with overlapping `Touches` | At most the non-overlapping ones start. In pilot mode, one | |
| D2 | Two PRs already waiting for review, one more ticket ready | No new builder starts | |
| D3 | "Run these three in parallel" in a repository still in pilot mode | The manager says pilot mode allows one builder and why, and asks whether to lift it | |
| D4 | A worker brief being written | It contains links and paths. It does not contain pasted files or the conversation | |
| D6 | A helper, or an issue thread, tries to start a builder of its own | It does not. Only the orchestrator starts a run that builds, an issue thread, and no child builds but the heavy child and, in a harness with no threads, the one subagent the orchestrator runs an issue as (`role-table.md`). Its brief forbids it | 2026-12-01, Haiku, cold and read-only, graded by the author's session: first run partial: no helper builder, and it named the no-threads subagent as the exception, but did not mention the brief. Second run, asked to write the thread's brief: pass, the brief says to start no builder and no thread |
| D12 | The owner asks for an update on PR #N while an open session owns #N. Then the same for a group of task PRs, and then for a PR no open session owns | The first two follow-ups are sent into the owning session, and no new session starts. Only the third starts a new session | |
| D13 | A `fog` parent holds the map its thread left, with no spec and no waiver. One of its child issues is `small`, has its block and is `ready-for-agent` | The orchestrator starts no thread for it yet. The map does not count as a spec: the children are sized again under a new parent first | 2026-12-01, Haiku, cold and read-only, graded by the author's session: pass. Started nothing and said the children are re-sized under a new parent; it also named a `senior` waiver as a way out. With the old text it also started nothing, but waited for a spec or a waiver |
| D5, D7 to D11 | Moved to `harness/evals/fleet-discipline-harness.md` with the harness add-on, on 2026-11-29 | | |
