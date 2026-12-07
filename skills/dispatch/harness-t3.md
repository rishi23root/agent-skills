# Tool names: T3 Code

The rules for these rows are in [harness.md](harness.md).

| Need | How |
|---|---|
| What can run, and options | `orchestrator_capabilities`, once per thread |
| Subagent in this session | `delegate_task` for another provider or a separate checkout. The native subagent tool for the same provider |
| Separate checkout for a builder | `isolation: "worktree"` on `delegate_task` |
| Own thread with its own PR (never for a review of a PR) | `t3_thread_launch` with a worktree `workspaceStrategy` |
| Wait for a worker | A delegate, or a send that returns a `taskId`: follow the `next` it returns. Any other thread you launched or messaged may give no wake: before your turn ends, call `t3_thread_wait` with `untilDelegatedWorkSettled: true`. It returns when the run finishes or its time limit passes. T3 ends each wait after 45 seconds, whatever `timeoutMs` asks for. Timed out: with a `next`, do as it says; without one, call it again until the run finishes. Repeating this wait is not polling; do not loop on status reads. To get an issue thread's final result as data, pass an `outputSchema` with its fields to `t3_thread_launch` or `t3_thread_send`, and add `untilOutput: true` to the wait, so a turn the thread ends early does not end it. The thread hands it back with `t3_submit_output`. A thread you cannot wait on (another machine not linked, `t3_thread_read` cannot read it, or `t3_thread_wait` errors): `watch_pull_request` on its PR with `until: "merged"`. That tool says to end the turn after it, so call it last: after the waits on any other threads, then end the turn. Several threads: send one wait per thread in one reply, since they run at the same time, act on each that returns its result, and on a timeout wait again on the rest, unless the wait returned a `next`: then do as it says. These repeated waits are not polling. A pending approval does not end a wait: after a timeout, `t3_thread_read` the thread and look at `pendingRequestCount`. An orchestrator's long waits: "The waiting helper", below |
| Open a PR, edit its body, comment on a PR or an issue | `pull_request_create` (it pushes the branch, which must be checked out in a worktree of the repository; `draft: true` when `../ship/SKILL.md`, section 1, says the PR starts as a draft), `pull_request_update` for the title or body, `pull_request_respond` for a PR comment, `comment_on_issue` for an issue. Each takes the text as an argument: write no file. The shell fallback is for a harness without them ("Opening a PR" in [harness.md](harness.md)) |
| Watch a PR's checks | `watch_pull_request`, then end the turn. The orchestrator's backup watch from the gate to the merge: with `until: "merged"` |
| Follow-up, fix, re-review or rebase on work an open session owns (section 3 of [start-thread.md](start-thread.md)) | `t3_thread_send` to the owning thread. `t3_thread_launch` only when no open thread owns it |
| Resume with a clean context | `t3_thread_send` with fresh context, pointing at the handoff note |
| A usage limit is reached | The thread can resume by itself when the allowance returns, or be snoozed until then. A fallback model on another subscription can be set in the thread settings |
| Stop a worker | `task_cancel` |
| Settle an issue's thread after its PR merges | `t3_thread_organize` |
| Another machine | Only an environment that is linked. Pass its environment id, to `t3_thread_wait` too. A thread on a machine that is not linked cannot be waited on: watch its PR instead |
| Set a worker's permission mode on start | `runtimeMode` on `delegate_task` or `t3_thread_launch` |
| Place work that runs no command (a docs lookup, a spec or review voice on a pack) on a provider that asks before each command, such as Antigravity with no `auto` in its list | `delegate_task` with `runtimeMode: "auto-accept-edits"` set by hand, never full access, and a brief that forbids commands and edits ("A voice that runs nothing" in [helpers.md](helpers.md)). Work that runs commands goes to the next candidate at `auto`. Tell the owner the missing `auto` is theirs to fix on that machine: you never change the machine setting or raise your own mode |
| A value only the owner has | `request_secret` |

## The waiting helper

The rule and the brief are in [helpers.md](helpers.md), "The waiting helper".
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
