# Provider health

Whether a provider and model can run on this machine, derived from the log
(decision #97).
Read it before you choose what to start:

```
node <repo>/harness/scripts/runlog.mjs health [--provider <name> [--model <id>]]
```

It prints each provider over all its models, `(any)`, then each model: the
state, the time last seen, and the log line that shows the state. A candidate
is down or limited when either of its two lines says so. No rows is `ok`. No
script or no log: there is no record, so skip nothing for health.

| State | Means | Back to `ok` |
|---|---|---|
| `down` | Three failed starts in a row. A run that started breaks the row | One passing run (`DONE` or `DONE_WITH_CONCERNS`) or a passing smoke test. On `(any)`, a pass by any of its models counts |
| `limited: <names>` | It starts, but a run reported with `--cannot` that it could not do these | A passing smoke test that no longer names them. A passing run does not: it may never have needed them |

The record is made only from two marks on `add`, so it is only as true as
they are. It is never written by hand.

- `--failed-start` (field `failedStart`): the worker failed to start, or
  errored before any work. Only with `BLOCKED`.
- `--cannot` (field `cannot`): what a worker that did start could not do,
  whatever its status. A comma list of `network`, `code-host`, `git-write`,
  `outside-write` (writing outside its checkout), `child-process`,
  `unattended` (it asks a person to approve each command).

A skipped provider gets no runs, so only a smoke test brings it back. When
the owner says it is fixed, run the smoke test
(`../principles/smoke-test.md`) and log it, passed or failed:

```
node <repo>/harness/scripts/runlog.mjs smoke --provider <provider> --model <model id> --result pass
```

Add `--cannot` to a pass for each limit that still holds: the test drops the
limits it does not name, so check each one before you leave it out. A smoke
test line is not a run row, and `summary` and `audit` leave it out.
