# Worker report format

**Owns:** Worker report and status code

Every worker ends with this report. The manager reads its status line and acts
on it. When the brief asked for a line naming the loaded skill, that line comes
first, above the status line. A helper replies as its brief says instead
([helper-start.md](helper-start.md), "The helper brief").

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
| `DONE` | Acceptance checks met, with evidence | Start the review, without asking the owner, unless a verdict covers the head (`../factory-ship/SKILL.md` says when a review is due) |
| `DONE_WITH_CONCERNS` | Built, but the worker doubts something | Read the concerns, then as `DONE` |
| `NEEDS_CONTEXT` | A fact is missing. Work is paused, not failed | Answer, then resume the same worker |
| `BLOCKED` | Cannot finish as briefed | Change the ticket, level or model |

An issue thread sends no status code: its starter reads its label
([start-thread.md](start-thread.md), section 5). Its `at-gate` comes after
its own review.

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
**Waits for:** <one line: the owner's merge word, the orchestrator's merge into <branch>, an answer, a blocker>
```

- `at the gate`: a verdict covers the head and the checks are green
  (`../factory-ship/SKILL.md` holds the merge gate).
- `blocked`: the thread stopped, as [blocked.md](blocked.md)
  says.
- `needs the owner`: an answer or a decision only the owner can give. The
  report's status is `NEEDS_CONTEXT`.
- The labels go with the result, set before it ([signals.md](signals.md)
  says how: read it before you set one). The issue: `at-gate` at the gate,
  `blocked` on `blocked`, `ready-for-human` on `needs the owner`. The PR:
  `at-gate` at the gate, and `needs-owner` on `needs the owner`, or on
  `blocked` only when it waits for the owner's word
  (`../tickets/pr-labels.md`).
- `Second approval`: as `../principles/human-gates.md` says.

The thread gives it each time it stops: at the gate, blocked, or needing
the owner. Resumed after an answer, it gives it again when it next stops. A
turn it ends only to wait on its checks, a reviewer or a helper carries no
result.

## The message to your starter

One line, sent after the label ([signals.md](signals.md) says where it can be
sent: read it before you send):

```
<done | blocked | needs a decision>: #<issue>, PR <URL | none>, label <state>. Waits for <what, from whom | nothing>.
```

## Rules

- Values: `../principles/terse-output.md`. Evidence:
  `../principles/evidence.md`.
- A long report goes in a file or on the PR; the reply carries the status and
  the path.
- Never `DONE` with an open question.
- `Review:` `due` after every push that changes the diff; the top session
  starts it (`../factory-ship/SKILL.md` says when). `none` when there is no
  PR, or the work was read-only.
