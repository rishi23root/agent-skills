# Docs pass

For `ship`, "Docs pass": read this when the change alters what a user sees
or how they use the project.

**When.** On the finished diff, after the build's proof and before the review
that gates the merge. A verdict covers only the diff it saw
(`../review/verdict.md`), so a docs edit after an approval voids it. A
send-back fix that changes behaviour: run the pass again before the next
review.

**Who.** When the manager dispatches, a separate worker, on the cheapest
model that fits (`../dispatch/heavy-child.md`). That worker is an author too,
so at least one voice is from a provider that wrote none of the diff. Give
the docs worker a provider other than the builder's only if a third can
still be a voice; with only two, it uses the builder's. A worker working alone
in the top session does the pass itself. A builder never starts it: its
report says a docs pass is due before the review. The docs worker's brief
points to this file and the finished diff.

**What it may edit.** Only the docs paths in the repository's profile
(`docs/agents/factory.md`). No profile, or no docs paths line: the README, a
changelog if there is one, nothing else. Never code, tests or skills, even
inside a docs path. Report wrong or missing words it may not edit.

**What it writes.** From the finished diff, not the plan, which can differ
from what was built. What changed and why a user should care, in short
sentences, no hype. A changelog entry is three lines or fewer.
