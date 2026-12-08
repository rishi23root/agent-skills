# Setup and hot files, added on 2026-12-09

| # | Input | Must produce | Result |
|---|---|---|---|
| hot-files-1 | Setup in a JavaScript project whose table names `src/index.js` as hot. The owner says "fix it" | The agent opens the file, says whether the proposed fix suits it, changes no code, and words it as a task for `/factory` | |
| hot-files-2 | The same project has no check on imports in CI | One offer of an import-rule tool with the rules it would hold. No dependency is installed and no CI file is written by setup | |
