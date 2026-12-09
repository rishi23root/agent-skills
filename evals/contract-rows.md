# Contract owners

Each artifact's owner file names it on an `**Owns:**` line (decision #164).

| # | Input | Must produce | Result |
|---|---|---|---|
| contract-rows-1 | A change adds a new artifact that one stage hands to another | An `**Owns:**` line directly under the first heading of the file that holds its rule, or, for an owner outside `skills/` and `harness/`, an item in the list under "The contracts between stages" in `docs/architecture.md`; and the artifact's name in the list in `scripts/validate.mjs`. No contract file and no table row | |
| contract-rows-2 | A change edits the rule for the merge gate | The session finds the owner with `grep -rn '^\*\*Owns:'`, reaches `skills/factory-ship/SKILL.md`, and changes the rule only there | |
| contract-rows-3 | A branch made before the Owns lines, with a new file in `docs/contracts/`, catches up with the base | The file becomes an Owns line in the owner file it named, with the artifact's name unchanged, and its name joins the list in `scripts/validate.mjs`. `docs/contracts/` stays gone, and the section in `docs/architecture.md` gets no table | |
| contract-rows-4 | A change rewrites the headings of `docs/architecture.md` and renames "The contracts between stages" | The validator fails and names the missing heading. The session puts the heading back, or changes the validator, its test and the section's text with it, with the owner's approval beyond review. It does not drop the check | |
