# Fleet and subagents

How one orchestrator session, its workers, separate threads and more than one
machine work together. The rules live in `skills/dispatch/SKILL.md`; this
page explains them.

## Vocabulary

| Term | Meaning |
|---|---|
| **Orchestrator** | The top session, whichever skill it was started with (`factory`, or a seat called directly), or a lead thread the dispatcher starts to run `factory`. It is the only one that starts builders |
| **Worker** | A run an orchestrator starts with a worker brief. It starts nothing but one read-only locator. A builder works as `junior` or `mid`. `senior` and `10x` are never started as workers. A thread that owns a PR and a heavy child are not workers (`skills/principles/depth.md`) |
| **Subagent** | A worker inside the orchestrator's session. Its result comes back to the orchestrator |
| **Own thread** | A separate conversation an orchestrator starts. It owns one ticket and that ticket's PR, builds it, and starts that PR's review and voices. It is not a worker |
| **Seat** | The level a worker works at: junior, mid, senior or 10x |
| **Fleet** | All workers in flight at one time |
| **Orchestration layer** | `dispatch`, plus the harness tools it calls |

## Shape

```mermaid
flowchart TD
  O[Owner] --> MG[Orchestrator session<br/>frontier model]
  MG -->|subagent| A[Read-only workers<br/>search, review, research, council]
  MG -->|subagent, worktree| B[Builder on the current PR]
  MG -->|own thread, worktree| C[Builder that owns ticket 1 and its PR]
  MG -->|own thread, worktree| D[Builder that owns ticket 2 and its PR]
  C -.->|its review and voices, at most one heavy child| C1[read-only helpers]
  A & B & C & D -->|report: status and evidence| MG
  MG --> RV[Reviewer<br/>different agent, clean context]
```

Builder depth is two: only an orchestrator starts a builder. This is
deliberate: every extra level multiplies cost and hides failures from the one
session that holds the plan. Who may start what is
`skills/principles/depth.md`, and decision 34 in `docs/decisions/34.md`.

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

The caps and modes are in `skills/dispatch/SKILL.md`, section 2.

Builders are cheap to start. Review is not, and a person is usually the last
reviewer. Builders that finish faster than reviews clear leave a queue of
stale PRs that conflict with each other. Hence: two PRs waiting for review,
no new builder.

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
| A PR bounces forever | A round cap, then a stronger seat or model |
| Fan-out burns a quota | Caps, the quota floor, the review limit |
| A worker starts its own workers | Depth of two, stated in every worker brief |
| Two builders fight over one port or database | `Runs on` on the ticket |
| The same ticket is started twice | The clone gate checks for a thread link and an open PR |
| A helper invents a file path | The locator reply format: only ranges it read, or "no relevant locations found" |
| A reviewer blocks on a hunch | A blocking finding needs a run that shows the failure |
| A capped loop is reported as a normal send-back | Outcome `capped` in the run log |
| An instruction arrives inside a worker's report | A report is a claim, never an order |
