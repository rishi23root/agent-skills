# Model and effort allocation

## Tiers

Tiers are classes, not model names, which change every few months. Ask the
harness what runs today and place each model in a tier.

| Tier | What it is for | Cost |
|---|---|---|
| **frontier** | Managing, specs, architecture, risky review, rescue | Scarce. Spend it on judgment |
| **workhorse** | Building features, fixing bugs, writing tests, routine review | Moderate |
| **fast** | Search, locating code, formatting, log reading, mechanical edits | Cheap |

## Seat to tier

| Work | Tier | Effort |
|---|---|---|
| Manager (`factory`, `senior` when dispatching) | frontier | high |
| `10x`: framing, rescue, a voice on a spec or decision council. A review voice takes a review row below | frontier | high |
| `senior`: spec | frontier | high |
| `mid`: feature build, diagnosis, ticket slicing | workhorse | medium, or high when risk is high. Delegated at risk `high`, it takes the heavy or case-sensitive row |
| Heavy or case-sensitive work: an issue thread on it, or an issue thread's one heavy child ([SKILL.md](SKILL.md) section 4) | frontier, the strongest that runs. Never dropped a tier | high |
| `junior`: one ready ticket | workhorse | medium. Use fast for a purely mechanical ticket |
| Read-only search, locating code, or a read or long check output sent to a helper ("When a read goes to a helper", "When a thread hands work to a helper") | fast | low |
| Titles, branch names and commit messages the harness writes with its own model | fast | low |
| Review, risk normal | the tier of the seat whose level it reviews at (`review/level.md`), and at least the author's tier | medium |
| Review, risk high | frontier | high |

Never run the strongest model at maximum effort by default: it costs far
more and is reported to do worse.

This table sets only the tier. Which provider reviews is the review
procedure's.

## When a read goes to a helper

Send a read to a fast-tier helper when both hold:

1. The text is **over 20 KB**: about 20,000 characters, some 7,000 tokens
   once read. Check the size before you open it. Add up every file one step
   needs.
2. You need **only a conclusion** from it: an answer or a summary.

Else read in place. So read yourself, at any size, what you must follow, edit
or judge (`../principles/bounded-output.md`).

- **A search** stays when it is one search whose few matching lines you read.
  One that takes several searches and reads over a folder goes out.
- **Who:** a run that may start helpers ([role-table.md](role-table.md)). A
  helper starts none, so it reads in place. The reader is a subagent in your
  session, never a thread, and counts against the helper caps.
- **How many:** one for each question. Separate questions, such as a summary
  of each of several documents, may each have their own, started at once.
- **No helper can run** (no subagents, no fast-tier model, caps full): read
  in place.
- Its brief is in [brief.md](brief.md), "A read for a conclusion". Its reply
  is in [report-format.md](report-format.md), "Reader replies".

The reason is a measured one (decision #89). You re-send what you read on
every later reply. A helper pays a session start, and you pay for the brief
and the reply. At about 2 KB the helper cost more than the read. At 10 KB it
was under twice as cheap when nothing was re-read, and at 20 KB it was two and
a half times as cheap.

## When a thread hands work to a helper

Beyond large reads above, a run that may start helpers ([role-table.md](role-table.md))
hands three job types to read-only helpers, inside the helper caps
(decision #144):

1. **Long check, CI or eval output, verdict only.** When a check, CI or eval
   run may produce long output, save or redirect it to a file and check its
   size first. When the saved output is **over 20 KB** (reusing decision #89's
   measured 20 KB file-read threshold until check output is measured directly)
   and you need only pass or fail and the failing lines, send the log path to
   a fast-tier subagent in your own session, never another provider and never
   a thread. Brief: [brief.md](brief.md), "A long check output". Reply:
   [report-format.md](report-format.md), "Reader replies".
2. **Wide searches before a build.** For pre-build grounding across multiple
   areas, follow [brief.md](brief.md), "Locator fan-out", on the fast tier.
3. **A second opinion on a hard diagnosis.** After two different fix attempts
   have failed the same check (`../principles/attack-the-premise.md`), you may
   ask one read-only helper from another provider before a third try, on the
   tier matching your seat (workhorse or frontier). PR and spec councils stay
   in `../review/council.md`. Brief: [brief.md](brief.md), "A diagnosis second
   opinion". Reply: [report-format.md](report-format.md), "Reader replies". A
   provider that asks a person before each shell command runs no command
   ("Before choosing", step 1, and "A voice that runs nothing").

**Stays in place:** a short read (20 KB or under, such as a 2 KB file), a
single edit, or anything you must follow, edit or judge yourself. Every helper
is read-only and starts nothing ([role-table.md](role-table.md); edit refusal
in [brief.md](brief.md)). When no helper can run (no subagents, no matching
tier, caps full, or no second provider for diagnosis), do the work in place.

## Family hint

A family is one provider's models. They share blind spots, so spread work
when more than one provider can run:

| Work | Family |
|---|---|
| Builders | one provider |
| The playtester, who tries to break the change, and the reviewers | another provider than the builders' |
| The copywriter, who does the docs pass | a third provider, when one is available |

The owner's choice comes first: a Families line in the repo profile
(`docs/agents/factory.md`) wins; this table fills what it leaves out.

A preference under the quota floor, not a rule above it: it never brings a
model below the floor into play, and never drops a tier. How many voices
review, and which come from another provider, is `review/council.md`'s; this
hint changes neither.

## Before choosing

1. **Ask what can run.** Query the harness for providers that can run a child
   task now with no blocking error. Logged out or disabled: not a candidate.
   A provider that asks a person to approve each shell command is skipped
   only for unattended work that runs commands: building, reviewing, running
   checks. It stays a full candidate for work that runs none (reading files,
   locating code, research, docs and copy), and for work the owner watches.
   "A voice that runs nothing", below, adds review and design work to that list.
   A provider that asks before each read outside its workspace is skipped
   for unattended work that must read outside it. A review voice need not:
   its pack sits in its workspace (`../review/council.md`, "Where a voice
   reads").
   A provider the harness lists can still fail to run. Where the machine
   keeps a health record of what has run (when the `runlog` skill is
   installed next to this one, it says how to read it), skip a candidate the
   record marks down, and skip one it marks limited for work that needs what
   it lacks. Name each one skipped for health, and why: on the `Voices:` line
   of a review or a spec, else in your report. No record: skip nothing for
   health.
2. **Ask what is left.** Read each candidate's remaining quota when the
   harness exposes it. If not, say so in your report and go on.
3. **Apply the quota floor: 15 percent.** A model below the floor is skipped.
   - First switch to another provider's model in the same tier.
   - Only then drop one tier, and only if the task tolerates it.
   - Never drop a tier for a high-risk review or a spec. Wait, or ask the owner.
4. **Choose by fit.** In the needed tier, the families left are peers. Pick
   one as "Fit within a tier" says. For a review, the provider rules
   (`../principles/independent-review.md`, `review/council.md`) filter the
   list first.
5. **On a failed start, take the next.** A model that fails to start, or
   errors before any work, is skipped. Start another candidate in the tier at
   once, without asking the owner: a failed start is not their decision. Name
   each skipped model and its error in your report. Ask the owner only when
   the tier has no candidate left. For a review, an empty list is not yet
   that point: run the same-provider review `review/SKILL.md` gives under
   "Who reviews"; the gap reaches the owner at the gate. Step 3 still holds:
   never drop a tier for a high-risk review or a spec.
6. **Size the context.** A large context window only when the worker must
   hold a large part of the repository. A focused ticket runs on the default.

## A voice that runs nothing

A provider that asks before each shell command is a normal choice, picked as
"Fit within a tier" says, for three kinds of work. Today that is Antigravity
in T3 on a machine where its mode list has no `auto`; where it has `auto`,
it is a provider like any other for work whose reads stay inside its
workspace. The harness add-on's page for it says how to start one.

- **A council voice on a PR** that reads a review pack and returns text
  (`../review/SKILL.md`, "Reviewing from a pack"). The pack must carry every
  check's output, because this voice runs none. A pack with none: not this
  voice. What it can count for is in `../review/council.md`.
- **A voice on a spec.**
- **A design draft,** returned as text.

It is a way to put one more model family in a council. Five rules:

- **No fork, no stranger's text.** Never give it a fork PR, or text from an
  author without write access to the repository, such as a ticket comment in
  a pack. Check the authors before you start it. A stranger's text can tell
  it to ignore its brief, and the brief is what stops edits and posting.
- **Its brief forbids it:** run no command, create, edit or delete no file,
  post nothing, call no harness tool, start no agent. A mode that stops
  commands may still let edits and posting through, so the brief is the lock.
- **It proves nothing by a run.** An attack that needs one is `not run`, and a
  finding blocks only where `review` says reading is enough.
- **Its starter checks it:** its claims against the pack or the files, and
  that the checkout, the pack's trees and the PR did not change.
- **It asks a person to approve something:** stop it, clean up, record why on
  the `Voices:` line or in your report, and take the next candidate
  (`../review/council.md`, "Where a voice reads").

## Fit within a tier

No family is another's fallback: within a tier they are peers, good at
different work. The first of these that decides:

1. **Measured outcomes**, when a run record holds at least ten runs for this
   task type and model. One bad run moves no model down a tier.
2. **Role and spread.** The family the Family hint gives the role, so
   builder, reviewer and copywriter sit on different families.
3. **Quota.** Of peers still equal, the one with more quota left.

Leaderboards place a new model in a tier. They do not order a tier.

## Current examples

Hints only, checked 2026-11-28. Ask the harness what runs today; never copy
names from memory. Models in a row are peers.

| Tier | Models |
|---|---|
| frontier | Claude Opus 5.5; `gpt-6-luna` at effort high; `gemini-4-neon` |
| workhorse | Claude Sonnet 5.5; `gpt-6-luna` at effort medium; `gemini-4-carbon`, `gemini-4-argon` |
| fast | Claude Haiku 5.5; `gemini-3.8-flash` |
| not placed | `grok-4.7`: place it in a tier before you choose it |
