# Module: ship

**Layer:** 2. **Typed:** `/ship`. **Today:** `SKILL.md`, `catch-up.md`,
`docs-pass.md`, `integration-branch.md`, `pr-text.md`.

## Purpose

How does a change go through its PR and checks to the merge gate, and how
does a run of several PRs reach one final PR?

## Inputs

- Commits with evidence, from `build`.
- A verdict on the PR's head, from `review`.

## Outputs

- A PR, its body and its comments, in the shape `policy/pr.md` gives.
- A review started on each new head, as "Start the review" says.
- A PR at the merge gate, with its label and the final result.
- For a run: an integration branch, child merges and the final PR.

## Policy it reads

- `policy/pr.md`, when it opens a PR or writes on one.
- `policy/git.md`, before a push, a catch-up or a child merge.
- `policy/review.md` is read by `review`, not here.

## Rules that must hold

- `SKILL.md` stays at most 6 KB and keeps its Owns lines.
- A child's thread reads `run-child.md` only, never the orchestrator's or
  the final PR's steps. Where each section of `integration-branch.md` goes
  is in [../modules.md](../modules.md).
- "Never rebase or force-push the integration branch" stays in `run.md`: a
  safety rule, not a tunable, so no override reaches it.
- `pr-text.md` keeps a worked example only, read when a thread writes its
  first body in a project. The shape is policy.
- Confirming the merge gate is a step here, done by the PR's thread. It is
  not a level's privilege.

## Start-up set and budget

`ship/SKILL.md`, then `policy/pr.md`, at its step: about 3.8k tokens. It is
read after the first work action, when the PR opens, so no budget counts
it. `run-child.md` is at most 4 KB.

## Eval rows

- Today: `open-a-pr`, `pr-text`, `pr-labels`, `catch-up`, and the gate rows
  of `proof-and-gates`.
- New, ticket 3b: a project override of `pr.md` changes the body a thread
  writes, and one of `git.md` changes how it catches up.
- New, ticket 8: a child's thread finishes its part reading `run-child.md`
  alone.
