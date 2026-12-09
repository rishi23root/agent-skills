# Research notes

Two notes in one file: what was tried and measured here (Part 1), and what well-known practitioners publish and what this repository took from each (Part 2).

## Part 1. Findings: what we tried, what happened, what rule it produced

Source: the owner's improvement log (Nov 16-24 2026), operating-model notes and `skill-use.md`. Numbers are quoted from those sources.

### Summary

- Standing skill descriptions are a per-turn tax. Live skills went 58 -> 25 -> 7, and description chars went 8,509 -> 4,539 -> 2,039.
- Third-party plugins cost more than the personal stack: 4 plugins held 21,601 of 25,705 description chars (84.0%) in one Cursor session.
- Written rules do not run. The allocator's log file has 0 rows because its only writer is a sentence. A hook is the fix.
- Fan-out raises total tokens, and human review is the bottleneck, so dispatch stays a gated pilot.
- Most "tested" claims are single samples. The last section lists what to re-measure.

### Findings

| # | Date | What was tried or observed | Result (with the number) | Rule it produced | Evidence level |
|---|---|---|---|---|---|
| 1 | Nov 17 | Linked full upstream skill repos everywhere | 58 skills, 8,509 description chars, 239,309 B of SKILL.md | Allowlist via `profile.json` (`keep` + `parkedWhy`); park the rest | Measured |
| 2 | Nov 17 | Trimmed to a curated list | 58 -> 24 skills; 8,509 -> 4,098 chars; 239,309 B -> 82,069 B | Curate before adding | Measured |
| 3 | Nov 18 | Cursor context ring showed ~20% used by Skills | 81 offered skills, 25,705 chars (~6,400 tokens); 38,499 chars with XML and paths | Measure the live prompt block, not the folder you control | Measured |
| 4 | Nov 18 | Located the source of the tax | 4 plugins (Vercel, Neon, Slack, Cloudflare) = 21,601 of 25,705 chars (84.0%), ~900 KB of ~1.0 MB | Uninstall plugins you are not using; Cursor has no per-plugin disable | Measured (uninstall not yet verified) |
| 5 | Nov 18 | Assumed trimming the personal list would shrink the bar | Personal stack was 4,098 chars against ~25,705 | Find the biggest consumer first | Measured |
| 6 | Nov 20 | Antigravity session | 4 built-ins, 1,345 chars; none of the personal skills loaded (no junction) | Each provider needs its own link; check what actually loaded | Observed once |
| 7 | Nov 20 | Audited all 25 personal skills | About 75% of the combined list was noise; 9 keep, 7 trim, 9 park | Audit before keeping; broken cross-references and trigger collisions are common | Observed once |
| 8 | Nov 21 | Four role routers replaced the live stack, loaded only when named (`disable-model-invocation: true`) | Live 25 -> 7, 65 parked; chars 4,539 -> 2,039 (-55%; -76% vs the 8,509 baseline); bytes 86,703 -> 35,952 | Named-only invocation; routers read 1-2 playbooks by path | Measured |
| 9 | Nov 20 | Dictated client words fed to coding agents | Intake scored 9/10 in review; `client-brief` rated most useful skill | Restate and confirm before spec; the intake skill stops without coding | Observed once |
| 10 | Nov 24 | Haiku run guessed at a dictation slip ("attack on HPR", meant PR) | It flagged the guess but ran with it | Ask before acting on an ambiguous phrase | Observed once |
| 11 | Nov 21 | `to-tickets` says "avoid file paths"; the clone gate needs file overlap | Clash produced the `Touches:` block | Tickets stay behavioral; a separate Technical Dependencies comment carries `Touches:` | Reasoned / not yet tested |
| 12 | Nov 21 | One thread per issue | Higher per-task accuracy, higher total tokens (each thread pays a cold start); pays off only on flat-rate plans | Fan-out is a gated pilot: 1-2 threads, stop at a review-ready PR | Reasoned / not yet tested |
| 13 | Nov 21 | Scored dispatch readiness | Unattended 6/10, gated pilot 8.5/10; six blockers listed | Do not run unattended dispatch yet | Observed once |
| 14 | Nov 21 | Human review in the chain | Listed as blocker 6 | Cap reviews in flight (steady: 2) | Observed once |
| 15 | Nov 21 | Quota ran out mid-question; Claude looked missing | Antigravity Claude and GPT-OSS at 0% until Nov 27; Cursor other models 100% used, resets Dec 12 | Read live quota before picking provider, model and effort | Observed once |
| 16 | Nov 23 | Claude reviewed the allocator | `task-stats.jsonl` has 0 rows (still absent Nov 24); thresholds 10%, 15%, 5% disagree; placement rule in 5 files | "Prose is not a mechanism": the harness writes the log; one copy of each rule; one quota ladder | Observed once |
| 17 | Nov 23 | Reading split from judgment | Sonnet subagent read (82,788 tokens, 61 s, 17 tool calls); the stronger model only judged | Cheap model reads, strong model decides; spend by thinking difficulty, not task size | Observed once |
| 18 | Nov 24 | Hook logger on Claude Code (7 events) | 1.6 MB in about 80 minutes | Log by hook; judge success by CI and merge, not "done"; set `cleanupPeriodDays` | Measured |
| 19 | Nov 24 | Agent on the PC tried to start threads on backroom | Paired, not linked; N machines need N(N-1) manual links | Treat the second machine as unreachable until linked | Observed once |
| 20 | Nov 24 | Merged 15 PRs into one integration branch before deploy | 15 deploys -> 1; 553 tests pass, 1 suite fails; deploy would be a native build, not OTA | Batch merges; add a "what will this trigger" line to PR review | Observed once |
| 21 | Nov 17 | Operating-model limits | WIP: pilot 1 build / 1 review / 0 clones; steady max 4 builds / 2 reviews / hard cap 6 agents; 5-point clone gate | Only the manager seat may fan out, and only when all gates pass | Reasoned / not yet tested |
| 22 | Nov 17 | Context handoff | 50-65% window; PR size aim ~100-200 lines (small-change benchmark) | Write a memory note, resume with `freshContext: true` | Reasoned / not yet tested |
| 23 | Nov 21 | Worker backroom host limits | 8-12 GB RAM; capped at 2 concurrent turns, worktrees on NVMe | Size concurrency to the host | Reasoned / not yet tested |
| 24 | 2026-12-09 | Start-up skill text per thread type, `load.mjs` on 0.3.0 and 0.4.0 (issue #361) | 0.4.0: 3.7K–9.0K tokens per thread type, 0–600 more than 0.3.0. Hand counts for 0.1.3 and 0.2.0: 1.6K–9.0K. Today's pointer rule on the old trees would send every thread type to 32K–55K | Gating work removed reach, not start-up size; budgets are checked against records (#362) | Measured for 0.3.0 and 0.4.0; hand counts for older versions; the old-tree bound is on paper |
| 25 | 2026-12-09 | First turn of a Claude session, from usage records (#361) | Top-level, median: about 46K before #79's deny list (n=130, Opus and Sonnet), about 30K after it (n=177), about 24–25K after the 2026-12-08 trims (n=21). Subagents: about 23K (n=420), then about 16K (n=47). The drop after #79 was about 16K per top-level thread, against #79's measured 19.7K, and the difference is not explained | #79's saving is in place; the 2026-12-08 trims lowered the first turn further | Measured, one machine |
| 26 | 2026-12-09 | Where a builder's tokens go (#361) | 96–98% of a builder's tokens are cache reads. In the one median builder of the #130 run (5.21M tokens), start-up and first reads took 5%, build and checks 36%, and the PR, review and report phase 59% in 17 of 37 replies | Start-up text is not the lever; the builder's last phase is (#363) | Measured, one task |
| 27 | 2026-12-09 | The orchestrator's share of a run (#361) | 20–43% of each run's Claude tokens. In the #164 run it used 215.5M tokens and its context peaked at 633K | Bound the orchestrator's context: suggested on #361, not yet a rule | Measured, three runs, one orchestrator session each |
| 28 | 2026-12-09 | Live trial of a junior subagent on 0.4.0 (#361) | A one-line rename took 5 replies and 106K tokens, first turn 17.0K. It read 2 of the 10 files the start-up text lists for a build, about 640 of 4,999 tokens | Check the first-turn budgets against the records (#362) | Single case: n=1, trivial task |
| 29 | 2026-12-09 | Tokens per merged child PR across three runs (#361) | Claude tokens per merged child PR: 35.4M, 10.8M and 14.8M. Non-Claude threads (44, 59 and 51) are not counted | None: the task sets differ, so no difference counts as an improvement | Measured totals; no comparison possible |
| 30 | 2026-12-09 | One thread per issue, measured totals (#361). Finding 12 stays as the record of its date | Totals per run and per builder are measured (rows 26 and 27). No like-for-like comparison of one thread per ticket against one session exists | None yet | Totals measured; the claim is still not tested |

### Research behind the operating model

The notes name Brooks's law (adding agents adds coordination cost) as the reason for the depth limit (manager to worker, workers never hire) and the WIP caps. They cite a small-change benchmark for the 100-200 line target. They also cite a published `pstack` router pattern for named-only roles. I found no notes on career ladders or staff archetypes beyond the L1 to L5+ seat labels.

### Open questions still untested

- Does a full session push work out to a thread better than a subagent? The test for "related to the current session" is undefined.
- Does the memory-note handoff continue cleanly in a fresh context?
- Do named-only routers get invoked when needed, or do they sit unused?
- How many runs per task type before the log may move the model tier table? (Proposed ~20 per two models, a guess.)
- What is a success definition for tasks with no PR (search, review)?
- Does backroom hold at 2 concurrent turns?

### Numbers to re-measure before quoting

- Post-uninstall Cursor catalog: 25,705 -> 4,104 is projected. The four plugins were still on disk Nov 20.
- Source disagreement: two older notes (metrics and inventory) show 25 live skills, 4,539 chars, 86,703 B; `skill-use.md` (generated 2026-11-21 15:35) shows 7, 2,039, 35,952 B. Use the newer.
- The operating-model note says 6 live skills and 1,806 chars. That predates the allocator (7th skill) and is older.
- The "about 75% noise" figure is one audit run.
- Token figures are chars divided by 4, an estimate.
- The 1.6 MB per 80 minutes logger volume is one session.
- 82,788 tokens, 61 s, 17 calls is one subagent run.
- The 15 deploys -> 1 saving is one batch.
- Provider quota snapshots (Nov 21) are already stale.
- Token numbers from #361 (2026-12-09), which names its own limits:
  - The task sets differ between the three runs, so none of their differences counts as an improvement.
  - Other providers' threads (44, 59 and 51 per run) are not counted: their tokens are unknown.
  - The live trial is one trivial task (n=1).
  - Start-up sizes before 0.3.0 are hand counts, not the output of a script that existed then.

## Part 2. Industry patterns

What well-known practitioners publish about their own agent skills, and what
this repository took from each. Read on 2026-11-24 from the primary sources
listed. Anything that could not be checked against a primary source is marked
**unverified**.

### Matt Pocock, `mattpocock/skills`

**Structure.** Skills are split into user-invoked ones, which you type and
which orchestrate, and model-invoked ones, which are small reusable
disciplines. A user-invoked skill may call a model-invoked one, never another
user-invoked one.

**Main chain.** `grill-with-docs` (or `grill-me`), then `to-spec`, then
`to-tickets`, then `implement` per ticket with the context cleared between
tickets, or `implement-spec` for the whole graph. `implement` uses `tdd` and
ends with `code-review`. `ask-matt` is the router.

**Per-repo setup.** A setup skill interviews you once and writes the tracker,
label and domain facts into `docs/agents/`. Every other skill reads those
files and stops if they are missing.

**Tickets.** Tracer-bullet slices with blocking edges. Bodies describe durable
behaviour and acceptance, not file paths. Labels form a small state machine:
`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`.

**Fleet.** `implement-spec` walks the frontier of unblocked tickets. Each
ticket gets a fresh implementer in its own worktree. A merger agent integrates
onto one branch. Subagents receive pointers, not copied content.

**Review.** Two parallel fresh reviewers, one for standards and one for spec,
reported side by side with no single winner. This is prose, with no hard gate.

Sources: <https://github.com/mattpocock/skills>

### Theo Browne, `t3dotgg/tstack`

**Structure.** Nine skills triggered by short phrases: `full-send`,
`full-stop`, `council`, `sol-loop`, `file-pr`, `takeover`, `babysit-pr`,
`modernize`, `leaving-pr-comments`.

**Chain.** `full-send` calls `sol-loop`, `file-pr` and `babysit-pr`.
`full-stop` is the same journey that stops at the merge decision. Several
skills share `leaving-pr-comments` as a formatter.

**Fleet.** `council` starts three read-only delegates in parallel on models
from different providers, and loops until they are satisfied. It uses T3
Code's `delegate_task` after reading `orchestrator_capabilities`. Known fixes
and open PR comments are dealt with first. The parent checks each answer as
it arrives, edits nothing while a delegate reads the same checkout, asks for
a score out of 10 per round, keeps the scores in a table in the PR
description, reports a member that cannot run rather than substituting, and
fights scope creep across rounds.

**Where the council here differs** (2026-12-01). Both run
three providers at once, read-only, and the parent plans from all the
answers. Here:

- **A cap.** Three rounds, then the owner decides. Theo's loops until every
  delegate is satisfied.
- **A verdict for a gate.** The `Factory-Review:` line follows the voices'
  own verdicts, and a finding proved by a run blocks. Theo's parent fixes
  what it agrees with, and nothing gates on the result.
- **Every finding gets a written outcome.** Declines stay in the record with
  their reasons, and a contradiction between voices is settled by evidence
  or put to the owner. Theo's parent summarizes the useful findings.
- **The record is one PR comment**, edited in place, not the PR description:
  the gate script reads comments.
- **A fix with nothing blocking** gets one voice's check of the fix diff,
  not a fresh round of three.
- **Models by tier and quota.** Each voice is at the review level's tier, on
  a provider above the quota floor. A replacement may stand in when it is
  named as one. Theo names the latest flagship of each provider.
- **Every review, by rule.** Theo's runs when the user says "council".

**Validation.** The merge gate is written as conditions that can each be
checked on the latest commit: proof covers the whole diff, required checks are
green, bot findings are fixed or dismissed with a reason, no person has
requested changes, the branch is current. Admin bypass is banned. Proof must be
evidence seen in the session. When blocked, the default is to leave the PR
open.

**Personal config** such as which models sit on the council stays in
`AGENTS.md` or `CLAUDE.md`, so a skill update does not overwrite it.

**Unverified:** that his personal global `AGENTS.md` and fleet repository are
unpublished, and the existence of a talk titled "Delete your CLAUDE.md". Both
appeared only in secondary summaries.

Sources: <https://github.com/t3dotgg/tstack>,
<https://github.com/pingdotgg/t3code/blob/main/AGENTS.md>

### Jesse Vincent, `obra/superpowers`

**Structure.** About fifteen skills that trigger automatically and are
described as mandatory workflows: brainstorming, worktrees, writing plans,
subagent-driven development, test-driven development, requesting and receiving
code review, finishing a branch, systematic debugging, verification before
completion.

**Fleet.** A controller dispatches one fresh implementer per task.
Implementers do not run in parallel and cannot dispatch. They write full
reports to files and return only a status: `DONE`, `DONE_WITH_CONCERNS`,
`NEEDS_CONTEXT` or `BLOCKED`.

**Validation.** Each task is reviewed for spec compliance and for code
quality. The fix loop runs three rounds with the original implementer, then
escalates to a stronger model, with a cap. Unresolved findings go into a
ledger file. The controller may not advance while a Critical or Important
finding is open. A progress ledger is kept in a file because conversation
memory does not survive compaction.

Sources: <https://github.com/obra/superpowers>

### Anthropic

**Skill authoring.** Only the name and description are always loaded. The
description says what the skill does and when to use it. Keep the body under
500 lines, references one level deep. Write evaluations first, at least three
scenarios, and test on weak and strong models. Prefer a validation script for
fragile operations.

**Claude Code practice.** Instructions in `CLAUDE.md` or a skill are advisory.
"If something has to happen every time, make it a hook." Review with a fresh
subagent that has not seen the conversation, and tell it to skip style.

**Multi-agent systems.** A lead agent gives each worker an objective, an
output format, tools and boundaries. Effort scales with complexity, because a
multi-agent run costs many times what a single chat does. The lead keeps its
plan in external memory.

**Agent patterns.** Five named shapes: chaining, routing, parallelisation,
orchestrator and workers, evaluator and optimiser. Use the simplest that
works, check against ground truth from the environment, and cap iterations.

**Unverified:** the details usually attributed to Boris Cherny's personal
workflow (parallel sessions, a short shared `CLAUDE.md` updated after every
mistake, a formatter hook). The original thread could not be read. Only
third-party summaries were available.

Sources:
<https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices>,
<https://code.claude.com/docs/en/best-practices>,
<https://www.anthropic.com/engineering/multi-agent-research-system>,
<https://www.anthropic.com/engineering/building-effective-agents>

### Where they agree

| Pattern | Who | Here |
|---|---|---|
| A fresh context for every worker | Pocock, Superpowers, Anthropic | `dispatch`: the worker brief is all a worker gets |
| The reviewer is not the author | All four | `factory-review`, and the gate |
| Review against the written spec | Pocock, Superpowers | `factory-review`: the Spec axis |
| Spec and tickets are durable files with behavioural acceptance | Pocock, Superpowers, Anthropic | `factory-spec`, `tickets` |
| Small descriptions, thin skill files, detail in references | Pocock, Anthropic | Size limits in `validate.mjs` |
| Skills are composed from small parts | Pocock, Theo, Superpowers | Layers 2 and 3 |
| The orchestrator passes pointers, not content | Pocock, Superpowers, Anthropic | `dispatch` section 5 |
| Evidence before "done" | Theo, Superpowers, Anthropic | `build`: Prove it. `report-format.md` |

### Where they disagree, and the choice made here

| Question | Positions | Choice here | Reason |
|---|---|---|---|
| Automatic or by name | Superpowers triggers automatically. Pocock makes side-effecting skills explicit. Theo uses trigger phrases | Everything by name | A measured audit here found most automatic triggering was noise |
| Parallel builders | Pocock runs them in parallel worktrees. Superpowers forbids it | Allowed, behind a gate and caps, starting in pilot mode at one | Parallel work raised total tokens here, and review is the bottleneck |
| Shape of review | Pocock: two axes, no verdict. Superpowers: one reviewer, hard gate. Theo: cross-provider council to agreement | Two axes, one verdict, hard gate. Three voices from three providers on every review, weighed by the PR's thread, the verdict the voices' own (until 2026-12-01: one voice by default, more with risk; until 2026-11-27: cross-provider only for high risk, and a council only through `10x`) | A verdict is needed to gate. Fixing for one voice and then asking the next bloated PRs and fixed the wrong things |
| Enforcement | Mostly prose. Only Anthropic's docs push rules into hooks | Scripts for what can be checked, and an honest table of what is still prose | "Prose is not a mechanism" was this project's own finding |
| How many skills | Pocock about 27. Theo 9. Superpowers about 15 | 14, of which 6 are typed | The owner wanted a small set of main skills |
| Router | Pocock has `ask-matt`. Theo has none | `factory` routes and also manages | The owner wanted one command that manages everything |

### What was taken from whom

| Idea | From | Where it lives here |
|---|---|---|
| Label state machine and `ready-for-agent` | Pocock | `tickets` |
| Tickets as behaviour, no file paths in the body | Pocock | `tickets`, `factory-improve/brief-format.md` |
| The frontier of unblocked tickets | Pocock | `tickets`, `dispatch` |
| Per-repo facts in a file written once | Pocock | `templates/factory.md` |
| Two review axes | Pocock | `factory-review` |
| A merge gate of checkable conditions, and "leave it open" | Theo | `factory-ship`, `harness/scripts/gate.mjs` |
| Stop at the gate by default, merge only on a word | Theo (`full-stop`, `full-send`) | `factory-ship` |
| Council of three providers | Theo | `factory-review/council.md` |
| Known fixes before the voices, answers checked as they arrive, a score out of 10 per round | Theo | `factory-review/council.md`, `factory-review/verdict.md` |
| Status codes for worker reports | Superpowers | `dispatch/report-format.md` |
| A ledger in a file | Superpowers | `factory` |
| A capped fix loop that escalates | Superpowers | `factory-review` |
| Subtract before you add | Gebert (`ponytail`) | `build`: the ladder |
| Reproduce and rank causes before patching | Brussee (`caveman`), Pocock | `build`, `mid` |
| Objective, output format, tools, boundaries | Anthropic | `dispatch`: the worker brief |
| Scale effort to complexity | Anthropic | `factory-improve/sizing.md` |
| Hooks for rules that must always hold | Anthropic | `validation.md`, next steps |
| Evaluation scenarios, tested on weak and strong models | Anthropic | `evals/` |
