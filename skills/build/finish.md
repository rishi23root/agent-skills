# Finishing a build

For `build`, after "The loop".

## Prove it

Run the smallest set of checks that covers your diff: the new checks, the
module's tests, the type check and the linter. Run the whole suite when the
change touches shared code. Use the commands in the repo profile
(`docs/agents/factory.md`) when it exists.

You must have seen the output. Report each check as
`../principles/evidence.md` says. A claimed gain reports its number before and
after.

For a change a user can see, run the product and look at it. A passing unit
test with everything mocked is not proof that the feature works. Take the
before screenshots before your first edit (`../principles/visual-proof.md`).

## Self-check, then commit

Read your own diff once as a stranger would. Look for: anything outside
`Touches`, leftover debug output, code the ticket did not ask for, a check that
passes for the wrong reason. Then commit with a message that states the
behaviour that changed and why.

Commit a fix on top; never amend it in. Catch up with the base by a merge
commit, by default. Rebase and force-push your own PR branch only where the
repository requires a rebase. Such a rewrite never drops a commit you did not make: fetch, and start the
rebase from the fetched head of your branch, so every commit on it is in
what you push. A lease on that head is a second guard, not the means. It
never touches a branch another open PR is based on: merge into that one
instead.

A self-check is not a review. The review comes from someone else.

## Report

Use `../dispatch/report-format.md`, whether you are a worker or working in the
manager's own session.
