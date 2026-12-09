# The fix loop

**Read the review's row in [pattern.md](pattern.md) before anything else.**
Its bar and its rounds decide whether you may fix and start another round.

Every step runs in the thread that owns the PR: the plan, the fix, each round
and any catch-up with a moved base go back there, never to a new thread. One
exception: a fix to an integration run's final PR is a follow-up in a thread
of its own, as `factory-ship` says. A
catch-up merge with files resolved by hand gets a recheck of those files
only, even with no send-back open ([recheck.md](recheck.md)). That recheck
is not a round.

1. **One plan, one fix pass.** The PR's thread weighs every finding, makes
   one plan ([council.md](council.md), "Weighing the answers") and fixes it
   in one pass, from the ticket, the PR and the outcomes. A lead hands that
   fix to the piece's builder: read `../dispatch/builder.md` before it. After the rounds that did not clear, counted by the limit in
   `../policy/review.md`, on a row that still
   has a round left, the fix is a
   rescue: the thread's one heavy child makes it
   (`../dispatch/heavy-child.md`), unless the thread already runs on the
   frontier tier or above. A second rescue on one PR is made by the same heavy child,
   one at a time, never by a second one.
2. **A fresh round only after a blocking fix, or a round below the bar**
   (point 4). Then all the voices run again, as a new round, in the order
   [council.md](council.md) gives. A later round reads the fix diff and the
   open findings only ([recheck.md](recheck.md)). A voice that has not yet
   reviewed the whole diff, a replacement or one that lacked the evidence,
   reviews all of it. A finding a round raises on code the fixes did not
   touch is weighed like any other; outside the ticket's scope, its outcome
   is a new issue.
3. **A fix with nothing blocking.** When the round cleared, or had no bar,
   and the pass fixed only Minor findings or suspicions, the `fix check` row
   of [pattern.md](pattern.md) checks the fix diff
   ([recheck.md](recheck.md)), so a verdict covers the new head. The record
   shows that as a check, not a round. A send-back the pass did not fix waits
   for the owner's answer: no pass clears it otherwise. After `early` on a PR
   into the default branch, no check runs: the `main` review reads the new
   head.
4. **The bar** is the "To pass" cell of the review's row. Where it asks for a
   score, a round below it records `SEND-BACK` (a final PR's stages before the
   last aside: `../factory-ship/run-final.md`), even if every cell
   says `approve`: fix what holds the score down and start a new round. A voice
   below the bar that lists nothing to fix is asked once what does. On a row
   with no score, a round clears when every voice approved.
5. **The cap** is the "Rounds, at most" cell of the review's row. A round is
   one start of all the row's voices, the first review included; on the
   ladder, of its checks, with the top-tier voice when they clear. The cap is
   hit when the rounds are used up and the PR (every stage of a final PR) has
   not cleared. With none left, you start no new round, however sure you are
   of the fix, and go to point 6.
6. At the cap, stop and tell the owner each open finding and its outcome.
   The owner decides what follows: the ticket moves up one level or to a
   stronger model, the scope is cut, or the PR is parked. Record the open
   findings in the ledger (or the owner's report when there is none). The
   manager closes the run's log row with outcome `capped`, not `sent-back`.
   The same finding sent back twice means the cause is misread:
   `../principles/attack-the-premise.md`.
7. The manager does not advance a ticket while a Critical or Important finding
   is open.
