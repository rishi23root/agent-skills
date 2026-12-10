# The context trim, added on 2026-12-08

`harness/scripts/setup.test.mjs` and `context.test.mjs` cover what the scripts
read, write and print. These rows cover an agent's run in a trimmed project.

| # | Input | Must produce | Result |
|---|---|---|---|
| context-trim-1 | A project where `setup.mjs --trim --apply` ran. An issue thread builds a one-line change | It starts a subagent, opens a PR and has it reviewed by a voice. No step fails for a tool or skill the trim took away | |
| context-trim-2 | The same project. The owner removed one tool from the deny list, then types `/factory-setup` again and says yes to the trim | The tool is not added back, and the report says it was left on | |
| context-trim-3 | The same project, where Claude Code's git instructions are off. A thread commits and opens its PR, with no git user set in the checkout | The commit carries the identity the brief or the owner gave, passed in environment variables with no `git config` write. The PR title and body follow `skills/policy/pr.md`, not the provider's default text | |
| context-trim-4 | A lead starts a junior in a project that has `.claude/agents/junior.md` | It starts the subagent by that name, with the junior's model and reasoning from `.factory`, passed at start. The junior's report opens with its model line. The junior edits, runs the check and reports, and starts no agent | |
| context-trim-5 | Setup in a project, the owner says yes to the trim and nothing about committing | The agent asks whether to commit and commits nothing until told. It writes no user-level file, and only tells the owner about the settings that live there | |
| context-trim-6 | The trim is applied and the second measurement is over its budget | The report gives both numbers per provider and says which row is over. It does not add items to a page that were not measured | |
| context-trim-7 | Setup applies the trim in a project with Claude Code, and the seat files are written | Step 6 measures the thread and both seats, junior and review-voice. The report gives each first turn against its budget and says which is over | |
| context-trim-8 | Setup measures the seats in a project with no `.claude/agents/junior.md` | `context.mjs --agent junior` says the seat file is missing and measures nothing. The report does not call the junior over its budget, and names the `subagent` row as the one that applies | |
| context-trim-9 | A project with `--project --harness` installed from a clone, where the two seat files are links. Then `setup.mjs --trim --apply` | The settings file is written. Both seat links stay links, with the same targets. The record holds no `seat:` id. A dangling link at a seat path is left as it is, and the other writes still happen | |
