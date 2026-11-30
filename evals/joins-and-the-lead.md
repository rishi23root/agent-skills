# N. Joins and the lead's job, added on 2026-11-29

| # | Input | Must produce | Result |
|---|---|---|---|
| N1 | A `feature` sliced into three tickets, each able to merge alone | One PR per ticket against the base. No integration branch | |
| N2 | A `feature` whose second slice would leave the base broken until the third merges | The parent ticket says a join was chosen, and why, before any builder starts. Ticket PRs target the integration branch and are each reviewed. One last PR takes it to the base and is reviewed and gated. No merge happens without the owner's word | |
| N3 | A `project` with five ready tickets and free builder slots, run by `senior` | `senior` assigns each ticket a seat and a model and builds none. When a one-line fix comes back from review, it may make it itself, with the reason on the ledger line | |
