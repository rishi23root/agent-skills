# Architecture

## What this is for

One person runs several coding agents across more than one provider and
machine. The goal: hand over a task in ordinary words and get back a change
that is built, checked by someone other than its author, and ready to merge,
without paying for more process or tokens than the task deserves.

## Three layers

```mermaid
flowchart TD
  subgraph L0["Layer 0: Manager"]
    F[factory]
  end
  subgraph L1["Layer 1: Seats"]
    J[junior]
    M[mid]
    S[senior]
    X[10x]
  end
  subgraph L2["Layer 2: Procedures"]
    I[improve]
    SP[spec]
    TK[tickets]
    D[dispatch]
    B[build]
    R[review]
    SH[ship]
    H[handoff]
    PR[principles]
  end
  F --> I
  F --> L1
  L1 --> L2
```

| Layer | Answers the question | Typed by you |
|---|---|---|
| 0 Manager | How much process does this task need, and is the result real? | `/factory` |
| 1 Seats | Who does the work, and what may they decide alone? | `/junior` `/mid` `/senior` `/10x` |
| 2 Procedures | How is one step done properly? | five of nine: `/improve` `/review` `/spec` `/ship` `/handoff`. The rest are loaded only |

`improve` is the front door: the procedure that answers "what is actually
being asked, in this project, today?". `factory` and every seat load it when a
task arrives as rough words. `review`, `spec`, `ship` and `handoff` can be
typed too, for one step on work with no ticket. Each says what it does then
under "Typed by the owner, with no ticket".

**The layer rule.** A skill may load only skills in a layer below it.
Procedures may also use each other. Nothing points up. That makes the set a
tree, not a web, and `scripts/validate.mjs` fails the build if an edge breaks
it.

## The tree and its subtrees

`factory` is the root. Each seat is a subtree: the seat's contract on top,
and under it only the procedures that seat may run.

```mermaid
flowchart TD
  F[factory] --> I[improve]
  F --> J[junior] & M[mid] & S[senior] & X[10x]
  J --> J0[improve] & J1[build] & J2[ship: PR, checks, start the review] & J3[handoff]
  M --> M0[improve] & M1[tickets] & M2[build] & M3[review] & M4[ship] & M5[dispatch: helpers] & M6[handoff]
  S --> S0[improve] & S1[spec] & S2[tickets] & S3[dispatch] & S4[review] & S5[ship: owns the gate] & S6[handoff]
  X --> X0[improve] & X1[spec] & X2[dispatch: helpers] & X3[review] & X4[handoff]
```

Three things follow from this shape.

1. **You can enter at any node.** `/factory` walks the whole tree. `/mid`
   starts at one subtree. `/improve` is a single leaf. Each works alone.
2. **A subtree shows what a seat is for.** `junior` lists no `dispatch` and
   no `review`, so starting builders and approving are not among its steps.
   The one worker a typed `junior` starts is the reviewer `ship` calls for.
   This is guidance by structure, not a lock: nothing stops an agent reading
   another file. `validation.md` says which rules are enforced.
3. **Loading is lazy.** A seat reads a procedure when its step starts, never
   up front. A `junior` run on a small ticket loads three procedures.

A second, optional subtree of third-party **extras**, pinned by commit, used
to hang under each seat. It was withdrawn on 2026-11-29: the run log showed no
extra loaded in 194 runs.

## The harness add-on

The core is `skills/` and the scripts beside it. It installs into any project
and runs with no harness of its own. The optional add-on in `harness/` holds
what one owner's machine and harness use; the README's "Harness add-on" table
lists its parts.

The rule is one way. A harness skill may read core skills, since it is
installed next to them. No core skill references `harness/` or requires a
harness skill. Where the add-on extends a core step, the core skill names the
sibling in its `optional` metadata and reads it only if installed: `dispatch`
and `factory` read `../runlog/SKILL.md` that way, so run rows are written
with the add-on and skipped without it. `scripts/validate.mjs` enforces the
rule: an `optional` skill must be a harness skill.

| Artifact | From, to | Owned by |
|---|---|---|
| Readiness table: what a machine and a project still lack | factory-setup to the owner | `harness/scripts/setup.mjs` |
| Run row | every run to the log | `harness/skills/runlog/SKILL.md` |
| Provider health: down and limited, from the log | the run log to the choice of model | `harness/skills/runlog/health.md` |
| Proposed skill change | a retro to the owner | `harness/skills/runlog/reflect.md` |
| Harness settings and permission-mode names | the harness to every start | `harness/docs/t3.md` |

## The flow

```mermaid
sequenceDiagram
  participant O as Owner
  participant F as factory (orchestrator)
  participant W as Issue thread (a seat)
  participant R as Reviewer (a helper, not the author)
  O->>F: task, any wording
  F->>F: improve: brief, size, risk
  F->>O: issues filed, open questions, "go ahead?"
  O->>F: go ahead on #N
  F->>W: brief (pointers, boundaries, done-when)
  W->>W: build: one PR
  W->>R: ticket, spec section, diff
  R->>W: findings and verdict
  loop up to the round cap
    W->>W: fixes and evidence
    W->>R: recheck
  end
  W->>W: ship: PR at the merge gate
  W->>F: report: status code and evidence
  F->>F: lesson for the next run
  F->>O: what was done, proof, what is open, cost
```

## The contracts between stages

Each stage hands the next a fixed artifact. Each format has exactly one
owner.

| Artifact | From, to | Owned by |
|---|---|---|
| Agent brief | improve to factory, a seat or spec | `skills/improve/brief-format.md` |
| Size and risk | improve to factory | `skills/improve/sizing.md` |
| Spec | senior to tickets | `skills/spec/SKILL.md` |
| Review voices: how many, from which providers, how a council runs as subagents in the PR's thread and how its synthesis is posted | review, spec and 10x to the top session | `skills/review/council.md` |
| Reviewer's level: one seat above the author, and the line its brief carries | manager to reviewer | `skills/review/SKILL.md`, "Who reviews", and `skills/review/level.md` |
| Ticket and its Technical Dependencies block | mid to a builder | `skills/tickets/ticket-format.md` |
| Issue states, who approves, and the issue for work found on the way | factory and every agent to the tracker | `skills/tickets/SKILL.md`, "States" |
| Roles: who may start whom, what each builds, and in which mode | orchestrator, issue thread and helper, at every start | `skills/dispatch/role-table.md` |
| Starting from an issue number: what a thread checks, what it writes on the issue, `Closes #N`, and when it is stuck | a seat given `#N`, to the tracker | `skills/dispatch/issue-start.md` |
| Worker brief | orchestrator to issue thread, any run to a helper | `skills/dispatch/SKILL.md` |
| Calling a seat or naming a skill in a brief: by name, found in the receiver's own install, and who starts one | any agent to a seat, sender to receiver | `skills/principles/seat-calls.md`; the sender's side is `skills/dispatch/brief.md`, "Naming a skill" |
| Worker report and status code | worker to manager | `skills/dispatch/report-format.md` |
| Locator map | read-only locators to the top session | `skills/dispatch/report-format.md`, "Locator replies" |
| Findings and verdict | reviewer to manager | `skills/review/SKILL.md` |
| Review pack: what a reviewer in a sandbox gets, and who posts its verdict | PR thread to reviewer, and back | `skills/review/SKILL.md`, "Reviewing from a pack" and "Recording the verdict" |
| When a review starts, and who starts it | an open PR to the top session | `skills/ship/SKILL.md`, "Start the review" |
| Merge gate | ship to owner | `skills/ship/SKILL.md` |
| Handoff note | one session to the next | `skills/handoff/SKILL.md` |
| A rule shared by several skills | any skill to its reader | one file in `skills/principles/` |
| Project check | a project to every reviewer | the project's `checks/` folder, from `templates/checks` |
| Repo profile | a project to every skill | `templates/factory.md` |
| Decision record: its name, its three parts, and how a rule cites it | a change to a rule, to every later session | `docs/decisions/README.md` |
| Eval scenario: its file, its row id, and how a row is cited | a behaviour change, to every later run | `evals/README.md` |

## Design rules

1. **Scale the process to the task.** The sizing table is the first decision.
   A trivial task runs no seat at all.
2. **Everything is called by name.** No skill is triggered by a guess from
   its description. Ten skills (the manager, the seats and the typed
   procedures) are listed to the model so an agent can call one by name
   (decision 35), at about 285 tokens a session. The rest are read by path
   only and cost nothing until read. The first rule came from a measured
   audit, in `research/findings.md`.
3. **Few doors.** Ten typed skills: the manager, four seats and five
   procedures that make sense as a single step. The other four are reached
   through them.
4. **One copy of each rule.** A format or a number lives in one file; others
   link to it. A rule two or more skills rely on is a file in
   `skills/principles/`, and the validator fails on one nothing cites.
5. **Prose is not a mechanism.** A rule that must hold every time gets a
   script or a checkable condition. `validation.md` lists which has which.
6. **Ask before guessing.** A missing fact that changes the design stops the
   work. A flagged guess that is acted on is still a guess.
7. **Pass pointers, not content.** Workers get links and paths.
8. **The author never approves.** Review is by a different agent with a clean
   context.
9. **Evidence, not assertion.** A report quotes output that was seen.
10. **Stop cleanly when blocked.** Leave the PR open and say why.

## Decisions

Each decision is one file in [decisions/](decisions/README.md): what was
decided, why, and what would change it. Read one when you change the rule it
records, not before. A new decision is named by the issue or PR that made it,
so two open PRs never compete for the next number. Decisions that concern only
the harness add-on are in `harness/docs/decisions/`.

## Open questions

- Does the sizing table route correctly on real tasks? Only the pilot can say.
- Is three review rounds the right cap? It is borrowed, not measured here.
- Every review needs another provider. On a one-provider machine the owner
  must waive that on every PR. Too strict?
- Does proof-by-run let real defects through as suspicions? A reviewer that
  cannot run the product can prove little. Watch the suspicion counts.
- Project checks cost reviewer tokens on every PR. How many files before the
  cost outweighs the catch?
- A solo owner has one GitHub account, so the review verdict is a comment, not
  a GitHub approval. A second reviewer identity would close that gap.
- Should a hook fill the run log instead of the manager? A hook would be a
  mechanism. Today it is an instruction backed by a script.
- Can an agent start a worker on the second machine? Not until that machine
  is linked in the harness.
