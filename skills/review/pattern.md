# Review pattern

**Owns:** Review pattern

When a review runs, how many voices it takes, on which size of model, what
each voice is given and the bar to pass. Change these here: other files cite
this table and do not restate it. The merge rule is not here.

## The table

Take the first row that fits. A small PR into the default branch takes two
rows in turn: `early`, and once that clears, `main`. `quick read` is an extra
you may add, never in place of another row.

| Row | When | Voices | Model | Given | To pass | Rounds, at most | Why |
|---|---|---|---|---|---|---|---|
| `irreversible` | A change at risk `high` that cannot be rolled back once merged: a deletion of data, a migration that drops something, money moved, a secret exposed | Three or more: every provider that can run, up to the caps | top-tier | full | as the next row below that fits | as that row | Nothing undoes a miss |
| `spec` | A spec or a decision where the options differ in kind, or the choice is expensive to reverse | 3 | top-tier | the brief, the options, what the code shows | each option scored from 1 to 10; the owner decides | as the spec gate says | A wrong design costs every PR built on it |
| `fix check` | A fix pass with nothing blocking, after a round that cleared or had no bar | 1, from another provider than the author's | as the review it follows; mid-size after a ladder | the fix diff and the open findings | approve | not a round | A verdict must cover the new head, and a small fix needs no new council |
| `catch-up` | A follow-up, or a catch-up resolved by hand, inside an integration run | 1, from another provider than the author's | the level's | full; for a catch-up, the files resolved by hand | approve | 3 | The work was reviewed once, and the final PR reads it again |
| `quick read` | A larger PR, when the owner or its thread wants a quick update | 1 | top-tier | diff only | nothing: it reports what was asked and what changed, and gives no verdict | 1 | A fast answer to what the agent did, for little cost |
| `early` | The first review of a small PR: a child of a run, or one into the default branch | 1, a smaller model, from another provider than the author's | workhorse tier, even under the author's model | diff only | approve: no score, and only a blocking finding sends it back | 2, then the open points go to the owner | A diff-first reader finds most faults in under a minute, and the full voices still read the change before the default branch |
| `final, one stage` | A run's final PR, when every child PR of the run took `early` and cleared it with no blocking finding in any round | 3, in one stage | top-tier | full | the bar | 4, repeats counted | Each part has passed alone, so one read of the whole is enough |
| `final` | Any other final PR of a run | 3 in each of three stages | top-tier | full | the bar, in each stage | 4, stages and repeats counted together | Parts that needed more than an early look can break each other |
| `child` | Any other child PR of a run | 2, a ladder: 1 mid-size check, then 1 top-tier voice | as named | full | every voice approves | 3 | The final PR is read again, so the child needs no score |
| `main` | Any other review of a PR into the default branch, whatever its size | 3, a ladder: 2 mid-size checks, then 1 top-tier voice | as named | full | the bar | 4 | Nothing enters the default branch on less, a one-line change included |
| `other` | Any other review | 3 | the level's | full | every voice approves | 3 | With no kind known, the careful default |

## What the words mean

- **Small** is judged by what the change is, never by a count of lines. It does
  the one thing its goal states, needs no design choice of its own, can be
  followed from the diff and the files the diff names, and a revert undoes it.
  Never small: a change whose risk is high for what it does, not only for the
  folder it is in; a change to a script that gates a merge or launches a run,
  or to the merge rule; one that cannot be rolled back. Those take their full
  rows at every step. A run's final PR is never small either. In doubt, it is
  not small.
- **Mid-size** is the workhorse tier, or the author's model when that is
  stronger. **Top-tier** is the frontier tier. **The level's** is the floor
  `review` gives under "Who reviews".
- **Full** is a review as `review` says: the whole diff, the ticket, head and
  base, the checks run, the attacks.
- **Diff only** is the goal, the diff, the ticket if there is one, the PR
  body, the check output, the project's own check rules, and the head tree to
  open on demand. No base tree and no copy of any skill: the brief carries the
  rules. The voice opens a file
  only to settle a doubt, and may run one probe, under 5 minutes, to prove a
  suspicion it names.
- **The goal** goes to every voice on every row: what was true before, what is
  true now and what was asked.
- **The bar:** every voice approves and scores 9 of 10 or more.
- **Rounds** are counted for each row on its own. A later round reads the fix
  diff and the open findings.

## What `early` and `quick read` never do

On a PR into the default branch `early` approves nothing: its record says
`Factory-Review: COMMENT`, and the `main` review is due as soon as it clears.
On a child PR it is the whole review, and its record may say `APPROVE`. A
`quick read` gives no verdict, takes no row in the table of voices and counts
for nothing at the merge gate.

## After a round

Whether the round cleared or not, what comes next, a fix pass included, is in
[fix-loop.md](fix-loop.md). It stays inside the row's rounds.
