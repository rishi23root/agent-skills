# Review pattern

**Owns:** Review pattern

When a review runs, how many voices it takes, on which size of model, what
each voice is given and the bar to pass. A row is changed in the policy table
below, and what its words mean is changed here. Other files cite both and do
not restate them. The merge rule is not here.

## The table

The table of rows is in `../policy/review.md`: read it to pick a row,
and change a row there.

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
  stronger, frontier at most. **Top-tier** is the frontier tier. **The level's** is the floor
  `factory-review` gives under "Who reviews".
- **Full** is a review as `factory-review` says: the whole diff, the ticket, head and
  base, the checks run, the attacks.
- **Task, plan, diff** is those three parts of the brief
  ([level.md](level.md)), the ticket if there is one, the PR
  body, the check output, the project's own check rules, and the head tree to
  open on demand. No base tree and no copy of any skill: the brief carries the
  rules. The voice opens a file
  only to settle a doubt, and may run one probe, under 5 minutes, to prove a
  suspicion it names.
- **The three parts** go to every code voice on every row: the task, the plan
  with its acceptance points, and the diff. No voice reads a diff with no plan
  beside it.
- **The bar:** every voice approves and scores 9 of 10 or more.
- **Rounds** are counted for each row on its own. A later round reads the fix
  diff and the open findings.

## What `requirements` reads

No code, no diff and no verdict: its brief and steps are in
[requirements.md](requirements.md). None of the code review's words above
apply to it, except the model sizes.

## What `early` and `quick read` never do

On a PR into the default branch `early` approves nothing: its record says
`Factory-Review: COMMENT`, and the `main` review is due as soon as it clears.
On a child PR it is the whole review, and its record may say `APPROVE`. A
`quick read` gives no verdict, takes no row in the table of voices and counts
for nothing at the merge gate.

## After a round

Whether the round cleared or not, what comes next, a fix pass included, is in
[fix-loop.md](fix-loop.md). It stays inside the row's rounds.
