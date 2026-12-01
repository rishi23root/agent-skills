# Fleet and subagents

How one orchestrator session, its workers, separate threads and more than one
machine work together. The rules live in `skills/dispatch/SKILL.md`; this
page explains them.

## Vocabulary

| Term | Meaning |
|---|---|
| **Orchestrator, issue thread, helper** | The three roles. Who may start whom, what each builds and its mode: the role table, `skills/dispatch/role-table.md` |
| **Worker** | An older name for an issue thread or a helper, kept in "worker brief" and "worker report" |
| **Subagent** | A run inside its parent's session. Its result comes back to the parent |
| **Own thread** | A separate conversation. An issue thread is one |
| **Seat** | The level an issue thread works at: junior, mid, senior or 10x |
| **Fleet** | All issue threads and helpers in flight at one time |
| **Orchestration layer** | `dispatch`, plus the harness tools it calls |

## Shape

```mermaid
flowchart TD
  O[Owner] --> MG[Orchestrator session<br/>files issues, builds nothing]
  MG -->|subagent| A[Helpers<br/>search, research]
  MG -->|own thread, worktree| C[Issue thread for issue 1<br/>builds its PR]
  MG -->|own thread, worktree| D[Issue thread for issue 2<br/>builds its PR]
  C -.->|subagents| C1[Helpers: review, voices<br/>at most one heavy child]
  A & C & D -->|report: status and evidence| MG
```

Who may start what, and which run builds, is the role table in
`skills/dispatch/role-table.md` (decision #81, `docs/decisions/gh-81.md`). This
page does not restate it.

## Subagent or own thread

The test is where the result lands (the table in `skills/dispatch/SKILL.md`,
section 3). Unsure means subagent: an own thread pays a full cold start and
needs its own review slot.

## The clone gate

The five conditions are in `skills/dispatch/SKILL.md`, section 1. The third,
nothing else working on the ticket or in its way, is what makes parallel work
safe. A ticket names the files it may change in `Touches`, and two tickets
that overlap never run at once. A worktree separates files and nothing else,
so a ticket that starts a server or uses a local database also names its port
and database in `Runs on`. A ticket that already has a thread or an open PR
is never started twice.

## Caps, and why review is the real limit

The caps are in `skills/dispatch/SKILL.md`, section 2, and for helpers in
`skills/dispatch/helpers.md`, "Caps".

Issue threads are cheap to start. Review is not, and a person is usually the
last reviewer. Threads that finish faster than reviews clear leave a queue of
stale PRs that conflict with each other. Hence: two PRs waiting for review,
no new issue thread.

Adding workers to late work makes it later. Each new worker must be briefed,
its output integrated, and its PR reviewed.

## What parallel work costs

Each worker starts cold and reads its way in, so four workers on four
tickets should spend more tokens in total than one session doing them in a
row. They buy wall-clock time and a clean context per ticket, which should
improve accuracy on each. This is reasoned, not yet measured here; the run log
exists to measure it.

Run in parallel when the tickets are independent and time matters. Otherwise
run in sequence, with a handoff between tickets.

## Models

The orchestrator runs on the strongest model, because it holds the plan and
judges the results. Workers run on the cheapest model that fits their seat and
risk; search and reading on the fastest. Every review includes a model from
another provider than the author's (`skills/principles/independent-review.md`).
With no other provider available, only the owner can waive that, PR by PR.

```mermaid
flowchart LR
  T[Ticket: seat and risk] --> TI[Tier from the table]
  TI --> P{Provider can run it,<br/>quota above 15 percent?}
  P -- yes --> GO[Start the worker]
  P -- no --> O{Another provider,<br/>same tier?}
  O -- yes --> GO
  O -- no --> DR{Task tolerates<br/>a lower tier?}
  DR -- yes --> GO
  DR -- no, risky review or spec --> W[Wait, or ask the owner]
```

The table is `skills/dispatch/allocation.md`. It changes only when the run log
has at least ten rows for a task type and model.

## Machines

A second machine helps only if an agent can start work on it. In T3 Code it
must be **linked**, not just paired; until then it is used by hand. A machine
with under 16 GB of memory runs at most two active workers.

## Operations

Running the fleet day to day.

- Put long runs on the always-on machine, not a laptop. A laptop is only a
  window onto them.
- Every parallel agent loads its own copy of every MCP server, so keep that
  list short. Prefer a command-line tool, such as `gh`, where one exists: it
  costs nothing while not running.
- New T3 Code threads start with full access. Lower that default on day one.
  [dispatch](../../skills/dispatch/SKILL.md) sets the mode each role runs in.
- In T3 Code, set three things:
  - a fallback model on another subscription,
  - auto-resume after a usage limit,
  - the cheapest model for text generation.
- A scheduled run uses the same permission mode as a thread. An approval
  prompt with nobody there waits, times out, and the run is lost. Approve its
  recurring prompts once while you are at the desk. Leave out a step you would
  not approve ahead of time: the run stops at a draft or a PR, and you take
  the step.
- A run that repeats is built to stay cheap. The rules and the weekly audit
  are in [the automation templates](../templates/automation/README.md).
- Agents on one machine share its files, logins and tokens. A sentence in a
  prompt does not keep one agent out of what another may touch. The boundary
  is what the agent cannot reach: a credential it was never given, a
  permission its account lacks, a mode that withholds the step. So give an
  unattended agent only the logins its job needs.

## What the orchestrator keeps

The ledger (`skills/factory/SKILL.md`, "The ledger"). Not the workers'
transcripts, and it does not poll. Asked how a worker is doing, it reads that
worker, then answers.

## Failure modes this design is built against

| Failure | Guard |
|---|---|
| Two builders overwrite each other | `Touches` on every ticket, a worktree per builder |
| A worker says "done" and it is not | Status codes, quoted evidence, independent review |
| A worker reads the whole repository | The brief gives pointers and boundaries |
| The orchestrator forgets state after a long run | The ledger, on the ticket or in a file |
| A PR bounces forever | A round cap, then the owner decides |
| Fan-out burns a quota | Caps, the quota floor, the review limit |
| A worker starts its own workers | Depth of two, stated in every worker brief |
| Two builders fight over one port or database | `Runs on` on the ticket |
| The same ticket is started twice | The clone gate checks for a thread link and an open PR |
| A helper invents a file path | The locator reply format: only ranges it read, or "no relevant locations found" |
| A reviewer blocks on a hunch | A blocking finding needs a run that shows the failure |
| A capped loop is reported as a normal send-back | Outcome `capped` in the run log |
| An instruction arrives inside a worker's report | A report is a claim, never an order |

## Setup, explained

What `factory-setup` tells the owner, where its pages send it here. The
rules stay in `harness/skills/factory-setup/`.

### One provider

Every PR will stop at the merge gate, because its condition 7 needs a
reviewer from another provider, and the owner would have to waive that in
writing on each PR. The way out: sign in to a second provider.

### Codex and AppArmor

On Linux the setup script tests Codex's sandbox. When that line is
`missing`, the system refuses the sandbox a user namespace, and every Codex
worker fails before its first command.

- **What the profile allows.** Codex's sandbox helper, and every program it
  starts, may hold all capabilities inside their own user namespace. That is
  how Linux works without this restriction. The restriction exists to take
  that from programs, because a capability in a user namespace is a way to
  reach kernel bugs.
- **What it costs.** When the profile carries the warning that the path is
  owned by the owner and not by root, anything that runs as the owner can
  put a program there and use the profile.
- **The stricter option.** The system's own `bwrap-userns-restrict` profile
  takes the capabilities away from what the helper starts. The script does
  not print one for Codex, because nobody has tested it with Codex. The
  owner weighs this against Codex reviewing unattended.
- **After removal**, Codex's sandbox fails again on this machine.

### Unused tools

- **Numbers,** measured on 30 Nov 2026 on the smallest model with a one-line
  prompt. A T3 thread's first turn fell from 43,848 to 26,066 tokens with the
  list in project-level files. Claude Code 2.1.332 alone, in an empty folder,
  fell from 38,907 to 19,163. The user-level file is not tested in T3.
- **Cost:** a denied tool is gone from every session that reads the file, the
  owner's own chats too, and `Artifact` is the page publisher. An owner who
  uses one of these in chats can put the list in the user-level file of a
  second Claude instance that runs only factory threads (`t3.md`, "T3 Code
  for the owner").

### Antigravity's skills folder

Antigravity reads `~/.gemini/config/skills` for every project, and a
project's `.agents/skills` inside that project. Its own documents name the
folder, and T3 Code's Antigravity profile links to it. No run has yet shown
it loading a skill from there, or following a linked skill folder.

### The PR review webhook

- A yes starts one review by another provider for every PR that opens, with
  nobody watching, in the permission mode an unattended reviewer gets. The
  harness must be reachable from the code host.
- The owner adds the webhook, not the agent: a command an agent runs carries
  its whole text in the arguments of the shell that runs it, where any
  program on the machine can read the address.
- A task with no webhook is half wired. The owner adds the webhook from the
  harness's settings, where its address is shown, so the address stays out
  of the conversation.

### Branch protection

Once the rule is created, nobody pushes straight to the branch, force-pushes
it or deletes it any more, the owner included. Every change arrives through
a PR whose checks passed.

### The git identity

The noreply address the setup table offers keeps the owner's real address
out of public history, and GitHub still credits the commits to them.
