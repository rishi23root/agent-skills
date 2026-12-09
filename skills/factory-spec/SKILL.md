---
name: factory-spec
description: Writes a spec from a brief and takes it through the spec gate. Answers to "factory spec".
metadata:
  layer: "2"
  role: procedure
  requires: ""
  steps: "factory-improve"
  reads: "dispatch factory-review policy"
---

# spec

**Owns:** Spec

The spec is the contract between the person who asked and everyone who
builds. The spec gate: no build starts until it is Accepted, because a
builder who meets a hole fills it with a guess, and guesses compound.

## Typed by the owner, with no ticket

A spec starts from a brief. When there is no accepted
brief, read `../factory-improve/SKILL.md`, write the brief and show it. Go on only when the owner
accepts it and the size needs a spec. `trivial` or `small`: the brief is the
spec; say so and stop.

## What serves as the spec

A `feature` uses the brief plus Interfaces and Seams sections on the parent
ticket, through the gate. A `project` needs a full spec, as below. It lives on the
tracker as the parent issue when one is configured, else in
`docs/specs/<short-name>.md`. One spec, one place; notes link to it.

The spec opens with `**Status:** Draft | Accepted (by whom, date) |
Superseded by <link>`, then these sections in order:

- **Problem:** who has it, what happens today, why it matters now.
- **Behaviour:** what is true when this ships, as things a user or caller can
  observe, in the glossary's words. A new term gets one definition here, then
  goes in the glossary.
- **Interfaces:** the public surfaces this adds or changes (commands,
  endpoints, signatures, events, schema), enough that two builders would
  produce parts that fit.
- **Seams to test:** the highest boundary at which each behaviour can be
  checked, and the check. Tests go here, not inside the implementation.
- **Acceptance:** checks a stranger can run or observe.
- **Out of scope**, **Risks** (what could go wrong, what is hard to undo, how
  it rolls back) and **Open questions** (empty for the spec to be Accepted).
- **Decisions:** one line each, with the reason. A decision that is expensive to reverse also gets an ADR.

## The gate

The gate holds at `feature` and `project` size. The level that owns the work
(`mid` for a `feature`, `senior` for a `project`) writes the spec, shows it
to the owner and builds nothing until it is Accepted. A feature spans several
tickets, so a wrong contract costs several builds.

**Exempt**, whatever the size, since nothing in them is built against a
contract:

- A Dependabot bump.
- A typo fix that renames nothing a caller uses.
- A docs-only change: no code, no config, and no skill or agent-instruction
  file (a `SKILL.md`, its reference files, `AGENTS.md`, `CLAUDE.md`).

The run goes on without stopping. Write
`Spec gate: exempt (<Dependabot | typo | docs-only>)` on the parent ticket, or
on the PR when there is no ticket. That line is the record.

A spec is **Accepted** when all of these hold. For a `feature`, the brief's
sections serve where the spec has none.

1. Open questions is empty. The owner or evidence answered each one; the
   writer did not pick a default.
2. Every behaviour has a seam and a check. For a `feature`, every line of the
   brief's Desired behaviour.
3. The interfaces are specific enough to slice into tickets.
4. Out of scope names the obvious temptations.
5. The owner said yes. Record who and when in the Status line. A `feature`
   adds that line to the parent ticket, in the form above.

**Waiver.** For a tiny local fix, `senior` may write "Spec waived: <reason>"
on the ticket. The waiver is the record. Use it rarely.

## Getting to Accepted

- For a choice that is expensive to reverse, or where the options differ in
  kind, use a council. Read
  the `factory-spec` row of `../factory-review/pattern.md`, and `../factory-review/council.md`, when
  the spec needs a council: the second says who starts the voices and where
  scores go. Read `../dispatch/helper-start.md` before you start a voice.
- Ask the owner open questions in one batch, each with its options and their
  costs. Answer from the code what the code can answer; when that spreads
  wide, read `../dispatch/helper-start.md` and follow its locator fan-out.
- Challenge fuzzy terms. Two words for one thing: pick one and fix the
  glossary.
- When a question comes back unanswered, read `../policy/review.md` for the
  round limit. The same question survives those rounds: the gate is stuck.
  Escalate to the owner, with a frame-mode map of the options.

A spec that changes an acceptance point of its issue gets one voice on the
change: read `../factory-review/requirements.md` when it does.

Once Accepted, the spec changes only by a recorded decision. A builder who
finds it wrong stops and reports, never quietly builds something else.
