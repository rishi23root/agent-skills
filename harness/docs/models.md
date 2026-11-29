# Models on this machine

Part of the optional harness add-on. The tiers, the quota floor and the
current example models are in `skills/dispatch/allocation.md`, the only core
file that names models. This page holds what one machine has shown, the model
this machine uses for heavy or case-sensitive delegation, and how the run log
ranks models once it has enough rows. `harness/docs/t3.md` names it too, in
the fields a start takes.

## What this machine has shown

Checked 2026-11-28. **Run** means a run on this machine confirmed the model.
**Offered** means the harness listed it, but no run has confirmed it yet. Mark
a model run only after a run here has confirmed it.

| Tier | Provider | Via | Status |
|---|---|---|---|
| frontier | Anthropic | Claude Code | run (manager, builds, reviews), 2026-11-27 |
| frontier | OpenAI | Codex | run (reviews, unattended), 2026-11-27 |
| frontier | Google | Antigravity, Cursor | offered, 2026-11-28 |
| workhorse | Anthropic | Claude Code | run |
| workhorse | OpenAI | Codex | run at medium effort (a recheck), 2026-11-28 |
| workhorse | Google | Antigravity, Cursor | offered, 2026-11-28 |
| fast | Anthropic | Claude Code | run not recorded |
| fast | Google | Antigravity, Cursor | offered, 2026-11-28 |
| not placed | xAI | Cursor | offered, 2026-11-27 |

Antigravity asks before each shell command below full access. Only the
owner starts it at full access, by hand, as `skills/dispatch/harness.md`
says. Without such a thread, step 1 of "Before choosing" in `allocation.md`
skips it for unattended command work. Cursor
failed to start twice on 2026-11-27. The native Grok provider is disabled on
this machine.

## Heavy or case-sensitive delegation

The rule is in `skills/dispatch/SKILL.md` section 4: the strongest model that
can run, at effort high, under the owner's `10x` skill. It holds for a child
started from a PR thread and from a manager thread. On this machine:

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
child task now. When the harness shows no quota, say so in the run row.

## Ranking by the run log

The run log (`harness/skills/runlog/SKILL.md`) records task type, model,
effort and outcome. It is the "measured outcomes" that "Fit within a tier" in
`allocation.md` puts first:

- When one task type has at least ten rows for a model, its success rate
  decides for that task type, and adjusts the allocation table. Fewer rows
  than that is an anecdote.
- Leave out the `BLOCKED` rows of failed starts: they measure the route, not
  the model. Log a failed start as a `BLOCKED` run all the same.
- A run on this machine shows that a model can run. It does not rank it.
- `node <repo>/harness/scripts/runlog.mjs summary` prints the rates.
