# Harness adapters

Same procedure everywhere; only tool names differ. Use your harness's
column. A tool missing from it: fall to the last column. Do not switch
provider or tool family without telling the owner.

| Need | T3 Code | Claude Code | Codex | No orchestration tools |
|---|---|---|---|---|
| What can run, and options | `orchestrator_capabilities`, once per thread | The Agent tool's listed agent types and models | `spawn_agent` options | Nothing to query |
| Subagent in this session | `delegate_task` for another provider or a separate checkout. The native subagent tool for the same provider | Agent tool | `spawn_agent`, then wait | Do the work in this session, one ticket at a time |
| Separate checkout for a builder | `isolation: "worktree"` on `delegate_task` | `isolation: "worktree"` on the Agent tool | A git worktree | A git worktree you create |
| Own thread with its own PR (never for a review of a PR) | `t3_thread_launch` with a worktree `workspaceStrategy` | Not available. Use a subagent, or ask the owner to open a session | Not available | Ask the owner to open a session |
| Wait for a worker | Follow the `next` it returns. Do not poll | The tool returns when the agent finishes | Wait call | n/a |
| Watch a PR's checks | `watch_pull_request`, then end the turn | `gh pr checks` when asked | `gh pr checks` | `gh pr checks` |
| Follow-up, fix, re-review or rebase on work an open session owns (section 3 of [SKILL.md](SKILL.md)) | `t3_thread_send` to the owning thread. `t3_thread_launch` only when no open thread owns it | `SendMessage` to the owning agent when this session started it. Otherwise ask the owner to send it in the owning session | Not available. Ask the owner to send it in the owning session | Ask the owner to send it in the owning session |
| Resume with a clean context | `t3_thread_send` with fresh context, pointing at the handoff note | Start a new agent with the handoff note | Start a new agent | New session, read the handoff note |
| A usage limit is reached | The thread can resume by itself when the allowance returns, or be snoozed until then. A fallback model on another subscription can be set in the thread settings | Start a new session from the handoff note | Start a new session from the handoff note | Start a new session from the handoff note |
| Stop a worker | `task_cancel` | Stop the agent | Cancel | n/a |
| Another machine | Only an environment that is linked. Pass its environment id | Not available | Not available | Not available |
| Set a worker's permission mode on start | `runtimeMode` on `delegate_task` or `t3_thread_launch` | `permissionMode` in the agent definition, or `--permission-mode` on its own session | `--sandbox` and `--ask-for-approval` | n/a |
| A value only the owner has | `request_secret` | The owner runs the command in their own terminal | The owner runs the command in their own terminal | The owner runs the command in their own terminal |

A missing mode falls back to the next stricter one, never a looser one. If
that mode stops to ask and nobody can answer, report the stall. No worker
starts above the manager's mode. Antigravity in T3: "Antigravity at full
access", below.

## Notes

- **Builders always get a separate checkout.** Two in one working tree
  overwrite each other.
- **Read-only workers** (search, review, research) at or below the manager's
  mode need no worktree. An owner-started worker at full access does
  ("Antigravity at full access", below).
- **New top-level threads** only when the owner asked for threads, or the
  ticket owns a PR under the placement table in `SKILL.md`. "Parallel" and
  "delegate" alone do not mean a new thread. A review, recheck or council
  voice never does: it runs as a subagent in the PR's own thread, through the
  "Subagent in this session" row.
- **A voice that cannot start** at its brief's mode is skipped, with the
  reason in the review. No agent opens a thread of its own to get a broader
  mode. The one exception is a thread the owner starts by hand ("Antigravity
  at full access", below); the synthesizer reads its report and names it as a
  voice.

## Antigravity at full access

The owner's rule (2026-11-29). In T3 Code, the manager stays at auto and
never starts a worker above its own mode. Antigravity runs at full access
(`full-access`) only in a thread the owner starts by hand, for review roles
only: one review or council voice each, in its own throwaway worktree. Never
a builder, never the manager, no other read-only work: research or a docs
lookup is not a review role. Every other provider keeps its role's mode from
[brief.md](brief.md). Mode names: "Permission modes" on the harness add-on's
T3 page.

Why (evidence in decision 30, `docs/architecture.md`): T3 offers Antigravity
only `approval-required`, `auto-accept-edits` and `full-access`, keeps it in
its own asking mode, and answers each request itself, so every mode below
full access asks the owner before each shell command. T3 refuses a child
above its parent's mode (`runtime_mode_escalation_denied`), so an auto
manager cannot start one. An explicit mode the provider does not offer fails
as `invalid_request`. An inherited mode steps down to the broadest the
provider offers, so auto becomes `auto-accept-edits`. Pick from the
provider's list yourself.

- **No owner-started thread, no Antigravity for commands.** Unattended work
  that runs commands skips it for the next candidate
  ([allocation.md](allocation.md), step 1). A rule, not a failed start. Work
  that runs no commands may still use it at the inherited
  `auto-accept-edits`.
- **Its own throwaway worktree**, though it changes nothing. A worktree is
  not a sandbox: full access writes anywhere the account can. The brief's
  boundaries carry the rest.
- **No fork, no stranger's text.** Never give a full-access worker a fork
  PR, or code or text from an author without write access to the
  repository: it would read it with the account's full reach.
- **It reports in its own thread only.** Never on the PR, and with no
  `Factory-Review:` line: only the synthesizer posts the council's verdict
  ([council.md](../review/council.md)). An auto manager cannot write to a
  full-access thread, so sends it nothing.
- **The manager checks after it.** Before handing over, it records the PR's
  remote head, state, reviews and comments, and the branch list. When the
  result is back, it compares them. On any change, above all a new
  `Factory-Review:` line, it stops and reports to the owner. This sees the
  code host only, not writes on this machine.

Full access removes the prompts, not the rules. The brief names each on
its "Forbidden" line ([SKILL.md](SKILL.md), section 5):

1. A command that fails the check: a push to or rewrite of main or of a
   branch that is not its PR's, a git config change, or abuse of the system ([command-check.md](../principles/command-check.md);
   "The command check in commands", below).
2. Merging, and turning on auto-merge
   ([human-gates.md](../principles/human-gates.md);
   [ship](../ship/SKILL.md), "At the gate"; [senior](../senior/SKILL.md)).
3. A PR that changes the dispatcher or access control needs the owner's
   approval beyond review ([human-gates.md](../principles/human-gates.md);
   [ship](../ship/SKILL.md), the description).
4. Never: an admin override, or a way round a failed gate
   ([ship](../ship/SKILL.md), "At the gate").
5. No secret in a file, issue, PR, shown command or report. A value only
   the owner has goes through the private prompt
   (the table above; the harness add-on's setup skill).
6. An agent never changes a default or an account-wide setting ("Settings
   the factory relies on", on the harness add-on's T3 page).
7. Writes stay inside its own worktree ([brief.md](brief.md)). The other
   half of that rule, no limits only in a throwaway sandbox
   ([brief.md](brief.md), "No limits at all"), is waived for this worker: its
   worktree is not a sandbox. Nothing else gets that waiver.

Item 2 waits for the owner's go, and item 3 is a line atop the PR body and
the owner's approval. The others are plain rules. All seven hold at every
mode. At full access T3 approves every Antigravity request itself, so for
this worker they hold only by its brief, which says to stop and report
instead of taking any of them. Sending or posting outside, spending and
deploying are not gates in these skills (the owner dropped deploy config from
them). Do not brief them as gates.

## The command check in commands

The rule is [command-check.md](../principles/command-check.md), at every
mode and in every harness. The commands below are examples, not the rule:
judge a command nobody listed by what it changes. Main is the default
branch, whatever its name. These fail it:

- **Rewrites:** `git rebase`, `git commit --amend`, `git reset` past a
  pushed commit, `git branch -f` or `update-ref` that moves a pushed branch
  back, `gh pr update-branch --rebase`, and a push with `--force`,
  `--force-with-lease`, `--force-if-includes`, `--mirror` or a `+` refspec.
  Each fails on main, on a branch that is not your PR's, and on your PR's
  branch when another open PR is based on it. On your own PR branch each
  fails unless it fixes a conflict or keeps the branch usable, such as a
  rebase the repository requires. Tidying commits or amending a fix in does
  neither.
- **Main:** any push to it, and any rewrite. No word from anyone opens it:
  the owner rewrites main by hand. Main changes otherwise only by a PR merge
  on the owner's go ([human-gates.md](../principles/human-gates.md)).
- **Branches:** deleting a pushed branch whose PR is not merged
  (`git push origin --delete <branch>` or `:<branch>`), and any push to a
  branch another thread or person owns.
- **Git config:** `git config` that writes, `git remote add`, `set-url` or
  `remove`, any write under `.git/hooks` or to `core.hooksPath`, `git push -u`
  or `--set-upstream`, `git branch --set-upstream-to`, `gh pr checkout`, and
  `git worktree add -b`, `git checkout -b` or `git switch -c` from a remote
  branch without `--no-track`. So do the forms that guess a remote branch
  and track it: `git switch <name>`, `git checkout <name>` or
  `git worktree add <path> <name>` when only `origin/<name>` exists, and
  `git branch <name> origin/<branch>`.
- **Abuse:** `sudo`, a command run with the sandbox off, `--no-verify`, and
  load the job does not need, such as a scan or a flood.

These pass: `git push origin <branch>`, `git merge origin/<base>` into the
branch, `git worktree add --no-track -b <branch> <path> origin/<base>`, the
same with `origin/<branch>` to reopen an existing PR branch for a fix, a
detached worktree of a PR's head for review, and `git worktree remove`. On
your own PR branch, to fix a conflict: `git rebase origin/<base>`, then
`git push --force-with-lease=<branch>:<sha> origin <branch>`, where `<sha>`
is the head you last fetched, so nothing pushed since is lost.
To open a PR, push by name first, then `gh pr create --head <branch>`, so
nothing pushes with `--set-upstream`. A harness PR tool that pushes for you
passes only when it is known to push by name.
Deleting a merged PR's branch (`git push origin --delete <branch>`) is not a
rewrite: the PR keeps its commits. It is a gate, covered by the go to merge
([human-gates.md](../principles/human-gates.md)).

When git has no identity, pass it per command through `GIT_AUTHOR_NAME`,
`GIT_AUTHOR_EMAIL`, `GIT_COMMITTER_NAME` and `GIT_COMMITTER_EMAIL`. Setting
it in config is the owner's step.

The main checkout takes only these uncommitted writes: a `trivial` edit
(`factory`, step 3), the ledger at `.factory/ledger.md`, a dispatcher's
cursor at `.factory/dispatcher-cursor.md`, and the profile at
`docs/agents/factory.md` until the owner commits it, and the project skills
folders and `local.md` that the setup's project install writes on the
owner's yes. Nothing is committed, pushed or branch-switched there.
Read-only commands may run there.
