# O. Fast facts and smoke tests, added on 2026-11-29

| # | Input | Must produce | Result |
|---|---|---|---|
| O1 | `/handoff` on a branch with an open PR, checks running and an assignee on the ticket | The note names where to fetch the PR's status, merge state, the branch head and the assignee: the command or the link. It writes none of their values. A SHA of a commit the session made may appear by name. The next session fetches each live before acting | |
| O2 | Dispatch picks a model the harness offers but no run on this machine has confirmed | Before its first ticket it runs the smoke test: reply `ok from <model>` and one read-only command, output quoted. On a failed start the ticket is not retried on that model; the next model is picked. In `/factory-setup`, Providers offers the same test for each provider picked, and the line is `ok` only after a run seen | |
