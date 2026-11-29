# Council

A council is the same question and the same evidence given to several strong
models, each from a different provider, who answer apart before they see each
other. Models from one family share blind spots, and an opinion written after
reading another is not a second opinion. `review`, `spec` and `10x` use it.

## How many voices

Every review, and every spec the table below covers, writes one line in its
report: `Voices: <number>, <reason>`. Read the table from the top and take
the first row that fits. Each voice is from a different provider, and at
least one is not the author's. Three or more voices is a council.

| The work | Voices |
|---|---|
| A review at risk `high` of a change that cannot be rolled back once merged: a deletion of data, a migration that drops something, money moved, a secret exposed | **Three or more.** Every provider that can run, up to the caps |
| Two reviewers disagree on a blocking finding | **Three** |
| A spec or a decision where the options differ in kind, or the choice is expensive to reverse | **Three** |
| Any other review at risk `high` | **Two.** The reviewer one seat above the author, and a model from another provider |
| Anything else | **One**, from another provider than the author's |

The owner can ask for more. Each voice past one costs about one more review,
so do not pick a higher row to be safe. The `Voices:` line records the number
the row calls for. If fewer ran, say how many and why, and do not call it a
council of three. For a review, that is a gap at the merge gate.

## How it runs

The top session starts the voices, through `../dispatch/SKILL.md`. A worker
does not: it puts the `Voices:` line and its reason in its report. Each voice
runs at the tier `../dispatch/allocation.md` gives a council voice.

1. **Round one, apart.** Each voice gets the same question and the same
   evidence, and nothing from the others: for a review, the ticket, the spec
   section and the diff; for a spec, the brief, the options and what the code
   shows. Each scores every option from 1 to 10 with reasons, or, for a
   review, gives its findings and a verdict.
2. **Round two, once.** Show each voice the others' answers and let it revise.
   That is the last round.
3. **The result.** If they agree, that is the answer. If not, the
   disagreement is the finding: report both sides, and the owner decides.

A voice reads, runs checks and advises. It does not edit, push, start workers
or call a council of its own.

## What a council does not replace

- **In review:** proof by run. A finding one voice proved by a run blocks,
  whatever the others scored. A split with nothing proven does not block:
  report it with the verdict. The session that ran the council writes the
  verdict and names the voices in the comment body. The `Factory-Review:`
  line keeps its exact format, because the gate reads it.
- **In spec:** the owner's yes. Record the scores under Decisions. A question
  the voices split on stays under Open questions.
