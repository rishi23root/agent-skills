# Recheck

A later round of the fix loop in `review`, or the check of a fix with
nothing blocking. Each voice marks every finding still open, whichever voice
raised it, and reads the thread's outcome for it as a claim to check:

- `FIXED`: its case no longer happens, shown the way the finding was.
- `STILL BROKEN`: its case still happens, or you could not show that it
  stopped. Say which.
- `NEW REGRESSION`: its case is gone, but that fix broke something else.

Then look once through the fix diff (changes since your last verdict): a fix
is new code. List any other break there as `NEW REGRESSION`, each with its own
severity and proof. Stop there: not a fresh sweep, and the attack list is not
repeated.

## After a catch-up merge resolved by hand

The base moved, and a catch-up merge needed some files resolved by hand
([verdict.md](verdict.md), "What a verdict covers"). The recheck covers only
those files: read each resolution against both sides, and check that it
keeps the reviewed change and the base's change. Mark any earlier finding
still open, as above. The rest of the diff is not reviewed again. Update the
record's verdict line for the new head.

The voices the review's `Voices:` line called for recheck, each on those
files, at the same level. A reviewer whose session has ended is replaced by
a fresh one on the same provider and model, given the earlier verdict.
