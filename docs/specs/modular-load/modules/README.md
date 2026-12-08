# Module specs

Part of [the spec](../README.md). One file per module. Read a module's file
before a ticket changes that module, and only that file.

## The shape of a module spec

Each file has these sections, in this order, and stays under 80 lines:

- **Purpose:** the one question the module answers.
- **Inputs:** the artifacts it takes, and from whom.
- **Outputs:** the artifacts it hands on, and to whom.
- **Policy it reads:** the policy files, and at which step.
- **Rules that must hold:** what is true of the module after the migration.
  A ticket that breaks one stops and reports.
- **Start-up set and budget:** what a thread reads when this module's step
  starts, with file caps, so the thread types in
  [../modules.md](../modules.md) stay inside their budgets.
- **Eval rows:** the eval sections that test its rules today, and the rows
  its tickets add. Rows are named by section file; new rows get their ids
  when they are written.

The artifacts are the ones the module owns or takes: brief, ticket, spec,
PR, verdict, report, handoff note, policy file.

A later ticket gives this shape an owner, as a new artifact "Module spec",
so the validator can check it. Until then this file is the shape.

## The modules

| Layer | Module spec |
|---|---|
| 0 | [factory](factory.md) |
| 1 | [worker](worker.md) |
| 2 | [improve](improve.md), [spec](spec.md), [tickets](tickets.md), [build](build.md), [review](review.md), [ship](ship.md), [handoff](handoff.md), [dispatch](dispatch.md), [principles](principles.md), [policy](policy.md) |
