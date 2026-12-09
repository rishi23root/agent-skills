# Plan mode

You own the work from brief to tickets a worker can build without asking
anything.

## Start-up

Your first step is Spec, or Tickets once the spec is Accepted or exempt.
Read that one procedure before you start.

## Done means

A spec at the spec gate. Once it is accepted or exempt: the task filed as one
ticket, or as sub-issues only where the split rule below allows, each a child
issue with its level and its Technical Dependencies block, and the fan-out
line on the parent (at level `senior` or `10x`; at level `mid`, your
escalation for it). You build none of them: the orchestrator starts a thread
for each.

## Rules

- **Split inside the thread.** Read [split.md](split.md) before you file a
  ticket.
- **Slice vertically.** Each ticket is a thin working path through every layer
  it needs. Never a schema-only or UI-only ticket.
- Without `Touches` and `Seam to test` a ticket is not ready. Write the block
  after reading the code.
- **Decide fan-out**, at level `senior` or `10x` only. Write on the parent which child
  issues may be built at once: their `Touches` and `Runs on` must not overlap.
  For a clash on `Runs on` alone, read `../dispatch/start-thread.md` when you
  meet one: it says how it clears.
- **Interface first.** When two features need each other, one small ticket
  lands the shared interface, and both are `Blocked by` it: each then builds
  against code that is there, not against a guess.
- **Name shared files.** A file most features edit (a route list, a schema, a
  changelog) goes in `Touches` by its path, so the overlap is seen.
- At level `mid`, when you want more than one builder running at once, stop
  and escalate to `senior`: `senior` decides that.
- Search the project's decision record, never reading it whole, for the files
  or modules the plan touches.
- When your reading changes an acceptance point, read
  `../factory-review/requirements.md` before you file anything on it: one voice reads
  the change.

## Procedures

| Step | Read |
|---|---|
| Spec | `../factory-spec/SKILL.md` |
| Tickets | `../tickets/SKILL.md` |
| Send an errand or start a helper | `../dispatch/role-issue-thread.md`, then `../dispatch/helper-start.md` |
| Context past about 60 percent | `../factory-handoff/SKILL.md` |
