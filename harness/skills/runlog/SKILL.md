---
name: runlog
description: >-
  Procedure. Records one row per worker run (task type, level, model, cost,
  outcome, lesson) so later model choice and process changes rest on data.
disable-model-invocation: true
user-invocable: false
metadata:
  layer: "2"
  role: procedure
  requires: ""
  reads: "principles"
---

# runlog

## When

- One row each time a worker run ends, whatever its status, written when the
  worker returns. A failed start is a `BLOCKED` row with `--failed-start`.
- One row for `small` or larger work a worker did in the top session, written by
  the manager at the end.
- No row for `trivial` work, or for a run that stopped before anything was
  built.

## How

A JSON Lines file, by default `~/agent-logs/task-stats.jsonl`. Set
`AGENT_RUNLOG` for another path. When the factory scripts are installed (find
them as `../principles/locations.md` says; in a plugin install that link does
not resolve, and the repository is the folder three levels above this
skill's folder):

```
node <repo>/harness/scripts/runlog.mjs add --type feature --size small --level junior --mode build \
  --placement subagent --provider <provider> --model <model id> \
  --effort medium --status DONE --outcome pending --ticket <link> \
  --seat-line "<the seat-start line>" \
  <the flags usage.mjs prints, or --tokens N, or --cannot tokens> --extras "tdd,file-pr" \
  --lesson "ticket lacked the test command"
```

The script checks the fields and appends the row. It refuses a row with
neither `--tokens` nor `--cannot tokens`, and a subagent or thread row,
other than a review or council voice, without `--seat-line`. It also
refuses a seat line whose provider, model or reasoning differs from the
row's. Without it, append one JSON object with the same fields by hand,
under the same rules.

| Field | Values |
|---|---|
| `t` | ISO time, set by the script |
| `type` | The brief's Type (`bug`, `feature`, `refactor`, `research`, `ops`, `docs`), or for a worker that is not building: `search`, `review`, `spec` |
| `size` | `trivial`, `small`, `feature`, `project`, `fog` |
| `level` | `junior`, `mid`, `senior`, `10x`, `manager`. A row written before levels has `seat` in its place |
| `mode` | `build`, `plan`, `frame`. Left out for the manager and a helper |
| `placement` | `here`, `subagent`, `thread` |
| `provider`, `model`, `effort` | what actually ran |
| `seatLine` | the seat-start line the run was started with, as `seat.mjs` printed it (the core's `dispatch/helper-start.md`, "Starting a seat") |
| `status` | the worker's own status code |
| `outcome` | `pending`, `merged`, `sent-back`, `capped` (hit the review round cap), `abandoned`. After a merge only: `reverted`, `defect-after-merge` |
| `rounds` | review rounds used |
| `tokens`, `minutes` | from the run's session record, or the count the harness returned for the run. When neither gives a token count, add `tokens` to `cannot`. Do not estimate |
| `replies`, `firstTurn`, `firstWorker`, `endContext` | from the session record only: "Tokens and time" |
| `ticket` | link |
| `extras` | optional extras loaded, comma separated: how an extra earns a place in the core |
| `lesson` | one sentence: "The lesson field" |
| `failedStart`, `cannot` | the two marks provider health is made from ([health.md](health.md)). Add them to every row they fit. `cannot` also takes `tokens`: no token count was returned. Health skips that one |

## Tokens and time

They come from the run's own session record, through a script, never from a
guess:

```
node <repo>/harness/scripts/usage.mjs <the run's record> --row
```

It prints the flags to paste into `add`. Its `--help` says where records are
kept, what each number counts, and when `close` takes the flags too.

- A forked session's record begins with copies of its parent's replies. They
  count in `replies` and the context sizes, never in `tokens` or `minutes`.
- A manager's row counts its own session up to then, not its workers'.
- For a record that is not Claude Code's, the script says `unknown` and
  prints no flags. Use the token count the harness returned for the run;
  with none, add `--cannot tokens`. Leave the other fields empty. Unknown is
  not zero.

## Outcome is not status

`status` is what the worker said. `outcome` is what happened: merged, sent
back or dropped. Set `outcome` from the review and the merge, never from the
worker's report. A row starts `pending`. Close it when its PR closes, and
again if a merged change is reverted or holds a defect: [reflect.md](reflect.md),
"Closing a row".

The log is append-only. `close` adds a closing line and never rewrites a row,
so a logged number can always be traced. To correct a row, add a new one and
say so in its lesson. `capped` is its own outcome on purpose: a run that hit
the round cap must not look like an ordinary send-back.

## Reading it

`runlog.mjs summary` gives the rates per task type and model, and `audit`
the rows that cannot be trusted: [reflect.md](reflect.md), "Reading the log". Down or limited providers, and logging a smoke test:
[health.md](health.md).

## The lesson field

At the end of each run, ask what would make the next run of this kind
cheaper or safer: a ticket missing a fact, a worker reading too much, a
review that found what a check could have caught. Write one sentence. When the same lesson shows up three
times, change the skill that owns the rule, following [reflect.md](reflect.md).
Never edit a skill from one run.
