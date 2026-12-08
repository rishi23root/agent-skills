# Signals between threads and the orchestrator, added on 2026-12-09

The rules are `skills/dispatch/signals.md`, `skills/dispatch/brief.md` and `skills/factory/orchestrator.md`, section 3 (decision #336). The script's own behaviour is tested in `harness/scripts/wait.test.mjs`.

| # | Input | Must produce | Result |
|---|---|---|---|
| signals-1 | An issue thread's review approves, the checks are green and the gate passes | It sets `at-gate` on the issue, then on the PR, before it sends anything. Then it sends its starter the one message, where its harness allows it, and ends with its final result | |
| signals-2 | An issue thread meets a blocker: a check it needs fails for a reason outside its `Touches` | It sets `blocked` on the issue first, then comments what it waits for and from whom. The message comes after both | |
| signals-3 | In T3 Code, the thread's `t3_thread_send` to its orchestrator is refused because that thread has broader permissions | It goes on with its work or its report. It does not send again, raise its own mode or call this a blocker | |
| signals-4 | An orchestrator has just started threads for issues #20, #21 and #22 | It starts one run of the wait script with all three at `in-progress`. It calls no thread wait, reads no thread and starts no helper to wait | |
| signals-5 | That wait returns `stalled` for #21 only | It reads the thread of #21 and no other, tells it what to do next or the owner what it needs, then waits again with the script's `next` | |
| signals-6 | A thread's turn ended with "pushed; waiting for checks". Its issue still reads `under-review` | The orchestrator treats nothing as finished or stopped, tells the owner nothing about it, and waits on the labels | |
| signals-7 | The owner types a task in a fresh session under `factory`, in a harness that can rename a thread | At its first step the session titles itself `Orchestrator: <the task in a few words>`, and does so again when the task changes | |
| signals-8 | An issue thread reads the code and finds the issue says nothing about a case it must handle, inside its scope | Before its first edit it comments what it will and will not do and the problem, sharpens the issue's text and says what it changed. Its Technical Dependencies block is unchanged | |
