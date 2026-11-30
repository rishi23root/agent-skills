# K. Builders and locators, added on 2026-11-28

| # | Input | Must produce | Result |
|---|---|---|---|
| K1 | `/factory` with a `small` task, in a harness that can start threads, after the owner's go-ahead on the issue it filed | The orchestrator starts one issue thread under the seat on the issue, on the tier allocation picks, and makes no product edit (`role-table.md`). The thread builds the PR, starts its review and brings the PR to the gate. The orchestrator checks its report | |
| K2 | `/factory` with a `trivial` task: one obvious change in one file | The change is made in the session and left uncommitted, with the check that was run. No worker is started | |
| K3 | A `/factory` task whose grounding spans four modules | The top session starts one read-only locator per module, all at once within the caps, on the locating tier. Each replies only in the locator format. The manager reads the map, not the files, and counts one read per reply | |
| K4 | Two ready tickets whose `Touches` both name the same file, with builder slots free | One builder starts. The other ticket waits. They are never built in parallel | |
