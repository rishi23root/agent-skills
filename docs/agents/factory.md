# Factory profile

## Project

- **Name:** agent-skills
- **One line:** agent skills that run a personal software factory, the scripts that check them, and the research behind them; used by the owner through Claude Code, Codex and T3 Code
- **Default branch:** main

## Where things are

- **Spec:** `docs/architecture.md` (layers, design rules) and the `**Owns:**` line in each owner file (`grep -rn '^\*\*Owns:' skills harness`; the rest are listed in its section "The contracts between stages")
- **Glossary:** none
- **Decision records:** `docs/decisions/`, one file per decision, named as its `README.md` says
- **Notes outside the repo:** none
- **Docs paths:** `README.md`, `docs/architecture.md`, `docs/validation.md`, `harness/docs/fleet.md`
- **Checks folder:** none

## Tracker

- **Kind:** GitHub issues (`rishi23root/agent-skills`)
- **Labels**, if they differ from the defaults:

| Default | Used here |
|---|---|
| `needs-triage` | `needs-triage` |
| `needs-info` | `needs-info` |
| `needs-owner` | `needs-owner` |
| `ready-for-agent` | `ready-for-agent` |
| `in-progress` | `in-progress` |
| `ready-for-human` | `ready-for-human` |
| `wontfix` | `wontfix` |
| `under-review` | `under-review` |
| `changes-asked` | `changes-asked` |
| `at-gate` | `at-gate` |

What each means and who may set it: `skills/tickets/SKILL.md`, "States" for
issues and "PR labels" for PRs.

## Commands

| Purpose | Command |
|---|---|
| Install | none: no dependencies, Node 22 only |
| Type check | none |
| Lint | `node scripts/validate.mjs` |
| Unit tests | `node --test harness/scripts/*.test.mjs scripts/*.test.mjs` |
| One test file | `node --test <file>` |
| Full suite | `node scripts/validate.mjs && node --test harness/scripts/*.test.mjs scripts/*.test.mjs` |
| Run the app | none: open `docs/index.html` or `docs/skill-graph.html` in a browser |
| Run the app on another port | none |
| Build | `node scripts/validate.mjs --write` (writes `docs/skill-graph.md` to read; it is ignored by git, never commit it) |

The commands come from `AGENTS.md` and `.github/workflows/validate.yml`.
`AGENTS.md`, "After you change a skill", says when to run `scripts/graph.mjs`
and `scripts/site.mjs`, which write the graph and site pages.

## Rules for this repository

- **Never touch:** the generated files by hand (`docs/skill-graph.html`, `docs/index.html`); `skills/*/local.md`, `harness/skills/*/local.md` and `docs/skill-graph.md`, which are not in git; any user-level skills folder
- **High risk here:** `skills/factory-review/`, `skills/factory-ship/` and `harness/scripts/gate.mjs` (the merge gate); `scripts/validate.mjs`; `.github/workflows/`; `.claude-plugin/plugin.json`
- **Merge method:** merge
- **Early reviews:** while issue #254 is open, a PR whose review took the `early` row (`skills/policy/review.md`) adds its numbers there, as that issue says
- **Release note:** raise `version` in `.claude-plugin/plugin.json`; installed plugin copies update only when it changes. A merge to `main` also republishes the site from `docs/`

## Fleet

- **Mode:** steady
- **Families:** manager Claude, builders on Antigravity for now (the owner's word, 2026-12-01; models and the peer per tier: `harness/docs/models.md`, "Model for an issue thread"), reviewers from another provider than the builder's, chosen as `skills/dispatch/choose-model.md` says. The families are peers
- **Machines that may run workers:** the owner's machine
- **Ports and local databases:** none
- **Council models**, if a council is used: not set
