# Model, effort and the heavy child

## Model and effort

Choose provider, model and effort in one pass: the tier from
`../policy/seniority.md`, then [choose-model.md](choose-model.md), "Choosing a
model".

**Heavy or case-sensitive work is the exception.** Heavy is wide, long or deep:
a rescue, a wide change, a hard design choice. Case-sensitive is a change that
cannot be rolled back once merged (`irreversible`, in `review`). Risk `high`
alone is neither. Such work goes to the strongest model that can run, at effort
high (not maximum). Never drop a tier for it: wait, or ask the owner. As an issue
thread, it keeps the level on its issue. As an issue thread's one heavy child,
it builds a part of that thread's PR as a `senior` worker in build mode, briefed as
"The heavy child", below, says.

A model no run on this machine has confirmed, a failed start aside, gets the
smoke test in `../principles/smoke-test.md` before its first ticket.

## The heavy child

An issue thread's one heavy child ("Model and effort", above) gets the
brief in [brief.md](brief.md), at level `senior` and mode build, and this in place of
the Boundaries line on starting runs: "You are the heavy child of this
issue's thread. Build your part yourself in your own worktree, for that
thread's PR. Start helpers only, as `../dispatch/roles.md` says. Start
no builder and no thread." A reviewer or council voice is not such a child:
it loads no `worker` skill, and takes the model [choose-model.md](choose-model.md) gives a
review.

The tier and effort for each level. Which provider and model fill the tier,
for an issue thread as for a helper, and the tier of each helper, are
[choose-model.md](choose-model.md), "Choosing a model".

## Tiers

Tiers are classes, not model names, which change every few months. Ask the
harness what runs today and place each model in a tier.

The tiers are in `../policy/models.md`, `## Tiers`.

## Level to tier

The tier and effort of each level and of the other runs are in
`../policy/seniority.md`: read it when you pick the tier and effort for a run.
What its rows cover:

- Manager (`factory`, `senior` when dispatching).
- `senior`: framing (frame mode), rescue (build mode). A voice on a spec, a
  decision or a review takes its row in [choose-model.md](choose-model.md).
- `senior`: spec.
- `mid`: feature build, diagnosis, ticket slicing.
- Heavy or case-sensitive work: an issue thread on it, or an issue thread's
  one heavy child ("Model and effort", above). The strongest model of its
  tier that runs. Never dropped a tier.
- `junior`: one ready ticket.
- Titles, branch names and commit messages the harness writes with its own
  model.

**Risk raises the review, not the builder.** The builder's tier comes from
its level alone, also at risk `high` and on a rule another skill reads: a
frontier voice reads every change before the default branch takes it
(`../review/pattern.md`). Below `senior`, the frontier tier builds only the
heavy or case-sensitive row, and a rescue: the fix after the rounds of review
in `../policy/review.md`, `## Limits`, that did not clear
(`../review/fix-loop.md`, point 1).

Never run the strongest model at maximum effort by default: it costs far
more and is reported to do worse.

## Family hint

A family is one provider's models. They share blind spots, so spread work
when more than one provider can run:

The table is `## Families` in `../policy/models.md`.

This table fills what the repo profile's Families line leaves out
([choose-model.md](choose-model.md), "Choosing a model", step 4). It is a preference under the quota floor: it never brings in a model below the
floor, never drops a tier, and changes neither how many voices review nor
which are from another provider.
