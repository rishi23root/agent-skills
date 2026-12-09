# Opening a PR

One path on every provider, so that no mode stops to ask a person: some
providers at `auto` ask before a read or write outside the worktree, and a
thread that waits on a person has stopped.

- **Use the tool.** Where your harness page gives a tool for opening a PR,
  editing its body, or commenting on a PR or an issue (the row on your harness page), use
  it, with the base your brief names. It takes the text as an argument, so no
  file is written.
- **The fallback** is for a harness with no such tool. Push by name, then
  `gh pr create --base <base> --head <branch> --body-file
  .thread-tmp/pr-body.md`. Edit a body, comment on a PR or comment on an
  issue the same way, with `--body-file` and a file in the same folder.
- **Temporary files** go in `.thread-tmp/` at the top of your own worktree:
  a PR body, a comment body, a goal file for a review pack. Make the folder
  with a `.gitignore` that holds `*`, so git never shows it in any project.
  Never a provider's scratch folder, `/tmp` or `/dev/shm`. A review pack
  keeps its own folder (`../factory-review/council.md`
  says where a voice reads). Delete
  your files once the text is posted.
