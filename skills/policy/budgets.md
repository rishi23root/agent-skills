# Budgets

**Owns:** Policy: budgets

**Read when:** you check or change a thread type's budget. A project's
profile may name its own copy of this file under `## Policy`; then read that
copy instead, whole.

## Ratio

| Characters per token |
|---|
| 2.6 |

## First turn

Input tokens a session takes before its first step, with the provider's
context trim applied. Each row is one way a session starts, and sits at most
20 percent over its median (n). Over it: an update added something, or the
trim is not read. Rows with a one-line prompt are measured with
`context.mjs`; the others with `usage.mjs` on the session's record.

| Seat | Provider | Start | Median (n) | Budget |
|---|---|---|---|---|
| thread | claude | `claude -p` in the project, a one-line prompt | 16,876 (3) | 19000 |
| thread | codex | `codex exec` in the project, a one-line prompt | 11,044 (1) | 13000 |
| t3-thread | claude | a thread T3 starts, with its brief | 24,899 (12) | 28000 |
| subagent | claude | a subagent with no seat file, with its brief | 16,331 (46) | 19000 |
| junior | claude | a subagent from `.claude/agents/junior.md`, a one-line prompt | 10,277 (3) | 12000 |
| review-voice | claude | a subagent from `.claude/agents/review-voice.md`, a one-line prompt | 8,526 (3) | 10000 |

## Budgets

| Thread type | Entry files | First step | Budget |
|---|---|---|---|
| review voice | factory-review/voice.md | none | 4006 |
| orchestrator | factory/SKILL.md | none | 9297 |
| worker build | factory-worker/SKILL.md factory-worker/build.md | The task is an issue + Build | 5049 |
| worker plan | factory-worker/SKILL.md factory-worker/plan.md | The task is an issue + Spec; The task is an issue + Tickets | 6065 |
| worker frame | factory-worker/SKILL.md factory-worker/frame.md | The task is an issue | 6000 |
| worker typed | factory-worker/SKILL.md factory-worker/frame.md policy/seniority.md | The task is rough words | 7127 |
