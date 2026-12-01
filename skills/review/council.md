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
provider other than the author's: it proves nothing by a run.

| The work | Voices |
|---|---|
| A review at risk `high` of a change that cannot be rolled back once merged: a deletion of data, a migration that drops something, money moved, a secret exposed | **Three or more.** Every provider that can run, up to the caps |
| Any other review | **Three** |
| A spec or a decision where the options differ in kind, or the choice is expensive to reverse | **Three** |

Three at once is the normal review: fixing for one voice and then asking the
next bloats a PR and fixes the wrong things. A `trivial` change has no PR
and no review, only proof. The owner can ask for more voices. The `Voices:`
line records the number the row calls for, never fewer. Fewer can run: run
those that can, and write how many ran and each one that could not, with
why: `Voices: 3, two ran, <provider> under the quota floor`. Do not call it
a council of three. For a review, that is a gap at the merge gate. A voice
that cannot run is reported, never silently replaced: a model from another
provider takes its place only when the record names it as the replacement.

## How it runs

The top session starts the voices, through `../dispatch/SKILL.md`. For a PR,
that is the thread that owns it (`../principles/depth.md`): every voice runs
as a subagent there, never in a thread an agent starts for it. A worker
starts no voices: it writes the `Voices:` line and its reason in its
report. A review voice runs at the tier `../dispatch/allocation.md` gives
the review; a spec voice, at the tier it gives a council voice. A voice
that cannot start as its brief asks is skipped, and the record says which
and why.

1. **Known fixes first.** Before the voices start, the PR's thread fixes
   what it already knows is wrong, settles open PR comments and bot
   findings, runs the checks and pushes. The voices review that head.
2. **Together and apart.** All voices start at once, with the same question
   and evidence, a clean context and nothing from the others: for a review,
   the ticket, the spec section and the diff; for a spec, the brief, the
   options and what the code shows. A review voice gives its findings, its
   verdict and a score out of 10 for the change. A spec voice scores every
   option from 1 to 10 with reasons.
3. **Read-only.** A voice reads the code, the ticket and the diff, and may
   run checks. It does not edit, push, post, start anything or call a
   council of its own.
4. **Check each answer as it arrives.** The thread does not wait idle: it
   checks each finding against the code as soon as its voice answers. It
   edits no file in a checkout a voice is still reading, so the fix waits
   until every voice has answered or been skipped.

## Where a voice reads

Every voice reads only inside its own workspace, because a sandbox may not
see a file outside it, or may ask a person before each such read. A voice
that waits on a person stops the review, and nobody was told to answer it.

- **The pack goes in the PR's checkout:** `.review-pack-<PR>-<head>/` at the
  top of the checkout the PR's thread runs in, never a temporary folder. The
  voices start in that checkout, so the pack is inside each one's workspace.
  The harness review pack script writes it there and keeps it out of git.
- **The pack carries the skills.** Build it with a copy of the installed
  `review` skill and every skill its files link to. After the lines in
  [level.md](level.md), the brief says: "Reviewing from a pack: in place of
  the file named above, read `review` from the pack's
  `skills/review/SKILL.md`; a `../<skill>/<file>` is relative to the pack's
  `skills/`. Read no file outside your workspace."
- **A voice that waits on a person is cancelled.** Look for a pending
  approval soon after each voice starts, then every 5 minutes while it runs
  (the harness page says how). An approval still pending 5 minutes after
  you first saw it cancels the voice. Never answer it for the voice, and
  never raise its mode. Start another provider's voice in its place when one
  can run, and name it as the replacement; else the `Voices:` line records
  the gap: `<provider> stalled on an approval`.

## Weighing the answers

The PR's thread weighs every answer; no separate synthesizer runs. For a
spec, the session that called the council weighs it the same way.

- **Every finding is weighed.** List every finding from every voice, with
  what the voice saw and why it says so. Check each against the code on its
  merits. A finding only one voice raised is as likely to be the one that
  matters: "only one voice said it" is never a reason to decline. A
  suspicion the thread proves by a run is a blocking finding.
- **A contradiction gets its own step.** Two voices contradict when one says
  do X and another says X is wrong, or their fixes cannot both be made.
  Stop on that point alone. Write both positions and their reasons, read the
  code or run a check to settle it, and write which you took and why. When
  evidence cannot settle it and the choice is expensive to reverse, ask the
  owner, with both sides. When it is cheap to reverse, take one and say why.
- **Every finding gets an outcome**, one line each in the record
  ([verdict.md](verdict.md)): fix; decline, with a reason from the code, a
  run or the ticket's scope; a new issue, for a sound finding outside the
  ticket's scope; or ask the owner. A blocking finding (Critical or
  Important, proved as `review` says) is fixed or goes to the owner, never
  declined.
- **Then one plan.** Make it from all the outcomes together, not from the
  first good point, and fix it in one pass ([fix-loop.md](fix-loop.md)).
  Keeping the change inside the ticket's scope is the thread's job, in every
  round.

## Independence

The thread that weighs the findings may have written the change. Three
things keep the review independent (`../principles/independent-review.md`):

- **The verdict is the voices'.** The record's `Factory-Review:` line is
  `APPROVE` only when every voice of the latest round approved, and the
  check of any fix since then ([fix-loop.md](fix-loop.md)) approved this head.
  The thread never turns a voice's send-back into an approval: only that
  voice's later verdict, or the owner's written word on the PR, clears it.
- **Declines are in the open.** Each declined finding stays in the record
  with its reason, for the owner to read at the gate.
- **Nothing the author claims is evidence.** A reason to decline cites code,
  a run or the ticket. A later round gets the thread's outcomes as claims to
  check, not as facts.

## What a council does not replace

- **In review:** proof by run. A finding one voice proved by a run blocks,
  whatever the others scored. A split with nothing proven does not block.
  The thread keeps one record on the PR for all the voices
  ([verdict.md](verdict.md)). The `Factory-Review:` line keeps its exact
  format, because the gate reads it.
- **In spec:** the owner's yes. The scores go under Decisions. A question
  the voices split on, and evidence did not settle, stays under Open
  questions.
