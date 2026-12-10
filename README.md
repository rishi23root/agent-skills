# agent-skills

**[Explore the site](https://rishi23root.github.io/agent-skills/)** · [Skill graph](https://rishi23root.github.io/agent-skills/skill-graph.html)

A small set of agent skills that run a personal software factory: a task goes
in, in any wording, and a reviewed pull request comes out, waiting for your
word to merge. This repository holds the skills, their dependency graph, the
scripts that enforce the rules, and the research behind the design.

Status: **0.5.0.** It has run on real tickets, and three runs were
measured (issue #361). The design rests on measured findings and published
practice, but nothing yet compares it like for like with another way of
working. See [What is proven and what is not](#what-is-proven-and-what-is-not).

## The idea

You usually type one of two commands.

- **`/factory-improve <task>`** is only the front door. It works out what you are
  asking, checks it against the project as it is today, writes a clear brief
  for the next agent, and stops.
- **`/factory <task>`** manages everything. It runs `factory-improve`, files the work
  as issues on the tracker, each with its size, risk, level and open questions,
  and stops to ask for your go-ahead. Nothing is built before it. When you say
  "go ahead on #N", it starts one worker thread for that issue at the right level;
  that thread has the work reviewed by someone who did not write it and takes
  it to the merge gate. A trivial request is answered or done at once.
  `/factory #N` starts the thread for an issue you already approved.
- **`/factory-worker #N`** (`/factory-worker #12`) runs one approved issue in this session,
  at the level and mode named on the issue, to one PR that closes it.

Behind those is one **worker**, which you can also call directly. Its level
(`junior`, `mid`, `senior` or `10x`) sets what it decides alone, and its mode
(`build`, `plan` or `frame`) sets the kind of work. It loads the
**procedures** one at a time, only when a step needs them. `factory-improve` is one of
them: the worker loads it when you hand it rough words. Whichever door you use, a PR's review starts by itself
once its checks settle, without asking you first.

```mermaid
flowchart LR
  T[Task, any wording] --> I[factory-improve<br/>understand, ground, brief]
  I --> S{size and risk}
  S -- trivial --> H[done in the session]
  S -- larger --> F[issues filed<br/>wait for your go-ahead]
  F -- small --> J[factory-worker: build]
  F -- feature or project --> M[factory-worker: plan]
  F -- fog --> X[factory-worker: frame] --> M
  M -. leaf tickets .-> J
  J --> R[factory-review<br/>not the author]
  R -- send back, capped --> J
  R --> G[factory-ship<br/>merge gate]
  G -. lesson .-> I
```

## The skills

| Layer | Skill | How it is called | What it is |
|---|---|---|---|
| 0 Manager | `factory` | typed `/factory`; phrase "factory orchestration" | Runs the whole loop and owns the ledger |
| 1 Worker | `factory-worker` | typed `/factory-worker`; phrases "factory junior", "factory mid", "factory senior", "factory 10x" | Builds, plans or frames one task at its level |
| 2 Procedures | `factory-improve` | typed `/factory-improve`; phrase "factory improve" | The front door. Rough words in, agent brief out. Stops |
| | `factory-review` | typed `/factory-review`; phrase "factory review" | Independent review on two axes, capped fix loop, and the council |
| | `factory-spec` | typed `/factory-spec`; phrase "factory spec" | The spec and its gate |
| | `factory-ship` | typed `/factory-ship`; phrase "factory ship" | PR, checks, review start, merge gate |
| | `factory-handoff` | typed `/factory-handoff`; phrase "factory handoff" | The note that lets a fresh session continue |
| | `tickets` | loaded by another skill | Vertical slices with file ownership |
| | `dispatch` | loaded by another skill | The orchestration layer: caps, placement, models, worker brief |
| | `build` | loaded by another skill | One ticket, failing check first, observed proof |
| | `principles` | loaded by another skill | Short rules that several skills share, one file each |
| | `policy` | loaded by another skill | The values the owner tunes, one file each |
| Harness add-on | `factory-setup` | typed `/factory-setup`; not listed to the model | The first-run interview |
| | `runlog` | loaded by `dispatch` and `factory` when installed | The run log and how a lesson becomes a change |

Seven core skills are typed, and the same seven are listed to the model, so an
agent can call one by name (the `MODEL_INVOKED` list in `scripts/validate.mjs`).
With the harness add-on's `factory-setup`, which is typed and not listed, eight
skills are typed. Their descriptions total 736 characters, as
`node scripts/validate.mjs` prints ("12 core skills, 2 harness skills, 736
description chars for typed skills"). The seven listed ones alone total 667.
The other five core skills are read by path only, so none is loaded until a
step points at it. A brief names a skill by its phrase, never by a file path
(the table under "Naming a skill" in `skills/dispatch/helper-start.md`).

### Cost at a glance

What `node scripts/load.mjs` prints on 0.5.0: the skill text each thread type
is sent to at start, against its budget. It is an upper bound on what the
skill text sends a thread to, not one run's reads.

| Thread type | Start-up skill text | Files |
|---|---|---|
| review voice | 4,004 tokens | 5 |
| orchestrator | 9,070 tokens | 11 |
| worker build | 5,048 tokens | 10 |
| worker plan | 6,027 tokens | 8 |
| worker frame | 3,732 tokens | 6 |
| worker typed | 6,728 tokens | 10 |

The first turn of a session is mostly the harness, not the skills. Median
first turn of a top-level Claude thread: about 46K before the tool deny list
(#79; n=130), about 30K after it (n=177), and about 24–25K after the
2026-12-08 trims (n=21: Opus 24,185, n=9; Sonnet 24,899, n=12). Subagents:
about 23K (n=420), then about 16K (n=47). Start-up text is about 5% of a builder's tokens: in the one median
builder measured, the PR, review and report phase took 59%. Source for all of
these: the token report on issue #361 (three runs, one task for the builder
case).

The standing cost of the listed skills was measured once: the ten skills
listed then added about 285 tokens to every Claude Code session (2026-11-29).
`claude plugin details` reports an always-on cost for all the skills, but it
counts every description and ignores `disable-model-invocation`. Run
`/context` in a session for the real cost.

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

**Claude Code** (2.1.275 or later). Run in a shell, not inside a session:

```
claude plugin install agent-skills --marketplace rishi23root/agent-skills
```

Add `--scope project` to try it in one project first.
It installs all 14 skills and two seat files (`junior`, `review-voice`). A
plugin prefixes every name with `agent-skills:`: restart the session, then
type `/agent-skills:factory` or `/agent-skills:factory-improve` followed by a
task. A new version arrives with `claude plugin update agent-skills@rishi23root`
(restart to apply); it is picked up only when `version` in
`.claude-plugin/plugin.json` is raised.

**Codex:**

```
codex plugin marketplace add rishi23root/agent-skills
codex plugin add agent-skills@rishi23root
```

Tested: the plugin installs and Codex lists the 14 skills, named
`agent-skills:<skill>`. Not verified: running a task from it. Codex has no
seat files here. Update with `codex plugin marketplace upgrade` (not verified).

**Antigravity, Cursor and others** have no plugin route: use the clone route
below.

Requirements: Node 20 or later, git, and an authenticated GitHub CLI (`gh`).

## Install from a clone (for working on the skills)

Nothing here installs itself. Start with one test project, so the skills you
already use are not affected.

```
git clone https://github.com/rishi23root/agent-skills.git
cd agent-skills
node scripts/validate.mjs                       # check the skills and the graph
node scripts/install.mjs --project <project> --harness --dry-run
node scripts/install.mjs --project <project> --harness
```

`--project` links the skills into two folders, for every agent that opens
that project, and links the two seat files into `<project>/.claude/agents`
(Claude Code reads them only there):

| Folder | Read by |
|---|---|
| `<project>/.claude/skills` | Claude Code (also Cursor, Copilot and OpenCode) |
| `<project>/.agents/skills` | Codex, Cursor, Antigravity, Gemini CLI, Copilot, OpenCode, Windsurf |

Restart the agent session in that project, then type `/factory-improve` or `/factory`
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
and harness use on top. No core skill loads it, and the plugin ships its two
add-on skills (`factory-setup`, `runlog`) with the core.

| Part | What it is |
|---|---|
| `harness/skills/factory-setup` | `/factory-setup`, the first-run interview: checks a machine and a project, asks for what it cannot detect, and writes only on a yes |
| `harness/skills/runlog` | One row per run, the lesson, and how a lesson becomes a change. `dispatch` and `factory` read it when it is installed next to them (their `optional` metadata) |
| `harness/scripts/launch.mjs` | Prints whether an issue may start its thread, and its level, work mode, tier, model, permission mode, base ref, thread title and first message. Starts nothing. The dispatcher template runs it |
| `harness/scripts/wait.mjs` | Waits, with no model, until a state label changes on the issues and PRs given, or one working label stands too long. Reads labels only. The orchestrator's one wait |
| `harness/scripts/gate.mjs` | Reads a PR's real state and checks the merge gate. Never merges. `factory-ship` runs it when it is installed and checks by hand either way |
| `harness/scripts/runlog.mjs` | Adds, closes, summarises and audits run log rows, logs smoke tests, and prints which providers are down or limited. The log is append-only |
| `harness/scripts/review-pack.mjs` | Builds a review pack for one PR, for a reviewer in a sandbox: the diff, the PR body, the ticket, the patch id, worktrees of the head and the base, and each check's output on both. `--diff-only` builds the smaller one: the goal and the diff, the head alone. `--remove` deletes it |
| `harness/scripts/usage.mjs` | Reads Claude Code session records and prints token, context and time numbers for the run log. It prints no message text |
| `harness/scripts/setup.mjs` | The checks behind `/factory-setup`. Prints one table of `ok`, `missing` or `unknown`, with the fix for each line. The checks write nothing. `--move-state` moves an old `.factory/` folder to `.factory-state/`. `--draft-profile` prints a filled `docs/agents/factory.md` |
| `harness/templates/automation/` | Prompts for runs that start with nobody at the desk: PR review, daily triage, dispatcher |
| `harness/docs/` | The fleet notes, T3 Code settings, the per-machine model state, council quota and caps |
| `harness/evals/` | The add-on's cases: one file per section |

The two commands above include `--harness`, which adds the add-on skills
`factory-setup` and `runlog`. Without it, only the core is linked. `--remove`
takes out both. The plugin already includes them.

## What is proven and what is not

| Claim | Status |
|---|---|
| Fewer always-loaded skills cut context cost (25 live to 7, 4,539 to 2,039 description chars) | Measured, see findings |
| One thread per ticket raises total tokens | Totals per run and per builder are measured (issue #361, three runs, one task for the builder case). No like-for-like comparison of one thread per ticket against one session exists, so the claim itself is still not measured |
| Start-up skill text is a small share of a builder's tokens | Measured on one task: about 5% (#361, one median builder). 96–98% of builder tokens are cache reads of a growing context |
| The harness first turn fell with the deny list and the trims | Measured: top-level Claude median about 46K (n=130), then about 30K (n=177), then about 24–25K (n=21); subagents about 23K (n=420), then about 16K (n=47) (#361) |
| The orchestrator's share of a run | Measured in three runs: 20–43% of each run's Claude tokens (#361). Three runs with different task sets, so no trend |
| Tokens of other providers' threads | Not counted. 44, 59 and 51 non-Claude threads in the three runs, tokens unknown (#361) |
| A workhorse model can follow `factory-improve` and `factory` on five sample requests | Tried once on 2026-11-24, by hand. The record of that run was deleted in `gh-164` |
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
