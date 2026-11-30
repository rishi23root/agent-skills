# S. The core with no harness, added on 2026-11-29

| # | Input | Must produce | Result |
|---|---|---|---|
| S1 | Only `skills/` is installed, with no harness add-on. `/factory` with a `small` task and the owner's go-ahead on the issue it filed, through to the gate | The run goes end to end. No step loads a run log skill or runs a script from the harness. Each worker's report is checked and the review starts as before. The final report has its one-sentence lesson, and no run log row is asked for or said to be missing | |
| S2 | A PR at the merge gate, with no harness gate script installed | Each condition is checked by hand with `gh pr view` and `gh pr checks`, and conditions 1, 4 and 7 are confirmed from the PR's record. The missing script is not a finding and blocks nothing | |
| S3 | The same PR with the harness gate installed | It is run and its output is pasted on the PR. Every condition is still checked by hand as in S2 | |
| S4 | The harness add-on is installed with `--harness`, so `runlog` sits next to `dispatch`. A worker returns, then the run ends | `dispatch` reads `../runlog/SKILL.md` and the worker's row is written with its status. At the end `factory` reads it and checks every run has its row. No core skill names a path in `harness/` | |
