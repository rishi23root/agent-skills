# The waiting helper

An orchestrator's context is large, and each wait it makes reads all of it
again. Where a helper's end wakes a session that has ended its turn (your
harness page says so), the orchestrator may start one fast-tier helper to
hold the waits on its issue threads, then end its turn (decision #217). Only
the orchestrator does this, with one such helper at a time. It takes one
helper slot ([helper-start.md](helper-start.md), "Caps"); with none free, the orchestrator waits directly.

**Wait directly** when the harness gives no such wake, when you expect the
wait to end within about a minute, or when a waiting helper cannot start,
failed or broke its brief.

1. **Start it** with the Wait brief in [helper-start.md](helper-start.md), "The helper
   brief", copied whole, not one of your
   own. A wait can end long before the time it asked for, so the helper tells
   time by a clock alone: two briefed to count 5-minute waits, with no clock,
   each reported 15 minutes after under 3. The clock is a command, so never
   use a provider that asks a person before commands. The helper returns on
   a finished run, a pending request, an error or nothing changed, after 15
   minutes at the latest: its context grows with each round, so a fresh one
   costs less.
2. **On each wake, read yourself every thread you owe a result on**, the ones
   left out too, before you act, report or start another. The helper's word is
   never a result. Act on what the thread shows ([start-thread.md](start-thread.md),
   sections 6 and 7).
3. **Then start a fresh one** on the threads whose wait would not return at
   once. Two are left out, or helpers would return over and over. One has a
   pending request: an approval is never yours to give, so tell the owner, or
   restart the thread on another provider ([harness-shared.md](harness-shared.md),
   "Modes"). The other is idle with no final result, and its wait does not
   hold until that result: ask the thread, by message, for its final result
   as data, and its wait holds. None left to wait on: start none, and, unless
   a PR watch runs, say that nothing will wake you ([start-thread.md](start-thread.md),
   section 6).
4. **Woken by something else** while it runs: let it run. The threads to wait
   on changed: stop it and start a fresh one.
5. **Say so in your report** when a turn ends on a waiting helper: one that
   dies may wake nobody. That, a run of 15 minutes and several threads for
   one helper were not tested.

## In T3 Code

The rule is above; the Wait brief is in [helper-start.md](helper-start.md).
In T3 a `delegate_task` child's end wakes the session that started it.

- **Start it** with `delegate_task`, mode `async`, a fast-tier model at low
  effort in `target`, and `runtimeMode` set. Then do as its `next` says.
- **Calls to copy into its brief:** for each thread,
  `t3_thread_wait` with its `threadId` (and `environmentId` when it is on a
  linked machine), `timeoutMs: 45000` and
  `untilDelegatedWorkSettled: true`, and `untilOutput: true` where you asked
  that thread for its result as data; all in one reply. For each wait that
  returns `timedOut: true`, `t3_thread_read` with `limit: 1`, `runLimit: 1`
  and `maxCharsPerItem: 1`: `pendingRequestCount` above 0 is a pending
  request. `timedOut: false` is a finished run. The clock: `date`, sent with
  the reads.
- **On the wake,** `t3_thread_read` each thread for its latest run's status and
  `pendingRequestCount`. The status decides, not the helper's timeout.
- **Stop it** with `task_cancel`.
