# Council

The same question and evidence given to several strong models, each from a
different provider, who answer apart and never see each other's answers.
Models of one family share blind spots, and an opinion written after reading
another is not a second opinion. `review`, `spec` and `10x` use it.

## How many voices

Every review, and every spec the table below covers, writes one line in its
report: `Voices: <number>, <reason>`. Read the table from the top and take
the first row that fits. Each voice is from a different provider, and at
least one is not the author's. Three or more voices is a council. A voice
that runs nothing (`../dispatch/allocation.md`) is never the only one from a
provider other than the author's, and never the synthesizer: it proves
nothing by a run.

| The work | Voices |
|---|---|
| A review at risk `high` of a change that cannot be rolled back once merged: a deletion of data, a migration that drops something, money moved, a secret exposed | **Three or more.** Every provider that can run, up to the caps |
| Two reviewers disagree on a blocking finding | **Three** |
| A spec or a decision where the options differ in kind, or the choice is expensive to reverse | **Three** |
| Any other review at risk `high` | **Two.** The reviewer one seat above the author, and a model from another provider |
| Anything else | **One**, from another provider than the author's |

The owner can ask for more. Each voice past one costs about one more review,
so never pick a higher row to be safe. The `Voices:` line records the number
the row calls for. Fewer ran: say how many and why, and do not call it a
council of three. For a review, that is a gap at the merge gate.

## How it runs

The top session starts the voices, through `../dispatch/SKILL.md`. For a PR,
that is the thread that owns it (`../principles/depth.md`): every voice and
the synthesizer run as subagents there, never in a thread an agent starts for
them. One exception: a voice's thread the owner starts by hand, where
`../dispatch/harness.md` allows it; its report counts as that voice's answer.
A worker starts no voices: it writes the `Voices:` line and its reason in its
report. Each voice runs at the tier `../dispatch/allocation.md` gives a
council voice. A voice that cannot start as its brief asks is skipped, and
the synthesis says which and why.

1. **Apart.** Each voice gets the same question and evidence, with a clean
   context and nothing from the others: for a review, the ticket, the spec
   section and the diff; for a spec, the brief, the options and what the code
   shows. Each scores every option from 1 to 10 with reasons, or, for a
   review, gives its findings and a verdict. No second round.
2. **Synthesis.** A synthesizer in the same thread reads the voices' answers
   and the evidence, judges whether each is sound and whether they agree, and
   says what needs fixing. It is not a voice and not the author: the owning
   thread synthesizes only a change it did not write, else starts a fresh
   subagent for it. Nothing the author claimed counts as evidence.
3. **The result.** The voices agree: that is the answer. If not, the
   disagreement is the finding: report both sides; the owner decides.

A voice reads, runs checks and advises. It does not edit, push, post, start
workers or call a council of its own.

## What a council does not replace

- **In review:** proof by run. A finding one voice proved by a run blocks,
  whatever the others scored. A split with nothing proven does not block:
  report it with the verdict. The synthesizer writes the verdict and posts it
  as one comment on the PR, naming each voice's provider, model and headline,
  and any voice skipped. The `Factory-Review:` line keeps its exact format,
  because the gate reads it.
- **In spec:** the owner's yes. The synthesizer records the scores under
  Decisions. A question the voices split on stays under Open questions.
