# Council

**Owns:** Review voices

Several strong models, each from a different provider, get the same question
and evidence and answer apart, never seeing each other's answers: models of
one family share blind spots. `review`, `spec`, frame mode and intake use it
(intake's brief and steps: [requirements.md](requirements.md)).

## How many voices

[pattern.md](pattern.md) holds the rows: when a review runs, how many voices,
on which size of model, what each is given and the bar to pass. Every review,
and every spec or decision council, takes a row and names it, with why, in
one line of its report, so a wrong pick can be seen:
`Voices: <number>, <row>: <why>`. Each voice is from a different provider,
and at least one is not the author's. Three or more voices is a council. A
voice that runs nothing (`../dispatch/choose-model.md`) is never the only one from
a provider other than the author's: it proves nothing by a run. Each
voice's model comes from the `## Councils` pool of the project's `.factory`
when it has one: read `../dispatch/dot-factory.md` before you pick.

**The ladder**, on the rows that name one. A cheaper voice finds most of what
is wrong before the scarce tier reads.

- The row sets each voice's size, at any risk; the level stays what `review`
  says. On a ladder the top-tier voice is from a provider other than the
  author's.
- Choose the top-tier voice's provider first, and keep it for that voice: a
  check never takes the last provider left for it, so with few providers a
  check takes the author's.
- The checks start first, at once. The top-tier voice starts only when every
  check cleared the head: it approved, and met the row's bar where it has one.
  Nothing is fixed in between. It reads the whole diff.
- A check that does not clear sends the work back to the author, in the fix
  loop, and no top-tier voice starts in that round.
- The record names each finding the top-tier voice raised and no check had.

Outside the ladder the voices run at once, not one after another: fixing for
one voice and then asking the next bloats a PR. A `trivial` change has no PR
and no review, only proof. The owner can ask for more voices. The `Voices:`
line records the number the row calls for, never fewer. When fewer can run,
run those and write how many ran and each one that could not, with why:
`Voices: 3, main: <why>; two ran, <provider> under the quota floor`. Do not
call that a council of three; for a review it is a gap at the merge gate. A
voice that cannot run is reported, never silently replaced: a model from
another provider takes its place only when the record names it as the
replacement.

## How it runs

The top session starts the voices as `../dispatch/helper-start.md` says: for a
PR, as subagents of the thread that owns it, never in a thread started for
them. A worker starts no voices: it writes the `Voices:` line and its reason in
its report. The thread may have its PR runner start them: read
`../dispatch/pr-runner.md` when you hand it that step. A voice that cannot
start as its brief asks is skipped, and the record says which and why.

1. **Known fixes first.** Before the voices start, the PR's thread fixes
   what it already knows is wrong, settles open PR comments and bot
   findings, runs the checks and pushes. The voices review that head.
2. **Together and apart.** All voices start at once (on the ladder, all its
   checks), with the same question and evidence, a clean context and nothing
   from the others: for a review, the task, plan and diff and what its
   row gives ([pattern.md](pattern.md)); for a spec, the brief, the options and what the
   code shows. A review voice reports as `review` says, or on a `task, plan,
   diff` row as its brief says. A spec voice scores every option as its row says, with
   reasons.
3. **Read-only.** A voice works as [voice.md](voice.md) says under "Reviewing
   as a worker", a spec voice too, and calls no council of its own.
4. **Check each answer as it arrives.** Check its findings against the code
   as soon as a voice answers. Edit no file in a checkout a voice is still
   reading: the fix waits until every voice has answered or been skipped.

## Where a voice reads

A voice reads only inside its own workspace ([voice.md](voice.md), "Where a
voice reads": read it before you start a voice). The PR's thread does this for
it:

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
  head and base worktrees, each check's output on both, the screenshots
  attached to the PR's body and comments (`screenshots/`), an index, and a copy
  of the installed `review` skill with every skill its files link to. The
  thread copies into `screenshots/` each one `PACK.md` marks missing. A pack
  built by hand holds each of these too: a view of the ticket's comments
  alone leaves out its body, and a voice with no check output cannot tell a
  check ran. The thread removes the pack after: `node <script> --remove
  <pack>` for one the script built.
- **A `task, plan, diff` row** ([pattern.md](pattern.md)) takes a smaller
  pack, with the task and plan as its goal file: add `--diff-only --goal <file>` and no `--skills`. It holds
  no base tree and no skill copies, and its checks run on the head alone. A
  pack built by hand holds the same parts: the goal, the diff, the patch id,
  the PR body, the ticket if there is one, the head tree, the check output,
  the screenshots and an index. Its brief is the matching one in [level.md](level.md).
- **The brief** of a full review from a pack is the pack variant in
  [level.md](level.md), "A full review": it loads no skill and names the
  pack's `voice.md` in place of a skill line.
- **A voice that waits on a person is cancelled.** Look for a pending
  approval soon after each voice starts, then every 5 minutes while it runs
  (as your harness page's row says; a page with no row for it has nothing
  to look at, and this is the one timed look `../dispatch/helper-start.md`
  allows). An approval still pending 5 minutes after you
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
  where the row has one ([pattern.md](pattern.md)), and the check of any fix
  since then approved this head. That includes the top-tier voice.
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
