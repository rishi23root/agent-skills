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

Input tokens a session may take before its first step, with the provider's
context trim applied. Over it: an update added something, or the trim is not
read.

| Seat | Provider | Budget |
|---|---|---|
| thread | claude | 19000 |
| thread | codex | 13000 |
| junior | claude | 8000 |
| review-voice | claude | 6000 |

## Budgets

| Thread type | Entry files | First step | Budget |
|---|---|---|---|
| review voice | review/voice.md | none | 4000 |
| orchestrator | factory/SKILL.md | none | 9000 |
| worker build | worker/SKILL.md worker/build.md | The task is an issue + Build | 5000 |
| worker plan | worker/SKILL.md worker/plan.md | The task is an issue + Spec; The task is an issue + Tickets | 6000 |
| worker frame | worker/SKILL.md worker/frame.md | The task is an issue | 6000 |
| worker typed | worker/SKILL.md worker/frame.md policy/seniority.md | The task is rough words | 7000 |
