# Integration branch

**Owns:** Integration branch

How an orchestrator delivers one request that needs several PRs: each issue's
PR goes into one branch, and one last PR takes that branch to the default
branch. The owner then judges the parts together, once. Read it when you plan
a request's PRs, start or run such a branch, or merge into it. An issue
thread reads only the rule another file sends it to.

## Terms

- **Run:** one orchestrator delivering one request that needs two or more
  PRs.
- **Integration branch:** a branch, of any name (`feature/...`, `fix/...`),
  that the run's orchestrator cut from the default branch for the run, and
  the head of the run's own open **final PR** into the default branch. It is
  never the default branch, a protected or release branch, a branch people
  work on, or one that a deploy, a publish or a migration runs from.
- **Final PR:** the PR from the integration branch into the default branch.
- **Child PR:** an issue thread's PR whose base is the integration branch.
- **Group:** three or more approved issues built as one PR (rule 1).
- **Orchestrator:** here, the session the owner opened with `factory`, or one
  handed its run by a handoff note. Never the dispatcher, a worker, a helper or
  an issue thread.

## 1. How many PRs, and when a branch

Plan the PRs before the first issue starts.

1. **One issue, one PR.** The hard default. A request that needs one PR: that
   PR goes to the default branch, with no integration branch.
2. **Two or more PRs for one request:** an integration branch. An example is
   a feature whose parts are only usable, and only worth judging, together.
   Each issue is still one PR.
3. **A group.** Three or more issues that are all about the same thing share
   one PR. It is rare. It is allowed only when all four of these hold,
   written on the lead issue with the reason:
   - One sentence names the single cause, or the single change, that settles
     every one of them, and no issue asks for anything else.
   - They change the same files, so they could not be built at the same time
     anyway.
   - No issue's `Must not touch` names what another needs, and the PR stays a
     size one reviewer can judge whole ([SKILL.md](SKILL.md), section 1).
   - Each is approved on its own, has no thread link and no open PR, and has no
     open blocker outside the group.

   Any doubt: no group. Sharing a feature, a label or an area is not enough:
   that is case 2.

The owner's word for a request overrides. An issue with a PR already open
into the default branch finishes there. An issue is in one run at a time.

**How a group works.**

- **Not filed yet:** file one issue.
- **Filed:** you pick a lead and write `One PR with: #B, #C` on it. Its block
  gets the union of the members' `Touches`, `Must not touch`, `Seam to test`
  and `Runs on`, and the highest risk and level. Write `Blocked by: #<lead>` on
  each member, so none starts alone. Note a change to a lead's block on the
  issue.
- **Thread:** one, started on the lead. It builds every member in the one PR.
- **Review:** one, as for any PR. It checks each member's acceptance on its
  own line. The group passes or fails as one: a PR at the cap is stuck
  (rule 7) with all its members.
- **Closing:** into the default branch, the body closes each member by
  keyword. Into an integration branch, you close the members first, then the
  lead, and take `ready-for-agent` off each.
- **The lead is dropped:** take the lead off the members' `Blocked by` lines.

## 6. Conflicts, follow-ups and a moved base

They are fixed in the integration branch, so the final PR is clean. Never
rebase or force-push that branch.

## Where the other rules are

| Read | Rules |
|---|---|
| Read [run-orchestrator.md](run-orchestrator.md) when you start, order, merge or park the run's work | 2, 3, 4, 7, and 6 for the orchestrator |
| Read [run-child.md](run-child.md) when you review or catch up a child PR, or work a follow-up | 5, and 6 for a child's thread |
| Read [run-final.md](run-final.md) when the final PR's review, body, ask or merge comes | 8 to 12 |
