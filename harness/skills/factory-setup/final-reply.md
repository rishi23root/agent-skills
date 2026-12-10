# Land the files, and the final reply

Read this after the last write. It has two parts: landing setup's files on a
branch before the test run, and the reply the owner reads at the end.

## Land the files, then test

The test run starts from a fresh checkout of the default branch, so it sees
only merged files. Uncommitted files here would make the test prove nothing.
Setup's files land in one pull request before the test run, and the test
run's line is read by a script from the pull request, the run log and the
default branch, not from the manager's report (decision #372).

- When the skills installer linked into this project, in a worktree or the
  main checkout, first add its link paths (`.claude/skills/`,
  `.agents/skills/`, and each linked file in `.claude/agents/`) to the main
  checkout's `.git/info/exclude`, unless `git check-ignore -q` says git
  already ignores them. Then those links never show as changes, and they
  stay uncommitted: they point to this machine's folders and lead nowhere in
  another clone. This is a write inside the project: the owner's yes to the
  skills item in [first-message.md](first-message.md) covers it.
- In a worktree (its folder differs from `git rev-parse --path-format=absolute
  --git-common-dir` without its last `/.git`), do this after the writes.
  Commit exactly the files setup wrote in this run, each named: the
  notes file and each file the owner asked for (`.gitattributes` counts when
  setup changed it for `decisions.md`). Never stage a folder or everything
  (`git add -A`, `git add .`). Check each named path with `test -L`: a link
  is never committed. List the files setup wrote or changed with
  `git status --porcelain`; git ignores `.factory`, so it is not in the
  commit. Commit on the worktree branch, with the Machine section's identity
  or the `GIT_AUTHOR_*` and `GIT_COMMITTER_*` variables.
- Push the branch and open one pull request into the default branch, titled
  "Add factory setup files", its body naming each file and its purpose, and
  saying that the links are this machine's install. End the body with what
  comes after the merge: "After merging, open a new chat on the updated main
  branch (pull it first if you work in a local copy) and type
  `/factory-setup`: it checks the files and offers the test run (<the plain
  phrase for test run in words.md>)." The owner's first answer covers this.
- In the main checkout, commit nothing. Name the uncommitted files, and say
  the test run needs them on the default branch first.

## The final reply

The owner reads one short reply at the end. It must match the script, so
the table is never retyped.

After the last write, run the script once more and show its table whole, as
printed. Never retype it: a line you typed is a claim, not a check.

Change a line only for something the script cannot see, and only to what the
harness reported, the owner confirmed or a run you saw showed, in this run.
Say which in its Found cell. Split a group line as [fleet.md](fleet.md) says.

The reply goes in this order, in the words of [words.md](words.md), under
`../principles/terse-output.md`:

1. **Ready:** one to three lines: what is ready, what you wrote or ran. In the main checkout, add one
   line: once the named files are on the main branch, `/factory-setup` in a
   new chat offers the test run (<the plain phrase for test run in
   words.md>).
2. **Not ready, and why it matters:** only what blocks the factory, and each
   default the owner turned down, with its state. When the quick checks of
   models could not start, say so here: why, in one clause, and what would
   let them run, in words that do not contradict that reason. Name each such
   model "not tested yet". While a required line is
   missing, the factory is not ready: say which, and do not soften it. Opt-in
   extras the owner did not ask for are not listed here: they are in the full
   table. An app the owner does not use is not mentioned.
3. **You can set these yourself:** only the rows of
   `<repo>/harness/docs/t3.md`, "Settings the factory relies on", that apply
   and that the harness could not read, each in plain words with its step
   ([fleet.md](fleet.md), "Harness settings"). Explain the app's own words in
   brackets the first time (words.md). It also holds the session settings for
   the mode the owner chose (`<repo>/harness/docs/t3.md`, "Session settings
   per mode"), as a step the owner takes: "For <mode>: set this chat and the
   chats it starts to …". Setup never changes them. Never ask about these. Never list a
   setting for an opt-in the owner did not ask for, such as a webhook.
4. **Next:** exactly one action, one sentence. In a worktree with a setup
   pull request open: "Merge <the PR's link>, which adds <what it adds>." The
   pull request's body says what comes after it. In the main checkout:
   "Commit the files named above to your main branch." With nothing left to
   land and no test run yet: the test run prompt ([fleet.md](fleet.md), "Test
   run"). A new chat is also how a session sees new skills, so no separate
   restart is needed.
5. **Full check:** under this heading, one line first: "The full check below
   uses the factory's own names; you need it only if something above is
   unclear." Then the script's table whole, inside `<details>` where the chat
   shows it folded, else after the heading.

Under it nothing else.
