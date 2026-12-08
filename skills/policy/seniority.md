# Seniority

**Owns:** Policy: seniority

**Read when:** you pick the tier and effort for a run. A project's profile
may name its own copy of this file under `## Policy`; then read that copy
instead, whole.

## Levels

Each level is a seat. `junior` builds. `mid`, `senior` and `10x` lead.

| Level | Tier | Effort | Effort at risk high | Modes | Decides alone | Escalates to | What it does |
|---|---|---|---|---|---|---|---|
| junior | fast | medium | medium | build | How to build what it was given, with no new abstraction, dependency, schema or public interface, and no design choice | mid | Builds, and runs every small errand: a file search, reading code, a web search, a mechanical edit, a check run. Any job that needs no judgment is its job. Reports back as soon as the job is done |
| mid | workhorse | medium | high | build and plan (feature) | Design inside one module, and how a feature splits into tickets | senior | Leads a small task or one piece of a larger one: plans it, hands the building to juniors, checks their work. Takes over a piece a junior could not finish |
| senior | frontier | high | high | build, plan and frame | Design across modules, and which issues may be built at once | 10x, or the owner for a choice that is the owner's | Leads a task that crosses modules: plans it, hands pieces to mid and junior subagents, checks the whole |
| 10x | apex | high | high | build, plan and frame | Design across the whole system, and the way out when an attempt below failed | the owner | Leads the hardest tasks: design across the system, a rescue, work nobody below could settle |

- A seat may do whatever a lower seat may: where a file says `senior` may,
  `10x` may too.
- **A lead builds only on escalation.** A lead that is free may be given
  another task. No file yet says how a lead hands building to a junior: until
  one does, a lead builds its ticket itself and sends juniors its errands.

## Old Seat lines

| Seat | Level |
|---|---|
| junior | junior |
| mid | mid |
| senior | senior |
| 10x | 10x |

## Other runs

| Run | Tier | Effort | Effort at risk high |
|---|---|---|---|
| Manager | frontier | high | high |
| Heavy or case-sensitive | frontier | high | high |
| Titles, branch names and commit messages | fast | low | low |
