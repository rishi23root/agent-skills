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
| thread | claude | `claude -p` in the project, a one-line prompt | 16,682 (1) | 19000 |
| thread | codex | `codex exec` in the project, a one-line prompt | 11,044 (1) | 13000 |
| t3-thread | claude | a thread T3 starts, with its brief | 24,899 (12) | 28000 |
| subagent | claude | a subagent with no seat file, with its brief | 16,331 (46) | 19000 |
| junior | claude | a subagent from `.claude/agents/junior.md`, a one-line prompt | 10,170 (3) | 12000 |
| review-voice | claude | a subagent from `.claude/agents/review-voice.md`, a one-line prompt | 8,401 (3) | 10000 |

## Budgets

| Thread type | Entry files | First step | Budget |
|---|---|---|---|
| review voice | review/voice.md | none | 4000 |
| orchestrator | factory/SKILL.md | none | 9000 |
| worker build | worker/SKILL.md worker/build.md | The task is an issue + Build | 5000 |
| worker plan | worker/SKILL.md worker/plan.md | The task is an issue + Spec; The task is an issue + Tickets | 6000 |
| worker frame | worker/SKILL.md worker/frame.md | The task is an issue | 6000 |
| worker typed | worker/SKILL.md worker/frame.md policy/seniority.md | The task is rough words | 7000 |
