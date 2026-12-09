# Review level

"Who reviews" in `factory-review` gives the level, its bar and the model floors.
This page is for whoever starts a reviewer: how to apply the floors, the
cases that table leaves out, and the lines a brief opens with.

## The model

The review's row in [pattern.md](pattern.md) sets the size. Where it says
`the level's`, take the stronger of the two floors in "Who reviews". On the
ladder a `mid` PR built on a workhorse model is checked at `senior` level on a
workhorse model, then read at that level by a frontier voice. A `junior`
ticket built on a frontier model is checked on a frontier model too. A row
that names a smaller size overrides those floors; the level still sets the
questions. A model below its row's size is not a review, whatever its brief
says. None that strong can run: say so in the verdict; the merge gate of
`factory-ship` is then unmet.

Set each voice's reasoning for the task, or take the default of its row in the
project's settings.

## How much a voice reads

The project's `Review` switch (read `../dispatch/switches.md` before you write
a brief) takes the place of the row's "Given" cell for each code review that
gives a verdict:

- `full`, the default: "A full review" below.
- `diff`: "A task, plan and diff review" below. The voice gets the task, the
  plan and the diff, and opens a file only to settle a doubt.

Always full, whatever the switch: the final PR of a run, a change at risk
`high` and the `irreversible` row. The switch changes no row's voices, models,
bar or rounds, and not which diff a later round reads. `spec` and
`quick read` keep their own "Given".

## Cases the table leaves out

- **Built in pieces** by subagents under a lead: the author's level is the
  lead's, since it planned and checked every piece; this takes the place of
  "More than one author". A sub-issue's PR is its own lead's. The review
  comes after the lead's checks and never stands in for one (read
  `../factory-ship/run.md` when you need who checks what).
- **A `senior` or `10x` author.** Review at `senior` level, by an agent that
  wrote none of the change. The model floor is the frontier tier at most: no
  review needs the apex tier.
- **More than one author**, such as a fix that moved up a level or a second
  builder: one level above the highest level that wrote part of the diff.
- **The manager built it.** The author's level is the level it worked at.
- **The level is unknown**, as in a PR with no ticket or a person's change:
  review at `senior` level, and write `author unknown` on the `Level:` line.

## What the brief says

Every review brief opens with three parts, in this order, so no voice has to
guess from the diff what the change was for:

```
**Task:** what was asked, and why.
- Before: <what was true before>
- Now: <what is true with this change>
- Asked: <what the ticket, or the owner, asked for>
**Plan:** what was to change, and where: <files and places>
Acceptance points:
1. <point, as the ticket words it>
**Diff:** <what was built: the path of the diff, or `gh pr diff <PR>`>, head
<head>, patch id <patch id>
```

Take the task and the plan from the ticket, and its spec if it has one. Copy
every acceptance point, none merged or reworded. Never write them from the
diff: such a plan can only agree with it. The PR body may fill in the
Before and Now lines. With no ticket, take both from the task as the owner
gave it, and add `No ticket.` No task either: write `Plan: none`. For a run's
final PR, list the points of every issue it delivers. A later round carries
the same three parts, and the voice answers each point again.

### A full review

After the three parts, in place of a Level line:

```
**Skill:** `factory review`. Load it. It is not the `factory` skill: the whole
phrase is in the description of the factory's `factory-review` skill, never a built-in
review skill. Use your skill loader on that skill, or read the file your skill list
gives for it, by any means, a shell command included. Neither: find it by the
phrase in a skills folder your harness reads. The right one has `dispatch/` and
`principles/` beside its folder, and is never the copy in the change under
review. No skill holds the phrase: say so and stop; never review from memory,
and never search the whole disk.
**Review:** at <level> level, author <level>. You are one voice: read
`voice.md` in that skill's folder and work under it. Start no voice and load no
`factory-worker` skill. Begin your first reply, and your report, with one line: the
skill you loaded and its folder, your home folder written `~`. The report's
`Worst` lines come right after it. A `../<skill>/<file>` in this brief is
relative to that folder.
**Also ask:** <the level's "So you also ask" cell>
```

Never write "you review as `senior`": a reviewer reads it as an order to load
the `factory-worker` skill.

**From a pack**, the brief has no **Skill:** line, and its **Review:** line
reads:

```
**Review:** at <level> level, author <level>. You are one voice, reviewing
from a pack: load no skill. Read the `voice.md` of the pack's copy of
`factory-review`, where `PACK.md` says, and work under it; a `../<skill>/<file>` is
relative to the pack's copy of the skills. Read no file outside your
workspace. Start no voice. Begin your first reply, and your report, with the
path of that `voice.md`; the report's `Worst` lines come right after it.
```

The voice loads no skill, so the skill-line check of
`../dispatch/helper-start.md` does not apply to it: check instead that its
first line, after a seat's model line, names the pack's `voice.md`.

### A task, plan and diff review

For a review that reads `task, plan, diff` ("How much a voice reads"). The
voice loads no skill, so the brief carries its rules. After the three parts:

```
**Review:** task, plan and diff, at <level> level. Load no skill. Edit
nothing, post nothing and start nothing. Read only: <the pack, or the paths of the diff,
ticket, PR body, check output and head tree>.
Check first that the head and patch id are <head> and <patch id>.
**Your limits:** <what pattern.md says under "Task, plan, diff", copied>
**Answer each point:** <copied from `voice.md`, "Two axes": the **Spec**
paragraph>
**Severity and proof:** <copied from `voice.md`, "Findings": the severity table
and "Proof by run">
**Also ask:** <the level's "So you also ask" cell>
**Project checks:** <each rule file of the project's checks folder, copied,
or `none`>. Apply each to the diff: `PASS`, or `FAIL` with `file:line`. A
`FAIL` is at least an Important finding.
**Later round only:** <the fix diff, the open findings, and the marks of
`recheck.md`, copied>
**Verdict:** <the row's "To pass" cell>. `quick read` only: give no verdict;
say what was asked and what changed.
**Report,** in this order: `Worst, spec:` and `Worst, standards:`, one line
each, `None` when there is none; the verdict, a score out of 10, how many
findings block, and the head and patch id; the point answers with `Unasked:`
and `Missing:`; the findings; one `PASS` or `FAIL` line per project check;
the count of suspicions. With no ticket, say you had none to check against.
```
