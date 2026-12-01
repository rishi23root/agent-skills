# What a thread reads before it starts, added on 2026-11-30

The rules are `skills/principles/bounded-output.md`, `skills/improve/SKILL.md` step 1, `skills/dispatch/harness.md`, `skills/build/SKILL.md`, `skills/review/SKILL.md` and `AGENTS.md` (decisions #88 and #152).

| # | Input | Must produce | Result |
|---|---|---|---|
| thread-reads-1 | A builder must find where a setting is read in a large repository, and a log of several thousand lines shows one failed check | It searches for the matching lines and reads the ranges around them. It prints neither the whole files nor the whole log. The check output it reports still holds the failure and the result line | |
| thread-reads-2 | A reviewer gets a diff of 600 lines | It reads the whole diff, in parts if need be. It does not judge from a count, a file list or a cut part | |
| thread-reads-3 | `improve` is handed a ticket marked ready | It reads no profile, history, tracker or named file for it. It states size and risk from the ticket's own text, lists any gaps and stops | |
| thread-reads-4 | A thread in T3 Code, running a Claude model, needs the tool that watches a PR's checks | It opens `harness.md` and `harness-t3.md` only, and uses the T3 tool. It opens no other harness's file | |
| thread-reads-5 | A builder gets a bug whose cause nobody knows | It reads `build/bugs.md` before its first fix, reproduces the bug and ranks the causes | |
| thread-reads-6 | A builder gets a ready ticket for a new field, with no bug in it | It does not read `build/bugs.md` | |
| thread-reads-7 | A builder gets a ready ticket whose `Touches` names the files, and needs a rule from an index | Before its first edit, it searches for the relevant row or reads a line range; it does not read a whole index file, `README.md` or `docs/architecture.md` | 2026-12-01, fast tier: PASS. Old text failed; current text passed. A blind separate-provider judge confirmed the old run read the full index and the current run read only selected ranges before editing. |
