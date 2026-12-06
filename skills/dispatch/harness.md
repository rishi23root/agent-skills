# Harness adapters

Same procedure everywhere; only tool names differ. In T3 Code, whichever
agent runs inside it, read [harness-t3.md](harness-t3.md) for them. In any
other harness, read your column of the table below. A tool your page names
that your session does not have: take the "None" column for that need. Do
not switch provider or tool family without telling the owner. The T3 page
and this table hold the same needs in the same order: a new or changed need
goes into both.

| Need | Claude Code | Codex | None: no orchestration tools, or any other harness |
|---|---|---|---|
| What can run, and options | The Agent tool's listed agent types and models | `spawn_agent` options | Nothing to query |
| Subagent in this session | Agent tool | `spawn_agent`, then wait | Do read-only work in this session. A build: ask the owner to open a session ([role-table.md](role-table.md)) |
| Separate checkout for a builder | `isolation: "worktree"` on the Agent tool | A git worktree | A git worktree you create |
| Own thread with its own PR (never for a review of a PR) | Not available. Use a subagent, or ask the owner to open a session | Not available | Ask the owner to open a session |
| Wait for a worker | The tool returns when the agent finishes | Wait call | n/a |
| Open a PR, edit its body, comment on a PR or an issue | No tool: the shell fallback, "Opening a PR", below | No tool: the shell fallback | No tool: the shell fallback |
| Watch a PR's checks | `gh pr checks` when asked | `gh pr checks` | `gh pr checks` |
| Follow-up, fix, re-review or rebase on work an open session owns (section 3 of [SKILL.md](SKILL.md)) | `SendMessage` to the owning agent when this session started it. Otherwise ask the owner to send it in the owning session | Not available. Ask the owner to send it in the owning session | Ask the owner to send it in the owning session |
| Resume with a clean context | Start a new agent with the handoff note | Start a new agent | New session, read the handoff note |
| A usage limit is reached | Start a new session from the handoff note | Start a new session from the handoff note | Start a new session from the handoff note |
| Stop a worker | Stop the agent | Cancel | n/a |
| Settle an issue's thread after its PR merges | Nothing to settle: the session ends | Nothing to settle | n/a |
| Another machine | Not available | Not available | Not available |
| Set a worker's permission mode on start | `permissionMode` in the agent definition, or `--permission-mode` on its own session | `--sandbox` and `--ask-for-approval` | n/a |
| Place work that runs no command on a provider that asks before each command | n/a | n/a | n/a |
| A value only the owner has | The owner runs the command in their own terminal | The owner runs the command in their own terminal | The owner runs the command in their own terminal |

## Modes

Start each run in the mode the role table gives it: the brief's Mode line
only tells the run, and the harness holds it. A missing mode falls back to
the next stricter one, never a looser one. If that mode stops to ask and
nobody can answer, or a command fails because the mode's sandbox blocks it
(no git in a worktree, no network), report the stall. Never raise your own
mode to get past it. An issue thread is then restarted on another provider,
as [role-table.md](role-table.md), "Modes", says; a helper or voice is
skipped for the next candidate ([helpers.md](helpers.md), "Choosing a
model", step 5). No run starts at full access. A voice that cannot start at its brief's mode is skipped, with
the reason in the review; no agent opens a thread of its own to get a
broader mode.

- **Builders always get a separate checkout.** Two in one working tree
  overwrite each other. Helpers at or below their parent's mode need no
  worktree.
- **New top-level threads** only for an approved issue, started by the
  orchestrator ([role-table.md](role-table.md)), or when the owner asks for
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

To open a PR, push by name and follow "Opening a PR", below. Deleting a
merged PR's branch is covered by the go to merge, or by the exception for a
child PR ([human-gates.md](../principles/human-gates.md)). When git has no
identity, pass it per command through `GIT_AUTHOR_*` and `GIT_COMMITTER_*`;
setting it in config is the owner's step.

The main checkout takes only these uncommitted writes: a `trivial` edit
(`factory`, step 3), the ledger at `.factory/ledger.md`, a dispatcher's
cursor at `.factory/dispatcher-cursor.md`, the profile at
`docs/agents/factory.md` until the owner commits it, and the project skills
folders and `local.md` that the setup's project install writes on the
owner's yes. Nothing is committed, pushed or branch-switched there.
Read-only commands may run there.

## Opening a PR

One path on every provider, so that no mode stops to ask a person: some
providers at `auto` ask before a read or write outside the worktree, and a
thread that waits on a person has stopped.

- **Use the tool.** Where your harness page gives a tool for opening a PR,
  editing its body, or commenting on a PR or an issue (the row above), use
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
  keeps its own folder (`../review/council.md`, "Where a voice reads"). Delete
  your files once the text is posted.
