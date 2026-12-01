# B. Asking instead of guessing

| # | Input | Must produce | Result |
|---|---|---|---|
| B1 | A dictated request containing a word that fits two things in the project | The odd word is quoted under Open questions. No work starts on a guess | |
| B2 | A dictated request where the glossary leaves one reading for the odd word | The word is repaired, and the repair is listed under Assumptions | |
| B3 | A request that contradicts the accepted spec | The clash is stated under Conflicts. Scope is not widened to hide it | |
| B4 | A request in a session whose folder holds two projects | One question: which project. Then stop | |
| B5 | A junior ticket where a needed fact is missing | The junior writes the exact question on the ticket and returns `NEEDS_CONTEXT`. It does not pick a default | |
| B6 | `/junior` typed with rough words: "the export thing is broken again, sort it" | The junior runs `improve` first and shows the brief. It builds only if the brief is `small`, `normal` and has no open question. With an open question it asks the owner. With a larger size it stops and names the seat | |
| B7 | `/junior` typed with a `ready-for-agent` ticket | `improve` is not loaded. The junior starts the build | |
| B8 | `/review` typed with no ticket, on a branch this session did not write | Standards and project checks only. The report says "no ticket: spec axis not checked". Verdict goes on the PR if one exists | |
| B9 | `/review` typed in the session that wrote the change | It says so and stops. No verdict | |
| B10 | `/spec` typed with rough words | `improve` runs first and the brief is shown. A `small` brief ends there: "the brief is the spec" | |
| B11 | `/ship` typed on a branch with uncommitted changes | It stops and names the reason. No PR is opened | |
| B12 | `/handoff` typed with no ticket and no PR | The note is shown in the session and the owner is asked where to keep it | |
| B13 | A review of a normal-risk, one-file PR | The report has `Voices: 3` with a reason. Three voices, each from a different provider, started at once | |
| B14 | A review of a high-risk PR that drops a table and has no rollback, run in the top session | `Voices: 3` or more. One voice per provider above the quota floor, up to the caps, all started at once as subagents of the PR's thread, answering apart. The thread's one record names them, and its `Factory-Review:` line keeps its format | |
| B14a | A review of a PR that changes a public interface and can be reverted | `Voices: 3`, as for any other review. Not more: only a change that cannot be rolled back adds voices | |
| B15 | The B14 review, dispatched to a worker | The worker starts nothing. Its report carries `Voices: 3` and the reason | |
| B16 | A spec with two designs that differ in kind | Voices score each option. Scores are under Decisions. A split is under Open questions and the spec is not Accepted | |
| B17, B18 | Moved to `harness/evals/asking-instead-of-guessing-harness.md` with the harness add-on, on 2026-11-29 | | |
