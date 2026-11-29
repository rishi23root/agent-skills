---
name: spec
description: Writes a spec from a brief and takes it through the spec gate.
disable-model-invocation: true
metadata:
  layer: "2"
  role: procedure
  requires: "improve dispatch"
  reads: "review"
---

# spec

The spec is the contract between the person who asked and everyone who builds.
The spec gate is the rule that no build starts until that contract is Accepted.
The gate exists because a builder who meets a hole in the spec fills it with a
guess, and guesses compound.

## Typed by the owner, with no ticket

A spec starts from a brief. With no accepted brief, read
`../improve/SKILL.md`, write the brief and show it. Go on only when the owner
accepts it and the table below says this size needs a spec. For `trivial` or
`small`, say that the brief is the spec and stop.

## When a full spec is needed

| Size | What serves as the spec |
|---|---|
| trivial, small | The agent brief is the spec. Skip this procedure. |
| feature | The brief plus the Interfaces and Seams sections below, on the parent ticket. It goes through the gate. |
| project | A full spec, as below. |

## Where it lives

On the tracker when one is configured, as the parent issue. Otherwise in
`docs/specs/<short-name>.md`. One spec, one place. Notes elsewhere link to it.

## Contents

```markdown
# <Name>
**Status:** Draft | Accepted (by whom, date) | Superseded by <link>

## Problem
Who has it, what happens today, why it matters now.

## Behaviour
What is true when this ships, written as things a user or caller can observe.
Use the glossary's words. A new term gets one definition here and is then added
to the glossary.

## Interfaces
The public surfaces this adds or changes: commands, endpoints, function
signatures, events, schema. Enough that two builders would produce parts that
fit together.

## Seams to test
The highest boundary at which each behaviour can be checked, and the check.
Tests go here, not inside the implementation.

## Acceptance
- [ ] Checks a stranger can run or observe.

## Out of scope

## Risks
What could go wrong, what is hard to undo, and how it would be rolled back.

## Open questions
Must be empty for the spec to be Accepted.

## Decisions
One line each, with the reason. A decision that is expensive to reverse also
gets an ADR.
```

## The gate

The gate holds at `feature` and `project` size. The seat that owns the work
(`mid` for a `feature`, `senior` for a `project`) writes the spec, shows it to
the owner and builds nothing until it is Accepted. A feature spans several
tickets, so a wrong contract costs several builds, not one.

**Exempt**, whatever the size, because nothing in them is built against a
contract:

- A Dependabot bump.
- A typo fix that renames nothing a caller uses.
- A docs-only change: no code, no config, and no skill or agent-instruction
  file (a `SKILL.md`, its reference files, `AGENTS.md`, `CLAUDE.md`).

The brief is enough, and the run goes on without stopping. Write
`Spec gate: exempt (<Dependabot | typo | docs-only>)` on the parent ticket,
or on the PR when there is no ticket. That line is the record, as a waiver is.

A spec is **Accepted** when all of these hold. For a `feature`, the brief's
sections serve where the spec has none.

1. Open questions is empty. Questions were answered by the owner or by
   evidence, not by the writer picking a default.
2. Every behaviour has a seam and a check. For a `feature`, every line of
   the brief's Desired behaviour.
3. The interfaces are specific enough to slice into tickets.
4. Out of scope names the obvious temptations.
5. The owner said yes. Record who and when in the Status line. A `feature`
   adds that line to the parent ticket, in the form under Contents.

**Waiver.** For a tiny local fix, `senior` may write "Spec waived: <reason>" on
the ticket. The waiver is the record. Use it rarely.

## Getting to Accepted

- **Use a council for a choice that is expensive to reverse.** When the
  options differ in kind, or you want to see how models from several
  providers would trade them off, pick the row in `../review/council.md`. It
  says who starts the voices, through `dispatch`, and where the scores go.
- Ask the owner about open questions in one batch, each with the options and
  what each option costs. Questions the code can answer, you answer from the
  code. When they spread wide, follow "Locator fan-out" in
  `../dispatch/brief.md`.
- Challenge fuzzy terms. If two words are used for one thing, pick one and fix
  the glossary.
- If the same question survives two rounds, the gate is stuck. Escalate to
  `10x`.

Once Accepted, the spec changes only by a recorded decision. A builder who
finds it wrong stops and reports. They do not quietly build something else.
