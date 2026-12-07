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

`harness/scripts/launch.mjs` reads this table: per tier, the model this
machine starts an issue thread on, and its peer. The tier and effort come from
`skills/dispatch/allocation.md`. An issue thread starts on Antigravity, the
owner's word of 2026-12-01 (#179), until the owner says otherwise. The script
prints the first choice as `modelSelection` and the peer as `peerSelection`.
The caller starts the peer when `helpers.md`, "Choosing a model", skips the
first choice (under the quota floor, or the health record rules it out for the
work) or when it fails to start. The peer passes the same checks. A thread that
stalls in Antigravity's sandbox: `t3.md`, "Antigravity at auto". Change a row
when the machine's model changes.

| Tier | Provider instance | Model | Effort option | Peer instance | Peer model | Peer effort option |
|---|---|---|---|---|---|---|
| frontier | `antigravity` | `claude-opus-5-5` | `thought_level` | `claudeAgent` | `claude-opus-5-5` | `effort` |
| workhorse | `antigravity` | `gemini-4-neon` | `thought_level` | `claudeAgent` | `claude-sonnet-5-5` | `effort` |
| fast | `antigravity` | `gemini-4-hydrogen` | `thought_level` | `claudeAgent` | `claude-haiku-5-5` | `effort` |

The fast model is the Gemini model Antigravity listed on 2026-12-01 with the
lowest price per token in T3's rate file; it listed no Flash model.

## Heavy or case-sensitive delegation

The rule is `skills/dispatch/SKILL.md` section 4. On this machine:

| What | Value |
|---|---|
| Model | Claude Opus 5.5, the strongest frontier model that has run here |
| Effort | `high`. Not `xhigh`, `max` or `ultrathink`: high is not maximum, and `allocation.md` keeps the maximum off by default |
| Skill | exact name `10x`, typed as `/10x`. How a child loads it is in `harness/docs/t3.md` |

When Claude Opus 5.5 is under the quota floor or fails to start, take a peer
from the frontier row of "Current examples" at effort high. Never a lower tier.

## Quota

Where the harness exposes a model's remaining quota, read it before each
start. In T3 Code, `orchestrator_capabilities` shows which providers can run a
child task now. No quota shown: say so in the run row.

## Council voices on this machine

How many voices is `skills/review/pattern.md`; how their answers merge is
`skills/review/council.md`.
On this machine:

- **One model per provider.** Each voice is the strongest model its provider
  can run at the tier `skills/dispatch/helpers.md` gives that voice. A
  provider below the quota floor is not a voice.
- **Caps.** The voices count against the caps in `skills/dispatch/helpers.md`,
  "Caps". In pilot mode three voices is the most that fit: wait for free
  slots rather than start fewer.
- **A review already written** counts as its provider's answer, so only the
  missing voices start.

## Ranking by the run log

The run log (`harness/skills/runlog/SKILL.md`) records task type, model,
effort and outcome: the "measured outcomes" that step 4 of "Choosing a
model" in `skills/dispatch/helpers.md` puts first.

- When a task type has at least ten rows for a model, its success rate
  decides for that task type and adjusts the allocation table. Fewer rows is
  an anecdote.
- Leave out the `BLOCKED` rows of failed starts: they measure the route, not
  the model. Log a failed start as a `BLOCKED` run with `--failed-start` all
  the same: the health record is made from that mark. `summary` still counts
  those rows.
- A run on this machine shows that a model can run. It does not rank it.
- `node <repo>/harness/scripts/runlog.mjs summary` prints the rates.
