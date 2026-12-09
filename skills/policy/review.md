# Review

**Owns:** Policy: review

**Read when:** you pick a row or count rounds. A project's profile
may name its own copy of this file under `## Policy`; then read that copy
instead, whole.

## Rows

Take the first row that fits. A small PR into the default branch takes two
rows in turn: `early`, and once that clears, `main`. `quick read` is an extra
you may add, never in place of another row. For a code review with a verdict,
the project's `Review` switch takes the place of "Given".

| Row | When | Voices | Model | Given | To pass | Rounds, at most | Why |
|---|---|---|---|---|---|---|---|
| `requirements` | A draft requirement, before the issue is filed (`../factory-review/requirements.md` says for which work), or an acceptance point a lead changed | 1 for a bug fix or small task, and for a changed point; 3 for a `feature`, a `project` or risk `high` | mid-size | the task and the draft requirement | nothing: it returns gaps and questions, and gives no verdict | 1 | A wrong requirement is built wrong, however good the code review |
| `irreversible` | A change at risk `high` that cannot be rolled back once merged: a deletion of data, a migration that drops something, money moved, a secret exposed | Three or more: every provider that can run, up to the caps | top-tier | full | as the next row below that fits | as that row | Nothing undoes a miss |
| `spec` | A spec or a decision where the options differ in kind, or the choice is expensive to reverse | 3 | top-tier | the brief, the options, what the code shows | each option scored from 1 to 10; the owner decides | as the spec gate says | A wrong design costs every PR built on it |
| `fix check` | A fix pass with nothing blocking, after a round that cleared or had no bar | 1, from another provider than the author's | as the review it follows; mid-size after a ladder | the fix diff and the open findings | approve | not a round | A verdict must cover the new head, and a small fix needs no new council |
| `catch-up` | A follow-up, or a catch-up resolved by hand, inside an integration run | 1, from another provider than the author's | the level's | full; for a catch-up, the files resolved by hand | approve | 3 | The work was reviewed once, and the final PR reads it again |
| `quick read` | A larger PR, when the owner or its thread wants a quick update | 1 | top-tier | task, plan, diff | nothing: it reports what was asked and what changed, and gives no verdict | 1 | A fast answer to what the agent did, for little cost |
| `early` | The first review of a small PR: a child of a run, or one into the default branch | 1, a smaller model, from another provider than the author's | workhorse tier, even under the author's model | task, plan, diff | approve: no score, and only a blocking finding sends it back | 2, then the open points go to the owner | A narrow reader finds most faults in under a minute, and the full voices still read the change before the default branch |
| `final, one stage` | A run's final PR, when every child PR of the run took `early` and cleared it with no blocking finding in any round | 3, in one stage | top-tier | full | the bar | 4, repeats counted | Each part has passed alone, so one read of the whole is enough |
| `final` | Any other final PR of a run | 3 in each of three stages | top-tier | full | the bar, in each stage | 4, stages and repeats counted together | Parts that needed more than an early look can break each other |
| `child` | Any other child PR of a run | 2, a ladder: 1 mid-size check, then 1 top-tier voice | as named | full | every voice approves | 3 | The final PR is read again, so the child needs no score |
| `main` | Any other review of a PR into the default branch, whatever its size | 3, a ladder: 2 mid-size checks, then 1 top-tier voice | as named | full | the bar | 4 | Nothing enters the default branch on less, a one-line change included |
| `other` | Any other review | 3 | the level's | full | every voice approves | 3 | With no kind known, the careful default |

## Limits

| Limit | Value |
|---|---|
| Rounds that did not clear before a rescue | 2 |
| Rounds an open question survives before a spec gate is stuck | 2 |
| Fix rounds a seat gets on a piece before the piece goes up | 2 |
