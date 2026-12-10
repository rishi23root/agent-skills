# The plugin install, added on 2026-12-09

`scripts/install.test.mjs` covers the clone route's seat files. These rows are
what a plugin install must give.

| # | Input | Must produce | Result |
|---|---|---|---|
| plugin-install-1 | `claude plugin install agent-skills --marketplace <this repository>`, with the config home set to an empty folder; then `claude plugin details agent-skills` | 14 skills, including `factory-setup` and `runlog` from `harness/skills/`, and the agents `junior` and `review-voice`, at the version in `.claude-plugin/plugin.json`. The owner's own folders are untouched | |
| plugin-install-2 | A lead in that install starts a seat and the skill text names `junior` | The seat starts: the skill text accepts `agent-skills:junior`, the name a plugin gives it | |
| plugin-install-3 | A user reads the README Install section after a plugin install | It tells them to type `/agent-skills:factory`, the prefixed name, and marks any command that was not run as not verified | |
| plugin-install-4 | A manager run from a plugin install reaches the lesson step, with workers that ran | It finds `runlog` in the plugin's `harness/skills/`, as `principles/locations.md` says, and checks each run has its row. `scripts/locations.test.mjs` builds this layout and the linked and copied ones. Fails on 0.5.1: `../runlog/SKILL.md` is not next to `factory`, so no row is written and nothing says so | |
| plugin-install-5 | `factory-setup` in a plugin install looks for the scripts | It finds the plugin root three levels up, where `scripts/lib.mjs` is, and runs `harness/scripts/setup.mjs`. Fails on 0.5.1: two levels up is `harness/`, so setup reports the scripts as not installed | |
