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
- `requires` names only the skills whose `SKILL.md` is in the start-up set
  of at least one of the skill's thread types. The skills it reads at a gated step go in a new key,
  `steps`. The layer rule and the cycle check cover `requires`, `steps` and
  `reads`, so the graph keeps every edge while `requires` stops implying a
  load at start.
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
| `10x/SKILL.md` (3.4 KB) | The `senior` row; `worker/frame.md` (at most 2.5 KB) for framing, which is the frame mode's whole procedure; a rescue is `senior` in build mode, as the heavy child |
| (new) `worker/SKILL.md` | What a worker is, how it reads its `Level` and `Mode` lines, and a Procedures table that sends it to its mode file |

### `dispatch` (split, ticket 4; values out, ticket 3)

| Today | Becomes |
|---|---|
| `SKILL.md` (8.3 KB) | An index of at most 1.5 KB: which file serves which step |
| `SKILL.md` sections 1, 3, 6 and 7 | `start-thread.md`: the clone gate, subagent or own thread, while it runs, when it returns. The orchestrator's file |
| `SKILL.md` section 2, Caps | `policy/fleet.md` |
| `SKILL.md` section 4, and "The heavy child" of `allocation.md` | `heavy-child.md` |
| `SKILL.md` section 5, the worker brief | `brief.md`, which `launch.mjs` reads. Its Owns line moves with it |
| `allocation.md` | Gone. "Seat to tier" to `policy/seniority.md`; "Tiers" and "Family hint" to `policy/models.md`; "Current examples", which name models, to `harness/docs/models.md`, a setup doc; "The heavy child" to `heavy-child.md` |
| `helpers.md` (16 KB) | Gone. "Caps" to `policy/fleet.md`. The tier table and the quota floor to `policy/models.md`. Steps 1 to 6 of "Choosing a model", and "A voice that runs nothing", to `choose-model.md`. "When work goes to a helper", "The helper brief", "Naming a skill", "What a brief may carry" and "When a helper returns" to `helper-start.md`, with their Owns lines. "The waiting helper" to `waiting-helper.md` |
| `role-table.md` | `roles.md`, an index of at most 2.5 KB (what each role is, "No builder is ever a child", "Modes"), and one file per role: `role-orchestrator.md`, `role-issue-thread.md`, `role-helper.md`, each at most 1 KB with what the role may start, builds and runs in. The Owns line stays on `roles.md` |
| `harness.md` | An index of at most 1 KB that says how to tell which harness you are on, and one file per harness: `harness-claude-code.md`, `harness-codex.md`, `harness-none.md`. A thread reads its own harness's file only |
| `harness-t3.md` (5.2 KB) | Stays, as T3 Code's file, at most 4.25 KB like every harness file. "The waiting helper" (1.1 KB) moves to `waiting-helper.md`. What a run needs from `harness/docs/t3.md` moves here (ticket 8) and keeps it under the cap, or goes to a gated file of its own |
| `issue-start.md` (4.9 KB) | Stays. Ticket 9 bounds its reads and moves "A follow-up" (0.68 KB), "3. After the merge" (0.37 KB) and step 6, "Stuck" (0.44 KB), to gated files: `follow-up.md` (read when a comment starts `FOLLOW-UP:`), `after-merge.md` (read when you ran the merge) and `blocked.md` (read when you stop stuck). That leaves 3.41 KB; its cap of 3.75 KB holds the gated rows, the bounded-read rule and the "Integration run" definition that step 1 takes from the moved follow-up text, about 0.32 KB together |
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
| `integration-branch.md` (17.6 KB) | Four files, every section placed below. A child's thread reads `run-child.md` only |
| `docs-pass.md` | Stays |

Where each section of `integration-branch.md` goes:

| Section | Goes to |
|---|---|
| Terms; 1. How many PRs, and when a branch | `run.md`, with the Owns line |
| 2. Start; 3. Order; 4. Child merge; 7. Stuck work | `run-orchestrator.md`. The merge method of rule 4 goes to `policy/git.md` |
| 5. Voices on a child | `run-child.md`: the child's thread starts its own review |
| 6. Conflicts, follow-ups and a moved base | `run-child.md` for a child's catch-up and a follow-up thread's steps; `run-orchestrator.md` for what the orchestrator does. "Never rebase or force-push that branch" is a safety rule of the integration branch, not a tunable: it stays in `run.md`, and no policy file holds it |
| 8. Second approval; 9. The final PR; 10. The final PR's body; 11. Run analysis; 12. What the owner hears | `run-final.md` |

### The rest

| Today | Becomes |
|---|---|
| `factory/SKILL.md` (8 KB) | Stays, at most 5.6 KB. "The go-ahead, and `/factory #N`" (1.8 KB) moves to `factory/go-ahead.md`, read when the owner gives a go-ahead or types `/factory #N`. "The ledger" (0.6 KB) moves to `orchestrator.md`. Picking who works on an issue reads `policy/seniority.md`, not four seat files |
| `orchestrator.md`, `owner-reply.md` | Stay, read at their step |
| `improve/SKILL.md`, `brief-format.md`, `sizing.md` | Stay. The sizing table's Seat column becomes Level and Mode |
| `spec/SKILL.md` | Stays. Level names in place of seats; a stuck gate goes as open question 4 decides |
| `tickets/SKILL.md` (7.1 KB) | Stays, at most 3 KB. "States" (3.3 KB) to `tickets/states.md` and "PR labels" (1.1 KB) to `tickets/pr-labels.md`, each with its part of the Owns line, since both are read for one section today |
| `tickets/ticket-format.md` | Stays. `Level` and `Mode` lines in place of `Seat` |
| `build/SKILL.md` (4.8 KB) | Stays, at most 3.5 KB: its opening, "Before you write anything", "The loop" and "Stop conditions". "Prove it", "Self-check, then commit" and "Report" (1.6 KB) move to `build/finish.md`, read before the first commit |
| `bugs.md` | Stays, read only for a bug |
| `handoff/SKILL.md` | Stays |
| `principles/*` | Stay. `seat-calls.md` becomes the rule for a step that needs another level's or mode's work, and `roles.md` stays the people's roles |
| (new) `policy/SKILL.md` and its files | [policy.md](policy.md) |

### Outside `skills/`

| Today | Becomes |
|---|---|
| `harness/docs/models.md`, "Model for an issue thread" | `harness/policy/models.md`, read by `launch.mjs`. The rest of `models.md` stays a setup doc |
| `harness/docs/t3.md` | A setup doc only. No skill sends a run there. Its "Permission modes" table stays there, and `launch.mjs` keeps reading it |
| `harness/scripts/runlog.mjs`, field `seat` | `level` and `mode`. Old rows keep their `seat` values |
| `scripts/measure.mjs`, the hand-kept read lists | Gone; `load.mjs` derives the sets (#276) |

## Start-up sets and budgets

The set counts everything read before the first work action: the entry
files, the files they point to with no gate, the first step's procedure,
and what that procedure points to with no gate once ticket 5 has gated the
rest. Sizes are bytes on `feature/modular-load` today, after the moves this
spec names; a file not yet written counts at its cap. Tokens are bytes
divided by 2.6.

**What each set holds**, with the citations counted and the ones ticket 5
gates:

- **Build mode, on an issue:** `worker/SKILL.md` 1 KB and `worker/build.md`
  1.5 KB (caps); `dispatch/issue-start.md` 3.75 KB (cap);
  `principles/text-is-data.md` and `command-check.md` 1.03 KB;
  `build/SKILL.md` 3.24 KB (opening, "Before you write anything", "The
  loop", "Stop conditions"); and the principles those sections need before
  the first edit, `bounded-output.md`, `be-empirical.md`,
  `test-behaviour.md` and `smallest-change.md`, 1.82 KB. Total 12.34 KB.
- **Plan mode, project:** `worker/SKILL.md`, `worker/plan.md` 1.5 KB,
  `issue-start.md`, the two principles, and `spec/SKILL.md` 4.3 KB. Total
  11.58 KB.
- **Plan mode, feature:** as above with `tickets/SKILL.md` 2.71 KB after
  its split and `tickets/ticket-format.md` 2.82 KB, read before the first
  issue is filed. Total 12.81 KB.
- **Frame mode:** `worker/SKILL.md` 1 KB, `worker/frame.md` 2.5 KB (it is the
  framing procedure), `issue-start.md`, the two principles. Total 8.28 KB.
- **Worker typed with no issue:** `worker/SKILL.md`, its mode file (counted
  at `frame.md`'s 2.5 KB, the largest), `policy/seniority.md` 2 KB, the two
  principles, and `improve`: `SKILL.md` 4.9 KB, `brief-format.md` 2.16 KB,
  `sizing.md` 1.97 KB, and the principles they cite before the brief is
  shown, `bounded-output.md` and `terse-output.md`, 1.14 KB. Total
  16.71 KB. `issue-start.md` is gated: read when the task is an issue.
- **Review voice:** `review/voice.md` 3 KB, `attacks.md` 1.94 KB,
  `principles/independent-review.md` and `evidence.md` 1.01 KB. Total
  5.95 KB.
- **Orchestrator:** `factory/SKILL.md` 5.58 KB; the `dispatch/harness.md`
  index 1 KB and the largest harness file at its cap, 4.25 KB;
  `principles/text-is-data.md`, `be-empirical.md` and `command-check.md`
  1.5 KB; and `improve` with its two principles, 10.18 KB. Total 22.51 KB.
  `policy/fleet.md`, `policy/seniority.md` and
  `dispatch/role-orchestrator.md` are read at the step that starts a thread
  or picks a level, after the first issue is filed, so ticket 5 gates them
  there.

**The gates ticket 5 must add for these sums to hold:** in `build/SKILL.md`,
`attack-the-premise.md` and the helper pointer in "Stop conditions" (read
when a belief fails twice, or when work goes to a helper); in
`factory/SKILL.md`, `visual-proof.md`, `evidence.md` and
`independent-review.md` (read at the report and the review), and the
pointers to the role table and `issue-start.md` (read when you start a
thread); in `improve/SKILL.md`, the helper pointer (read when you start a
locator); in `spec/SKILL.md`, the pointer to `improve` (read when there is
no accepted brief) and the council pointers (read when the spec needs a
council); in `tickets/SKILL.md` and `ticket-format.md`, the pointers to the
integration branch files (read when the work is a run); in
`principles/evidence.md`, the pointer to `visual-proof.md` (read when the
change shows in a user interface); in `review/attacks.md`, the pointer to
`review/SKILL.md` (read when you are the PR's thread, not a voice).

| Thread type | Expected | Plan's budget | Budget under open question 5 (a) |
|---|---|---|---|
| Index (always loaded) | under 0.5k | 1k | 1k |
| Worker, build mode | 4.75k | 4k | 5k |
| Worker, plan mode | 4.5k (project), 4.9k (feature) | 6k | 6k |
| Worker, frame mode | 3.2k | 6k | 6k |
| Worker typed with no issue | 6.4k | none | 7k |
| Review voice | 2.3k | 4k | 4k |
| Orchestrator | 8.7k | 8k | 9k |

Build mode, the typed worker and the orchestrator do not fit the plan's
budgets. The rest of each gap is text a thread needs before its first work
action, so only shortening could close it, which this spec rules out. Open
question 5 in [README.md](README.md) puts the choice to the owner.

**Room left.** At the budgets of option (a), build mode has 0.25k, the typed
worker 0.6k and the orchestrator 0.3k. A ticket that adds to a file in those sets moves a
section to a gated file first. The tightest caps are `factory/SKILL.md` at
5.6 KB (5.58 KB after its moves; ticket 5's `## Start-up` section has to fit
in the rest, or another section moves to a gated file. "Rules that do not
bend" stays: it holds safety rules) and the
harness files at 4.25 KB (T3 Code's at 4.21 KB).

A helper other than a review voice (a reader or a locator) reads its brief
and what the brief names. It has no entry file and no budget here.

`load.mjs` does not know which harness a run is on, so it counts the largest
`dispatch/harness-*.md` file. That keeps every harness's file under the same
cap.
