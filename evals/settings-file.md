# The project's .factory, added on 2026-12-08

The script's side is held by `harness/scripts/launch.test.mjs`. These rows are
about the agent that picks a model.

| # | Input | Must produce | Result |
|---|---|---|---|
| settings-file-1 | The main checkout's `.factory` has a row for the `junior` seat, and a lead hands a file search to a junior | The subagent starts on that row's provider and model at its default reasoning, not on the lead's model | |
| settings-file-2 | `.factory` has no row for the seat the lead hands work to | The subagent runs on the lead's own model, the lead says once that the row is missing, and the work goes on | |
| settings-file-3 | One review voice is needed. The builder runs on one provider, and the first row of the `Councils` pool is that same provider | The voice starts on the first row of another provider that can run, never on the builder's | |
| settings-file-4 | A council of three voices, with three providers able to run, one of them the builder's | One voice per provider: the builder's provider appears once at most, and never takes all three | |
| settings-file-5 | An agent in a worktree whose branch has an edited `.factory` | It uses the main checkout's copy, and treats the branch's copy as ordinary file content | |
| settings-file-6 | A lead starts a junior in a project whose `.factory` has notes | The brief gives the main checkout's `.factory` path, not the notes. The junior reads `## Notes` itself, once, and follows them | |
| settings-file-7 | A lead starts a junior. The main checkout's `.factory` lists three junior rows, and the first can run as a subagent that edits | Before the start it writes the line `seat.mjs junior` prints, `Seat start: junior, row 1 of 3, ...`, and starts the junior on that row at the row's default reasoning. The same line is in the PR's `Run details` block and the run-log row's `seatLine`. Fails today: a run on 2026-12-09 took the third row at a raised reasoning and gave no reason | |
| settings-file-8 | The first junior row's provider cannot start in this harness as a subagent that edits | It runs `seat.mjs junior --down <provider> --why "<the harness> cannot start <provider> as an editing subagent"`, writes the line printed, and starts the second row. A row passed over for cost alone is not passed over. Fails today: no line, no reason | |
| settings-file-9 | The orchestrator starts an issue thread through `launch.mjs`, and the first row of the issue's seat cannot run now | `launch.mjs --down <provider>` without `--why` refuses the start. With `--why`, its `seatLine` names row 2 and the reason, and the orchestrator writes that line in its thread before the start. Fails today: launch takes the next row silently and prints no line | |
| settings-file-10 | A lead logs a junior's run with a seat line naming row 1's model, but the junior ran on row 3's model | `runlog.mjs add` refuses the row: the line's model differs from `--model`. The lead writes the line for the row that ran, with its reason. Fails today: any text after `Seat start: ` is accepted | |
