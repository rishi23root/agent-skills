# The fix loop

The rounds after the voices answer, for `review`'s section of that name.
Every step runs in the thread that owns the PR: the plan, the fix, each round
and any catch-up with a moved base go back there, never to a new thread. A
catch-up merge with files resolved by hand gets a recheck of those files
only, even with no send-back open ([recheck.md](recheck.md)). That recheck
is not a round.

1. **One plan, one fix pass.** The PR's thread weighs every finding and
   makes one plan ([council.md](council.md), "Weighing the answers"). It
   fixes the plan in one pass, from the ticket, the PR and the outcomes.
2. **A fresh round only after a blocking fix.** When the pass fixed a
   Critical or Important finding, all the voices run again, together, as a
   new round. A later round reads the fix diff and the open findings only,
   as [recheck.md](recheck.md) says. A voice that has not yet reviewed the
   whole diff, a replacement or one that lacked the evidence, reviews all of
   it. A finding a round raises on code the fixes did not touch is weighed
   like any other; when it is outside the ticket's scope, its outcome is a
   new issue.
3. **A fix with nothing blocking.** When the pass fixed only Minor findings
   or suspicions, one voice from another provider than the author's checks
   the fix diff as [recheck.md](recheck.md) says, so a verdict covers the new
   head. That check is not a round: the record shows it as a check. A
   send-back the pass did not fix waits for the owner's answer: no pass
   clears it otherwise.
4. Cap: **three rounds**, the first review included. This is the only place
   the number is written. A round is one start of all the voices. The cap is
   hit when the last round still has a Critical or Important finding open.
5. At the cap, stop and tell the owner, with each open finding and its
   outcome. The owner decides what follows: the ticket moves up one seat or
   to a stronger model, the scope is cut, or the PR is parked. Record the
   open findings in the ledger (or the owner's report when there is none).
   The manager closes the run's log row with outcome `capped`, not
   `sent-back`. The same finding sent back twice means the cause is misread:
   `../principles/attack-the-premise.md`.
6. The manager does not advance a ticket while a Critical or Important finding
   is open.
