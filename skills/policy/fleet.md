# Fleet

**Owns:** Policy: fleet

**Read when:** before you start an issue thread, a review or a helper. A
project's profile may name its own copy of this file under `## Policy`; then
read that copy instead, whole.

## Caps

| Fleet mode | Issue threads open | Reviews in flight | Helpers in flight |
|---|---|---|---|
| pilot | 1 | 1 | 3 |
| steady | 4 | 2 | 6 |

## Limits

| Limit | Value |
|---|---|
| Active runs on a machine with under 16 GB of memory | 2 |
| PRs waiting for review before no issue thread starts | 2 |
| Minutes on one working label before it is stalled | 30 |

Notes: A machine with under 16 GB of memory runs at most 2 active runs,
threads and helpers together; the rest wait or run elsewhere.

## Helper start

| Rule | Value |
|---|---|
| A council counts as | one review in flight, and each voice as one helper |
| A subagent building a piece counts as | one helper in flight, while it runs |
| A PR runner counts as | one helper in flight, while it runs; the voices it starts count as its thread's review |
| A helper's mode | its parent's, or stricter. Read-only by its brief |
| Fleet mode with no profile, or no mode in it | pilot |
