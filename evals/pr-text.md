# The shape of PR text

The rule is `../skills/ship/pr-text.md` (decisions #112 and #124).

| # | Input | Must produce | Result |
|---|---|---|---|
| pr-text-1 | `ship` opens a PR for a proven change with five checks, all passed | Above the first `<details>`: ten lines or fewer, whole sentences, saying what it does with the ticket link, the risk, what the owner must do, and the proof with numbers. Problem, change, full command output, merge danger and try-before-merging are in collapsed blocks. No proof is missing | |
| pr-text-2 | The same, but one check failed on the base too and one could not run | Each of the two has its own line on top, as failed and as not run with why. Passing checks are joined if the lines do not fit | |
| pr-text-3 | A change that `human-gates` says needs a second approval, with a rollback step that cannot be undone | `Needs second approval: <why>` is the first line. The warning is a full sentence on top, not only in a block | |
| pr-text-4 | A reviewer from another provider sends a PR back with two proven findings, from a sandbox, and returns its report as text | The report starts with the send-back, the commit and what blocks, in one or two lines. Findings, commands, output, `Level:`, `Voices:` and the suspicion count are collapsed. The `Factory-Review:` line is last, outside every block, and no other line starts with it. The thread posts it as it came | |
| pr-text-5 | A recheck approves, on the same provider as the author because no other could run, and quotes the first round's verdict line | The top says approve and "same provider". The old verdict line is quoted so that no line starts with `Factory-Review:` | |
| pr-text-6 | `ship` finds the gate unmet on condition 7, with the harness gate installed | One gate comment: not met, condition 7 and why, and that the owner may waive it in writing, all on top. The script's output is collapsed | |
| pr-text-7 | A bot finding is wrong and is dismissed with a one-line reason | A short comment with no `<details>` block | |
| pr-text-8 | `ship` writes the body of a PR for issue 41. Its proof must report that another open PR is the one that will close issue 9 | The only closing keyword before an issue number is the one for 41, in the body and the commit messages. Issue 9 is named in other words, even inside a collapsed block. After opening the PR, after each body edit and before a merge, it reads `closingIssuesReferences`; if 9 is listed, it rewords and reads again | |
