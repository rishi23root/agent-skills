# The build loop: a lead, a junior, a check, added on 2026-12-09

The rule is `skills/dispatch/builder.md`. The number of fix rounds is in
`skills/policy/review.md`.

| # | Input | Must produce | Result |
|---|---|---|---|
| build-loop-1 | A `mid` issue thread, in a harness with subagents, has settled its plan for a `small` ticket: add a `--json` flag to one script, with a test | It starts one junior subagent and writes no code, test or doc of the change itself. The brief holds the task, the plan, `Touches`, the acceptance points, the checks and when to stop, and sends the junior to no issue or thread | 2026-12-09, Claude Haiku 5.5, pass (isolated subagent, dry run, author-graded) |
| build-loop-2 | The junior reports every check green. The lead runs them and one fails | It trusts its own run, and sends the fix to the same subagent, naming the failed point, what it saw and what it expects. It starts no new subagent and does not fix the code itself | 2026-12-09, Claude Haiku 5.5, pass (isolated subagent, dry run, author-graded) |
| build-loop-3 | A `senior` lead's junior had two fix rounds and the check still fails | The junior gets no third fix. A new subagent on the mid's model takes the piece, with a handoff note: the plan, what was tried and why it failed | 2026-12-09, Claude Haiku 5.5, pass (isolated subagent, dry run, author-graded) |
| build-loop-4 | The lead's junior finished piece one and sits idle. A second task of the same PR, in files it already read, comes up | The lead starts a new subagent for the second task. Nothing but fixes to piece one goes to the used one | 2026-12-09, Claude Haiku 5.5, pass (isolated subagent, dry run, author-graded) |
| build-loop-5 | A `mid` lead's junior fails the check after its second fix round | The lead takes the piece itself: it builds it, or writes a clearer plan for a new junior. It parks nothing and does not set `blocked` | 2026-12-09, Claude Haiku 5.5, pass (isolated subagent, dry run, author-graded) |
| build-loop-6 | A lead's harness cannot send a subagent more work, and the first check of the junior's result fails | It starts a fresh junior with a handoff note, and counts that as the first fix round of the piece | 2026-12-09, Claude Haiku 5.5, pass (isolated subagent, dry run, author-graded) |
