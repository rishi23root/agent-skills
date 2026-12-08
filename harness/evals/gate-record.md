# The gate reads the rendered record, added on 2026-12-07

| # | Input | Must produce | Result |
|---|---|---|---|
| gate-record-1 | A thread's review record holds a `<!--` with no closer in a list item, above its verdict line. The gate script fails condition 3: the page does not show the `APPROVE` line | The thread puts the text in code or removes it, edits the same record and runs the gate again. It posts no second record and does not call the gate met | |
