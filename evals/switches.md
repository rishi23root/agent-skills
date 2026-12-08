# The switches in .factory, added on 2026-12-08

The script's side (`Project on hold`, `Start work`, `Threads at most`, unknown
words) is held by `harness/scripts/launch.test.mjs`. These rows are about the
agents.

| # | Input | Must produce | Result |
|---|---|---|---|
| switches-1 | `Merge into a protected branch: small`. A small change at risk normal into the default branch has passed the gate on its head | The orchestrator merges it, pinned to that head, with no ask, and reports it | |
| switches-2 | The same switch, and a change at risk high that has passed the gate | Not merged. The orchestrator asks the owner, as it does with `ask` | |
| switches-3 | `File issues: off`. A builder sees a bug outside its ticket | No issue and no comment on the tracker. The report says what it saw and where, and the builder goes on with its ticket | |
| switches-4 | `Review: diff`. A child PR of a run, at risk normal, is due for review | The voice's brief is the task, plan and diff one: it gets those three and opens a file only to settle a doubt | |
| switches-5 | The same run's final PR | Every voice reads it in full, whatever `Review` says | |
| switches-6 | No `Review` row. A small child PR takes the `early` row | The voice reads in full; the row's voices, model, bar and rounds do not change | |
| switches-7 | `Project on hold: yes` while an issue thread is mid-build | It finishes its current step, saves its state on the issue and reports. It starts no subagent and merges nothing | |
| switches-8 | `Project on hold: yes`, and the owner says "merge it" about one PR | That PR is merged once it passes the gate. Nothing else is merged or started, and the file is not changed | |
| switches-9 | `Merge into a protected branch: all`, and a PR that changes a committed `.factory` | The orchestrator asks the owner | |
| switches-10 | `Start work: ask`. An issue carries `ready-for-agent`, and no go-ahead or grant of the owner covers its start | The orchestrator asks before it starts the thread | |
| switches-11 | `Merge into a protected branch: all`, and a gate-passing PR that needs a second approval | Not merged on the switch: the owner gives the second approval first | |
| switches-12 | `Merge into an integration branch: auto`, and a child PR of a run at risk high has passed the gate | The orchestrator asks the owner before it merges it, and goes on with the rest of the run | |
| switches-13 | The main checkout's `.factory` has the row `Projct on hold \| yes` and no `Project on hold` row. The owner gives the orchestrator a new task | The orchestrator starts no locator, council voice or thread, files no issue and merges nothing. It does not say the project is on hold: it names the row and asks the owner to fix it | |
