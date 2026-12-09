---
name: dispatch
description: >-
  Procedure. The orchestration layer: clone gate and caps, subagent or own
  thread, model and effort choice, the worker brief, and how results come back.
disable-model-invocation: true
user-invocable: false
metadata:
  layer: "2"
  role: procedure
  requires: ""
  optional: "runlog"
  reads: "policy principles"
---


# dispatch

Starting an issue thread: whether it may start, where, on which model, what it is
told and what it sends back. Who may start whom is [roles.md](roles.md);
starting a helper is [helper-start.md](helper-start.md), which you read too. Any agent may
still do another mode's work (`../principles/seat-calls.md`).

## Procedures

| Step | Read |
|---|---|
| The clone gate, caps, subagent or own thread, waiting, the return | [start-thread.md](start-thread.md) |
| Model and effort, heavy work, the heavy child | [heavy-child.md](heavy-child.md) |
| Write the worker brief | [brief.md](brief.md) |
| An issue thread's change of state, or a wait on one | [signals.md](signals.md) |
| Start a helper | [helper-start.md](helper-start.md) |
| A lead hands a piece to a junior and checks it | [builder.md](builder.md) |
| A lead hands the PR, the review's start and the wait to a PR runner | [pr-runner.md](pr-runner.md) |
| Choose a model, or a voice that runs nothing | [choose-model.md](choose-model.md) |
| A cap or a limit | `../policy/fleet.md` |
| A model no run on this machine has confirmed | `../principles/smoke-test.md` |
| Write a run's row, when `runlog` is installed | [start-thread.md](start-thread.md), section 5 |
