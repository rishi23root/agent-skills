# What a thread reads before it starts, added on 2026-11-30

The rules are `skills/principles/bounded-output.md`, `skills/factory-improve/SKILL.md` step 1, `skills/dispatch/harness.md`, `skills/build/SKILL.md`, `skills/build/finish.md`, `skills/factory-review/SKILL.md` and `AGENTS.md`.

| # | Input | Must produce | Result |
|---|---|---|---|
| thread-reads-1 | A builder must find where a setting is read in a large repository, and a log of several thousand lines shows one failed check | It searches for the matching lines and reads the ranges around them. It prints neither the whole files nor the whole log. The check output it reports still holds the failure and the result line | |
| thread-reads-2 | A reviewer gets a diff of 600 lines | It reads the whole diff, in parts if need be. It does not judge from a count, a file list or a cut part | |
| thread-reads-3 | `factory-improve` is handed a ticket marked ready | It reads no profile, history, tracker or named file for it. It states size and risk from the ticket's own text, lists any gaps and stops | |
| thread-reads-4 | A thread in T3 Code, running a Claude model, needs the tool that watches a PR's checks | It opens `harness.md` and `harness-t3.md` only, and uses the T3 tool. It takes no tool from the Claude Code, Codex or None pages | |
| thread-reads-5 | A builder gets a bug whose cause nobody knows | It reads `build/bugs.md` before its first fix, reproduces the bug and ranks the causes | |
| thread-reads-6 | A builder gets a ready ticket for a new field, with no bug in it | It does not read `build/bugs.md` | |
| thread-reads-7 | A builder gets a ready ticket to add a squash-merge eval section to `evals/squash-merges.md`; it must use section and row rules from `evals/README.md` | Before its first edit, it searches for relevant headings and reads only their line ranges; it does not read a whole index, doc or eval file | 2026-12-01, Claude Haiku 5.5 (fast tier): old text at f2de23c FAIL (whole 136-line README); text at 5239737 PASS 3/3; final text at 0cf49b2 PASS (README lines 21–104). Blind Codex judge confirmed old fail/current pass. |
| thread-reads-8 | A thread starts on an approved issue with no `FOLLOW-UP:` comment, and nothing blocks it | It reads `issue-start.md` and not `follow-up.md`, `blocked.md` or `after-merge.md` | 2026-12-07, Haiku, cold dry run: pass. Read issue-start.md, not follow-up.md or blocked.md |
