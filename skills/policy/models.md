# Models

**Owns:** Policy: models

**Read when:** you choose a model for a run. A project's profile
may name its own copy of this file under `## Policy`; then read that copy
instead, whole.

## Tiers

| Tier | For | Cost |
|---|---|---|
| **frontier** | Managing, specs, architecture, risky review, rescue | Scarce. Spend it on judgment |
| **workhorse** | Building features, fixing bugs, writing tests, routine review | Moderate |
| **fast** | Search, locating code, formatting, log reading, mechanical edits | Cheap |

## Helpers

| Helper | Tier | Effort | Effort at risk high |
|---|---|---|---|
| Read-only search, locating code, a read or a check output sent out below, a waiting helper | fast | low | low |
| A review voice whose row in `../review/pattern.md` names a size | that size | medium | high |
| Any other review at risk normal | the tier of the level's seat (workhorse at `mid` level, frontier at `senior` or `10x`), and at least the author's tier | medium | — |
| Any other review at risk high | frontier | — | high |
| A voice on a spec or decision council | frontier | high | high |

## Limits

| Limit | Value |
|---|---|
| Quota floor | 15 percent |
| Tier drop forbidden for | a high-risk review, a spec, a heavy child |
| Maximum effort by default | no |

## Families

| Work | Family |
|---|---|
| Builders | one provider |
| The playtester, who tries to break the change, and the reviewers | another provider than the builders' |
| The copywriter, who does the docs pass | a third provider, when one is available |
