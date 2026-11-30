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
  M --> M0[improve] & M1[tickets] & M2[build] & M3[review] & M4[ship] & M5[dispatch: junior leaves] & M6[handoff]
  S --> S0[improve] & S1[spec] & S2[tickets] & S3[dispatch] & S4[review] & S5[ship: owns the gate] & S6[handoff]
  X --> X0[improve] & X1[spec] & X2[dispatch: read-only workers] & X3[review] & X4[handoff]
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
| Proposed skill change | a retro to the owner | `harness/skills/runlog/reflect.md` |
| Harness settings and permission-mode names | the harness to every start | `harness/docs/t3.md` |

## The flow

```mermaid
sequenceDiagram
  participant O as Owner
  participant F as factory (manager)
  participant W as Worker (a seat)
  participant R as Reviewer (not the author)
  O->>F: task, any wording
  F->>F: improve: brief, size, risk
  alt open question, high risk, or project size
    F->>O: brief and questions
    O->>F: answers, go
  end
  F->>W: worker brief (pointers, boundaries, done-when)
  W->>F: report: status code and evidence
  F->>R: ticket, spec section, diff
  R->>F: findings and verdict
  loop up to the round cap
    F->>W: findings
    W->>F: fixes and evidence
  end
  F->>F: ship: PR at the merge gate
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
| Worker brief | manager to worker | `skills/dispatch/SKILL.md` |
| Calling a seat: by its `SKILL.md`, and who starts one | any agent to a seat | `skills/principles/seat-calls.md` |
| Worker report and status code | worker to manager | `skills/dispatch/report-format.md` |
| Locator map | read-only locators to the top session | `skills/dispatch/report-format.md`, "Locator replies" |
| Findings and verdict | reviewer to manager | `skills/review/SKILL.md` |
| When a review starts, and who starts it | an open PR to the top session | `skills/ship/SKILL.md`, "Start the review" |
| Merge gate | ship to owner | `skills/ship/SKILL.md` |
| Handoff note | one session to the next | `skills/handoff/SKILL.md` |
| A rule shared by several skills | any skill to its reader | one file in `skills/principles/` |
| Project check | a project to every reviewer | the project's `checks/` folder, from `templates/checks` |
| Repo profile | a project to every skill | `templates/factory.md` |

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

| # | Decision | Why | What would change it |
|---|---|---|---|
| 1 | Own core. Third-party extras were pinned by commit until they were withdrawn on 2026-11-29 | The core must work from a fresh clone and must not change when someone else pushes. No pinned extra was loaded in 194 runs | A third-party skill needed in most runs should be rewritten into the core |
| 2 | Two main entry points, `factory` and `improve` | Sometimes the whole loop is wanted, sometimes only a better prompt | If `improve` is never used alone, fold it into `factory` |
| 3 | Seats are named `junior`, `mid`, `senior`, `10x` | Different from the older `*-dev` skills, so both sets can be installed side by side during the trial | After migration the old ones are removed |
| 4 | `client-brief` is folded into `improve` | Client words are one kind of rough input. One front door, one brief format | If client-facing work needs its own output, split it back out |
| 5 | Subagent or own thread is decided by where the result lands | A testable rule replaces "how related is it", which was never defined | Pilot data showing the rule picks badly |
| 6 | Moved to `harness/docs/decisions.md` with the harness add-on (2026-11-29) | | |
| 7 | Tiers are classes, not model names | Model names go stale in months | n/a |
| 8 | Dependencies live in each skill's `metadata` | The graph is generated from the same file the agent reads, so it cannot drift | n/a |
| 9 | Review verdict is a comment line naming the commit | One GitHub account cannot approve its own PR, so a GitHub approval is not available to a solo owner | A second reviewer account, or a bot identity |
| 10 | Nothing installs itself | The existing skills keep working until the owner switches | n/a |
| 11 | Shared rules are files inside a `principles` skill, not a new top-level folder | The installer, the link check and the graph already understand a skill folder, so no new mechanism was needed. Six files, each under 600 bytes | A principle cited by only one skill goes back into that skill |
| 12 | pstack is a source of ideas, not a runtime. Its few pinned extras were withdrawn on 2026-11-29, with the pstack research note | Its router loads about 11 KB every session, lets workers start workers, and rejects planning, review rounds and asking the owner. Each of those is the opposite of a rule here | n/a |
| 13 | A blocking review finding needs a run that shows the failure | A reviewer asked to find something always finds something. A command and its output can be checked by the author and the owner | Run log data showing real defects were waved through as suspicions |
| 14 | A review verdict covers a patch id as well as a commit | A rebase changes the commit and not the change, and used to void every approval. A clean catch-up merge commit (decision 36) keeps the patch id too, because `gh pr diff` is taken against the new base | n/a |
| 15 | Moved to `harness/docs/decisions.md` with the harness add-on (2026-11-29) | | |
| 16 | `improve` is a procedure that stays typeable (2026-11-27) | A seat typed directly with rough words had no way to get a brief: the layer rule stopped it loading a skill above it. As a procedure every seat may load it, and it stays typeable | n/a |
| 17 | `review`, `spec`, `ship` and `handoff` are typeable; `tickets`, `dispatch`, `build` and `principles` are not (2026-11-27; `runlog` left the list when it moved to the harness add-on, 2026-11-29) | Each of the four is a whole step the owner sometimes wants alone, on work with no ticket. The hidden ones need a ticket, a ledger or a caller to mean anything. The list is one constant in `scripts/validate.mjs` | Run log showing a typed procedure is never typed, or a hidden one is wanted alone |
| 18 | The council belongs to `review`, and `spec` and `10x` read it from there (2026-11-27) | It was reachable only through `10x`, so a review or a spec that needed several providers had to escalate two seats to get them. Every review now states `Voices: <number>, <reason>`. The top session starts the voices, so depth stays two | Run log showing councils are called where one reviewer would have found the same thing |
| 19 | Moved to `harness/docs/decisions.md` with the harness add-on (2026-11-29) | | |
| 20 | The repository is also a Claude Code and Codex plugin, from `.claude-plugin/` | One command installs every skill with the scripts beside them and updates itself, the route `mattpocock/skills` uses. A plugin install writes no `local.md`, so `principles/locations.md` says how a skill finds the scripts without it. No setup skill was added then: the extras lists carried the one command, until the extras and their lists were withdrawn on 2026-11-29 | A harness that drops the scripts from its plugin copy |
| 21 | A change is reviewed at the level one seat above its author, under the review procedure and without loading that seat's skill (2026-11-27) | The owner's rule. A reviewer one step up has the experience to catch what the author missed, without spending the top seat on every risky PR. "Mid or senior" let a peer review a `mid` PR, and risk `high` jumped to `senior` whoever the author was. A reviewer told "review as `senior`" loaded the seat and read duties it must not have: the spec gate, starting workers, the merge gate. Risk still sets the number of voices. The level also sets the model's tier, so a `mid` PR at normal risk now costs a frontier review | Run log showing reviews one seat up find nothing a same-level review on a stronger model would have |
| 22 | Caveman-style terse output is a core principle for chat and PRs (`skills/principles/terse-output.md`) (2026-11-27) | The owner's rule. Chat reports, PR bodies and PR reviews were too wordy. Upstream `caveman` is an optional extra and explicitly drops terse style on PRs; putting our own rule in `principles` covers every run, keeps PRs short, and preserves exact proof, markers and safety warnings | Run log or owner feedback showing terse PRs hide risk or confuse readers |
| 23 | Moved to `harness/docs/decisions.md` with the harness add-on (2026-11-29) | | |
| 24 | Moved to `harness/docs/decisions.md` with the harness add-on (2026-11-29) | | |
| 25 | A worker builds every `small` and larger change by default; building in the top session is a stated exception (`skills/factory/SKILL.md` step 4). Grounding spread over several areas is located by parallel read-only workers, and the manager reads their map (`skills/dispatch/brief.md`) (2026-11-28) | The owner's rule. The manager's frontier context was spent on edits and filled with file reads. Builders are now chosen by fit on cheaper tiers (decision 24), so a fresh builder costs less than the manager's context | Run log rows showing worker builds on `small` tickets cost more in total, or fail more, than in-session builds |
| 26 | Every change a user can see carries static before and after screenshots, shown inline in the chat report, never committed or put on GitHub. The rule is a new principle, `skills/principles/visual-proof.md`, not part of `evidence.md` (2026-11-28) | The owner's rule. Text steps let a broken screen pass as proof. Images on GitHub or in git bloat the history and leak screens. `evidence.md` is at the 600-byte principle cap, so the rule could not fit there | Owner feedback that chat-only images are lost when a review needs them |
| 27 | Merges and turning on auto-merge wait for the owner's go, in any thread mode. History rewrites were in this gate until decision 36 moved them to the command check. A PR that changes the dispatcher or access control says so atop its body and needs the owner's approval beyond review. The rule is `skills/principles/human-gates.md` (2026-11-28) | The owner's rule. Auto threads run unattended, so the irreversible steps need a prompt that the mode cannot remove. Dependencies and deploy config were in the first draft and were dropped by the owner | Run log showing the `stayed good` share at 95% or more with easy rollback, which is the bar to widen |
| 28 | One PR per ticket stays the default. For `feature` size, the slices may be joined onto one integration branch when they only make sense together; the last PR takes it to the base. The rule is in `skills/tickets/SKILL.md` (2026-11-29) | Owner decision 2 of the T3 alignment plan. Some slices leave the base broken or misleading if one merges alone. Each merge, into the integration branch too, stays the owner's call, so the join adds a PR and never skips a gate | Run log showing joins used for slices that could have merged alone, or joined PRs reviewed worse than single ones |
| 29 | The lead's main job is to split and assign: pick the seat and model for each slice. It may fix or build a piece when needed, with the reason on the ledger line. The rule is in `skills/senior/SKILL.md`; `mid` still builds the parts that need judgment (2026-11-29) | Owner decision 3 of the T3 alignment plan. The lead's context holds the plan, and edits crowd it out (decision 25). | Run log showing senior-led runs stall for want of the lead building, or a lead that builds most slices |
| 30 | In T3 Code, managers stay at auto and never start a worker above their own mode. Antigravity runs at full access only in a thread the owner starts by hand, for review roles only: one review or council voice each, in its own throwaway worktree. Never a builder, never the manager, and no other read-only work. Without such a thread, unattended command work skips Antigravity (`skills/dispatch/allocation.md`, step 1). Every other provider keeps its mode. The rule is in `skills/dispatch/harness.md`, "Antigravity at full access" (2026-11-29) | The owner's rule, after council review. T3 offers Antigravity no auto, and every mode below full access asked the owner before each shell command: about 70 prompts for 70 commands across 11 threads. A review at full access ran 7 commands with none. T3 refuses a full-access child from an auto parent (`runtime_mode_escalation_denied`, seen live on 2026-11-29), so only the owner can start one. A manager at full access was rejected: it is the longest-lived seat and reads untrusted text. At full access T3 approves every request itself, so the human gates hold for that worker by its brief only | A real sandbox for these threads, or a T3 or Antigravity release that offers auto for Antigravity: either would let a manager start full-access or builder Antigravity work unattended. Or a run where an Antigravity worker at full access took a gated step |
| 31 | A thread is for one PR and that PR's work only: the build, the review and every follow-up, fix, re-review and rebase. A review council runs as subagents inside the PR's owning thread, never as a thread of its own an agent starts; the one exception is the owner-started full-access thread of decision 30. Voices answer apart, with clean briefs and no second round; a synthesizer in the same thread, not a voice and not the author, judges them and posts one comment on the PR naming the voices. Extends decisions 5 and 18. The rules are in `skills/dispatch/SKILL.md` section 3 and `skills/review/council.md` (2026-11-29) | The owner's rule. Standalone review threads split one PR's record across several threads, lost the owner's thread as the single place to follow it, and had to be closed by hand. The result of a review lands on the PR, so decision 5 already says subagent. A round two where voices read each other made the second opinion less independent, and the synthesis had no owner | Run log showing in-thread voices pick up the author's context, or reviews in the PR's thread missing what a standalone review found |
| 32 | Heavy or case-sensitive work that a PR thread or a manager thread delegates goes to the strongest model that can run, at effort high, and the child works under `10x` as the top session of its own context. It may start read-only workers, never builders, inside the caps of the run that started it. The rule is in `skills/dispatch/SKILL.md` section 4 (2026-11-29) | The owner's rule. A cheaper tier saves little on such work and costs a lot when it slips. `10x` loads only as the owner's typed command, so the child reads its `SKILL.md` from the Seat line. Where the child sits in depth, and that a PR's own thread may start one, is decision 34. The child building in its own session is a stated exception under decision 25, listed in `skills/factory/SKILL.md` step 4 | Run log showing those children cost more and catch no more than a frontier worker without `10x` |
| 33 | Any agent may work under any seat in its own session, inside its own limits: through the skill loader or by reading its `SKILL.md` by path. Both are designed routes; reading by path is not a workaround. A typed seat command in a delegated prompt is not a route. An agent that needs a seat to run apart asks its manager. Who may start a seat as a new run is decision 34. The rule is `skills/principles/seat-calls.md`; the harness mechanics are in the harness add-on's T3 page, "Calling a seat" (2026-11-29) | The owner's rule. When every skill set `disable-model-invocation`, a model's skill call to a seat was refused, and a typed seat command in a delegated prompt did not expand. Agents took the refusal as a ban and gave up. Decision 35 now lists the seats to the model. Letting a worker start seats itself was not taken: it would add a builder level | Run log showing agents that should use a seat still stall, or a worker that needed to start a seat and found asking its manager too slow |
| 34 | Depth is settled in one place, `skills/principles/depth.md`. A worker starts nothing but one read-only locator. Three runs are not workers: a manager (the owner's session, or a dispatcher's lead thread running `factory`), which alone starts builders; a thread a manager starts to own a PR, which builds that PR and starts its read-only voices and at most one heavy child; and a heavy child, which may build itself and starts read-only workers only. Below a manager nobody starts a builder. This states, and does not hide, up to four levels under the owner: manager, PR thread, heavy child, read-only workers. Only the first builds by starting others; the last never edits. Decision 18 keeps its rule that the top session of a PR starts the voices; decision 32's child is the heavy child here (2026-11-29, the owner's model after the first council on PR 71) | PR 68's council found that a PR's owning thread was a worker, so decision 31's in-thread council had no legal starter. PR 69 had made a heavy child the top of its own context, and the first council on PR 71 found the two rules disagreed on whether a PR thread may start it. One rule now covers both, and the worker brief has its own line for a PR thread | Run log showing read-only workers below a PR thread cost more than a council the manager runs, a PR thread that starts a second heavy child, or any run below a manager that starts a builder |
| 35 | Ten skills are listed to the model: `factory`, `improve`, `10x`, `senior`, `mid`, `junior`, `review`, `ship`, `spec` and `handoff` leave out `disable-model-invocation`. `build`, `dispatch`, `tickets`, `principles`, `runlog` and `factory-setup` keep it and are read by path. The list is `MODEL_INVOKED` in `scripts/validate.mjs`, by name, not by layer. `review`, `spec`, `ship` and `handoff` stay typeable (decision 17). Reviewers and voices still read `review/SKILL.md` by path and load no seat (2026-11-29) | The owner's rule. Agents must be able to call a seat, and the flag made every call a refusal. Measured in Claude Code on 2026-11-29: the ten add about 285 tokens to every session (two paired runs, +286 and +284). All 16 would add about 565, the top six about 193. A harness may hold a built-in skill with a similar name: in Claude Code a probe that asked to "Review PR #12" loaded the built-in `code-review`, so review stays by path | A run log showing agents load a listed skill by guess when nobody named it, or the listing cost growing past what the calls save |
| 36 | Every command and write is checked first, at every permission mode, against one broad rule: an agent changes only its own working state, which is its worktree, the branch of the PR it owns and the uncommitted main checkout writes a skill names, and stops and reports before anything irreversible or beyond that. Main is under a hard ban: no agent rebases, rewrites or pushes to it, even on the owner's word. The owner rewrites it by hand, and it otherwise changes only by a merge on the owner's go (decision 27). On its own PR branch an agent may rebase and force-push, only to fix conflicts and keep the branch usable, and never so that it drops a commit it did not make: the rebase starts from the fetched head of that branch, so every commit on it is in what is pushed (a lease on that head is a second guard, not the means); a fix still goes on top. A branch another open PR is based on is shared, like main. No agent changes git config (values, hooks, remotes, upstreams) or abuses the system (sudo, the sandbox off, skipped hooks, a way round a guard or limit, needless load). Every worker brief names the rule. The commands in `skills/dispatch/harness.md` are examples, not the rule. The rule is `skills/principles/command-check.md`. Replaces part of decision 27 (2026-11-30; narrowed the same day on the owner's direction on PR 74) | The owner's rule. A list of banned commands covers only the cases thought of, and a written rule is a promise, not a lock, so the intent is stated broadly enough to hold for cases nobody listed. A gate held at a supervised prompt is no gate at auto or full access, where nothing asks, and a yes is easy to give by mistake, so main's ban takes no yes. A PR branch is the agent's own work: a rebase there to fix a conflict drops nothing others rely on, and the verdict follows the patch id (decision 14). Config and hook writes outlive the run and change what every later command does. `human-gates.md` is near the 600-byte cap, so the check is its own principle; PR 70 split it over two new files and a long T3 table, and its review found the list unseen at some entry points and in conflict with steps that commit in the main checkout. On this repository the host already locks main: GitHub branch protection blocks force-pushes and deletion, admins included, and requires `validate` (read through the branch protection API on 2026-11-30). The check covers what the host cannot see: PR branches, local git config and the machine | A run where a PR-branch rebase lost commits someone else pushed, or where the main ban blocked work the owner wanted done unattended |
| 38 | Be empirical: a change that claims a gain measures it before and after, the same way, and reports both numbers. A gain without numbers is labelled reasoned, and a review takes a gain with neither as an unmet check. A cheap run that can settle a choice runs before the choice. The numbers go in the PR and the run's lesson. The rule is a new principle, `skills/principles/be-empirical.md`, cited by `build`, `review`, `factory` and `10x`; it is not part of `evidence.md` (2026-11-30) | The owner's rule, so later runs can improve the skills from results. `evidence.md` covers output someone saw, not numbers before and after, and is at 552 of the 600 principle bytes, the reason `visual-proof.md` was split out (decision 26). The label is the one the README's proof table already uses ("Reasoned, not yet measured"). No new ledger: the PR, the run's lesson and, with the harness add-on, the run log already hold outcomes | Run log or review showing gains still claimed without numbers, or the before measure costing more than the claims it checks |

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
