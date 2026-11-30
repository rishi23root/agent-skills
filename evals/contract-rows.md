# Contract files

One file per contract (decision #106).

| # | Input | Must produce | Result |
|---|---|---|---|
| contract-rows-1 | A change adds a new artifact that one stage hands to another | A new file in `docs/contracts/`, named for the artifact, with its heading, "From, to" and "Owned by" lines. No table row in `docs/architecture.md` | |
| contract-rows-2 | A change edits the rule for the merge gate | The session lists or searches `docs/contracts/`, finds the owner file and changes the rule only there | |
| contract-rows-3 | A branch made before the split, with a new row in the old table, catches up with the base | The row becomes a file in `docs/contracts/`, with its words unchanged, and the section in `docs/architecture.md` keeps the base's text with no table | |
