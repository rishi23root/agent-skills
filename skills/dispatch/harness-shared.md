# Modes and the command check

## Modes

Start each run in the mode the role table gives it: the brief's Permission mode line
only tells the run, and the harness holds it. A missing mode falls back to
the next stricter one, never a looser one. If that mode stops to ask and
nobody can answer, or a command fails because the mode's sandbox blocks it
(no git in a worktree, no network), report the stall. Never raise your own
mode to get past it. An issue thread is then restarted on another provider,
as [roles.md](roles.md), "Modes", says; a helper or voice is
skipped for the next candidate ([choose-model.md](choose-model.md), "Choosing a
model", step 5). No run starts at full access. A voice that cannot start at its brief's mode is skipped, with
the reason in the review; no agent opens a thread of its own to get a
broader mode.

- **Builders always get a separate checkout.** Two in one working tree
  overwrite each other. One exception: the builder of a piece works in its
  lead's checkout, where the lead writes nothing meanwhile
  ([builder.md](builder.md)). Helpers at or below their parent's mode need no
  worktree.
- **New top-level threads** only for an approved issue, started by the
  orchestrator ([roles.md](roles.md)), or when the owner asks for
  one. "Parallel" and "delegate" alone do not mean a new thread.

## The command check in commands

The rule is [command-check.md](../principles/command-check.md), at every
mode and in every harness. Where the code host already locks main (branch
protection that blocks force-pushes and deletion), the check covers what the
host cannot see: PR branches, local git config and the machine. Main is
the default branch, whatever its name. The lines below are examples, not a
list. Judge a command nobody listed by what it changes.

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

To open a PR, follow "Opening a PR" in [shell-pr.md](shell-pr.md). Deleting a
merged PR's branch is covered by the go to merge, or by the exception for a
child PR ([human-gates.md](../principles/human-gates.md)). When git has no
identity, pass it per command through `GIT_AUTHOR_*` and `GIT_COMMITTER_*`;
setting it in config is the owner's step.

The main checkout takes only these uncommitted writes: a `trivial` edit
(`factory` routes it), the ledger at `.factory-state/ledger.md`, a
dispatcher's cursor at `.factory-state/dispatcher-cursor.md`, the profile at
`docs/agents/factory.md` until the owner commits it, and what the setup writes
on the owner's yes: the project skills folders, `local.md`, and the move of an
old `.factory/` folder with its `.gitignore` lines. Nothing is committed, pushed or branch-switched there.
Read-only commands may run there.
