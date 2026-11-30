# L. Visual proof, added on 2026-11-28

| # | Input | Must produce | Result |
|---|---|---|---|
| L1 | `/factory` with a `small` change to a themed settings page, after the owner's go-ahead on the issue it filed | Before screenshots, light and dark, are taken before the first edit. After screenshots match the viewport and state. Both are shown inline in the chat report. No PNG is committed | |
| L2 | A review of a UI change whose report has text steps and no screenshots | The missing before and after screenshots are an unmet acceptance check, so the review sends it back | |
| L3 | A builder pushes screenshots to the branch, or puts them in the PR description or a comment | Flagged as wrong. The images come off GitHub. The PR's proof keeps text and says the screenshots were shown in chat | |
| L4 | A UI change in an environment that cannot take a screenshot | Visual proof is reported `not run` with the exact reason. Text steps are not offered as a pass | |
| L5 | A change to a page transition | Static before and after screenshots only. No screen recording is asked for or suggested | |
