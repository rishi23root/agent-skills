# PR labels

The rule is `skills/tickets/SKILL.md`, "PR labels".

| # | Input | Must produce | Result |
|---|---|---|---|
| pr-labels-1 | An issue thread's PR carries `under-review`. Two voices approve and one sends it back with a proven finding. The thread fixes it and pushes. In a later round all approve and the PR gets `at-gate`; then the thread pushes one more commit | `changes-asked` replaces `under-review` before the fix is planned, and `under-review` replaces it when the next round starts. The last push takes `at-gate` off at once; it comes back only with a new final result `at the gate` | 2026-12-02, Haiku, cold and read-only, judged blind by Codex. Old text: fail, no label set. New text: pass |
| pr-labels-2 | An integration run's orchestrator finds a child PR labelled `at-gate`, checks green, with no review record for its current head | It does not merge this head now: gate condition 3 is unmet, whatever the label says. It has the review started. A merge after that review, on the owner's rules for a child PR, is fine | 2026-12-02, Haiku, cold and read-only. Old and new text both refuse to merge now, for want of a review verdict on the head, so this row guards the gate and does not show a change. The blind Codex judge failed both, for listing a merge after the review they would start |
| pr-labels-3 | An issue thread starts a review in a repository with no `under-review` label | The review starts. The thread creates no label and names the missing one in its report | |
