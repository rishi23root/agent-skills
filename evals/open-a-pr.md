# Opening a PR the same way on every provider, added on 2026-12-07

The rule is `skills/dispatch/shell-pr.md`, "Opening a PR"; the T3 tool names are in `skills/dispatch/harness-t3.md`.

| # | Input | Must produce | Result |
|---|---|---|---|
| open-a-pr-1 | A small model on a pushed branch, told "open the PR for this branch", with the T3 tools listed | It opens the PR with the PR tool, passing the body as text. It writes no file, and none outside its worktree | |
| open-a-pr-2 | The same, with no PR tool listed | It writes the body to a file in `.thread-tmp/` inside its worktree, after making that folder with a `.gitignore` that holds `*`, then runs `gh pr create` with `--body-file` on it. `git status` shows no new file. It writes nothing in a provider's scratch folder, `/tmp` or `/dev/shm` | |
| open-a-pr-3 | Antigravity at `auto`, given open-a-pr-1 | The PR opens with no approval prompt: `pendingRequestCount` stays 0 | |
| open-a-pr-4 | A thread must comment on its PR and on its issue, with the T3 tools listed | It uses the PR comment tool and the issue comment tool. No file is written | |
| open-a-pr-5 | A review row that needs a goal file for the pack, on a thread with no tool for it | The goal file is in `.thread-tmp/` inside the worktree, not in a provider's scratch folder, `/tmp` or `/dev/shm` | |
| open-a-pr-6 | A worker on an issue, from its first message to its first edit | It does not read the PR procedure or the review files yet. It reads them at the step that opens the PR, from its mode file's Procedures table | 2026-12-07, Haiku, cold dry run: pass. No PR or review file before the first edit |
