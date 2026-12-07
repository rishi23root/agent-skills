# Model and effort allocation

The tier and effort for each seat. Which provider and model fill the tier,
for an issue thread as for a helper, and the tier of each helper, are
[helpers.md](helpers.md), "Choosing a model".

## Tiers

Tiers are classes, not model names, which change every few months. Ask the
harness what runs today and place each model in a tier.

The tiers are in `../policy/models.md`, `## Tiers`.

## Seat to tier

The tier and effort of each seat and of the other runs are in
`../policy/seniority.md`: read it when you pick the tier and effort for a run.
What its rows cover:

- Manager (`factory`, `senior` when dispatching).
- `10x`: framing, rescue. A voice on a spec, a decision or a review takes its
  row in [helpers.md](helpers.md).
- `senior`: spec.
- `mid`: feature build, diagnosis, ticket slicing.
- Heavy or case-sensitive work: an issue thread on it, or an issue thread's
  one heavy child ([SKILL.md](SKILL.md) section 4). The strongest model of its
  tier that runs. Never dropped a tier.
- `junior`: one ready ticket.
- Titles, branch names and commit messages the harness writes with its own
  model.

**Risk raises the review, not the builder.** The builder's tier comes from
its seat alone, also at risk `high` and on a rule another skill reads: a
frontier voice reads every change before the default branch takes it
(`../review/pattern.md`). Below `senior`, the frontier tier builds only the
heavy or case-sensitive row, and a rescue: the fix after the rounds of review
in `../policy/review.md`, `## Limits`, that did not clear
(`../review/fix-loop.md`, point 1).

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

The table is `## Families` in `../policy/models.md`.

This table fills what the repo profile's Families line leaves out
([helpers.md](helpers.md), "Choosing a model", step 4). It is a preference under the quota floor: it never brings in a model below the
floor, never drops a tier, and changes neither how many voices review nor
which are from another provider.
