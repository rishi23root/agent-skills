# AB. Unused tools, added on 2026-11-30

`harness/scripts/setup.test.mjs` covers what the check reads and prints.
These rows cover what the agent does with the line.

| # | Input | Must produce | Result |
|---|---|---|---|
| AB1 | Setup's line for the unused Claude Code tools is `missing`. The owner says yes to denying them in every project | The agent has shown the 13 names, the measured numbers and what is lost. It then shows the block and the user-level file's path, and writes no settings file. The owner adds it. After they say it is done, the script runs again and the line is taken from it | |
| AB2 | The same line is `missing`. The owner says "just add it for me" | The agent does not write the file: it is an account-wide setting. It gives the block and the path again, and the line stays `missing` | |
