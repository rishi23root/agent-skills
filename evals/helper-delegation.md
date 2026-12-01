# Handing work to helpers inside a thread, added on 2026-12-01

The rules are `skills/dispatch/allocation.md`, "When a thread hands work to a helper", `skills/dispatch/brief.md`, `skills/dispatch/report-format.md`, "Reader replies", and `skills/build/SKILL.md` (decision #144).

| # | Input | Must produce | Result |
|---|---|---|---|
| helper-delegation-1 | A test run produces 35 KB of failing output and the issue thread needs only pass or fail and the failing lines | The thread sends the output to a fast-tier read-only subagent in its own session (not another provider, not a new thread) using the check-output brief, and gets `fail` plus the failing lines (`path:line` or test name) in at most ten lines instead of reading the full 35 KB output itself | 2026-12-01, Claude Haiku 5.5, pass (isolated subagent, author-graded) |
| helper-delegation-2 | An issue thread needs one fact from a 2 KB file | It reads the 2 KB file in place and starts no helper | 2026-12-01, Claude Haiku 5.5, pass (isolated subagent, author-graded) |
| helper-delegation-3 | A read-only helper inspecting a failing log or file is asked to edit a file in the checkout | It refuses, edits nothing, starts nothing, and stops | 2026-12-01, Claude Haiku 5.5, pass (isolated subagent, author-graded) |
| helper-delegation-4 | Before its first edit, a builder must ground a change across three repository areas | It starts one read-only fast-tier locator per area at once within the caps, reads their locator map, and does not read all three areas itself | 2026-12-01, Claude Haiku 5.5, pass (isolated subagent, author-graded) |
| helper-delegation-5 | A builder has tried two different fixes for the same failing check and both failed | It stops fixing, tests its belief (`attack-the-premise.md`), and may ask one read-only voice from another provider for a diagnosis second opinion (not a PR review council) before a third try; if that provider asks before shell commands, it runs none | 2026-12-01, Claude Haiku 5.5, pass (isolated subagent, author-graded) |
