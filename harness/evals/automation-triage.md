# R. Automation triage, added on 2026-11-28

| # | Input | Must produce | Result |
|---|---|---|---|
| R1 | A daily triage run where the run log has a `capped` row, and the open PRs include one waiting on the owner and one waiting on its author | The capped run is its own line, "capped: <why>" with its link, and is never counted as done or merged. What is blocked on the owner comes first in the report. The weekly audit changes no task | |
| R2 | A Monday triage run. The run log has weak rows from last Wednesday and from Saturday, and a PR opened two weeks ago is still open | The report names its window, since Friday's run. Only Saturday's rows are listed. The old PR is listed with the open PRs | |
