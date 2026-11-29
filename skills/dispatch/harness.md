# Harness adapters

The procedure is the same everywhere. Only the tool names differ. Use the
column for the harness you are running in. If a tool in your column is not
available, fall to the last column. Do not switch provider or tool family
without telling the owner.

| Need | T3 Code | Claude Code | Codex | No orchestration tools |
|---|---|---|---|---|
| What can run, and options | `orchestrator_capabilities`, once per thread | The Agent tool's listed agent types and models | `spawn_agent` options | Nothing to query |
| Subagent in this session | `delegate_task` for another provider or a separate checkout. The native subagent tool for the same provider | Agent tool | `spawn_agent`, then wait | Do the work in this session, one ticket at a time |
| Separate checkout for a builder | `isolation: "worktree"` on `delegate_task` | `isolation: "worktree"` on the Agent tool | A git worktree | A git worktree you create |
| Own thread with its own PR | `t3_thread_launch` with a worktree `workspaceStrategy` | Not available. Use a subagent, or ask the owner to open a session | Not available | Ask the owner to open a session |
| Wait for a worker | Follow the `next` it returns. Do not poll | The tool returns when the agent finishes | Wait call | n/a |
| Watch a PR's checks | `watch_pull_request`, then end the turn | `gh pr checks` when asked | `gh pr checks` | `gh pr checks` |
| Follow-up on work an open session owns (section 3 of [SKILL.md](SKILL.md)) | `t3_thread_send` to the owning thread. `t3_thread_launch` only when no open thread owns it | `SendMessage` to the owning agent when this session started it. Otherwise ask the owner to send it in the owning session | Not available. Ask the owner to send it in the owning session | Ask the owner to send it in the owning session |
| Resume with a clean context | `t3_thread_send` with fresh context, pointing at the handoff note | Start a new agent with the handoff note | Start a new agent | New session, read the handoff note |
| A usage limit is reached | The thread can resume by itself when the allowance returns, or be snoozed until then. A fallback model on another subscription can be set in the thread settings | Start a new session from the handoff note | Start a new session from the handoff note | Start a new session from the handoff note |
| Stop a worker | `task_cancel` | Stop the agent | Cancel | n/a |
| Another machine | Only an environment that is linked. Pass its environment id | Not available | Not available | Not available |
| Set a worker's permission mode on start | `runtimeMode` on `delegate_task` or `t3_thread_launch` | `permissionMode` in the agent definition, or `--permission-mode` on its own session | `--sandbox` and `--ask-for-approval` | n/a |
| A value only the owner has | `request_secret` | The owner runs the command in their own terminal | The owner runs the command in their own terminal | The owner runs the command in their own terminal |

A missing mode falls back to the next stricter one, never a looser one. If
that mode stops to ask and nobody can answer, report the stall. The one
exception is "Antigravity at full access", below.

## Notes

- **A separate checkout is not optional for builders.** Two builders in one
  working tree overwrite each other.
- **Read-only workers** (search, review, research) do not need a worktree.
- **New top-level threads** are created only when the owner asked for threads,
  or the ticket owns a PR under the placement table in `SKILL.md`. "Parallel"
  and "delegate" do not by themselves mean a new thread.

## Antigravity at full access

The owner's rule (2026-11-29). In T3 Code, start an Antigravity worker at
full access (`full-access`) when it runs unattended: builder, reviewer,
council voice or other read-only worker. Never the manager. Every other
provider keeps the mode its role has in [brief.md](brief.md). The mode
names are in "Permission modes" on the harness add-on's T3 page.

Why: T3 offers Antigravity only `approval-required`, `auto-accept-edits`
and `full-access`. It keeps Antigravity in its own asking mode and answers
each request itself, so every mode below full access asks the owner before
every shell command: about 70 prompts for 70 commands across 11 threads at
auto-accept edits. A review at full access ran 7 commands with no prompt.
T3 also drops a mode a provider does not offer straight to
`approval-required`, not to the next stricter one. Pick from the provider's
list yourself.

- **Its own throwaway worktree**, even for a read-only worker. A worktree is
  not a sandbox: full access can write anywhere the account can. The brief's
  boundaries carry the rest.
- **The one worker above the manager's mode.** If T3 refuses it as above
  yours, do not raise your own. Take the next candidate
  ([allocation.md](allocation.md), step 5) or report the stall.
- **Prefer roles that push nothing**: reviewer, council voice, read-only
  worker. As a builder it commits in its worktree and reports. The manager
  pushes and opens the PR.

Full access removes the prompts, not the gates. These still stop for the
owner, and the brief names each as forbidden:

1. Rewriting git history: rebase, reset, force-push, amending a pushed
   commit, deleting a branch (`../principles/human-gates.md`;
   `../build/SKILL.md`, "Self-check, then commit").
2. Merging, and turning on auto-merge (`human-gates.md`; `../ship/SKILL.md`,
   "At the gate"; `../senior/SKILL.md`).
3. A PR that changes the dispatcher or access control needs the owner's
   approval beyond review (`human-gates.md`; `ship`, the description).
4. Never: an admin override, skipped hooks, a force-push over someone
   else's commits (`ship`, "At the gate").
5. No secret in a file, issue, PR, shown command or report. A value only
   the owner has goes through the private prompt
   (the table above; the harness add-on's setup skill).
6. An agent never changes a default or an account-wide setting ("Settings
   the factory relies on", on the harness add-on's T3 page).
7. Writes stay inside its own worktree ([brief.md](brief.md)).

`human-gates.md` stops these at a supervised prompt. At full access T3
approves every Antigravity request itself, so there is no prompt: for this
worker the gates hold by the brief and its instructions only. Its brief
says to stop and report instead of taking any of them. Sending or posting
outside, spending and deploying are not gates in these skills. The owner
dropped deploy config from them. Do not brief them as if they were.
