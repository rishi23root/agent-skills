# Modules, layers and start-up sets

Part of [the spec](README.md). Read it for the module list, what each of
today's files becomes, and each thread type's start-up set.

## The module list

Twelve modules, down from fourteen skills: the four seats fold into one
`worker`, and `policy` is new.

| Layer | Module | Typed by the owner | What it answers |
|---|---|---|---|
| 0 Manager | `factory` | `/factory` | How much process does this task need, and is the result real? |
| 1 Worker | `worker` | `/worker` | Who does the work at which level and in which mode, and what may it decide alone? |
| 2 Procedures | `improve` | `/improve` | What is actually being asked? |
| 2 | `spec` | `/spec` | What is the contract, and is it accepted? |
| 2 | `tickets` | no | How is the work cut into issues, and which state is each in? |
| 2 | `build` | no | How is one ticket built and proved? |
| 2 | `review` | `/review` | Who reviews, against what, and with which verdict? |
| 2 | `ship` | `/ship` | How does a change go through its PR to the merge gate? |
| 2 | `handoff` | `/handoff` | How does a fresh session continue the work? |
| 2 | `dispatch` | no | Who may start whom, on which model, with which brief? |
| 2 | `principles` | no | Which rules do several modules share? |
| 2 | `policy` | no | Which values may the owner tune? |

Each module has a spec in [modules/](modules/README.md).

**The layer rule stays.** A skill loads only skills in a layer below it.
Procedures may use each other. Nothing points up. Two additions:

- `policy` and `principles` read no other module. Any module may read them.
- A procedure uses another through an artifact it hands on, or through a
  pointer to a whole file with a gate. It never quotes another module's
  section by name or number. An `**Owns:**` line's brackets are the one
  exception: they name the sections that own a rule, and the validator
  reads them.

The validator's typed list (`MODEL_INVOKED`) becomes `factory`, `worker`,
`improve`, `spec`, `review`, `ship` and `handoff`: seven skills in place of
ten, so the always-loaded index shrinks.

## What today's files become

"Stays" means the file keeps its place; its text still changes where a
later ticket says. The ticket numbers are those of [migration.md](migration.md).

### The seats (folded into `worker`, ticket 7)

| Today | Becomes |
|---|---|
| `junior/SKILL.md` | The `junior` row of `policy/seniority.md`, and `worker/build.md` |
| `mid/SKILL.md` | The `mid` row; `worker/plan.md` for a feature's spec and tickets; `worker/build.md` for a small issue that needs judgment |
| `senior/SKILL.md` | The `senior` row; `worker/plan.md` for a project's spec gate, the split and the fan-out. Confirming the merge gate stays in `ship` |
| `10x/SKILL.md` | The `senior` row; `worker/frame.md` for framing; a rescue is `senior` in build mode, as the heavy child |
| (new) `worker/SKILL.md` | What a worker is, how it reads its `Level` and `Mode` lines, and a Procedures table that sends it to its mode file |

### `dispatch` (split, ticket 4; values out, ticket 3)

| Today | Becomes |
|---|---|
| `SKILL.md` (8.3 KB) | An index of at most 1.5 KB: which file serves which step |
| `SKILL.md` sections 1, 3, 6 and 7 | `start-thread.md`: the clone gate, subagent or own thread, while it runs, when it returns. The orchestrator's file |
| `SKILL.md` section 2, Caps | `policy/fleet.md` |
| `SKILL.md` section 4, and "The heavy child" of `allocation.md` | `heavy-child.md` |
| `SKILL.md` section 5, the worker brief | `brief.md`, which `launch.mjs` reads. Its Owns line moves with it |
| `allocation.md` | Gone. "Seat to tier" to `policy/seniority.md`; "Tiers", "Family hint" and "Current examples" to `policy/models.md`; "The heavy child" to `heavy-child.md` |
| `helpers.md` (16 KB) | Gone. "Caps" to `policy/fleet.md`. The tier table and the quota floor to `policy/models.md`. Steps 1 to 6 of "Choosing a model", and "A voice that runs nothing", to `choose-model.md`. "When work goes to a helper", "The helper brief", "Naming a skill", "What a brief may carry" and "When a helper returns" to `helper-start.md`, with their Owns lines. "The waiting helper" to `waiting-helper.md` |
| `role-table.md` | `roles.md`, an index of at most 2.5 KB (what each role is, "No builder is ever a child", "Modes"), and one file per role: `role-orchestrator.md`, `role-issue-thread.md`, `role-helper.md`, each at most 1 KB with what the role may start, builds and runs in. The Owns line stays on `roles.md` |
| `harness.md` | An index of at most 1 KB that says how to tell which harness you are on, and one file per harness: `harness-claude-code.md`, `harness-codex.md`, `harness-none.md`. A thread reads its own harness's file only |
| `harness-t3.md` | Stays, as T3 Code's file. What a run needs from `harness/docs/t3.md` moves here (ticket 8) |
| `issue-start.md` | Stays. Bounded reads, ticket 9. At most 3 KB |
| `report-format.md` | Stays |

### `review` (voice card, ticket 6; table out, ticket 3)

| Today | Becomes |
|---|---|
| `SKILL.md` | Stays, for the thread that owns the PR: who reviews, starting voices, recording the verdict, the fix loop. At most 6 KB. The level table names levels |
| (new) `voice.md` | At most 3 KB: all a voice reads besides its pack and `attacks.md`. Its axes, the findings format, its verdict line, and where it reads (from `council.md`) |
| `attacks.md` | Stays. Read by every voice |
| `pattern.md` | "The table" to `policy/review.md`. What the words mean stays, read by whoever picks the row |
| `council.md` | Stays, for the thread that starts voices. "Where a voice reads" moves to `voice.md` |
| `level.md`, `verdict.md`, `fix-loop.md`, `recheck.md` | Stay, read by the PR's thread at their step. Model floors cite `policy/models.md` |

### `ship` (values out, ticket 3; large file split, ticket 8)

| Today | Becomes |
|---|---|
| `SKILL.md` | Stays, at most 6 KB. "Start the review" stays its section and its Owns |
| `pr-text.md` (8.2 KB) | The shape of PR text to `policy/pr.md`. A worked example stays in `pr-text.md`, read only when a thread writes its first body in a project |
| `catch-up.md` | "When" and "How" to `policy/git.md`. "What happens to the approval" and "Several PRs at the gate" stay |
| `integration-branch.md` (17.6 KB) | `run.md` (terms, when a branch, its Owns line), `run-child.md` (what a child's thread does), `run-orchestrator.md` (start, order, child merge, stuck work, second approval), `run-final.md` (the final PR, its body, run analysis, what the owner hears). A child's thread reads `run-child.md` only |
| `docs-pass.md` | Stays |

### The rest

| Today | Becomes |
|---|---|
| `factory/SKILL.md`, `orchestrator.md`, `owner-reply.md` | Stay. Picking who works on an issue reads `policy/seniority.md`, not four seat files |
| `improve/SKILL.md`, `brief-format.md`, `sizing.md` | Stay. The sizing table's Seat column becomes Level and Mode |
| `spec/SKILL.md` | Stays. Level names in place of seats; a stuck gate goes as open question 4 decides |
| `tickets/SKILL.md` | Stays. "States" to `tickets/states.md` and "PR labels" to `tickets/pr-labels.md`, each with its part of the Owns line, since both are read for one section today |
| `tickets/ticket-format.md` | Stays. `Level` and `Mode` lines in place of `Seat` |
| `build/SKILL.md`, `bugs.md` | Stay |
| `handoff/SKILL.md` | Stays |
| `principles/*` | Stay. `seat-calls.md` becomes the rule for a step that needs another level's or mode's work, and `roles.md` stays the people's roles |
| (new) `policy/SKILL.md` and its files | [policy.md](policy.md) |

### Outside `skills/`

| Today | Becomes |
|---|---|
| `harness/docs/models.md`, "Model for an issue thread" | `harness/policy/models.md`, read by `launch.mjs`. The rest of `models.md` stays a setup doc |
| `harness/docs/t3.md` | A setup doc only. No skill sends a run there |
| `harness/scripts/runlog.mjs`, field `seat` | `level` and `mode`. Old rows keep their `seat` values |
| `scripts/measure.mjs`, the hand-kept read lists | Gone; `load.mjs` derives the sets (#276) |

## Start-up sets and budgets

The budgets are the plan's, in tokens of skill text at 2.6 characters per
token. The harness floor and the task's own reads are outside them. A file
cap below is the most that file may weigh so that the set fits.

| Thread type | Entry file | Start-up set, with file caps | Expected | Budget |
|---|---|---|---|---|
| Index (always loaded) | the skill list | descriptions of the seven typed skills | under 0.5k | 1k |
| Worker, build mode | `worker/SKILL.md`, then `worker/build.md` | `worker/SKILL.md` 1.5 KB, `worker/build.md` 2.5 KB, `policy/seniority.md` 1.5 KB, `dispatch/issue-start.md` 3 KB, `principles/text-is-data.md` and `command-check.md` 1.1 KB | 3.7k | 4k |
| Worker, plan mode | `worker/SKILL.md`, then `worker/plan.md` | the same, with `plan.md` 2.5 KB | 3.7k | 6k |
| Worker, frame mode | `worker/SKILL.md`, then `worker/frame.md` | the same, with `frame.md` 2.5 KB | 3.7k | 6k |
| Review voice | `review/voice.md` | `voice.md` 3 KB, `attacks.md` 2 KB, `principles/independent-review.md` and `evidence.md` 1 KB | 2.3k | 4k |
| Orchestrator | `factory/SKILL.md` | `factory/SKILL.md` 6 KB, `policy/fleet.md` and `seniority.md` 3 KB, `dispatch/role-orchestrator.md` 1 KB, the largest `dispatch/harness-*.md` 3 KB, `principles/text-is-data.md` 0.5 KB, and the first step's target, `improve/SKILL.md` 5 KB | 7.1k | 8k |

Each worker set leaves room in its budget for the procedure of its first
work step: `build/SKILL.md` before the first edit, `spec/SKILL.md` or
`tickets/SKILL.md` before the first plan. Those are read at their step,
through the mode file's Procedures table, and the transcript mode of
`load.mjs` shows whether real runs stay inside floor plus budget plus task
reads.

A helper other than a review voice (a reader or a locator) reads its brief
and what the brief names. It has no entry file and no budget here.

`load.mjs` does not know which harness a run is on, so it counts the largest
`dispatch/harness-*.md` file. That keeps every harness's file under the same
cap.
