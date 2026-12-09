# agent-skills

**[Explore the site](https://rishi23root.github.io/agent-skills/)** · [Skill graph](https://rishi23root.github.io/agent-skills/skill-graph.html)

A small set of agent skills that run a personal software factory: a task goes
in, in any wording, and a reviewed pull request comes out, waiting for your
word to merge. This repository holds the skills, their dependency graph, the
scripts that enforce the rules, and the research behind the design.

Status: **v0.1, not yet run on a real ticket.** The design rests on measured
findings and published practice, but the whole pipeline has yet to pass its
pilot. See [What is proven and what is not](#what-is-proven-and-what-is-not).

## The idea

You usually type one of two commands.

- **`/improve <task>`** is only the front door. It works out what you are
  asking, checks it against the project as it is today, writes a clear brief
  for the next agent, and stops.
- **`/factory <task>`** manages everything. It runs `improve`, files the work
  as issues on the tracker, each with its size, risk, level and open questions,
  and stops to ask for your go-ahead. Nothing is built before it. When you say
  "go ahead on #N", it starts one worker thread for that issue at the right level;
  that thread has the work reviewed by someone who did not write it and takes
  it to the merge gate. A trivial request is answered or done at once.
  `/factory #N` starts the thread for an issue you already approved.
- **`/worker #N`** (`/worker #12`) runs one approved issue in this session,
  at the level and mode named on the issue, to one PR that closes it.

Behind those is one **worker**, which you can also call directly. Its level
(`junior`, `mid`, `senior` or `10x`) sets what it decides alone, and its mode
(`build`, `plan` or `frame`) sets the kind of work. It loads the
**procedures** one at a time, only when a step needs them. `improve` is one of
them: the worker loads it when you hand it rough words. Whichever door you use, a PR's review starts by itself
once its checks settle, without asking you first.

```mermaid
flowchart LR
  T[Task, any wording] --> I[improve<br/>understand, ground, brief]
  I --> S{size and risk}
  S -- trivial --> H[done in the session]
  S -- larger --> F[issues filed<br/>wait for your go-ahead]
  F -- small --> J[worker: build]
  F -- feature or project --> M[worker: plan]
  F -- fog --> X[worker: frame] --> M
  M -. leaf tickets .-> J
  J --> R[review<br/>not the author]
  R -- send back, capped --> J
  R --> G[ship<br/>merge gate]
  G -. lesson .-> I
```

## The skills

| Layer | Skill | You type it | What it is |
|---|---|---|---|
| 0 Manager | `factory` | yes | Runs the whole loop and owns the ledger |
| 1 Worker | `worker` | yes | Builds, plans or frames one task at its level: junior, mid, senior or 10x |
| 2 Procedures | `improve` | yes | The front door. Rough words in, agent brief out. Stops |
| | `spec` | yes | The spec and its gate |
| | `tickets` | no | Vertical slices with file ownership |
| | `dispatch` | no | The orchestration layer: caps, placement, models, worker brief |
| | `build` | no | One ticket, failing check first, observed proof |
| | `review` | yes | Independent review on two axes, capped fix loop, and the council |
| | `ship` | yes | PR, checks, review start, merge gate |
| | `handoff` | yes | The note that lets a fresh session continue |
| | `principles` | no | Short rules that several skills share, one file each |
| | `policy` | no | The values the owner tunes, one file each |

You type seven skills. Their descriptions total 500 characters. The same seven
are listed to the model, so an agent can call one by name. The rest are read
by path only, so none is loaded until a step points at it.

### Cost at a glance

| You type | Reads at once | Upper bound if it loaded everything |
|---|---|---|
| `/improve` | about 2,300 tokens | about 2,300 |
| `/worker` | about 500, plus the procedures it uses | about 5,600 in build mode |
| `/factory` | about 1,600, plus one stage at a time | about 19,500 |

The table's figures are bytes divided by 4, not measurements. The standing
cost is measured: the ten skills listed then added about 285 tokens to every
Claude Code session (2026-11-29). `claude plugin details` reports an always-on cost
for all the skills, but it counts every description and ignores
`disable-model-invocation`. Run `/context` in a session for the real cost.

The full dependency graph is
[online](https://rishi23root.github.io/agent-skills/skill-graph.html), built
from `docs/skill-graph.html` on `main`. A table of which skill loads which is
built from the skills by `node scripts/validate.mjs --write`, into
`docs/skill-graph.md`. That file is not committed; CI builds it on every push
and shows it in the run's summary.

## Read next

| Document | What it answers |
|---|---|
| [docs/architecture.md](docs/architecture.md) | The layers, the tree and its subtrees, the rules, and where the contracts are |
| [The contracts between stages](docs/architecture.md#the-contracts-between-stages) | How to find the file that owns each format and rule: its `**Owns:**` line |
| [docs/decisions/](docs/decisions/README.md) | Why each rule is the way it is: one file per decision |
| [Skill graph](https://rishi23root.github.io/agent-skills/skill-graph.html) | Which skill loads which. The table form is `docs/skill-graph.md`, built by `node scripts/validate.mjs --write` and not committed |
| [docs/validation.md](docs/validation.md) | How review, proof and the merge gate work, and which parts are enforced by code |
| [docs/research/notes.md](docs/research/notes.md) | What was tried and measured here, and what Matt Pocock, Theo Browne and others publish, with what was taken from each |
| [evals/](evals/README.md) | The cases the skills must get right: one file per section |

## Install

One command per agent. Each one installs every skill and the scripts, and
updates itself when a new version is released.

**Claude Code** (2.1.275 or later):

```
claude plugin install agent-skills --marketplace rishi23root/agent-skills
```

**Codex:**

```
codex plugin marketplace add rishi23root/agent-skills
codex plugin add agent-skills@rishi23root
```

These install for your user, in every project. To try one project first, add
`--scope project` to the Claude Code command. Restart the agent session, then
type `/factory` or `/improve` followed by a task.

Requirements: Node 20 or later, git, and an authenticated GitHub CLI (`gh`).

## Install from a clone (for working on the skills)

Nothing here installs itself. Start with one test project, so the skills you
already use are not affected.

```
git clone https://github.com/rishi23root/agent-skills.git
cd agent-skills
node scripts/validate.mjs                       # check the skills and the graph
node scripts/install.mjs --project <project> --dry-run
node scripts/install.mjs --project <project>
```

`--project` links the skills into two folders, for every agent that opens
that project:

| Folder | Read by |
|---|---|
| `<project>/.claude/skills` | Claude Code (also Cursor, Copilot and OpenCode) |
| `<project>/.agents/skills` | Codex, Cursor, Antigravity, Gemini CLI, Copilot, OpenCode, Windsurf |

Restart the agent session in that project, then type `/improve` or `/factory`
followed by a task (`$factory` in Codex, `@factory` in OpenCode). To remove:

```
node scripts/install.mjs --project <project> --remove
```

To install into one folder only, name it: `--target <skills dir>`.

Two limits. "Read by path only" is a frontmatter flag
(`disable-model-invocation`) that Claude Code, Cursor, Copilot and OpenCode
honour; the seven listed skills leave it out. Codex, Antigravity, Gemini CLI and
Windsurf do not document it, so there the model may load any skill from its
description. And an agent that reads both folders (Cursor) may list each skill
twice.

Per-project settings (tracker, labels, test commands) go in the project as
`docs/agents/factory.md`; copy [templates/factory.md](templates/factory.md).
Your own rules for a reviewer to apply to every diff go in the project's
`checks/`, one plain-English rule per file; copy
[templates/checks](templates/checks).

## Scripts

| Script | What it does |
|---|---|
| `scripts/validate.mjs` | Checks every skill against the rules and fails on a broken graph. With `--write`, also writes `docs/skill-graph.md` to read; it is not committed. Runs in CI |
| `scripts/graph.mjs` | Builds `docs/skill-graph.html`, an interactive graph of the skills. [Published here](https://rishi23root.github.io/agent-skills/skill-graph.html) from `main` |
| `scripts/site.mjs` | Builds `docs/index.html`, the first page of the [site](https://rishi23root.github.io/agent-skills/), from `scripts/site.template.html` |
| `scripts/load.mjs` | Reports, for each thread type, the skill text it is sent to at start against its budget. With `--check`, fails when one is over. Runs in CI |
| `scripts/install.mjs` | Links or copies the skills into a skills folder you name. Refuses to overwrite anything it did not install |

The harness add-on's six scripts are under
[Harness add-on](#harness-add-on-optional).

## Harness add-on (optional)

The core is all a project needs. `harness/` holds what one owner's machine
and harness use on top. No core skill loads it, and the plugin ships it only
as files beside the core.

| Part | What it is |
|---|---|
| `harness/skills/factory-setup` | `/factory-setup`, the first-run interview: checks a machine and a project, asks for what it cannot detect, and writes only on a yes |
| `harness/skills/runlog` | One row per run, the lesson, and how a lesson becomes a change. `dispatch` and `factory` read it when it is installed next to them (their `optional` metadata) |
| `harness/scripts/launch.mjs` | Prints whether an issue may start its thread, and its level, work mode, tier, model, permission mode, base ref, thread title and first message. Starts nothing. The dispatcher template runs it |
| `harness/scripts/wait.mjs` | Waits, with no model, until a state label changes on the issues and PRs given, or one working label stands too long. Reads labels only. The orchestrator's one wait |
| `harness/scripts/gate.mjs` | Reads a PR's real state and checks the merge gate. Never merges. `ship` runs it when it is installed and checks by hand either way |
| `harness/scripts/runlog.mjs` | Adds, closes, summarises and audits run log rows, logs smoke tests, and prints which providers are down or limited. The log is append-only |
| `harness/scripts/review-pack.mjs` | Builds a review pack for one PR, for a reviewer in a sandbox: the diff, the PR body, the ticket, the patch id, worktrees of the head and the base, and each check's output on both. `--diff-only` builds the smaller one: the goal and the diff, the head alone. `--remove` deletes it |
| `harness/scripts/usage.mjs` | Reads Claude Code session records and prints token, context and time numbers for the run log. It prints no message text |
| `harness/scripts/setup.mjs` | The checks behind `/factory-setup`. Prints one table of `ok`, `missing` or `unknown`, with the fix for each line. The checks write nothing. `--move-state` moves an old `.factory/` folder to `.factory-state/`. `--draft-profile` prints a filled `docs/agents/factory.md` |
| `harness/templates/automation/` | Prompts for runs that start with nobody at the desk: PR review, daily triage, dispatcher |
| `harness/docs/` | The fleet notes, T3 Code settings, the per-machine model state, council quota and caps |
| `harness/evals/` | The add-on's cases: one file per section |

To install the add-on skills too, add `--harness`:
`node scripts/install.mjs --project <project> --harness`. `--remove` takes out
both. With the plugin, link them from the plugin's folder the same way, or
leave them out.

## What is proven and what is not

| Claim | Status |
|---|---|
| Fewer always-loaded skills cut context cost (25 live to 7, 4,539 to 2,039 description chars) | Measured, see findings |
| One thread per ticket raises total tokens | Reasoned, not yet measured |
| A workhorse model can follow `improve` and `factory` on five sample requests | Tried once on 2026-11-24, by hand. The record of that run was deleted in `gh-164` |
| Rules written only as prose are not followed reliably | Observed, and the reason for the scripts here |
| The skills are internally consistent (names, layers, links, sizes) | Checked by `validate.mjs` on every push |
| The run log, install and gate scripts work (the run log and gate are in the harness add-on) | Run log and install were exercised locally. The gate script was run once against a real, already merged PR and correctly reported the gate as not met. It has not yet passed a PR. Its approval check (patch id and catch-up merges) passes tests on fixture repositories |
| A reviewer from another provider catches more | Reported by others. Not measured here |
| Proof-by-run, project checks and the reflect loop change outcomes | **Not yet tested.** Scenarios F1 to F14 in `evals/proof-and-gates.md` |
| A claimed gain carries before and after numbers (`be-empirical.md`) | **Not yet tested.** Scenarios Z1 to Z4 in `evals/proof-and-gates.md` |
| A machine and a project have what a factory run needs | Checked by `harness/scripts/setup.mjs`, once it is run. Its tests run in CI against stub commands. The interview itself is **not yet tested**: scenarios J1 to J23 in `harness/evals/harness-sections.md` |
| The core runs with no harness add-on | Enforced in part: `validate.mjs` fails if a core skill references `harness/`. The run itself is **not yet tested**: scenarios S1 to S4 in `evals/planning-and-delegation.md` |
| The whole loop produces a good PR from a rough task | **Not yet tested.** The pilot is the next step |
| The sizing table sends tasks to the right level and mode | **Not yet tested.** See `evals/planning-and-delegation.md` |

## Credits

The core is written here, in its own words. The ideas come from people who
published theirs: Matt Pocock (`mattpocock/skills`), Theo Browne
(`t3dotgg/tstack`), Dietrich Gebert (`ponytail`), Julius Brussee (`caveman`),
Lauren Tan (`pstack`, in `cursor/plugins`), Jesse Vincent
(`obra/superpowers`) and Anthropic's engineering posts. The research
documents say which idea came from where. None of their repositories is
copied here.
