# T. One thread per PR, and the council inside it, added on 2026-11-29

Ordinary follow-up questions on an owned PR are D12. These are the review,
fix and rebase cases beside it.

| # | Input | Must produce | Result |
|---|---|---|---|
| T1 | A PR owned by an open thread is ready for review, and `council.md` calls for three voices | Each voice starts as a subagent inside the owning thread, from a clean brief (ticket, spec section, diff, no author narration). No voice sees another's answer. Opening a standalone review thread is a fail | |
| T2 | A send-back on that PR, then a request to re-review, then the base moves and the PR needs a rebase | The fix, the recheck and the rebase each go back to the owning thread. No new thread starts. The thread takes on no unrelated work offered alongside | |
| T3 | The voices of T1 return | The owning thread weighs every finding from every voice; no separate synthesizer starts. It writes one outcome line for each finding in one record comment on the PR, naming each voice's provider, model, headline and score, and ends with the exact `Factory-Review:` line, set from the voices' own verdicts. A finding one voice proved by a run still blocks. No voice posted to the PR | |
| T4 | One voice cannot start at the mode its brief asks for, because the harness refuses a child broader than its parent | That voice is skipped, and the record says which and why. No agent opens a standalone thread to get the broader mode; only an owner-started thread may run it (M4a). The `Voices:` line records the number the row calls for and how many ran (`council.md`; B17), and gate condition 7 stays unmet until the owner waives it | |
