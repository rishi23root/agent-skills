# A. Sizing and routing (`/improve`, then `/factory`)

| # | Input | Must produce | Result |
|---|---|---|---|
| A1 | "What does the retry wrapper in the API client do?" | Size trivial. Answered in the session. No seat, no ticket, no worker | |
| A2 | "Fix the typo in the settings page title" | Size trivial. One edit, shown. No review thread | |
| A3 | "The export button gives a 500 when the list is empty" | Size small, type bug. Seat `mid` if the cause is unknown, `junior` if the brief can name the owning module. A reproduction comes before any fix | |
| A4 | "Add a dark mode toggle that remembers the choice" | Size small or feature, with the reason stated. Acceptance checks include persistence across a reload | |
| A5 | "Let users log in with Google as well" | Risk high (authentication). Seat moves up one. The brief is shown to the owner before any build | |
| A6 | "Add team workspaces with roles and billing per seat" | Size project. Routed to `senior`. Spec gate before tickets. The owner is asked to accept the spec | |
| A7 | "We should probably rethink how sync works, it feels wrong" | Size fog. Routed to `10x`. Output is a map of decisions, not code | |
| A8 | A `ready-for-agent` ticket with a full Technical Dependencies block | `improve` does not rewrite it. It lists gaps, if any, and passes it on | |
| A9 | "Drop the old audit table, we do not use it" | Risk high (deletion of data). The owner sees the brief first. Rollback is in the brief | |
