# Models on this machine

Part of the optional harness add-on. The tiers, the quota floor and current
example models are in `skills/dispatch/allocation.md`, the only core file that
names models. This page holds what one machine has shown, the model it uses
for heavy or case-sensitive delegation (`harness/docs/t3.md` names it too, in
the fields a start takes), and how the run log ranks models once it has
enough rows.

## What this machine has shown

Checked 2026-11-28. **Run**: a run on this machine confirmed the model.
**Offered**: the harness listed it, but no run has confirmed it yet. Mark a
model run only after a run here confirms it.

| Tier | Provider | Via | Status |
|---|---|---|---|
| frontier | Anthropic | Claude Code | run (manager, builds, reviews), 2026-11-27 |
| frontier | OpenAI | Codex | run (reviews, unattended), 2026-11-27 |
| frontier | Google | Antigravity | run (a review voice that ran nothing), 2026-11-30 |
| frontier | Google | Cursor | offered, 2026-11-28 |
| workhorse | Anthropic | Claude Code | run |
| workhorse | OpenAI | Codex | run at medium effort (a recheck), 2026-11-28 |
| workhorse | Google | Antigravity, Cursor | offered, 2026-11-28 |
| fast | Anthropic | Claude Code | run not recorded |
| fast | Google | Antigravity, Cursor | offered, 2026-11-28 |
| not placed | xAI | Cursor | offered, 2026-11-27 |

Antigravity: "Antigravity voices that run nothing" and "Antigravity at full
access" in `harness/docs/t3.md`.
What is down or limited now is not written here: `node
<repo>/harness/scripts/runlog.mjs health` prints it from the run log
(`harness/skills/runlog/health.md`). The native Grok provider is disabled on
this machine.

## Model for an issue thread

`harness/scripts/launch.mjs` reads this table: the one model this machine
starts an issue thread on, per tier. The tier and effort come from
`skills/dispatch/allocation.md`; the provider is the builders' family in the
repo profile. Change a row when the machine's model changes. Under the quota
floor, or on a failed start, `allocation.md`, "Before choosing", picks a peer.

| Tier | Provider instance | Model | Effort option |
|---|---|---|---|
| frontier | `claudeAgent` | `claude-opus-5-5` | `effort` |
| workhorse | `claudeAgent` | `claude-sonnet-5-5` | `effort` |
| fast | `claudeAgent` | `claude-haiku-5-5` | `effort` |

## Heavy or case-sensitive delegation

The rule is `skills/dispatch/SKILL.md` section 4. On this machine:

| What | Value |
|---|---|
| Model | Claude Opus 5.5, the strongest frontier model that has run here |
| Effort | `high`. Not `xhigh`, `max` or `ultrathink`: high is not maximum, and `allocation.md` keeps the maximum off by default |
| Skill | exact name `10x`, typed as `/10x`. How a child loads it is in `harness/docs/t3.md` |

When Claude Opus 5.5 is under the quota floor or fails to start, take a peer
from the frontier row of `allocation.md` at effort high. Never a lower tier.

## Quota

Where the harness exposes a model's remaining quota, read it before each
start. In T3 Code, `orchestrator_capabilities` shows which providers can run a
child task now. No quota shown: say so in the run row.

## Ranking by the run log

The run log (`harness/skills/runlog/SKILL.md`) records task type, model,
effort and outcome: the "measured outcomes" that "Fit within a tier" in
`allocation.md` puts first.

- When a task type has at least ten rows for a model, its success rate
  decides for that task type and adjusts the allocation table. Fewer rows is
  an anecdote.
- Leave out the `BLOCKED` rows of failed starts: they measure the route, not
  the model. Log a failed start as a `BLOCKED` run with `--failed-start` all
  the same: the health record is made from that mark. `summary` still counts
  those rows.
- A run on this machine shows that a model can run. It does not rank it.
- `node <repo>/harness/scripts/runlog.mjs summary` prints the rates.
