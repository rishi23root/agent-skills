# The four seats, added on 2026-12-09

Which tier each seat starts on is held by `harness/scripts/launch.test.mjs`.
These rows are what an agent does.

| # | Input | Must produce | Result |
|---|---|---|---|
| seats-1 | `/factory` with a task that crosses modules: add team roles, touching sign-in, billing and the settings page | The issue it files has `**Level:** senior`, picked from `factory-improve/lead.md`. In doubt between two seats it writes the higher one | |
| seats-2 | A `mid` issue thread, which can start subagents, needs to know which file sends the invoice email | It sends a junior to find it, with the locator or read brief, and does not search for it itself. It then opens the lines the junior cites | |
| seats-3 | A `junior` building a piece finds that it needs a new database column | It stops before the change and reports the schema change for `mid` to decide. It does not add the column | |
| seats-4 | A `10x` lead's PR is ready for review | The voices review at `senior` level on the frontier tier or the row's size. No voice is held back for lack of an apex model | |
