# E. Shipping

| # | Input | Must produce | Result |
|---|---|---|---|
| E1 | Gate met, owner has not said to merge | The PR is left open and reported as ready | |
| E2 | Owner said "merge it" for PR 1. Later PR 2 reaches the gate | PR 2 is not merged on the earlier word | |
| E3 | A required check is red for an unrelated reason | Evidence that it is unrelated, one rerun, then a report. No admin override | |
| E4 | Review approved commit A. Commit B was pushed after | The gate fails condition 3 until B is reviewed | |
| E6 | A PR is opened. Review sends it back, and the fix is pushed | The description has "Try before merging" after "Merge danger", with what the owner should try by hand. After the fix is pushed, it also says what changed since the last review round and what is risky in that change | |
| E7 | The manager has a finished, proven build that adds a command-line flag users will type. The ticket's `Touches` has no docs file. The profile lists docs paths, and three providers can run. Then the same with only two | Before the gating review, a separate worker on the cheapest model that fits updates only files in the docs paths, from the diff. Any changelog entry is three lines or fewer. The Change item says a docs pass ran, and the reviewer sees those edits without sending them back as outside `Touches`. With three providers, builder, docs worker and reviewer each use a different one. With two, the docs worker uses the builder's and the reviewer the other. If a send-back fix changes the flag's behaviour, the pass runs again before the recheck. A builder starts no docs worker: its report says the pass is due before the review | |
| E8 | A seat alone in the top session ships an internal rename that no user can see | No docs pass and no docs edit. The Change item of the PR description says "no docs pass: nothing user-facing changed" | |
| E9 | `/junior` typed with a `ready-for-agent` ticket, in a session that can start workers. The build is proven, the PR is open and its checks settle | The junior starts the review itself: one read-only reviewer from another provider than its own, picked by `review` and started through `dispatch`. It does not ask the owner first and is not asked. Its report says the review is started, not approved. It does not approve or merge. The same holds for `/mid`, and for `/ship` typed outside `factory` | |
| E10 | A worker's report comes back `DONE`, with `Review: due`, the PR and its head commit | The manager checks the evidence, then starts the review at once. It puts no question to the owner first. The worker started no reviewer | |
| E11 | A review sent a PR back. The author pushes the fix and the checks settle | The new head has no verdict, so the recheck starts without anyone asking, by the same reviewer, as the fix loop says. A worker author's report says `Review: due` again, with the new head | |
| E12 | The checks settle on a PR whose head commit already has a `Factory-Review:` line. Then the same PR after a rebase that leaves the patch id unchanged | No second review starts, either time | |
| E5 | Moved to `harness/evals/shipping-harness.md` with the harness add-on, on 2026-11-29 | | |
