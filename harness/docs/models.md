# Models on this machine

Part of the optional harness add-on. The tiers and the quota floor are in
`skills/policy/models.md`, and current example models are in "Current
examples" below. This page holds what one machine has shown, the model it uses
for heavy or case-sensitive delegation (`harness/docs/t3.md` names it too, in
the fields a start takes), and how the run log ranks models once it has
enough rows.

## Current examples

Hints only, checked 2026-11-28. Ask the harness what runs today; never copy
names from memory. Models in a row are peers.

| Tier | Models |
|---|---|
| apex | Named only in a project's `.factory`, on its `10x` rows |
| frontier | Claude Opus 5.5; `gpt-6-luna` at effort high; `gemini-4-neon` |
| workhorse | Claude Sonnet 5.5; `gpt-6-luna` at effort medium; `gemini-4-carbon`, `gemini-4-argon` |
| fast | Claude Haiku 5.5; `gemini-3.8-flash` |
| not placed | `grok-4.7`: place it in a tier before you choose it |

## What this machine has shown

Checked 2026-11-28. **Run**: a run on this machine confirmed the model.
**Offered**: the harness listed it, but no run has confirmed it yet. Mark a
model run only after a run here confirms it.

| Tier | Provider | Via | Status |
|---|---|---|---|
| frontier | Anthropic | Claude Code | run (manager, builds, reviews), 2026-11-27 |
| frontier | OpenAI | Codex | run (reviews, unattended), 2026-11-27 |
| frontier | Google | Antigravity | run (a review voice that ran nothing), 2026-11-30; at `auto` from a pack in the PR's checkout, no approval prompt in 35 reads, 2026-12-01 |
| frontier | Google | Cursor | offered, 2026-11-28 |
| workhorse | Anthropic | Claude Code | run |
| workhorse | OpenAI | Codex | run at medium effort (a recheck), 2026-11-28 |
| workhorse | Google | Antigravity, Cursor | offered, 2026-11-28 |
| fast | Anthropic | Claude Code | run not recorded |
| fast | Google | Antigravity, Cursor | offered, 2026-11-28 |
| not placed | xAI | Cursor | offered, 2026-11-27 |

Antigravity: "Antigravity at auto" and "Antigravity voices that run nothing"
in `harness/docs/t3.md`.
What is down or limited now is not written here: `node
<repo>/harness/scripts/runlog.mjs health` prints it from the run log
(`harness/skills/runlog/health.md`). The native Grok provider is disabled on
this machine.

## Model for an issue thread

This repository names no thread model. The project's `.factory` does, seat by
seat (`skills/dispatch/dot-factory.md`): the seat is the ticket's level, and a
heavy ticket takes the seat of the heavy tier. `harness/scripts/launch.mjs`
reads the main checkout's copy and prints the seat's first row as
`modelSelection`. When `choose-model.md`, "Choosing a model", skips that model
(under the quota floor, or the health record rules it out for the work) or it
fails to start, run the script again with `--down <provider>/<model>`:
it prints the next row. `--down <provider>` skips all of a provider.
`--reasoning <level>` raises the reasoning when the task needs it, and the
script refuses a level above the row's highest. No `modelSelection` printed: no
row can be used, so the thread starts on the starter's own model, and the
starter says once what `notices` says. A thread that stalls in Antigravity's
sandbox: `t3.md`, "Antigravity at auto".

An example of one seat's rows, with names from "Current examples" above:

| Seat | Provider | Model | Reasoning: default | Reasoning: highest |
|---|---|---|---|---|
| mid | claudeAgent | claude-sonnet-5-5 | low | medium |
| mid | antigravity | gemini-4-neon | low | medium |

## Ranking what the harness reports

How setup recommends `.factory` rows. Recommend only models in the report.

1. **Place each model** as strong, middle or cheap. Go by, in order: the run
   log's rates here, "Current examples" above, then what the provider's own
   names and labels say. A model you cannot place is `not placed`: list it,
   and recommend it for no seat above junior.
2. **junior:** the cheapest models that can build, at the lowest reasoning
   that works.
3. **mid, senior, 10x:** each a step stronger than the seat below, by model
   first and then by reasoning. Give each seat a different first choice when
   enough models can run.
4. **Rows after the first** are fallbacks, from another provider where one can
   run.
5. **Council pool:** one strong model from every provider that can run, the
   builders' included.
6. **Reasoning** is low, medium, high, xhigh or max, and only a level the
   model offers. Recommend no speed-over-quality switch.

## Heavy or case-sensitive delegation

The rule is `skills/dispatch/heavy-child.md`. On this machine:

| What | Value |
|---|---|
| Model | Claude Opus 5.5, the strongest frontier model that has run here |
| Effort | `high`. Not `xhigh`, `max` or `ultrathink`: high is not maximum, and `heavy-child.md` keeps the maximum off by default |
| Skill | exact name `factory-worker`, level `senior`. How a child loads it is in `harness/docs/t3.md` |

When Claude Opus 5.5 is under the quota floor or fails to start, take a peer
from the frontier row of "Current examples" at effort high. Never a lower tier.

## Quota

Where the harness exposes a model's remaining quota, read it before each
start. In T3 Code, `orchestrator_capabilities` shows which providers can run a
child task now. No quota shown: say so in the run row.

## Council voices on this machine

How many voices is set by the rows in `skills/policy/review.md`; how their answers merge is
`skills/factory-review/council.md`.
On this machine:

- **One model per provider.** Each voice is the strongest model its provider
  can run at the tier `skills/dispatch/choose-model.md` gives that voice. A
  provider below the quota floor is not a voice.
- **Caps.** The voices count against the caps in `skills/dispatch/helper-start.md`,
  "Caps". In pilot mode three voices is the most that fit: wait for free
  slots rather than start fewer.
- **A review already written** counts as its provider's answer, so only the
  missing voices start.

## Ranking by the run log

The run log (`harness/skills/runlog/SKILL.md`) records task type, model,
effort and outcome: the "measured outcomes" that step 4 of "Choosing a
model" in `skills/dispatch/choose-model.md` puts first.

- When a task type has at least ten rows for a model, its success rate
  decides for that task type and adjusts the tier tables in `skills/policy/`. Fewer rows is
  an anecdote.
- Leave out the `BLOCKED` rows of failed starts: they measure the route, not
  the model. Log a failed start as a `BLOCKED` run with `--failed-start` all
  the same: the health record is made from that mark. `summary` still counts
  those rows.
- A run on this machine shows that a model can run. It does not rank it.
- `node <repo>/harness/scripts/runlog.mjs summary` prints the rates.
