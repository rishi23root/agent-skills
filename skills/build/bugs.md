# Bugs with an unknown cause

For `build`, "The loop".

Do not patch a symptom. Reproduce it, make the reproduction as small as you
can, list the possible causes in order of likelihood, and test the cheapest one
to rule out first. Fix it in the layer that owns the cause. Leave the
reproduction behind as a regression test.

For a regression, search the project's decision record, never reading it whole,
for the file that broke: it may say what changed, why and in which PR.

Prove the fix on the same surface where the bug was reproduced. A bug seen in
the running app is not proven fixed by a unit test alone. Paste the failing
output and then the passing output. A run that was inconclusive is not a pass.
