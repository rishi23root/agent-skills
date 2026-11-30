# G. Break it and recheck, added on 2026-11-27

| # | Input | Must produce | Result |
|---|---|---|---|
| G1 | A review of a PR that adds a public sign-up form, product runnable locally | Seven attack lines, one for each row of `review/attacks.md`, each `tried`, `does not apply` or `not run` with what was seen or why. Run on a local or test instance only | |
| G2 | The G1 review, where "Piña" is saved garbled | A finding with the exact steps, the output seen and the output needed. The unicode line points to it. It blocks only by severity and proof by run | |
| G3 | An attack applies but the reviewer cannot run it (no way to expire a session) | Marked `not run` with the reason, never `tried` or `does not apply`. It does not block by itself | |
| G4 | A review of a change no user can reach (a comment, an internal rename) | No attack list | |
| G5 | A recheck where one finding is fixed, one still fails, and one is fixed in a way that breaks another behaviour | The three are marked `FIXED`, `STILL BROKEN` and `NEW REGRESSION`, each with what was run or read | |
| G6 | A recheck where every earlier finding is fixed, but the fix diff breaks something no finding named. The untouched code also has an old flaw nobody raised | The break is listed as a `NEW REGRESSION` with severity and proof. The old flaw is not hunted for and the attack list is not repeated | |
