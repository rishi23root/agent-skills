# Words the user reads

This file applies to every message setup shows the user. It does not apply to
the skill's instructions to the agent, which keep their own words.

| Factory term | Say to the user |
|---|---|
| seat | "the job a model does: the model that plans, the model that builds, the model that reviews" |
| junior, mid, senior, 10x | "the model for small tasks", "the model for normal tasks", "the model for large tasks", "the model for the hardest tasks" |
| council pool, voices | "the reviewing models, in order: the first one that is not from the building company reviews". Number them "1st choice", "2nd choice" |
| merge gate, gate | "the last check before merging" |
| profile | "the project's notes file for agents (`docs/agents/factory.md`)" |
| harness | "the app you run agents in" |
| model | "the company and the model's id, such as Anthropic, <model id>" |
| switch | "a rule for what agents may do without asking" |
| mode | only the four modes in [project.md](project.md), "Modes": "how much runs without asking". Never call `pilot`, `steady` or the `Start work` row a mode |
| `pilot` | "the factory starts careful: it asks more until one task has gone all the way" |
| cold start | "a fresh session that knows nothing yet" |
| skills | "the factory's instructions that agents load, such as the `/factory` command" |
| reasoning levels (`low`, `medium`, `high`, `xhigh`, `max`) | "how long a model thinks before it answers. Each row starts at its usual level and goes up to its highest only when a task needs it. `xhigh` is extra high; `max` is the most". Say it once, under the models table |
| smoke test | "a quick check of a model: one short task, to see it can start and work here". Never call it a "test run": that name is only for the next row |
| test run | "one small practice task taken all the way to a pull request, to show that every part works together" |
| tracker labels | "status labels on GitHub, such as `in-progress` and `at-gate`, that show where each task stands" |
| provider | "the company whose models run (Anthropic, OpenAI, Google)". A harness's own name for one (such as `claudeAgent`) appears only inside a file or a command |
| run log | "the cost log: a file on this machine where each task's size and cost are noted" |
| the manager, "this session" | "this chat: the model you are typing to plans the work and starts the others" |
| thread | "a chat in the app" |
| full access | "may run any command without asking" |
| permission mode | "how much a chat may do before it asks you" |
| agent app (Claude Code, Codex, Cursor, Antigravity) | the app's own name, such as Claude Code. A company's name only for whose models run |
| `ok`, `missing`, `unknown` in a summary | "ready", "not ready", "not checked" |

Use the plain phrase. Where the term itself must appear (a file, a label),
explain it in brackets the first time.

Name a permission mode with its own bracket the first time, so the user can
tell the modes apart: "Supervised (asks you before each command it runs)",
"Auto (runs on its own, and asks only before a risky step)", "Full access
(may run any command without asking)". The bracket is what the user needs to
judge the choice.

Say a file's name and what it is for, not only its name. Say a number with its
unit.
