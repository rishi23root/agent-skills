# Recheck

Step 2 of the fix loop in `review`. The same reviewer marks every earlier
finding:

- `FIXED`: its case no longer happens, shown the way the finding was.
- `STILL BROKEN`: its case still happens, or you could not show that it
  stopped. Say which.
- `NEW REGRESSION`: its case is gone, but that fix broke something else.

Then look once through the fix diff (the changes since your last verdict),
because a fix is new code. List any other break there as `NEW REGRESSION`,
each with its own severity and proof. Stop there: this is not a fresh sweep,
and the attack list is not repeated.
