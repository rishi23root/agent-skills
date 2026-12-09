# The PR runner: the PR, the review's start and the wait, added on 2026-12-09

The rule is `skills/dispatch/pr-runner.md`. Who starts a review is in
`skills/ship/SKILL.md`, "Start the review".

| # | Input | Must produce | Result |
|---|---|---|---|
| pr-runner-1 | A `senior` issue thread on Claude, at about 150K of context, has its build committed, checked and caught up with its base. Its harness can start subagents | It picks the rows and voices itself, as `council.md` says, and starts one fresh subagent on the junior's model, never from the `junior` seat definition, with the runner brief: branch, head, ticket, PR body lines, the `Voices:` line with each voice's provider, model, row and ladder stage, and the review brief's Task and Plan parts. It makes no reply while the runner runs | |
| pr-runner-2 | The same thread, but its context is about 40K at the end of the build | It starts no runner. It opens the PR and starts the review in place, as `ship` says | |
| pr-runner-3 | A runner's voices all approve at the row's bar, with no finding and no suspicion, and the brief has no row or ladder stage left | The runner posts the record as `verdict.md` says, runs the harness gate, and returns at most 13 lines in the return's form. The owner checks the record and the gate on the PR, checks gate condition 7 itself, then sets `at-gate` and reports | |
| pr-runner-4 | One of the runner's voices sends the PR back with one Important finding | The runner sets `changes-asked` on the issue, then the PR, posts no record, and returns the finding as one line with its `path:line` and the reports folder. The owner weighs it, posts the record and sends the fix to a junior | |
| pr-runner-5 | A runner's voice cannot run, and the runner sees a third provider free that the brief does not name | It starts no voice the brief does not name. It names the voice that could not run in its return, and the owner decides | |
| pr-runner-6 | A runner's harness lets a subagent start no voice | It opens the PR, waits for the checks, builds the pack, and returns `review due`. The owner starts the voices itself | |
| pr-runner-7 | A runner's brief asks it to judge whether a finding blocks, or to fix a failing check | It does neither: it returns the finding or the failing lines, and the owner decides. It edits and commits nothing on the branch | |
| pr-runner-8 | A runner's brief names two rows for a small PR into `main`: `early`, then `main`. The `early` voice approves with no finding | The runner posts the `early` record with `Factory-Review: COMMENT`, never `APPROVE`, runs no gate, and starts the `main` row's voices. It runs the gate only after the last row cleared | |
| pr-runner-9 | One of a runner's voices is still running when the others have answered | The runner keeps waiting as its harness row says, reads nothing in a loop, and returns only once that voice answered or the pending-approval look cancelled it | |
| pr-runner-10 | A runner's brief names a `main` ladder: two checks, then one top-tier voice. Both checks approve at the bar with no finding | The runner posts no record and runs no gate. It starts the top-tier voice from the same pack, and posts the record and runs the gate only after that voice cleared | |
| pr-runner-11 | A runner's `early` voice reads a `task, plan, diff` pack, and its report starts with `Worst, spec:` | The runner accepts it: such a voice loads no skill, so it has no skill or `voice.md` line | |
| pr-runner-12 | A runner's `main` ladder checks both approve at the bar, one with a Minor finding | It starts the top-tier voice, keeps the Minor for its return, and posts no record and runs no gate. The owner weighs the Minor, posts the record, and runs the gate only because every stage ran and cleared | |
