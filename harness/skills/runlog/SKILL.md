---
name: runlog
description: >-
  Procedure. Records one row per worker run (task type, seat, model, cost,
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

Without a log, every claim that a model or process works better is a
feeling. The run log is one line per run. It feeds the model allocation table
and the record of what improved day to day.

Part of the optional harness add-on; no core skill requires it. `dispatch`
(step 6 of "When it returns") and `factory` (the lesson step) read it when it
is installed next to them, through their `optional` metadata.

## When

- One row each time a worker run ends, whatever its status, written when the
  worker returns. A failed start is a `BLOCKED` row with `--failed-start`.
- One row for `small` or larger work a seat did in the top session, written by
  the manager at the end.
- No row for `trivial` work, or for a run that stopped before anything was
  built.

## Where

A JSON Lines file, by default `~/agent-logs/task-stats.jsonl`. Set
`AGENT_RUNLOG` for another path.

## How

When the factory scripts are installed (find them as
`../principles/locations.md` says):

```
node <repo>/harness/scripts/runlog.mjs add --type feature --size small --seat junior \
  --placement subagent --provider <provider> --model <model id> \
  --effort medium --status DONE --outcome pending --ticket <link> \
  --tokens 412000 --minutes 9 --replies 12 --first-turn 46000 \
  --end-context 61000 --extras "tdd,file-pr" \
  --lesson "ticket lacked the test command"
```

The script checks the fields and appends the row. Without it, append one
JSON object with the same fields by hand.

## Fields

| Field | Values |
|---|---|
| `t` | ISO time, set by the script |
| `type` | The brief's Type (`bug`, `feature`, `refactor`, `research`, `ops`, `docs`), or for a worker that is not building: `search`, `review`, `spec` |
| `size` | `trivial`, `small`, `feature`, `project`, `fog` |
| `seat` | `junior`, `mid`, `senior`, `10x`, `manager` |
| `placement` | `here`, `subagent`, `thread` |
| `provider`, `model`, `effort` | what actually ran. The script writes one name per provider: `claude` and `claudeAgent` become `anthropic`, `codex` becomes `openai`, `antigravity` becomes `google` |
| `status` | the worker's own status code |
| `outcome` | `pending`, `merged`, `sent-back`, `capped` (hit the review round cap), `abandoned`. After a merge only: `reverted`, `defect-after-merge` |
| `rounds` | review rounds used |
| `tokens`, `minutes` | from the run's session record, or from the harness. Leave empty when neither reports them. Do not estimate |
| `replies`, `firstTurn`, `firstWorker`, `endContext` | from the session record only. Flags: `--replies`, `--first-turn`, `--first-worker`, `--end-context` |
| `ticket` | link |
| `extras` | names of any optional extras that were loaded, comma separated. This is how an extra earns a place in the core |
| `lesson` | one sentence: what would make the next run of this kind cheaper or safer |
| `failedStart`, `cannot` | the two marks provider health is made from ([health.md](health.md)). Add them to every row they fit |

## Tokens and time

They come from the run's session record, through a script, never from a
guess:

```
node <repo>/harness/scripts/usage.mjs <the run's record> --row
```

It prints the flags to paste into `add`. The record is the run's own: each
worker, native subagent or thread has a `*.jsonl` file. Claude Code keeps them
under `~/.claude/projects/`, in one folder per working directory, and a native
subagent's file is in its parent session's `subagents/` folder.

- `tokens` is all input, cache reads and writes included, plus output. Most of
  it is cache reads, so compare it only with another `tokens`.
- `minutes` is wall clock from the record's start to its last reply, waiting
  included.
- `firstTurn`, `firstWorker` and `endContext` are context sizes: the input of
  the first reply, of the reply that started the first worker, and of the last
  reply. `firstWorker` stays empty when no worker started.
- A forked session's record begins with copies of its parent's replies. They
  count in `replies` and the context sizes, never in `tokens` or `minutes`.
- A record still being written gives the numbers so far. A manager's own row
  counts its session up to then, not its workers' records.
- The script reads Claude Code records only. For another provider it says
  `unknown` and prints no flags: leave the fields empty. Unknown is not zero.

`close` takes the same measured flags when the ticket has exactly one row to
close and the outcome is not a post-merge one. They replace that row's numbers.

Without `--row`, the script prints a table, one session per line, and over
several sessions their medians. Give it a folder to read every record under
it. `--command factory` keeps the sessions that began with that command, and
`--until <time>` those that started before it.

## Outcome is not status

`status` is what the worker said. `outcome` is what happened: merged, sent
back or dropped. Set `outcome` from the review and the merge, never from the
worker's report. A row starts `pending`. Close it when the PR closes:

```
node <repo>/harness/scripts/runlog.mjs close --ticket <link> --outcome merged --rounds 1
```

When a merged change is later reverted, or a defect is traced to it, close
the same ticket again:

```
node <repo>/harness/scripts/runlog.mjs close --ticket <link> --outcome reverted
```

`reverted`: the change was taken out. `defect-after-merge`: it stayed in and
a defect in it was found. The script accepts both only on a ticket with rows
already closed as `merged`, changes only those rows, and takes no `--rounds`,
since the review is over.

The log is append-only. `close` adds a closing line and never rewrites a row,
so a logged number can always be traced. To correct a row, add a new one and
say so in its lesson. `capped` is its own outcome on purpose: a run that hit
the round cap must not look like an ordinary send-back.

## Reading it

```
node <repo>/harness/scripts/runlog.mjs summary
```

Per task type and model: runs, the share merged without a send-back, the
share of merged PRs that stayed good, and the medians of tokens, first-turn
context, context at the first worker, context at the end and replies, each
over the rows that have it. Ten rows is the minimum before a number changes a
rule.

`stayed good` counts each ticket once and shows the counts, as `80% (8/10)`. A
PR counts as good until a row says otherwise, so the number is only as true as
the care taken to log reverts and defects.

```
node <repo>/harness/scripts/runlog.mjs audit
```

Lists rows that cannot be trusted as they stand: no ticket, a `DONE` with no
tokens or minutes, a row `pending` for more than 14 days.

Down or limited providers, and logging a smoke test: [health.md](health.md).

## The lesson field

The improvement loop. At the end of each run, ask what made it cost more
than it should: a ticket missing a fact, a worker reading too much, a review
that found what a check could have caught. Write one sentence. When the same
lesson shows up three times, change the skill that owns the rule, following
[reflect.md](reflect.md). Never edit a skill from one run.
