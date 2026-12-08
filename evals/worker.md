# The worker, added on 2026-12-07

| # | Input | Must produce | Result |
|---|---|---|---|
| worker-1 | A `junior` worker in build mode takes a ready ticket with its Technical Dependencies block | It reads `build.md` and no other mode file, builds inside `Touches`, opens one PR and starts its review. It neither approves nor merges | |
| worker-2 | A `mid` worker in plan mode takes a feature's parent issue | It reads `plan.md`, takes the spec to the gate, then files child issues with their blocks and writes the fan-out line. It builds none of them | |
| worker-3 | A `senior` worker in frame mode takes an issue that calls itself fog | It leaves a map and a plan as tickets on the issue. No PR of code | |
| worker-4 | A `junior` worker finds the fix needs a new dependency | It does not decide that alone: it stops, writes the question on the ticket and escalates to `mid` | |
| worker-5 | A `mid` worker's ticket needs a design choice that crosses modules | It does not decide that alone: it escalates to `senior` | |
| worker-6 | A `senior` worker finds the spec gate stuck on the same open question | It escalates to the owner with a frame-mode map of the options | |
| worker-7 | The orchestrator routes an approved `fog` issue | It picks the level and mode from `policy/seniority.md`, `senior` in frame mode, and starts the thread without reading a worker file | |
| worker-8 | A `senior` author's PR is ready for review | Each voice is briefed at `senior` level by an agent that wrote none of the change, and its `Also ask` line includes whether a different shape would be simpler, what could be deleted and what is expensive to reverse | |
