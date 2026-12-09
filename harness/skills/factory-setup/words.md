# Words the user reads

This file applies to every message setup shows the user. It does not apply to
the skill's instructions to the agent, which keep their own words.

| Factory term | Say to the user |
|---|---|
| seat | "the job a model does: the model that plans, the model that builds, the model that reviews" |
| junior, mid, senior, 10x | "the model for small tasks", "the model for normal tasks", "the model for large tasks", "the model for the hardest tasks" |
| council, voice | "a second model that reviews", "one reviewing model" |
| merge gate, gate | "the last check before merging" |
| profile | "the project's notes file for agents (`docs/agents/factory.md`)" |
| harness | "the app you run agents in" |
| model | "the company and the model's id, such as Anthropic, <model id>" |
| switch | "a rule for what agents may do without asking" |
| mode | only the four modes in [project.md](project.md), "Modes": "how much runs without asking". Never call `pilot`, `steady` or the `Start work` row a mode |
| `pilot` | "the factory starts careful: it asks more until one task has gone all the way" |
| cold start | "a fresh session that knows nothing yet" |
| smoke test | "one short test run of that model" |
| provider | "the company whose models run (Anthropic, OpenAI, Google)". A harness's own name for one (such as `claudeAgent`) appears only inside a file or a command |
| run log | "the file where each task's cost is noted" |
| `ok`, `missing`, `unknown` in a summary | "ready", "not ready", "not checked" |

Use the plain phrase. Where the term itself must appear (a file, a label),
explain it in brackets the first time.

Say a file's name and what it is for, not only its name. Say a number with its
unit.
