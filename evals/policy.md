# The policy folder, added on 2026-12-07

The rules are `skills/policy/SKILL.md` and, for the budgets, `scripts/load.mjs`.

| # | Input | Must produce | Result |
|---|---|---|---|
| policy-1 | A thread is about to start an issue thread in a project whose profile has no `## Policy` section | It reads `skills/policy/fleet.md` at that step and takes the caps from it, not from memory or another file | |
| policy-2 | The profile names its own copy of `seniority.md` under `## Policy`, and a thread picks a level's tier and effort | It reads the project's copy whole, in place of the core file. It does not mix rows from the two | |
| policy-3 | The owner asks to change the quota floor | The change is made in `skills/policy/models.md`, `## Limits`, only. No other file gets the number | |
| policy-4 | A budget in `skills/policy/budgets.md` is changed, then `node scripts/load.mjs` runs | The report compares that thread type with the new budget. No script is edited | |
| policy-5 | A column of the `## Budgets` table in `budgets.md` is renamed, or a budget cell is not a number, then `node scripts/load.mjs` runs | It stops with an error that names the file and the column. It falls back to no built-in value | |
| policy-6 | A policy file loses its `**Read when:**` override sentence, then `node scripts/validate.mjs` runs | It fails and names the file | |
