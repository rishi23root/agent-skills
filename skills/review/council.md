# Council

**Owns:** Review voices

Several strong models, each from a different provider, get the same question
and evidence and answer apart, never seeing each other's answers: models of
one family share blind spots. `review`, `spec` and `10x` use it.

## How many voices

Every review, and every spec the table below covers, writes one line in its
report: `Voices: <number>, <reason>`. Take the first row that fits. Each
voice is from a different provider, and at least one is not the author's.
Three or more voices is a council. A voice that runs nothing
(`../dispatch/helpers.md`) is never the only one from a provider other than
the author's: it proves nothing by a run.

| The work | Voices |
|---|---|
| A review at risk `high` of a change that cannot be rolled back once merged: a deletion of data, a migration that drops something, money moved, a secret exposed | **Three or more**, all top-tier. Every provider that can run, up to the caps |
| A follow-up, or a catch-up resolved by hand, inside an integration run (`ship`) | **One**, from a provider other than the author's |
| Any other child PR of such a run | **Two**, the ladder below: one mid-size check, then one top-tier voice. The line reads `Voices: 2, child of an integration run` |
| Such a run's final PR | **Three**, all top-tier, in each of its stages (`ship`) |
| Any other PR into the default branch | **Three**, the ladder below: two mid-size checks, then one top-tier voice |
| Any other review | **Three** |
| A spec or a decision where the options differ in kind, or the choice is expensive to reverse | **Three** |

**The ladder.** A cheaper voice finds most of what is wrong before the
scarce tier reads.

- A **mid-size check** is a voice on the workhorse tier, or on the author's
  model when that is stronger. A **top-tier voice** is on the frontier tier,
  from a provider other than the author's. The row sets the tier, at any
  risk; the level stays what `review` says.
- Choose the top-tier voice's provider first, and keep it for that voice: a
  check never takes the last provider left for it, so with few providers a
  check takes the author's.
- The checks start first, at once. The top-tier voice starts only when every
  check cleared the head: it approved, and scored at the bar where
  [fix-loop.md](fix-loop.md) sets one. Nothing is fixed in between. It reads
  the whole diff.
- A check that does not clear sends the work back to the author, in the fix
  loop, and no top-tier voice starts in that round.
- The record names each finding the top-tier voice raised and no check had.

Outside the ladder the voices run at once, not one after another: fixing for
one voice and then asking the next bloats a PR. A `trivial` change has no PR
and no review, only proof. The owner can ask for more voices. The `Voices:`
line records the number the row calls for, never fewer. When fewer can run,
run those and write how many ran and each one that could not, with why:
`Voices: 3, two ran, <provider> under the quota floor`. Do not call that a
council of three; for a review it is a gap at the merge gate. A voice that
cannot run is reported, never silently replaced: a model from another
provider takes its place only when the record names it as the replacement.

## How it runs

The top session starts the voices as `../dispatch/helpers.md` says: for a
PR, as subagents of the thread that owns it, never in a thread started for
them. A worker starts no voices: it writes the `Voices:` line and its reason
in its report. A voice that cannot start as its brief asks is skipped, and
the record says which and why.

1. **Known fixes first.** Before the voices start, the PR's thread fixes
   what it already knows is wrong, settles open PR comments and bot
   findings, runs the checks and pushes. The voices review that head.
2. **Together and apart.** All voices start at once (on the ladder, all its
   checks), with the same question and evidence, a clean context and nothing
   from the others: for a review, the ticket, the spec section and the diff;
   for a spec, the brief, the options and what the code shows. A review voice
   reports as `review` says. A spec voice scores every option from 1 to 10
   with reasons.
3. **Read-only.** A voice works as `review` says under "Reviewing as a
   worker", a spec voice too, and calls no council of its own.
4. **Check each answer as it arrives.** Check its findings against the code
   as soon as a voice answers. Edit no file in a checkout a voice is still
   reading: the fix waits until every voice has answered or been skipped.

## Where a voice reads

Every voice reads only inside its own workspace: a sandbox may not see a
file outside it, or may ask a person before each such read, and a voice that
waits on a person stops the review.

- **The pack.** Before a voice that may run in a sandbox starts, the PR's
  thread builds a review pack and names it in the brief. When the scripts
  are installed, it runs the harness add-on's `review-pack.mjs`, found as
  `../principles/locations.md` says: `node <script> <PR> --check
  '<command>' [--issue <n>] --skills <folder>`, one `--check` per check
  command in the profile; for a PR that closes no issue, one `--issue` per
  issue it delivers; and the skills folder that holds `review/`. Else it
  builds the pack by hand, with everything the script would put in. It goes in
  `.review-pack-<PR>-<head>/` at the top of the checkout the thread runs in,
  never a temporary folder, and stays out of git. The voices start in that
  checkout, so the pack is inside each one's workspace. It holds the diff,
  the PR body, the ticket's body and each of its comments, the patch id,
  head and base worktrees, each check's output on both, an index, and a copy
  of the installed `review` skill with every skill its files link to. A pack
  built by hand holds each of these too: a view of the ticket's comments
  alone leaves out its body, and a voice with no check output cannot tell a
  check ran. The thread removes the pack after: `node <script> --remove
  <pack>` for one the script built.
- **The brief** says, after the lines in [level.md](level.md): "Reviewing
  from a pack: in place of the file named above, read `review` from the
  pack's `skills/review/SKILL.md`; a `../<skill>/<file>` is relative to the
  pack's `skills/`. Read no file outside your workspace."
- **A voice that waits on a person is cancelled.** Look for a pending
  approval soon after each voice starts, then every 5 minutes while it runs
  (the harness page says how). An approval still pending 5 minutes after you
  first saw it cancels the voice. Never answer it for the voice, and never
  raise its mode. Start another provider's voice in its place when one can
  run, and name it as the replacement; else the `Voices:` line records the
  gap: `<provider> stalled on an approval`.

## Weighing the answers

The PR's thread weighs every answer, and for a spec the session that called
the council; no separate synthesizer runs.

- **Every finding is weighed.** List every finding from every voice, with
  what the voice saw and why it says so, and check each against the code on
  its merits. "Only one voice said it" is never a reason to decline. A
  suspicion the thread proves by a run is a blocking finding.
- **A contradiction gets its own step.** Two voices contradict when one says
  do X and another says X is wrong, or their fixes cannot both be made.
  Stop on that point alone. Write both positions and their reasons, read the
  code or run a check to settle it, and write which you took and why. When
  evidence cannot settle it, ask the owner with both sides if the choice is
  expensive to reverse; if it is cheap, take one and say why.
- **Every finding gets an outcome**, one line each in the record
  ([verdict.md](verdict.md)): fix; decline, with a reason from the code, a
  run or the ticket's scope; a new issue, for a sound finding outside the
  ticket's scope; or ask the owner. A blocking finding (Critical or
  Important, proved as `review` says) is fixed or goes to the owner, never
  declined.
- **Then one plan**, from all the outcomes together, not from the first good
  point, fixed in one pass ([fix-loop.md](fix-loop.md)). Keeping the change
  inside the ticket's scope is the thread's job, in every round.

## Independence

The thread that weighs the findings may have written the change. Three
things keep the review independent (`../principles/independent-review.md`):

- **The verdict is the voices'.** The record's `Factory-Review:` line is
  `APPROVE` only when every voice of the latest round approved, at the bar
  where [fix-loop.md](fix-loop.md) sets one, and the check of any fix since
  then approved this head. That includes the top-tier voice.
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
- **In spec:** the owner's yes. The scores go under Decisions. A question
  the voices split on, and evidence did not settle, stays under Open
  questions.
