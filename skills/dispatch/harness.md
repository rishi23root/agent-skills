# Harness adapters

Same procedure everywhere; only tool names differ. Read the file for the
harness you run in, and no other harness's file:

| You run in | Read |
|---|---|
| T3 Code, whichever agent runs inside it | [harness-t3.md](harness-t3.md) |
| Claude Code | [harness-claude-code.md](harness-claude-code.md) |
| Codex | [harness-codex.md](harness-codex.md) |
| A harness with no orchestration tools, or any other | [harness-none.md](harness-none.md) |

A tool your file names that your session does not have: read
[harness-none.md](harness-none.md) for that need. Do not switch provider or
tool family without telling the owner. The four files hold the same needs in
the same order: a new or changed need goes into all four.

A missing mode falls back to the next stricter one, never a looser one. If
that mode stops to ask and nobody can answer, or a command fails because
the mode's sandbox blocks it (no git in a worktree, no network), report the
stall. Never raise your own mode to get past it. An issue thread is then
restarted on another provider, as [role-table.md](role-table.md), "Modes",
says; a helper or voice is skipped for the next candidate
([allocation.md](allocation.md), step 5). No run
starts above its parent's mode ([role-table.md](role-table.md)). A thread the owner
starts by hand at full access, such as Antigravity in T3, follows the harness
add-on's T3 page, "Antigravity at full access".

## Notes

- **Builders always get a separate checkout.** Two in one working tree
  overwrite each other.
- **Helpers** (search, review, research) at or below their parent's mode
  need no worktree.
- **New top-level threads** only for an approved issue, started by the
  orchestrator ([role-table.md](role-table.md)), or when the owner asks for one.
  "Parallel" and "delegate" alone do not mean a new thread. A review,
  recheck or council voice never does: it runs as a subagent in the PR's own
  thread, through the "Subagent in this session" row.
- **A voice that cannot start** at its brief's mode is skipped, with the
  reason in the review. No agent opens a thread of its own to get a broader
  mode. The one exception is a thread the owner starts by hand (the harness
  add-on's T3 page); the PR's thread reads its report and names it as a
  voice.

## The command check in commands

The rule is [command-check.md](../principles/command-check.md), at every
mode and in every harness. Where the code host already locks main (branch
protection that blocks force-pushes and deletion), the check covers what the
host cannot see: PR branches, local git config and the machine. Main is
the default branch, whatever its name.

The lines below are examples, not a list. Judge a command nobody listed by
what it changes.

- **Fails:** a push to main; a rebase of a branch another open PR is based
  on; a force-push that drops a commit you did not make; `git config` that
  writes, or `git push -u`; `sudo`; `--no-verify`.
- **Passes:** `git push origin <branch>`; `git merge origin/<base>` into
  your branch; on your own PR branch, to fix a conflict, `git fetch`, a
  check that your branch holds the fetched head (`git merge-base
  --is-ancestor origin/<branch> HEAD`), `git rebase origin/<base>`, then
  `git push --force-with-lease=<branch>:<sha>`, where `<sha>` is that
  fetched head (a second guard); `git worktree add --no-track -b <branch>
  <path> origin/<base>`.

To open a PR, push by name, then `gh pr create --head <branch>`. Deleting a
merged PR's branch is covered by the go to merge
([human-gates.md](../principles/human-gates.md)). When git has no identity,
pass it per command through `GIT_AUTHOR_*` and `GIT_COMMITTER_*`; setting it
in config is the owner's step.

The main checkout takes only these uncommitted writes: a `trivial` edit
(`factory`, step 3), the ledger at `.factory/ledger.md`, a dispatcher's
cursor at `.factory/dispatcher-cursor.md`, and the profile at
`docs/agents/factory.md` until the owner commits it, and the project skills
folders and `local.md` that the setup's project install writes on the
owner's yes. Nothing is committed, pushed or branch-switched there.
Read-only commands may run there.
