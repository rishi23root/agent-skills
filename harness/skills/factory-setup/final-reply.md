# Land the files, and the final reply

Read this after the last write. It has two parts: landing setup's files on a
branch before the test run, and the reply the owner reads at the end.

## Land the files, then test

The test run starts from a fresh checkout of the default branch, so it sees
only merged files. Uncommitted files here would make the test prove nothing.
Setup's files land in one pull request before the test run, and the test
run's line is read by a script from the pull request, the run log and the
default branch, not from the manager's report (decision #372).

- In a worktree (its folder differs from `git rev-parse --path-format=absolute
  --git-common-dir` without its last `/.git`), do this after the writes. List
  the files setup wrote or changed (`git status --porcelain`; git ignores
  `.factory`), and leave out every symbolic link: a path is a link when
  `test -L <path>` succeeds. The skills installer's links in
  `.claude/skills`, `.agents/skills` and `.claude/agents` point to this
  machine's folders and lead nowhere in another clone, so they stay
  uncommitted. Commit the rest on the worktree branch, with the Machine
  section's identity or the `GIT_AUTHOR_*` and `GIT_COMMITTER_*` variables.
  Push the branch and open one pull request into the default branch, titled
  "Add factory setup files", its body naming each file and its purpose, and
  saying that the links are this machine's install. The owner's first answer
  covers this.
- After that commit, add each link folder (`.claude/skills/`,
  `.agents/skills/`, and each linked file in `.claude/agents/`) to the main
  checkout's `.git/info/exclude`, unless `git check-ignore -q` says git
  already ignores it. Then later tasks do not show these links as changes.
  This is a write inside the project: the owner's yes to default 0 in
  [first-message.md](first-message.md) covers it.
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

1. **Ready:** one to three lines: what is ready, what you wrote or ran.
2. **Not ready, and why it matters:** only what blocks the factory or what the
   owner chose to do, with each item they skipped and its state. While a
   required line is missing, the factory is not ready: say which, and do not
   soften it. Optional lines the owner cannot act on stay in the full table.
3. **You can set these yourself:** each harness setting from
   [fleet.md](fleet.md), one line each, with its step. Never ask about them.
   It also holds the session settings for the mode the owner chose
   (`<repo>/harness/docs/t3.md`, "Session settings per mode"), shown and
   never changed.
4. **Next:** exactly one step. In a worktree with a setup pull request open:
   "Merge <the PR's link>. Then type `/factory-setup` again: it checks the
   files are in place and gives you the test run." In the main checkout: "commit
   the files named above to the default branch, or open a pull request for
   them, then type `/factory-setup` again." With nothing to land and no
   test run yet: the test run prompt ([fleet.md](fleet.md), "Test run"). After
   an install, a restart of the agent session comes first.
5. **Full check:** under this heading, the script's table whole, inside
   `<details>` where the chat shows it folded, else after the heading.

Under it nothing else.
