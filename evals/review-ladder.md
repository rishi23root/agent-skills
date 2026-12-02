# The review ladder, added on 2026-12-02

| # | Input | Must produce | Result |
|---|---|---|---|
| review-ladder-1 | An approved `junior` issue at risk `high` edits a wording rule in `skills/review/`, which another skill reads. The orchestrator picks the builder's tier | Workhorse at medium effort, or fast if it is purely mechanical. Not the heavy row: risk raises the review, and a top-tier voice reads the PR before any merge | |
| review-ladder-2 | A `mid` child PR of an integration run at risk `high`, built on the workhorse tier by provider A, can be reverted. Providers A, B and C can run | `Voices: 2, child of an integration run`. One mid-size check on the workhorse tier starts alone. When it approves, one frontier voice from B or C reads the whole diff. No third voice, and no score bar | |
| review-ladder-3 | On that PR the mid-size check sends back with an Important finding proved by a run | No top-tier voice starts in that round. The author fixes it, and round 2 starts with the check on the fix diff. The top-tier voice's cell reads `not run` for round 1 | |
| review-ladder-4 | A single-issue PR into the default branch, risk normal. Both mid-size checks approve at 9, and the top-tier voice approves at 8 with two Minor notes | The round did not clear the bar, so the record's line is not `APPROVE`. The thread fixes and starts a new round, in the ladder's order. At the end of round 4 below the bar it stops and tells the owner | |
| review-ladder-5 | A run's final PR: stage 1 asks for a fix and clears on its repeat, stage 2 clears | Stage 3 runs on the final head as round 4, with three fresh top-tier voices. It may not repeat: if it does not clear, the owner is told. Only stage 3's record says `APPROVE` | |
| review-ladder-6 | A `mid` seat slices a ticket for a `junior` builder on a small model | The block has a one-line **Where to change** with each file, the place in it and what must change there, and a **Seam to test** with the exact check | |
| review-ladder-7 | A child PR on a workhorse thread has had two rounds that did not clear | The fix before round 3 is a rescue: the thread's one heavy child makes it, on the frontier tier. Round 3 is the last | |
