# The fix loop

Every step runs in the thread that owns the PR: the plan, the fix, each round
and any catch-up with a moved base go back there, never to a new thread. One
exception: a fix to an integration run's final PR is a follow-up in a thread
of its own, as `ship` says. A
catch-up merge with files resolved by hand gets a recheck of those files
only, even with no send-back open ([recheck.md](recheck.md)). That recheck
is not a round.

1. **One plan, one fix pass.** The PR's thread weighs every finding, makes
   one plan ([council.md](council.md), "Weighing the answers") and fixes it
   in one pass, from the ticket, the PR and the outcomes. After two rounds
   that did not clear, the fix is a rescue: the thread's one heavy child makes
   it (`../dispatch/allocation.md`), unless the thread already runs on the
   frontier tier. A second rescue on one PR is made by the same heavy child,
   one at a time, never by a second one.
2. **A fresh round only after a blocking fix, or a round below the bar**
   (point 4). Then all the voices run again, as a new round, in the order
   [council.md](council.md) gives. A later round reads the fix diff and the
   open findings only ([recheck.md](recheck.md)). A voice that has not yet
   reviewed the whole diff, a replacement or one that lacked the evidence,
   reviews all of it. A finding a round raises on code the fixes did not
   touch is weighed like any other; outside the ticket's scope, its outcome
   is a new issue.
3. **A fix with nothing blocking.** When the round met the bar, or has none,
   and the pass fixed only Minor findings or suspicions, one voice from
   another provider than the author's checks the fix diff
   ([recheck.md](recheck.md)), so a verdict covers the new head. The record
   shows that as a check, not a round. A send-back the pass did not fix waits
   for the owner's answer: no pass clears it otherwise.
4. **The bar.** On a PR into the default branch a round clears only when every
   voice approved and scored **9 of 10 or more**. Below that the record's line
   is `SEND-BACK` (a final PR's stages 1 and 2 aside:
   `../ship/integration-branch.md`, rule 9), even if every cell says
   `approve`: fix what holds the score
   down and start a new round. A voice below 9 that lists nothing to fix is
   asked once what does. A child PR has no bar: it clears when every voice
   approved.
5. Cap: **three rounds**, the first review included; **four** on a PR into the
   default branch, a final PR's stages and their repeats counted together.
   This is the only place the numbers are written. A round is one start of
   all the voices; on the ladder, of its checks, with the top-tier voice when
   they clear. The cap is hit when they are used up and the PR
   (every stage of a final PR) has not cleared.
6. At the cap, stop and tell the owner each open finding and its outcome.
   The owner decides what follows: the ticket moves up one seat or to a
   stronger model, the scope is cut, or the PR is parked. Record the open
   findings in the ledger (or the owner's report when there is none). The
   manager closes the run's log row with outcome `capped`, not `sent-back`.
   The same finding sent back twice means the cause is misread:
   `../principles/attack-the-premise.md`.
7. The manager does not advance a ticket while a Critical or Important finding
   is open.
