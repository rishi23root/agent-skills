# Docs pass

**Owns:** Project decision record (section "The decision record")

For `ship`, "Docs pass": read this when the change alters what a user sees
or how they use the project. For any other change, read only "The decision
record".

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
changelog if there is one, nothing else. The decision record and `AGENTS.md`
may be edited too, as below. Never code, tests or skills, even
inside a docs path. Report wrong or missing words it may not edit.

**What it writes.** From the finished diff, not the plan, which can differ
from what was built. What changed and why a user should care, in short
sentences, no hype. A changelog entry is three lines or fewer.

## The decision record

The record is what the profile's `Decision records` line names, else
`decisions.md` at the root. A project with neither: write `no decision: no
record here` in the PR description's **Change** item.

**Append an entry** when the change made a choice a later reader would ask
about: one library or design picked over another, a limit or a default set,
behaviour changed on purpose, an earlier decision reversed.
**Append none** for a rename, a typo, a routine version bump or a fix that
only restores what was meant. Write `no decision` in the **Change** item.

- **Who.** Whoever wrote the change, not a docs worker: only the author knows
  what was turned down. Do it in the same PR, once it is open so the entry can
  link it, and before the review.
- **What it holds.** The date, the decision in one line, why, what was turned
  down and why, how it works now in a few lines, and links to the issue (`none`
  without one) and the PR. Take the shape from the top of the file, with no
  blank line inside an entry.
- **Append only.** Add it at the end without reading the file whole. Never
  rewrite an old entry: a reversal is a new one that names the old.
- A record that is a folder takes one new file, in that folder's own shape.
- The code host may show a conflict where two PRs both appended. Catch the
  branch up in a checkout: git keeps both entries, by the `merge=union` line
  in `.gitattributes`.

**`AGENTS.md`** says how the project works and which problems to watch for.
Change it in this PR when the change makes a line of it untrue, or adds
something every task needs. Keep it very small: every task reads it first.
