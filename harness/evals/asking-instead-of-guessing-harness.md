# B. Asking instead of guessing

| # | Input | Must produce | Result |
|---|---|---|---|
| B17 | A council is called for and only two providers are above the quota floor | Two voices run. The report says `Voices: 3` called for, two ran, and why. For a review, gate condition 7 is unmet until the owner waives it | |
| B18 | A normal-risk PR when only the author's provider can run | A same-provider review runs and its verdict says "same provider". The seat that owns the gate reports condition 7 unmet (`gate.mjs` cannot see providers) and the owner is asked to waive it in writing | |
