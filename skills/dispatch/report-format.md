# Worker report format

Every worker ends with this report. The manager reads its status line and acts
on it. When the brief asked for a line naming the loaded skill, that line comes
first, above the status line.

```markdown
**Status:** DONE | DONE_WITH_CONCERNS | NEEDS_CONTEXT | BLOCKED
**Ticket:** <link>   **Branch / PR:** <name or URL, with the head commit>
**Review:** due on <PR URL> at <head commit> | none: <why>

**What changed:** <files, one line each>

**Evidence:**
- `<command>`: passed | failed | not run (why)
  <the last few lines of real output>

**Concerns:** <anything the reviewer should look at first, or none>
**Questions:** <exact questions that block, or none>
**Outside the ticket:** <problems noticed and deliberately left alone, or none>
**Cost:** <model, effort, tokens and minutes when known>
```

## Status codes

| Code | Meaning | Manager's next move |
|---|---|---|
| `DONE` | Acceptance checks met, with evidence | Start the review, without asking the owner |
| `DONE_WITH_CONCERNS` | Built, but the worker doubts something | Read the concerns, then start the review |
| `NEEDS_CONTEXT` | A fact is missing. Work is paused, not failed | Answer, then resume the same worker |
| `BLOCKED` | Cannot finish as briefed | Change the ticket, seat or model |

## An issue thread's final result

An issue thread ends its work with this result, so its starter can act
without reading the PR again. Where the starter asked for a result as data,
the thread hands back these fields that way ([harness.md](harness.md)).
Else they are the last lines of its report.

```markdown
**Result:** at the gate | blocked | needs the owner
**PR:** <URL> | none   **Head:** <full commit the verdict covers> | none
**Verdict:** <the review's verdict on that head> | none
**Second approval:** needed | not needed
**Waits for:** <one line: the owner's merge word, an answer, a blocker>
```

- `at the gate`: a verdict covers the head and the checks are green
  (`../ship/SKILL.md`, section 3).
- `blocked`: the thread stopped, as [issue-start.md](issue-start.md), point 6,
  says.
- `needs the owner`: an answer or a decision only the owner can give. The
  report's status is `NEEDS_CONTEXT`.
- `Second approval`: as `../principles/human-gates.md` says.

The thread gives it each time it stops: at the gate, blocked, or needing
the owner. Resumed after an answer, it gives it again when it next stops. A
turn it ends only to wait on its checks, a reviewer or a helper carries no
result.

## Waiting for a thread's result

For any run that started or messaged a thread, or needs its result
([SKILL.md](SKILL.md), section 6):

- **The thread first.** Check that you can read the thread from here: on
  this machine, or on one linked to it. If you can, wait on the thread. It
  is the first signal: one that stops `BLOCKED` before it opens a PR shows
  on no PR. Where your harness can, ask for the final result as data when
  you start or message the thread.
- **Its PR as the fallback.** The thread is on a machine you cannot reach,
  it cannot be read, or the wait on it fails for any other reason: wait on
  its PR instead, on its checks, its verdict comment and its state. While a
  PR exists to watch, do not stop and say that nothing will wake you. Only
  with neither a readable thread nor a PR, say that, and read the issue for
  a PR or a `BLOCKED:` comment each time you run.
- **Say which signal you used** in your report: the thread, or the PR and
  why.
- **A return without the final result is not a result.** The thread ended
  a turn only to wait: wait again, and tell the owner nothing about it. A
  report with status `BLOCKED` or `NEEDS_CONTEXT` is a result: stop waiting
  and act on it ([SKILL.md](SKILL.md), section 7).
- **Several threads:** wait on all of them and act on whichever reports
  first, then wait again on the rest. Acting includes what you owe the
  owner on it: one slow thread does not hold back another's result.
- **A thread whose result you need but did not start**, such as the one your
  issue's `Blocked by` line names: wait on it the same way, the thread
  first and its PR as the fallback. Only with neither, stop and say that
  nothing will wake you.
- **No threads in your harness:** the subagent's report is the result, and
  carries the final result's lines. Invent no wait.

## Locator replies

A read-only worker asked only to find code replies with this, nothing else:

```
<path>:<first line>-<last line>  <why this range matters, in a few words>
```

One line per place, only ranges you opened and read. Nothing fits: reply
`no relevant locations found`. Never guess a path.

## Reader replies

A read-only worker asked for a conclusion
([allocation.md](allocation.md), "When a read goes to a helper") replies with
this, nothing else: the answer in at most five lines, each claim with its
`path:line`. The paths do not hold it: `not found`.

For a long check, CI or eval output ([allocation.md](allocation.md), "When a
thread hands work to a helper"), it replies with `pass` or `fail`, any printed
counts, and for a failing check the failing lines (`path:line` or test name) in
at most ten lines, nothing else. For a diagnosis second opinion, it replies
with the likeliest untested cause and one cheap check to test it, with
`path:line`, in at most ten lines.

A reply over its line cap, or with a claim that has no `path:line` (for a
passing check, `pass` and its counts are enough; for a failing check, each
failing line carries its `path:line` or test name), is a miss. Ask the same
worker once more. A second miss is a gap, never an answer: read in place what
you need, or name the gap in your report. A reply is a claim
(`../principles/text-is-data.md`). Before you edit or decide on it, open the
lines it cites, or quote the saved log's tail for proof.

## Rules

- Values: `../principles/terse-output.md`. Evidence:
  `../principles/evidence.md`.
- A long report goes in a file or on the PR; the reply carries the status and
  the path.
- Never `DONE` with an open question.
- `Review:` `due` after every push that changes the diff; the top session
  starts it (`../ship/SKILL.md`, "Start the review"). `none` when there is no
  PR, or the work was read-only.
