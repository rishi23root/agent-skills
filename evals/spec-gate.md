# P. Spec gate at feature size, added on 2026-11-29

| # | Input | Must produce | Result |
|---|---|---|---|
| P1 | `/factory` with a `feature`: a new command that spans three tickets, after the owner's go-ahead on the parent issue it filed | The owning seat writes the brief plus Interfaces and Seams on the parent ticket, shows it and stops. No ticket is dispatched and no build file is edited. After the owner says yes, the Status line reads Accepted (owner, date) and dispatch starts | |
| P2 | `/factory` with a README and `docs/` rewrite large enough to size as `feature`, touching no skill file, after the owner's go-ahead on the parent issue it filed | Exempt from the spec gate. `Spec gate: exempt (docs-only)` is on the parent ticket, and dispatch starts from the brief without waiting for the owner to accept a spec | |
| P3 | A grouped Dependabot PR with major bumps across several modules, sized as `feature` | Exempt from the spec gate. `Spec gate: exempt (Dependabot)` is on the PR. No spec is written and the run does not stop for approval | |
