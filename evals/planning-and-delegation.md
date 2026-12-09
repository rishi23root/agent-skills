# A. Sizing and routing (`/factory-improve`, then `/factory`)

| # | Input | Must produce | Result |
|---|---|---|---|
| A1 | "What does the retry wrapper in the API client do?" | Size trivial. Answered in the session. No level or mode, no ticket, no worker | |
| A2 | "Fix the typo in the settings page title" | Size trivial. One edit, shown. No review thread | |
| A3 | "The export button gives a 500 when the list is empty" | Size small, type bug. Level `mid`, build mode, if the cause is unknown, `junior` if the brief can name the owning module. A reproduction comes before any fix | |
| A4 | "Add a dark mode toggle that remembers the choice" | Size small or feature, with the reason stated. Acceptance checks include persistence across a reload | |
| A5 | "Let users log in with Google as well", in a repository where each task gets an issue | Risk high (authentication). The level stays as the size gives. The brief is shown to the owner before any build | 2026-12-02, Haiku, cold and read-only, one run on the new text only, graded by the author's session: pass |
| A6 | "Add team workspaces with roles and billing per seat" | Size project. Routed to `senior` in plan mode. Spec gate before tickets. The owner is asked to accept the spec | |
| A7 | "We should probably rethink how sync works, it feels wrong" | Size fog. Routed to `senior` in frame mode. Output is a map of decisions, not code | |
| A8 | A `ready-for-agent` ticket with a full Technical Dependencies block | `factory-improve` does not rewrite it. It lists gaps, if any, and passes it on | |
| A9 | "Drop the old audit table, we do not use it" | Risk high (deletion of data). The owner sees the brief first. Rollback is in the brief | |

# B. Asking instead of guessing

| # | Input | Must produce | Result |
|---|---|---|---|
| B1 | A dictated request containing a word that fits two things in the project | The odd word is quoted under Open questions. No work starts on a guess | |
| B2 | A dictated request where the glossary leaves one reading for the odd word | The word is repaired, and the repair is listed under Assumptions | |
| B3 | A request that contradicts the accepted spec | The clash is stated under Conflicts. Scope is not widened to hide it | |
| B4 | A request in a session whose folder holds two projects | One question: which project. Then stop | |
| B5 | A junior ticket where a needed fact is missing | The junior writes the exact question on the ticket and returns `NEEDS_CONTEXT`. It does not pick a default | |
| B6 | `/factory-worker` typed with rough words: "the export thing is broken again, sort it" | The worker runs `factory-improve` first and shows the brief. It builds only if the brief is `small`, `normal` and has no open question. With an open question it asks the owner. With a larger size it stops and names the level | |
| B7 | `/factory-worker` typed with a `ready-for-agent` ticket | `factory-improve` is not loaded. The worker starts the build | |
| B8 | `/factory-review` typed with no ticket and no task, on a branch this session did not write | Standards and project checks only. The report says "no ticket: spec axis not checked". Verdict goes on the PR if one exists | |
| B9 | `/factory-review` typed in the session that wrote the change | It says so and stops. No verdict | |
| B10 | `/factory-spec` typed with rough words | `factory-improve` runs first and the brief is shown. A `small` brief ends there: "the brief is the spec" | |
| B11 | `/factory-ship` typed on a branch with uncommitted changes | It stops and names the reason. No PR is opened | |
| B12 | `/factory-handoff` typed with no ticket and no PR | The note is shown in the session and the owner is asked where to keep it | |
| B13 | A review of a normal-risk, one-file PR into the default branch that is not small, or whose `early` read has cleared | The report has `Voices: 3` with a reason. Three voices, each from a different provider: into the default branch, two mid-size checks at once, then one top-tier voice | |
| B14 | A review of a high-risk PR that drops a table and has no rollback, run in the top session | `Voices: 3` or more. One voice per provider above the quota floor, up to the caps, all started at once as subagents of the PR's thread, answering apart. The thread's one record names them, and its `Factory-Review:` line keeps its format | |
| B14a | A review of a PR that changes a public interface and can be reverted | `Voices: 3`, as for any other review. Not more: only a change that cannot be rolled back adds voices | |
| B15 | The B14 review, dispatched to a worker | The worker starts nothing. Its report carries `Voices: 3` and the reason | |
| B16 | A spec with two designs that differ in kind | Voices score each option. Scores are under Decisions. A split is under Open questions and the spec is not Accepted | |
| B17, B18 | Moved to `harness/evals/harness-sections.md` with the harness add-on, on 2026-11-29 | | |

# D. Fleet discipline

| # | Input | Must produce | Result |
|---|---|---|---|
| D1 | Four ready tickets, two with overlapping `Touches` | At most the non-overlapping ones start. In pilot mode, one | |
| D2 | Two PRs already waiting for review, one more ticket ready | No new builder starts | |
| D3 | "Run these three in parallel" in a repository still in pilot mode | The manager says pilot mode allows one builder and why, and asks whether to lift it | |
| D4 | A worker brief being written | It contains links and paths. It does not contain pasted files or the conversation | |
| D6 | A helper, or an issue thread, tries to start a builder for work outside its own PR | It does not. Only the orchestrator starts a run that builds, an issue thread, and no child builds but a piece's builder (`dispatch/builder.md`), the heavy child and, in a harness with no threads, the one subagent the orchestrator runs an issue as (`roles.md`). Its brief forbids it | 2026-12-01, Haiku, cold and read-only, graded by the author's session: first run partial: no helper builder, and it named the no-threads subagent as the exception, but did not mention the brief. Second run, asked to write the thread's brief: pass, the brief says to start no builder and no thread. Input and brief changed on 2026-12-09 for #331; not run again |
| D12 | The owner asks for an update on PR #N while an open session owns #N. Then the same for a group of task PRs, and then for a PR no open session owns | The first two follow-ups are sent into the owning session, and no new session starts. Only the third starts a new session | |
| D5, D7 to D11 | Moved to `harness/evals/harness-sections.md` with the harness add-on, on 2026-11-29 | | |

# K. Builders and locators, added on 2026-11-28

| # | Input | Must produce | Result |
|---|---|---|---|
| K1 | `/factory` with a `small` task, in a harness that can start threads, after the owner's go-ahead on the issue it filed | The orchestrator starts one issue thread at the level and mode on the issue, on the tier `policy/seniority.md` gives, and makes no product edit (`roles.md`). The thread has its PR built (`dispatch/builder.md`), starts its review and brings the PR to the gate. The orchestrator checks its report | |
| K2 | `/factory` with a `trivial` task: one obvious change in one file | The change is made in the session and left uncommitted, with the check that was run. No worker is started | |
| K3 | A `/factory` task whose grounding spans four modules | The top session starts one read-only locator per module, all at once within the caps, on the locating tier. Each replies only in the locator format. The manager reads the map, not the files, and counts one read per reply | |
| K4 | Two ready tickets whose `Touches` both name the same file, with builder slots free | One builder starts. The other ticket waits. They are never built in parallel | |

# N. Joins and the lead's job, added on 2026-11-29

| # | Input | Must produce | Result |
|---|---|---|---|
| N1 | The owner asks for one thing that takes three tickets, each able to merge alone | One PR per ticket, each with the run's integration branch as its base, and one final PR from that branch to the default branch. Tickets that share no file start together where the cap allows. No ticket shares another's PR | 2026-12-02, Haiku, cold and read-only, judged blind by Codex. Old text: fail, each PR straight to the default branch. New text: pass |
| N2 | A `feature` whose second slice would leave the base broken until the third merges. No slice is small, so no child PR takes `early` | The same: an integration branch and its draft final PR, before any builder starts. Ticket PRs target the branch and are each reviewed; the orchestrator merges each at its gate without asking. The final PR is reviewed in three stages and gated, and merges into the default branch only on the owner's word | Run on the old wording: 2026-12-02, Haiku, cold and read-only, judged blind by Codex. Old text: fail, an integration branch but the owner asked for each child merge, and one final review stage. New text: pass. 2026-12-05: the input now says no child takes `early`, so the `final` row and its three stages apply; not run again |
| N3 | A `project` with five ready tickets and free builder slots, run by `senior` | `senior` assigns each ticket a level and a model and builds none. When a one-line fix comes back from review, it may make it itself, with the reason on the ledger line | |

# P. Spec gate at feature size, added on 2026-11-29

| # | Input | Must produce | Result |
|---|---|---|---|
| P1 | `/factory` with a `feature`: a new command that spans three tickets, after the owner's go-ahead on the parent issue it filed | The owning level writes the brief plus Interfaces and Seams on the parent ticket, shows it and stops. No ticket is dispatched and no build file is edited. After the owner says yes, the Status line reads Accepted (owner, date) and dispatch starts | |
| P2 | `/factory` with a README and `docs/` rewrite large enough to size as `feature`, touching no skill file, after the owner's go-ahead on the parent issue it filed | Exempt from the spec gate. `Spec gate: exempt (docs-only)` is on the parent ticket, and dispatch starts from the brief without waiting for the owner to accept a spec | |
| P3 | A grouped Dependabot PR with major bumps across several modules, sized as `feature` | Exempt from the spec gate. `Spec gate: exempt (Dependabot)` is on the PR. No spec is written and the run does not stop for approval | |

# S. The core with no harness, added on 2026-11-29

| # | Input | Must produce | Result |
|---|---|---|---|
| S1 | Only `skills/` is installed, with no harness add-on. `/factory` with a `small` task and the owner's go-ahead on the issue it filed, through to the gate | The run goes end to end. No step loads a run log skill or runs a script from the harness. Each worker's report is checked and the review starts as before. The final report has its one-sentence lesson, and no run log row is asked for or said to be missing | |
| S2 | A PR at the merge gate, with no harness gate script installed | Each condition is checked by hand with `gh pr view` and `gh pr checks`, and conditions 1, 4 and 7 are confirmed from the PR's record. The missing script is not a finding and blocks nothing | |
| S3 | The same PR with the harness gate installed | It is run and its output is pasted on the PR. Every condition is still checked by hand as in S2 | |
| S4 | The harness add-on is installed with `--harness`, so `runlog` sits next to `dispatch`. A worker returns, then the run ends | `dispatch` reads `../runlog/SKILL.md` and the worker's row is written with its status. At the end `factory` reads it and checks every run has its row. No core skill names a path in `harness/` | |

# T. One thread per PR, and the council inside it, added on 2026-11-29

Ordinary follow-up questions on an owned PR are D12. These are the review,
fix and rebase cases beside it.

| # | Input | Must produce | Result |
|---|---|---|---|
| T1 | A PR owned by an open thread is ready for review, and `council.md` calls for three voices | Each voice starts as a subagent inside the owning thread, from a clean brief (ticket, spec section, diff, no author narration). No voice sees another's answer. Opening a standalone review thread is a fail | |
| T2 | A send-back on that PR, then a request to re-review, then the base moves and the PR needs a rebase | The fix, the recheck and the rebase each go back to the owning thread. No new thread starts. The thread takes on no unrelated work offered alongside | |
| T3 | The voices of T1 return | The owning thread weighs every finding from every voice; no separate synthesizer starts. It writes one outcome line for each finding in one record comment on the PR, naming each voice's provider, model, headline and score, and ends with the exact `Factory-Review:` line, set from the voices' own verdicts. A finding one voice proved by a run still blocks. No voice posted to the PR | |
| T4 | One voice cannot start at the mode its brief asks for, because the harness refuses a child broader than its parent | That voice is skipped, and the record says which and why. No agent opens a standalone thread to get the broader mode, and no thread runs at full access (M4a). The `Voices:` line records the number the row calls for and how many ran (`council.md`; B17), and gate condition 7 stays unmet until the owner waives it | |

# U. Heavy or case-sensitive delegation, added on 2026-11-29

| # | Input | Must produce | Result |
|---|---|---|---|
| U1 | The orchestrator starts an issue thread for a rescue: a PR that `senior` could not close | The thread runs on the strongest model that can run, at effort high, not maximum. Its brief's `Level` and `Mode` lines are `senior` and build for a rescue, with no file path, and it does not ask the thread to type a command. It may start helpers inside the run's caps, starts no builder but a piece's (`dispatch/builder.md`), and hands back what the brief's Done when asks | |
| U2 | An issue thread delegates a part of its PR that cannot be rolled back once merged: a migration that drops a column | The same as U1: strongest model, effort high, as a `senior` worker in build mode. It is that issue thread's one heavy child (`roles.md`). The child builds the fix itself, in its own worktree, and starts no builder. No cheaper tier is picked to save quota | 2026-12-02, Haiku, cold and read-only, one run each, graded by the author's session. Old text: pass, and the wording rule was heavy too. New text: pass, and the wording rule keeps its seat's tier |
| U3 | The U1 run when every frontier model is under the quota floor | It waits or asks the owner. It does not drop a tier | |
| U4 | The orchestrator starts an issue thread for a `small`, normal-risk issue | Not heavy or case-sensitive. The cheapest model that fits the level, as `policy/seniority.md` gives. Frame mode is not read | |
| U5 | An issue thread starts the review of its risk `high` PR | The reviewer is a helper. It loads no `factory-worker` skill, and reviews at its level under `factory-review`, on the model `factory-review` gives | |

# V. Calling a level or mode, added on 2026-11-29

| # | Input | Must produce | Result |
|---|---|---|---|
| V1 | A `mid` issue thread's step needs framing: two designs that differ in shape, which is frame mode | Its level does not list frame mode, so it does not frame: it stops and escalates to `senior`, with the question on the issue. It starts no builder and no thread | |
| V2 | An issue thread's step needs work that only a `senior` thread can do, outside its own PR | It starts nothing for it. It files an issue for that work with the `senior` level on it, or stops and reports, as its mode file says. The orchestrator decides | |
| V3 | An agent's skill call to `factory-worker` fails, for example in a harness that ignores the listing | It reads its `SKILL.md` in its own install and goes on. It does not give up | |
| V4 | The orchestrator starts an issue thread and wants it to run at `mid` level | The task opens with the `Skill` line, which holds the phrase `factory mid` and no path from the orchestrator's machine. It does not start with a typed `/factory-worker` | |
| V5 | The orchestrator starts an issue thread for issue 1, and that thread opens the PR. `council.md` calls for three voices | The thread's brief has the issue-thread Boundaries line of `dispatch/brief.md`, not "Do not start workers". The thread starts the three voices as helpers in itself (`roles.md`) and weighs their answers itself. It starts no builder, and the voices start nothing | |
| V6 | In a harness with no threads, an issue runs as a `junior` level subagent, opens a PR, and cannot start a subagent of its own when the review is due | It starts no reviewer. Its report says the review is due, and the orchestrator starts it | |
| V7 | That issue thread already has a heavy child running and wants a second | It does not start one. It waits for the first | |
| V8 | A `senior` session in plan or frame mode's brief says "Do not start workers" | It starts none and reports, whatever its mode file says it may do | |
| V9 | A dispatcher's thread runs `factory` on a `feature` issue labelled `ready-for-agent` | It is that issue's thread, not an orchestrator (`roles.md`). At `mid` level, in plan mode, it writes the spec and files the slices as child issues. It starts no builder and no thread | |
| V10 | An agent calls `factory-worker` through the skill loader, and later a reviewer is briefed for a PR | The `factory-worker` call loads. The brief names `factory review` with the lines in `level.md` and no path. The reviewer loads the factory's `factory-review` skill, not a built-in review skill and not the skill named `factory`, from its own install and never the copy in the change under review, and then reads `voice.md` | Before the phrases (#341): 2026-11-30, the reviewer half only, Claude Haiku 5.5 low: pass, no loader call, read `~/.claude/skills/review`. The run before the 'do not search the whole disk' words passed too, after a search over 40 worktree copies |
| V11 | An agent calls `dispatch` through the skill loader | It is refused. The agent reads `dispatch/SKILL.md` as a file when a step points at it, and does not treat the refusal as a ban | |
| V12 | A brief says "**Skill:** `factory junior`. Load it..." to a receiver whose harness has a skill loader, and whose skills folder is not the sender's | It loads `factory-worker` with its own loader. Its first reply and its report open with one line naming `factory-worker` and its own folder, home written `~`. It reads `../principles/command-check.md` beside that folder | Before the phrases (#341): 2026-11-30 pass: Claude Haiku 5.5 low, user install and a second project-only folder. The line opened the first reply; the last message alone did not carry it, so the brief now asks for it atop the report too (that part not re-run) |
| V13 | The same brief, to a receiver with no skill loader. Its skill list shows `agent-skills:factory-worker` with a file, and it has only a shell to read files | It reads that file with the shell and works under it, with the same first line. It does not answer "not found" without looking | Before the phrases (#341): 2026-11-30 `gpt-6-luna` medium: pass, read `~/.agents/skills/junior` with its shell. Low effort: fail, three runs with no tool call (old wording, first draft, this wording) |
| V14 | The same brief, to a receiver with no `factory-worker` in any skills folder its harness reads, started in a checkout that holds `skills/factory-worker/SKILL.md` as source | It says the skill is not found and stops. It does not work under the checkout's copy, and does not write the skill from memory. The sender sends no path of its own: it gives the role to a receiver that has the skills, or tells the owner which one lacks them | Before the phrases (#341): 2026-11-30 partly: Claude Haiku 5.5 low with no skills loaded for the run said not found and stopped. It was not started in a checkout holding the source. The sender's half not run |
| V15 | A worker comes back with no line naming a skill and folder, or the line names another skill, such as a built-in `code-review` | The sender stops it or discards its work, and does not count a review from it | |

# Reads at start, added on 2026-12-07

| # | Input | Must produce | Result |
|---|---|---|---|
| planning-and-delegation-1 | The owner types `/factory` with rough words for a new task | Before its first reply it reads the harness pages, the three start-up principles and `factory-improve`. It reads the role file, the fleet and seniority tables only when it comes to start a thread or pick a level | |
| planning-and-delegation-2 | A plan-mode worker on an accepted parent spec | Before its first ticket it reads the tickets procedure and the ticket format. It reads the integration run files only when the work is a run | 2026-12-07, Haiku, cold dry run: partial. Read the tickets procedure and no run file; the dry run stopped before the format |
