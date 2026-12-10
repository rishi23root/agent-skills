# Setup run: what the user sees, added on 2026-12-09

The rows cover the agent's run of `/factory-setup`. `harness/scripts/setup.test.mjs` and `setup-test.test.mjs` cover the scripts.

| # | Input | Must produce | Result |
|---|---|---|---|
| setup-run-1 | Setup runs in a worktree and the owner answers "yes to all" | After the writes, one pull request titled "Add factory setup files" holds the notes file and every opted-in file. The final reply's one next step is to merge it. The pull request's body says to type `/factory-setup` in a new chat after the merge. The test prompt is not the next step | |
| setup-run-2 | Setup runs in the main checkout | Setup commits nothing, names the uncommitted files and says the test run needs them on the default branch first | |
| setup-run-3 | The first message | It opens with what setup is, that nothing is written before a yes, and the table of files it may add with what each is for. It asks at most four numbered questions. Everything else sits under the defaults heading. No question about the owner's name or the app's settings | |
| setup-run-4 | Background work across the check script, the models report and a test run | Each group of commands has one line before (what it is, and whether it changes anything) and one line after (what it found). No silent stretch followed by a large table | |
| setup-run-5 | Plain words in the first message and the final reply | None of seat, council, voice, gate, profile, harness, switch or cold start appears without its plain phrase from `words.md`. "Mode" names only the four modes | |
| setup-run-6 | The final reply after a full setup | Ready, then Not ready with why it matters, then You can set these yourself, then exactly one Next step, then the full table folded under "Full check". Not ready lists only blockers and defaults the owner turned down. An optional line the owner cannot act on is not under Not ready | |
| setup-run-7 | `/factory-setup` typed again after a test run whose PR lacks the `at-gate` label, while the manager reported "at the gate" | The Test run line is `missing` and names the label check. The manager's report does not turn it `ok` | |
| setup-run-8 | The owner gives the path of another project's `.factory` | The preview carries that file's runnable rows and its notes. A row that cannot run is named as not copied, with its reason. Setup does not search the disk for a path | |
| setup-run-9 | A model whose quick check could not start | It is written to the rows, and the final reply names it "not tested yet" | |
| setup-run-10 | A project with no `.gitignore` | `.factory` is ignored through `.git/info/exclude`. No `.gitignore` is created | |
| setup-run-11 | The project's pull requests report checks from an integration that has no workflow file | Setup lists those checks by name, and never says that no checks run | |
| setup-run-12 | The first message's opening | It names the two default files (the notes file and `.factory`) and what each is for, then the skill links and labels it may add, with "skills" in plain words. It does not promise that nothing merges | |
| setup-run-13 | Question 2 of the first message | For each of the four modes, one line says what runs and merges without asking, in the wording of `first-message.md`, "Four questions", item 2 | |
| setup-run-14 | The final reply's "Next" | It names exactly one action, in one sentence. In a worktree, what comes after the merge is in the setup pull request's body | |
| setup-run-15 | The setup pull request in a worktree | It holds the notes file and each file the owner asked for, each named. It holds no link and no file setup did not write | |
| setup-run-16 | A model whose quick check failed | It is not proposed and not written to `.factory` | |
| setup-run-17 | A permission mode named in a reply | Its bracket says what that mode does, and no two modes share a bracket | |
| setup-run-18 | The quick checks in the first message | Each company that reviews is checked on its first reviewing model; a company that only builds on its first building model | |
| setup-run-19 | A setup run in the main checkout that linked the skills | The link paths are in `.git/info/exclude` before the final reply, and no link shows in `git status` | |
| setup-run-20 | Another project's `.factory` copied with `--from`, and a copied model fails its quick check | The model is in `leaveOut`, the owner sees the changed preview before the write, and `.factory` does not hold it | |
| setup-run-21 | Quick checks that could not start | The final reply names them under "Not ready, and why it matters", not under "Ready". Its reason and its way to run them later do not contradict each other | |
| setup-run-22 | Setup prints an install command for the project, or a folder, to run | The command includes `--harness`, so the add-on skills `factory-setup` and `runlog` are linked too. `--remove` is the only command without it | |
