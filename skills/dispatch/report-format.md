# Worker report format

Every worker ends with this report. The manager reads the first line and acts
on it.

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

## Locator replies

A read-only worker asked only to find code replies with this, nothing else:

```
<path>:<first line>-<last line>  <why this range matters, in a few words>
```

One line per place, only ranges you opened and read. Nothing fits: reply
`no relevant locations found`. Never guess a path.

## Rules

- Values follow `../principles/terse-output.md`: fragments and bullets, no
  filler. Status codes, paths and quoted output stay verbatim.
- Evidence follows `../principles/evidence.md`: quote output you saw, never
  "tests pass"; a check not run is `not run`, with why.
- A long report goes in a file or on the PR. The reply carries the status and
  the path.
- Never `DONE` with an open question.
- `Review:`: a worker never starts the review of its own PR. After every push
  that changes the diff, it writes `due` with the PR and head commit, and the
  top session starts it (`../ship/SKILL.md`, "Start the review", owns this).
  `none` when there is no PR, or the work was read-only.
