# Model and effort allocation

The tier and effort for each seat. Which provider and model fill the tier,
for an issue thread as for a helper, and the tier of each helper, are
[helpers.md](helpers.md), "Choosing a model".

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
| `10x`: framing, rescue. A voice on a spec, a decision or a review takes its row in [helpers.md](helpers.md) | frontier | high |
| `senior`: spec | frontier | high |
| `mid`: feature build, diagnosis, ticket slicing | workhorse | medium, or high when risk is high |
| Heavy or case-sensitive work: an issue thread on it, or an issue thread's one heavy child ([SKILL.md](SKILL.md) section 4) | frontier, the strongest that runs. Never dropped a tier | high |
| `junior`: one ready ticket | workhorse | medium. Use fast for a purely mechanical ticket |
| Titles, branch names and commit messages the harness writes with its own model | fast | low |

**Risk raises the review, not the builder.** The builder's tier comes from
its seat alone, also at risk `high` and on a rule another skill reads: a
frontier voice reads every change before the default branch takes it
(`../review/pattern.md`). Below `senior`, the frontier tier builds only the
heavy or case-sensitive row, and a rescue: the fix after two rounds of review
that did not clear (`../review/fix-loop.md`, point 1).

Never run the strongest model at maximum effort by default: it costs far
more and is reported to do worse.

## The heavy child

An issue thread's one heavy child ([SKILL.md](SKILL.md) section 4) gets the
brief of section 5, with a Seat line that names `10x`, and this in place of
the Boundaries line on starting runs: "You are the heavy child of this
issue's thread. Build your part yourself in your own worktree, for that
thread's PR. Start helpers only, as `../dispatch/role-table.md` says. Start
no builder and no thread." A reviewer or council voice is not such a child:
it loads no seat skill, and takes the model [helpers.md](helpers.md) gives a
review.

## Family hint

A family is one provider's models. They share blind spots, so spread work
when more than one provider can run:

| Work | Family |
|---|---|
| Builders | one provider |
| The playtester, who tries to break the change, and the reviewers | another provider than the builders' |
| The copywriter, who does the docs pass | a third provider, when one is available |

This table fills what the repo profile's Families line leaves out
([helpers.md](helpers.md), "Choosing a model", step 4). It is a preference under the quota floor: it never brings in a model below the
floor, never drops a tier, and changes neither how many voices review nor
which are from another provider.

## Current examples

Hints only, checked 2026-11-28. Ask the harness what runs today; never copy
names from memory. Models in a row are peers.

| Tier | Models |
|---|---|
| frontier | Claude Opus 5.5; `gpt-6-luna` at effort high; `gemini-4-neon` |
| workhorse | Claude Sonnet 5.5; `gpt-6-luna` at effort medium; `gemini-4-carbon`, `gemini-4-argon` |
| fast | Claude Haiku 5.5; `gemini-3.8-flash` |
| not placed | `grok-4.7`: place it in a tier before you choose it |
