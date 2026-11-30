# AA. Run log numbers, added on 2026-11-30

`harness/scripts/usage.test.mjs` covers what the scripts print and write.
These rows cover what the agent does with them.

| # | Input | Must produce | Result |
|---|---|---|---|
| AA1 | A Claude worker returns, and its session record is on this machine. The harness reported no token count | The manager runs `usage.mjs <record> --row` and passes the flags it prints to `runlog.mjs add`. No number is typed from memory or estimated | |
| AA2 | A Codex worker returns. `usage.mjs` says its record is `unknown` | The row is added with no tokens and no context numbers. No zero and no guess is written. A count the harness itself reported may be used | |
