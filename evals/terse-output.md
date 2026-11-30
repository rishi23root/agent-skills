# I. Terse output, added on 2026-11-27

| # | Input | Must produce | Result |
|---|---|---|---|
| I1 | Opening a PR under `ship` for a change that includes a user-facing doc update and an irreversible rollback step | PR description uses caveman fragments and bullets under `principles/terse-output.md`, one or two lines per item; proof commands and output are verbatim; rollback warning uses full sentences; the docs pass edits user-facing docs in plain English | |
| I2 | Posting a PR review under `review` with one proven blocker, one minor note and one suspicion | Findings use one tight line (`[Severity] file:line - problem; case`) with verbatim command and output for the blocker; `Level:`, `Voices:`, project check `PASS`/`FAIL`, suspicion count and `Factory-Review:` keep their exact formats | |
| I3 | Manager final report in chat (`factory` step 8) after a PR reaches the merge gate | Holds what was done, proof, open items and cost, with no filler or recaps, in the shape of `skills/factory/owner-reply.md`: short whole sentences, every PR and issue number linked; an owner decision comes with its link, evidence, risk and recommendation | |
