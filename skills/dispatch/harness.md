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
| Lead thread for one accepted brief, from a tracker | `t3_thread_launch`, one call per brief, with a worktree `workspaceStrategy` and `runtimeMode: "approval-required"` | Not available. Ask the owner to open a session per brief | Not available | Ask the owner to open a session per brief |
| Wait for a worker | Follow the `next` it returns. Do not poll | The tool returns when the agent finishes | Wait call | n/a |
| Watch a PR's checks | `watch_pull_request`, then end the turn | `gh pr checks` when asked | `gh pr checks` | `gh pr checks` |
| Resume with a clean context | `t3_thread_send` with fresh context, pointing at the handoff note | Start a new agent with the handoff note | Start a new agent | New session, read the handoff note |
| A usage limit is reached | The thread can resume by itself when the allowance returns, or be snoozed until then. A fallback model on another subscription can be set in the thread settings | Start a new session from the handoff note | Start a new session from the handoff note | Start a new session from the handoff note |
| Stop a worker | `task_cancel` | Stop the agent | Cancel | n/a |
| Another machine | Only an environment that is linked. Pass its environment id | Not available | Not available | Not available |

## Permission modes

The role rules are in [brief.md](brief.md). These are the names that
carry them out, strictest first.

| Behaviour | Who | T3 Code (`runtimeMode`) | Claude Code (`permissionMode`) | Codex (`--sandbox`, `--ask-for-approval`) |
|---|---|---|---|---|
| Supervised | Everyone, only while the owner is at the desk and nothing runs unattended | Approval required (`approval-required`) | `manual` (`default`) | `read-only`, `on-request` |
| Accepts its own edits | Builder whose commands need no approval | Auto-accept edits (`auto-accept-edits`) | `acceptEdits` | `workspace-write`, `on-request` |
| Fully on its own | Unattended: builder, reviewer, other read-only workers, and their manager | Auto (`auto`) | `auto` | `--approve-for-me` |
| No limits | A worker in a throwaway sandbox | Full access (`full-access`) | `bypassPermissions` | `--dangerously-bypass-approvals-and-sandbox` |

- **Unattended reviewers** in T3 Code and Claude Code take auto: the stricter
  modes can stop to ask before a check runs. Codex has a real lock,
  `--sandbox read-only --ask-for-approval never`. Use it when the checks write
  nothing in the checkout. When they must write, use `--approve-for-me`.
- **Set the mode on every start.** In T3, pass `runtimeMode` to
  `delegate_task` or `t3_thread_launch`. Left out, the worker inherits yours.
  This applies even where the tool says to omit it unless the user asks: the
  role rule is the owner's standing request. T3 rejects a mode above yours.
  Where a tool does not, check it yourself.
- **A missing mode falls back to the next stricter one**, never a looser one.
  If that mode then stops to ask and nobody can answer, report the stall. Do
  not loosen the mode.
- **A T3 narrow mode pauses for a person. It is not a read-only lock.** For a
  read-only worker, whoever answers approves checks and denies edits.
- **Claude Code subagents** take `permissionMode` from the agent definition,
  not from the Agent tool call, and plugin agents ignore it. A parent that
  accepts edits, runs in auto or skips permissions overrides it. When you
  cannot set the mode a worker needs, run it as its own session with
  `--permission-mode`, or tell the owner which mode it really ran in.
- **"Inside its own worktree" is not what a mode means.** The separate
  checkout and the brief's boundaries carry that part.
- **T3 starts new threads at full access by default.** Tell the owner to
  lower the default to auto. Until then, a manager thread has no limits, which
  the manager's role does not allow.
- **Not every T3 provider has every mode.** Antigravity's auto depends on the
  account. Without it, the thread falls back to supervised, and it may ask
  for approval even at full access. Do not count on it to run unattended
  until a run showed that. Grok Build has no Auto-accept edits: it runs as
  supervised. `orchestrator_capabilities` shows the modes each provider
  accepts here.

## Settings the factory relies on

`factory-setup` goes through this table with the owner. "Reads" names what shows an
agent the value. "By hand" means nothing does: give the owner the step and
take their word. An agent never changes a default or an account-wide
setting itself. What it passes on each start, such as the permission mode,
and a task the owner said yes to, are its to set.

| Setting | Why | T3 Code | Claude Code | Codex |
|---|---|---|---|---|
| What can run a worker now | A provider that is signed out or disabled cannot review | Reads: `orchestrator_capabilities`, each provider's `canRunChildTask` and its constraints | Reads: the Agent tool's listed types and models | Reads: `spawn_agent` options |
| A second machine can be targeted | A worker cannot start on a machine that is only paired | The machine is linked, under Linked environments in the settings. Reads: `t3_environment_links` | Not available | Not available |
| Default permission mode of a new session | A manager with no limits is against its role | New threads start at full access. The owner lowers the default to auto in the settings. By hand | `permissions.defaultMode` in the settings file. Reads: that file | `approval_policy` and `sandbox_mode` in the config file. Reads: that file |
| Permission per role | The role rule holds only when every start sets the mode | `runtimeMode` on each start. Reads: `orchestrator_capabilities`, the modes each provider accepts. A provider without auto takes the next stricter mode | The agent definition, as "Permission modes" says | The flags on each start |
| Fallback model | A usage limit otherwise stops a run with nobody there | A fallback model on another subscription, in the thread settings. By hand | None. A new session from the handoff note | None. A new session from the handoff note |
| Text-generation model | Titles, branch names and commit messages are fast-tier work | The model the harness writes them with, in the settings. By hand | Not set apart | Not set apart |
| Resume after a usage limit | A thread that hit its limit goes on when the allowance returns | Auto-resume, or snooze, in the thread settings. By hand | None | None |
| Tasks that start with nobody there | The automation templates need one each | Reads: `list_scheduled_tasks`. Creates: `schedule_task`. A webhook task's address is returned once, at creation, and needs T3 Connect on | A scheduled cloud task the owner creates. By hand | Whatever scheduler the owner uses. By hand |
| An outside agent can drive this environment | Only when the owner wants one, such as a dispatcher | "Connect an outside agent", below. By hand | Not available | Not available |
| A value only the owner has | A secret typed into the conversation is in the transcript for good | `request_secret` | The owner runs the command in their own terminal | The owner runs the command in their own terminal |

## Connect an outside agent

T3 Code only. The owner does every step. Who may approve what, and what stays
secret, is in `../factory-setup/fleet.md`, "An outside agent".

1. Turn on T3 Connect for the environment (`t3 connect`, or the settings). A
   cloud assistant needs it. Turning it on can restart T3 Code and stop
   running turns, so do it between runs.
2. Settings, Sharing & access: copy the MCP URL. For a saved remote
   environment it is Copy MCP URL, under Environments.
3. In the other agent, add it as a remote MCP server over HTTP with OAuth.
   It needs no client id or secret. OAuth works only over `https://` or on
   `localhost`.
4. On the sign-in page, under what it may do, pick the level.
5. A sign-in lasts 30 days. Revoke it in Sharing & access.

## T3 Code for the owner

- **A second Claude account** gets its own config folder: sign in with
  `CLAUDE_CONFIG_DIR=<folder> claude auth login`, then add a Claude instance
  under Settings, Providers, with that folder as its CLAUDE_CONFIG_DIR path.
  Leave `HOME` alone. That instance loads skills from its own folder, so
  check the factory skills there too. A thread can move only between
  instances that share a config folder.
- **`@model` or `@model:provider`** in a message names a model for the work,
  such as a delegated review, without changing the thread's own. Pass the one
  named to the worker's target.
- **`/btw` or `/side`**, on web and desktop, asks a question in a side chat
  while the thread keeps working. It starts with the thread's context, folder
  and permissions. So it is not a read-only worker, and never an independent
  review.

## Notes

- **Linked is not paired.** A second machine that is only paired cannot be
  targeted by an agent. If the task needs it and it is not linked, say so and
  stop. Do not drive it over SSH as a workaround unless the owner asks.
- **A separate checkout is not optional for builders.** Two builders in one
  working tree overwrite each other.
- **Read-only workers** (search, review, research) do not need a worktree.
- **New top-level threads** are created only when the owner asked for threads,
  or the ticket owns a PR under the placement table in `SKILL.md`. "Parallel"
  and "delegate" do not by themselves mean a new thread.
