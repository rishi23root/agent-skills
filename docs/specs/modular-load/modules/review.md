# Module: review

**Layer:** 2. **Typed:** `/review`. **Today:** `SKILL.md`, `attacks.md`,
`council.md`, `fix-loop.md`, `level.md`, `pattern.md`, `recheck.md`,
`verdict.md`.

## Purpose

Who reviews a change, against what, and with which verdict? It has two
readers: the thread that owns the PR and starts the review, and each voice
that reviews.

## Inputs

- For the PR's thread: an open PR, its ticket and spec.
- For a voice: a review pack, and nothing else.

## Outputs

- From a voice: findings and a verdict line, in the format `voice.md` gives.
- From the PR's thread: the recorded verdict on the PR's head, and fixes in
  one pass per round.

## Policy it reads

- `policy/review.md`, when the PR's thread picks the row, and its
  `## Limits` when it counts rounds before a rescue.
- `policy/models.md`, when the PR's thread sizes a voice.
- `policy/seniority.md`, for the level bar: one level above the author.
- A voice reads no policy file. Its pack carries its row's bar.

## Rules that must hold

- `voice.md` is all a voice reads besides its pack and `attacks.md`. At
  most 3 KB.
- `fix-loop.md`, `recheck.md`, `council.md` and the run files belong to the
  PR's thread. No voice is sent there.
- The level table names levels. A `junior` author is reviewed at `mid`
  level, a `mid` author at `senior` level, and a `senior` author at `senior`
  level by an agent that wrote none of the change. The `senior` level asks
  today's `10x` questions too.
- The review row is picked at the review step, after the PR is open, never
  at a thread's start.

## Start-up set and budget

- Voice: `voice.md`, `attacks.md`, `principles/independent-review.md` and
  `principles/evidence.md`: about 2.3k tokens, under 4k.
- The PR's thread at its review step: `review/SKILL.md`, at most 6 KB, then
  the file for the step in hand. This comes after the first work action, so
  no budget counts it.

## Eval rows

- Today: `review-pattern`, `review-ladder`, `review-pack-screenshots`, and
  the review rows of `proof-and-gates`.
- New, ticket 6: a voice given only `voice.md`, `attacks.md` and a pack
  returns a valid verdict, cold, on a small model.
- New, ticket 7b: the level table with three levels.
