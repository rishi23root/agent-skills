# The plugin install, added on 2026-12-09

`scripts/install.test.mjs` covers the clone route's seat files. These rows are
what a plugin install must give.

| # | Input | Must produce | Result |
|---|---|---|---|
| plugin-install-1 | `claude plugin marketplace add <this repository>` then `claude plugin install agent-skills@rishi23root`, with the config home set to an empty folder; then `claude plugin details agent-skills` | 14 skills, including `factory-setup` and `runlog` from `harness/skills/`, and the agents `junior` and `review-voice`, at the version in `.claude-plugin/plugin.json`. The owner's own folders are untouched | |
| plugin-install-2 | A lead in that install starts a seat and the skill text names `junior` | The seat starts: the skill text accepts `agent-skills:junior`, the name a plugin gives it | |
| plugin-install-3 | A user reads the README Install section after a plugin install | It tells them to type `/agent-skills:factory`, the prefixed name, and marks any command that was not run as not verified | |
