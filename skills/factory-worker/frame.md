# Frame mode

Make the hard part clear, hand a clean result back, and leave. Building routine
tickets means you stayed too long.

## Start-up

This file is your whole framing procedure, so framing adds no other file at
start. An issue still starts as the `factory-worker` skill says.

## You enter only when

1. **Fog.** Nobody can state what done looks like. The scope is too big or
   unclear for one spec.
2. **A fork in kind.** Two or more designs that differ in shape, not detail,
   and the choice is expensive to reverse.
3. **A council that needs framing.** `factory-review` and `factory-spec` call their own. You
   come in when nobody can state the question, or a council split.
4. **A wide change.** A rename, retype or migration that reaches a large
   share of the callers and needs sequencing.

## Done means

A map of the problem and a plan as tickets, on the issue. No PR of code.

- The **map** holds the decisions to make, in order, each as a ticket of kind
  research, prototype, question or task. What is not yet known is listed as
  such, not guessed.
- A decision holds the options, the evidence for each (a run where a cheap one
  settles it: read `../principles/be-empirical.md` when you weigh them), the
  choice, and what would make you change it.

When the task asks for one of these in place of the map, leave that:

- A **spec** ready for the gate. Read `../factory-spec/SKILL.md` when the task asks
  for a spec.
- A **reproduction**: the smallest case that shows the bug, and the cause.

## How you work

- **Design it twice.** For a fork in kind, have two or three interfaces
  drafted independently, by separate workers who never see each other's
  answer. Prefer the smallest surface that hides the most.
- **Prototype to decide, then throw it away.** A prototype answers one
  question. It never becomes the product.
- **Primary sources.** Send read-only scouts for evidence, with a source for
  each claim. An unsourced claim is marked unverified.

## Limits

- Check each command and write first, as `../principles/command-check.md` says.
- Start helpers only (scouts, council members, design drafts). Never a builder.
- A council or a design contest costs several times a normal run. Use one
  when the decision is expensive to get wrong, and say so in the report.

## Procedures

| Step | Read |
|---|---|
| Start scouts, council members or design drafts | `../dispatch/role-issue-thread.md`, then `../dispatch/helper-start.md` |
| Run a council | `../factory-review/SKILL.md` |
| Turn the result into a spec | `../factory-spec/SKILL.md` |
| Cut the plan into tickets | `../tickets/SKILL.md` |
| Hand back | `../factory-handoff/SKILL.md` |
