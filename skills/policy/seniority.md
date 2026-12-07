# Seniority

**Owns:** Policy: seniority

**Read when:** you pick the tier and effort for a run. A project's profile
may name its own copy of this file under `## Policy`; then read that copy
instead, whole.

## Seats

| Seat | Tier | Effort | Effort at risk high |
|---|---|---|---|
| junior | workhorse | medium | medium |
| mid | workhorse | medium | high |
| senior | frontier | high | high |
| 10x | frontier | high | high |

Notes: `junior`. Use fast for a purely mechanical ticket.

## Levels

| Level | Tier | Effort | Effort at risk high | Modes | Decides alone | Escalates to |
|---|---|---|---|---|---|---|
| junior | workhorse | medium | medium | build | How to build what the ticket says, with no new abstraction, dependency, schema or public interface | mid |
| mid | workhorse | medium | high | build and plan (feature) | Design inside one module, and how a feature splits into tickets | senior |
| senior | frontier | high | high | build, plan and frame | Design across modules, and which issues may be built at once | the owner |

## Old Seat lines

| Seat | Level |
|---|---|
| junior | junior |
| mid | mid |
| senior | senior |
| 10x | senior |

## Other runs

| Run | Tier | Effort | Effort at risk high |
|---|---|---|---|
| Manager | frontier | high | high |
| Heavy or case-sensitive | frontier | high | high |
| Titles, branch names and commit messages | fast | low | low |
