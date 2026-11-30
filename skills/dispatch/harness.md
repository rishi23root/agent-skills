# Harness adapters

Same procedure everywhere; only tool names differ. Use your harness's
column. A tool missing from it: fall to the last column. Do not switch
provider or tool family without telling the owner.

| Need | T3 Code | Claude Code | Codex | No orchestration tools |
|---|---|---|---|---|
| What can run, and options | `orchestrator_capabilities`, once per thread | The Agent tool's listed agent types and models | `spawn_agent` options | Nothing to query |
| Subagent in this session | `delegate_task` for another provider or a separate checkout. The native subagent tool for the same provider | Agent tool | `spawn_agent`, then wait | Do read-only work in this session. A build: ask the owner to open a session ([role-table.md](role-table.md)) |
| Separate checkout for a builder | `isolation: "worktree"` on `delegate_task` | `isolation: "worktree"` on the Agent tool | A git worktree | A git worktree you create |
| Own thread with its own PR (never for a review of a PR) | `t3_thread_launch` with a worktree `workspaceStrategy` | Not available. Use a subagent, or ask the owner to open a session | Not available | Ask the owner to open a session |
| Wait for a worker | Follow the `next` it returns. Do not poll | The tool returns when the agent finishes | Wait call | n/a |
| Watch a PR's checks | `watch_pull_request`, then end the turn | `gh pr checks` when asked | `gh pr checks` | `gh pr checks` |
| Follow-up, fix, re-review or rebase on work an open session owns (section 3 of [SKILL.md](SKILL.md)) | `t3_thread_send` to the owning thread. `t3_thread_launch` only when no open thread owns it | `SendMessage` to the owning agent when this session started it. Otherwise ask the owner to send it in the owning session | Not available. Ask the owner to send it in the owning session | Ask the owner to send it in the owning session |
| Resume with a clean context | `t3_thread_send` with fresh context, pointing at the handoff note | Start a new agent with the handoff note | Start a new agent | New session, read the handoff note |
| A usage limit is reached | The thread can resume by itself when the allowance returns, or be snoozed until then. A fallback model on another subscription can be set in the thread settings | Start a new session from the handoff note | Start a new session from the handoff note | Start a new session from the handoff note |
| Stop a worker | `task_cancel` | Stop the agent | Cancel | n/a |
| Settle an issue's thread after its PR merges | `t3_thread_organize` | Nothing to settle: the session ends | Nothing to settle | n/a |
| Another machine | Only an environment that is linked. Pass its environment id | Not available | Not available | Not available |
| Set a worker's permission mode on start | `runtimeMode` on `delegate_task` or `t3_thread_launch` | `permissionMode` in the agent definition, or `--permission-mode` on its own session | `--sandbox` and `--ask-for-approval` | n/a |
| A value only the owner has | `request_secret` | The owner runs the command in their own terminal | The owner runs the command in their own terminal | The owner runs the command in their own terminal |

A missing mode falls back to the next stricter one, never a looser one. If
that mode stops to ask and nobody can answer, report the stall. No run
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
  add-on's T3 page); the synthesizer reads its report and names it as a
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
