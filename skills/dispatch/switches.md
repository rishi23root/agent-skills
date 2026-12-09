# Switches

**Owns:** Project switches

What the factory may do in a project without asking: the `## Switches` table
of its `.factory`, read from the main checkout ([dot-factory.md](dot-factory.md)).
The values and defaults are in `../policy/switches.md`: read it with this page.

## Reading a row

- No file, no table or no row: the switch has its default.
- A value that is empty or not a listed one reads as the most careful one, the
  first in the list. Say so once. For `Protected branches` that means: ask
  before any merge.
- A note may follow a value, in brackets or after a semicolon.
- A row whose name is not a switch: start, file and merge nothing, and ask
  the owner to fix the name. A misspelt `Project on hold` must not read as its default.

## What each switch does

- **File issues**, for work an agent finds on the way: read
  `../tickets/states.md` when you find some.
- **Start work.** `ask`: start the thread of an approved issue only on the
  owner's word to start it (a go-ahead that names it, or a standing grant that
  covers it). The approval label alone is not that word. `auto`: start each
  approved issue, under the blockers and caps, without asking.
- **Owner questions**, a question at intake that only the owner can answer.
  `ask`: stop and ask. `decide`: the orchestrator picks the most careful
  answer and records it on the issue.
- **Review**: how much a code review reads, `../factory-review/level.md`.
- **Threads at most**: a number takes the place of the cap on open issue
  threads in `../policy/fleet.md`. Its other limits still hold.
- **Project on hold**: rule 6 below.

## The merge switches

A branch is one of three kinds:

- **Protected:** the default branch, each branch listed under
  `Protected branches`, and any branch the host protects or that deploys,
  publishes or migrates. Its row is `Merge into a protected branch`.
- **Integration:** made by the factory for one split task (`../factory-ship/run.md`).
  Its row is `Merge into an integration branch`.
- **Any other:** follows the integration row.

`ask`: the merge waits for the owner's word for that PR. `auto` and `all`: the
switch is that word, given ahead. `small`: it is that word only for a change
that is small, as `../factory-review/pattern.md` defines it, and at risk `normal`. In
doubt, ask.

A merge a switch allows still pins the head
(`--match-head-commit`), never uses auto-merge, and covers removing that PR's
own branch. The harness refuses it: stop and tell the owner.

## Rules no switch removes

1. Nothing merges without the full gate: green checks and a code council
   verdict on the head. Read the gate in `../factory-ship/SKILL.md` before a merge. A
   repository with no checks asks the owner.
2. A merge is done by the orchestrator. Where there is none, because the owner
   started the issue thread directly, that thread may merge when the switch
   allows it. A worker never merges.
3. A change at risk `high`, or one that cannot be rolled back, always asks the
   owner, into any branch, a run's integration branch included. A run's final
   PR that holds such a change is one too.
4. A value that is not a listed one reads as the most careful.
5. The owner's words in a session win over the file, both ways. "Stop",
   "pause" or "don't merge" take effect at once and hold until the owner says
   otherwise. "Continue" or "merge it" allow the one thing they name, this
   once, even against `ask` or `Project on hold: yes`. Change nothing in the
   file.
6. `Project on hold: yes` holds the whole project: start no issue thread and
   no subagent, a review voice included, merge nothing and file no issue. Work
   already running finishes its current step, saves its state on the issue and
   reports. `launch.mjs` refuses a start; on the owner's word for that one,
   run it with `--owner-said-start`.
7. Only the owner edits the file. An agent writes it only in setup, on a yes.
   Where it is committed, a PR that changes it merges only on the owner's
   word, into any branch.
8. `Review: diff` never applies to the final PR of a run or to a change at
   risk `high`: those are read in full.

No switch gives a second approval (`../principles/human-gates.md`).
