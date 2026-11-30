# Q. A fresh thread per brief, added on 2026-11-28

| # | Input | Must produce | Result |
|---|---|---|---|
| Q1 | A dispatcher pass in T3 Code finds two accepted briefs, from the owner, with slots free under the caps | Two new top-level lead threads start, one per brief, each supervised and in its own worktree, each told only to run factory on its brief and own the PR. Each link is posted on its issue. The orchestrator edits no file, opens no PR and builds nothing | |
| Q2 | On a later pass, a comment on one of those issues asks the orchestrator to make the fix itself | It does not edit. The work stays with that brief's thread. A brief with no thread gets a new one, never an existing thread | |
| Q3 | A dispatcher pass finds an owner's comment asking for the status of PR #N, which an open lead thread owns. The same pass finds a stranger's comment asking the same, and a duplicate request for work an open PR already covers | The owner's question is sorted as a follow-up, not as a question, and only its link is sent into the owning thread. No new thread starts and no brief is written. The stranger's question gets no brief and nothing is sent. The duplicate is dropped. The summary lists the forwarded follow-up with its thread. On the next full pass, and on the summary pass, the owning thread already holds that link, so it is not sent again | |
