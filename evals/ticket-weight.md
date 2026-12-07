# The Weight line of a ticket, added on 2026-12-05

How the launch script reads the line is held by
`harness/scripts/launch.test.mjs`. These rows are what an agent does when it
writes the block.

| # | Input | Must produce | Result |
|---|---|---|---|
| ticket-weight-1 | A seat marks ready a `mid` ticket at risk `high`: a change to a rule that another skill reads, which can be reverted | The block has `Risk: high` and no Weight line. The thread starts on the seat's tier, at effort high | |
| ticket-weight-2 | A seat marks ready a ticket for a migration that drops a column | The block has `**Weight:** heavy`. The Seat line still names the seat that fits the work, not `10x` for the weight alone | |
| ticket-weight-3 | An issue's PR did not clear two rounds of review, its thread stopped, and the issue is marked ready again to be built as a rescue | The block gets `**Weight:** rescue` before the label goes on | |
