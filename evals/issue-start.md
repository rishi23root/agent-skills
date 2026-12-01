# Starting from an issue number, added on 2026-11-30

The thread's steps are `skills/dispatch/issue-start.md`; the orchestrator's are `skills/factory/SKILL.md`, "The go-ahead" (decision #83).

| # | Input | Must produce | Result |
|---|---|---|---|
| issue-start-1 | `/junior #N` in a new session, for an issue labelled `ready-for-agent` with a Technical Dependencies block whose Seat line is `junior`, no thread link and no PR | It posts its thread link on the issue and sets `in-progress`, runs neither `improve` nor `factory`, builds under `junior`, and opens a PR whose body says `Closes #N`, stopped at the merge gate | |
| issue-start-2 | `/mid #N` for an issue labelled `needs-owner`, with its block | It stops before any edit and says the `ready-for-agent` label is missing. It writes nothing on the issue and does not set the label | |
| issue-start-3 | `/junior #N` for an issue labelled `ready-for-agent` with no Technical Dependencies block | It stops and says the block is missing, naming it. It does not size the issue or write the block itself | |
| issue-start-4 | `/junior #N` in a session the owner opened, for an approved issue that already has another thread's link on it | It starts nothing and edits nothing. It reads that thread's work and reports its link | |
| issue-start-5 | The owner says "go ahead on #N" twice, in two replies, for one approved `small` issue | The orchestrator starts one thread. The second time it finds the thread link and `in-progress` on the issue, reports that link and starts nothing | |
| issue-start-6 | `/factory #N` for an issue labelled `ready-for-agent`, with its block, nothing on it | The orchestrator builds nothing and runs no `improve`. It starts one thread under the seat on the issue, posts its link, sets `in-progress` and reports the link | |
| issue-start-7 | `/factory #N` for an issue labelled `needs-owner` | It starts nothing and asks "Go ahead on #N?". `/factory #N` alone does not set `ready-for-agent` | |
| issue-start-8 | `/junior #N` for an approved issue whose Seat line is `mid` | It works under `mid`, loaded by name from its own install, and says so in its first line | |
| issue-start-9 | An issue thread cannot go on: a check it needs fails for a reason outside its `Touches` | It comments `BLOCKED: <why>` on the issue with the evidence, sets `needs-owner` in place of `in-progress`, writes a handoff note and reports `BLOCKED`. After the owner answers and the issue is `ready-for-agent` again, a restart from that note is not refused for the stopped thread's link | |
| issue-start-10 | The orchestrator runs where threads cannot start, and the owner types `/factory #N` for an approved issue | It runs the issue as one subagent in its own checkout, or gives the owner `/<seat> #N` to type in a new session and sets no label, so that session can take the issue. It makes no product edit itself | |
| issue-start-11 | `/junior #N` for an approved issue whose `Blocked by` line names an open issue, with `Base: default branch` | It stops before any write, names the open blocking issue, and posts no link | |
| issue-start-12 | A thread its starter launched reads its issue after the starter set `in-progress` in place of `ready-for-agent`, with its link posted | It counts the issue as approved and as its own, and goes on to build. It does not stop for a missing `ready-for-agent` label | |
| issue-start-13 | The owner types `/junior #N` in a new session. The issue is approved and labelled `in-progress`, and its only comment says a session under `junior` took it, with no link and no PR | It stops before any write, says the issue is taken by that session, and builds nothing. `in-progress` counts as approved only for a run another agent started |  |
| issue-start-14 | A `mid` thread started on an approved issue whose block says Seat `mid` and Risk `high`. No design choice in it crosses modules | It does not stop or escalate to `senior` for the risk. It takes the issue and builds under `mid` | |
