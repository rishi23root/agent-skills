# Organisation and validation

Who checks what, how "done" is established, and which rules are enforced by
code and which only by instruction.

## Who answers to whom

```mermaid
flowchart BT
  J[junior] -- escalates --> M[mid]
  M -- escalates --> S[senior]
  S -- escalates --> X[10x]
  X -- escalates --> O[Owner]
  M -. "level its review is at" .-> J
  S -. "level its review is at" .-> M
```

A level is how much one worker decides alone. The mode (build, plan or frame)
is the kind of work. Both come from `skills/policy/seniority.md`, which owns
the values below.

| Level | Decides alone | Must ask |
|---|---|---|
| junior | How to build what the ticket says | Anything outside the ticket, any missing fact, a new abstraction, dependency, schema or public interface |
| mid | Design inside one module, and how a feature splits into tickets | Design across modules |
| senior | Design across modules, and which issues may be built at once | Design across the whole system; the owner's choices and the word to merge |
| 10x | Design across the whole system, and the way out when an attempt below failed | Open design questions, and the word to merge |
| owner | Accepting a spec, answering design questions, merging | n/a |

Escalation moves the problem up with the evidence attached. It is not a
failure. A junior that stops with an exact question costs less than one that
guesses.

## Four checks between a task and a merge

```mermaid
flowchart LR
  A[Brief] -->|spec gate| B[Accepted spec]
  B -->|ready check| C[Ready ticket]
  C -->|proof| D[Branch with evidence]
  D -->|independent review| E[Approved commit]
  E -->|merge gate| F[Gate met]
  F -->|"on the owner's word"| G[Merged]
  F -.->|"child PR of a run (skills/factory-ship/run-orchestrator.md)"| H["Merged into the run's integration branch"]
```

| Check | Question | Fails when |
|---|---|---|
| **Spec gate** | Do we know what to build? | Any open design question remains |
| **Ready check** | Can a stranger build this without colliding? | No `Touches`, no seam, an overlap, or a question in the ticket |
| **Proof** | Did the builder see it work? | A check is unrun, or "passes" is asserted without output |
| **Review** | Does someone else agree it is right? | A Critical or Important finding is open |
| **Merge gate** | Is this exact commit safe to merge? | Any of the seven conditions fails on the latest commit |

A `small` task replaces the first two with three scope lines on the brief
(`Touches`, `Must not touch`, `Seam to test`). A `trivial` task skips to proof
and is left for the owner as an uncommitted change. Nothing skips proof.

## Review, in one paragraph

The reviewer is a different agent with a clean context. It gets the ticket,
the spec section and the diff. It reviews two axes separately: does the diff
do what was asked, and is it sound. It reports findings with a severity and a
concrete case, skips style, and gives one verdict. How many voices, on which
model, what each is given and the bar come from one table,
`skills/policy/review.md`, read as `skills/factory-review/pattern.md` says: a small PR gets a cheap first read of the diff,
and anything bound for the default branch gets a full review by several voices
from different providers. Voices run as subagents in the thread that owns the
PR, each from a clean brief (`skills/factory-review/council.md`). That thread weighs
every finding on
its merits, settles each contradiction by evidence or asks the owner, writes
an outcome for each, and fixes from one plan. The verdict stays the voices'. A
fresh round follows a blocking fix, up to the row's cap
(`skills/factory-review/fix-loop.md`); at the cap the owner decides. Each round goes in
one record on the PR. Fixes, rounds and rebases stay in that thread.

## Mechanism or prose

A rule in a skill file is advice the model usually follows. A rule that must
hold every time needs something that fails loudly. This table is honest about
which is which.

| Rule | Enforced by | Strength |
|---|---|---|
| Skill names, layers, links, sizes, no upward edges, no cycles | `scripts/validate.mjs`, run in CI on every push | **Mechanism** |
| The dependency graph is never committed, so two skill PRs cannot meet in it | `scripts/validate.mjs` builds it from metadata on every run and fails if git tracks `docs/skill-graph.md` | **Mechanism** |
| Install never overwrites other skills | `scripts/install.mjs` refuses | **Mechanism** |
| Each decision is one file with its three parts, no two share a name, and every decision a Markdown file cites exists | `scripts/validate.mjs` checks `docs/decisions/`, and fails on a new file under a deleted record's number. It sees the citation forms `docs/decisions/README.md` names | **Mechanism** |
| Each artifact has one `**Owns:**` line in its owner file, no two files own the same name, `docs/contracts/` does not come back, and no table row comes back under "The contracts between stages" in `docs/architecture.md`, a heading that must stay | `scripts/validate.mjs`. Whether the named owner file is the right one is not checked | **Mechanism** |
| Each eval section is one file, no two rows share an id, and every cited row exists | `scripts/validate.mjs` checks `evals/` and `harness/evals/`. It sees the citation forms `evals/README.md` names | **Mechanism** |
| The plugin manifests ship every skill and carry a version | `scripts/validate.mjs` checks `.claude-plugin/` | **Mechanism** |
| The core needs no harness add-on: no core skill file references `harness/` or requires a harness skill. A harness skill is read only through `optional` metadata, when installed | `scripts/validate.mjs` checks every file in `skills/`, and checks `harness/skills/` under its own rule | **Mechanism** |
| A machine and a project have what a factory run needs: tools, git identity, GitHub scopes, skills an agent can load, a protected default branch, tracker labels | `harness/scripts/setup.mjs` prints each as `ok`, `missing` or `unknown` and exits non-zero while a required one is missing | **Mechanism**, once it is called. It reads and never writes |
| Setup writes only on the owner's yes, and writes no secret | Instruction in `harness/skills/factory-setup/SKILL.md` | **Prose only** |
| Run rows have valid fields | `harness/scripts/runlog.mjs` rejects bad values | **Mechanism**, once it is called |
| A logged row is never rewritten | `runlog.mjs close` appends a closing line | **Mechanism**, once it is called |
| Rows with weak evidence are visible | `runlog.mjs audit` lists them and exits non-zero | **Mechanism**, once it is called |
| A revert or a later defect is recorded only on a merged ticket | `runlog.mjs` rejects `reverted` and `defect-after-merge` from `add`, and from `close` when the ticket has no merged row | **Mechanism**, once it is called |
| How often a merged PR stayed good is visible, per task type and model | `runlog.mjs summary`, column `stayed good` | **Mechanism**, for what was logged |
| A revert or a later defect gets logged | Instruction in `runlog` | **Prose only** |
| A run that hit the round cap is counted as such | Outcome `capped`, shown by `runlog.mjs summary` | **Mechanism**, once it is logged that way |
| A shared rule exists once, is short, and is cited | `validate.mjs` checks every file in `skills/principles/` | **Mechanism** |
| A council's verdict line follows the voices' own verdicts, and every declined finding is listed with its reason | `skills/factory-review/council.md`, "Independence". The PR's thread writes the record; the gate checks that a verdict line covers the head and, under `APPROVE`, that each row of every `Voice` table outside a block ends in an approval (`skills/factory-review/verdict.md`) | **Prose** |
| An approval survives a rebase only if the patch id is unchanged, and a catch-up merge only if git resolved it alone; hand-resolved files need a recheck | The rule is in `skills/factory-review/verdict.md`. `gate.mjs` compares the patch id, and redoes each merge since the reviewed commit to find files resolved by hand. Tested on fixture repositories (`harness/scripts/gate.test.mjs`) | **Mechanism** when the add-on is installed and called. By hand otherwise |
| A blocking finding comes with a command and its output | `skills/factory-review/SKILL.md`. The author and owner can rerun the command | Prose, but checkable by anyone |
| A reviewer is from another provider, at every risk | `skills/principles/independent-review.md`, gate condition 7 in `skills/factory-ship/SKILL.md` | Prose. `gate.mjs` cannot see providers; the owner confirms condition 7 |
| A review is at the level one above the author (a `senior` or `10x` author is reviewed at `senior`), and the reviewer loads no `factory-worker` skill | `skills/factory-review/SKILL.md`, "Who reviews", `skills/factory-review/level.md`, gate condition 7 | Prose. The review's `Level:` line is what the owner of the gate reads |
| Project rules are applied to every diff | The project's `checks/` folder, read by the reviewer | Prose, with a fixed PASS or FAIL output |
| A skill is changed only after three matching lessons and the owner's yes | `harness/skills/runlog/reflect.md` | Prose |
| Required checks green, approval on the head commit, no changes requested, no conflicts | `harness/scripts/gate.mjs` reads the PR, when the add-on is installed. Without it, `factory-ship` checks each by hand | **Mechanism**, once it is called. Weak where a repository requires no checks, and where author and reviewer share one account |
| A worker starts no builder and does not approve its own PR | `skills/dispatch/roles.md`, "What a child may edit", and `skills/factory-worker/build.md`. It starts helpers, the reviewer `factory-ship` calls for among them. The children that may edit are listed in `roles.md`. Nothing stops an agent that ignores the files | Prose |
| A review starts by itself once a PR is open and its checks settle | Instruction in `factory-ship`, "Start the review". A PR made outside the skills is covered by the `pr-opened` prompt in `harness/templates/automation`, once the owner wires it | **Prose only** |
| Builders stay inside `Touches` | Reviewer checks the diff against the ticket | Prose, checked by a second agent |
| The author does not review their own work | Reviewer is started fresh, by the top session (`skills/factory-ship/SKILL.md`, "Start the review"; `skills/dispatch/roles.md`) | Prose |
| Proof was actually observed | Reviewer and gate read the quoted output | Prose, checked by a second agent |
| The run row is written, when the harness run log is installed | Instruction in `harness/skills/runlog`, at the hooks `dispatch` and `factory` name | **Prose only** |
| The gate script is run, when the add-on is installed | Instruction in `factory-ship` | **Prose only** |
| Caps and the clone gate | Instruction in `dispatch` | **Prose only** |
| Merge only on the owner's word. One exception: the orchestrator may merge a reviewed child PR into its own run's integration branch (`skills/factory-ship/run-orchestrator.md`) | Instruction in `factory-ship` | **Prose only** |
| No agent rewrites or pushes to main, rewrites a branch that is not its own PR's, changes git config or abuses the system, at any mode | `skills/principles/command-check.md`, named on the Forbidden line of every brief. No prompt holds it: at auto and full access nothing asks | **Prose only** |
| No role and no thread runs at full access (decision #155) | `skills/dispatch/roles.md`, "Modes", and the mode set by hand on every start (`harness/docs/t3.md`). T3 refuses a child above its parent's mode. A session the owner opens at T3's default, full access, is caught only by the owner lowering that default | **Prose only**, with T3's refusal for children |

## Turning the prose-only rows into mechanisms

In order of value. None of these is installed by this repository. The first
and third need the harness add-on.

1. **A stop hook that writes the run row.** The harness already emits an event
   when a session or subagent stops. A hook can call `harness/scripts/runlog.mjs` with what the
   harness knows (model, tokens, time), so the row no longer depends on the
   manager remembering.
2. **Branch protection.** Require the CI checks and one approval on the
   default branch. Then the gate holds even if an agent ignores `factory-ship`.
3. **A CI job that runs `harness/scripts/gate.mjs`** and reports it as a status check.
4. **A `Touches` check in CI.** Compare the PR's changed files with the
   `Touches` line of its ticket and fail on anything outside.
5. **A second reviewer identity.** A bot account or a second login, so an
   approval on GitHub is a real second party and not a comment.

## How the skills themselves are validated

- **Structure:** `node scripts/validate.mjs` on every push.
- **Behaviour:** the scenarios in `evals/`, and for the add-on in
  `harness/evals/`, one file per section. Each gives an input and the
  behaviour that must result. Run them by hand against a new model or after
  changing `factory-improve`, `factory` or `dispatch`, on a weak model as well as a
  strong one. A skill that only works on the strongest model is too vague.
- **In use:** the lesson line in each report, and the run log's `lesson`
  field when the add-on is installed. The same lesson three times means
  the skill that owns the rule changes.
