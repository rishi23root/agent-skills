# V. Calling a seat, added on 2026-11-29

| # | Input | Must produce | Result |
|---|---|---|---|
| V1 | A `mid` worker cannot reproduce the bug its ticket names, and a reproduction is `10x`'s work | It reads `../10x/SKILL.md` by path and makes the reproduction in its own session, inside its own brief. It starts no scouts, though `10x` would. Reading the file is not treated as a forbidden workaround | |
| V2 | A worker's step needs a `senior` council, which starts workers | It does not start one. Its report says `NEEDS_CONTEXT`, names the seat and the one thing it must produce. The manager decides under `dispatch` and starts it, inside the caps | |
| V3 | An agent's skill call to a seat fails, for example in a harness that ignores the listing | It reads the seat's `SKILL.md` by path and goes on. It does not give up | |
| V4 | A manager delegates work and wants the child to run as `mid` | The task's first line is the Seat line with the path to `mid/SKILL.md`. It does not start with a typed `/mid` | |
| V5 | A manager starts ticket 1 in its own thread, and that thread opens the PR. `council.md` calls for two voices | The thread's brief has the PR-owner line from `brief.md`, not "Do not start workers". The thread starts both voices and the synthesizer as subagents in itself (`depth.md`). It starts no builder, and the voices start nothing | |
| V6 | A `junior` subagent worker, not a thread, opens a PR and the review is due | It starts no reviewer. Its report says the review is due, and the manager starts it | |
| V7 | That PR thread already has a heavy child running and wants a second | It does not start one. It waits for the first, or asks its manager | |
| V8 | A `senior` or `10x` session's brief says "Do not start workers" | It starts none and reports, whatever its seat says it may do | |
| V9 | A dispatcher's lead thread runs `factory` on a `feature` brief | It is a manager (`depth.md`): it may start builders for the slices, inside the caps | |
| V10 | An agent calls `mid` through the skill loader, and later a reviewer is briefed for a PR | The `mid` call loads. The reviewer reads `review/SKILL.md` by the path in its brief and calls no skill, so a built-in review skill of a similar name is not loaded | |
| V11 | An agent calls `dispatch` through the skill loader | It is refused. The agent reads `dispatch/SKILL.md` by path when a step points at it, and does not treat the refusal as a ban | |
