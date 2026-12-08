# Context trim: Codex

What `setup.mjs --trim` turns off for a Codex session in a project. Remove a
line from a project's file to keep it: setup does not add it back.

## Project file

File: `.codex/config.toml`

```toml
web_search = "disabled"

[skills.bundled]
enabled = false

[apps._default]
enabled = false

[plugins._default]
enabled = false
```

Documented keys
([config reference](https://developers.openai.com/codex/config-reference)).
Codex reads the project file only when the project folder is trusted. Setup
does not trust a folder for you.

## Only the owner

Trusting the project folder, in Codex itself.

## Must stay on

- The shell, and the subagent tools: a thread starts helpers.
- Plugins stay off only where the factory's skills are not installed as a
  Codex plugin. Setup leaves the `plugins._default` lines out, and says why,
  when `codex plugin list` shows the factory's plugin on or gives no clear
  answer. Where those lines are already in the file and the plugin is on,
  remove them by hand.

## Seats

No known way. Checked 8 Dec 2026, Codex CLI 0.174.0: Codex documents
definition files in `.codex/agents/`
([subagents](https://developers.openai.com/codex/subagents)), but a subagent
asked for by that name took neither the file's instructions nor its reasoning,
and still had the tools that start agents. Setup writes no seat file for
Codex. Start its junior and its voice as before.

## Measured

8 Dec 2026, Codex CLI 0.174.0, smallest model, one-line prompt, empty folder,
each switch passed for one run with `harness/scripts/context.mjs`:

| Run | Input tokens |
|---|---|
| Nothing turned off | 14,490 |
| The whole list | 12,101 |

Saved by one item alone, from 14,382 (`--attribute`): `web_search` 2,329,
`plugins._default.enabled` 478, `skills.bundled.enabled` 395,
`apps._default.enabled` 239. This repository's file, in its trusted folder,
took the first turn from 14,485 to 11,044 (the same day).

A folder Codex does not trust ignores the file, so the first turn does not
change there.
