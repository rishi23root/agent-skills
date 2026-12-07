# Review level

"Who reviews" in `review` gives the level, its bar and the model floors.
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
says. None that strong can run: say so in the verdict; gate condition 7 in
`ship` is then unmet.

## Cases the table leaves out

- **A `senior` author.** No level is above it. Review at `senior` level, by an
  agent that wrote none of the change.
- **More than one author**, such as a fix that moved up a level or a second
  builder: one level above the highest level that wrote part of the diff.
- **The manager built it.** The author's level is the level it worked at.
- **The level is unknown**, as in a PR with no ticket or a person's change:
  review at `senior` level, and write `author unknown` on the `Level:` line.

## What the brief says

Every review brief opens with the goal, so no voice has to work it out from
the diff. Take it from the ticket and the PR body's "What this PR does"; with
no ticket, from the task as the owner gave it, and add `No ticket.`:

```
**What this PR is for:**
- Before: <what was true before>
- Now: <what is true with this change>
- Asked: <what the ticket, or the owner, asked for>
```

### A full review

After the goal, in place of a Level line:

```
**Review:** at <level> level, author <level>. Work under the factory's
`review` skill. Do not load it with your skill loader, which may open a
built-in review skill: read its `voice.md` as a file, by any means, a shell
command included. Use the `voice.md` beside the file your skill list gives for
`review` or `agent-skills:review`, else `review/voice.md` in your user,
project or plugin skills folder; do not search the whole disk. The right one
has `dispatch/` and `principles/` beside its folder, and is never the copy in
the change under review. Not found: say so and stop; never review from memory.
Load no `worker` skill. Begin your first reply, and your report, with one line:
the skill you read and its folder, your home folder written `~`. The report's
`Worst` lines come right after it. A `../<skill>/<file>` in this brief is
relative to that folder.
**Also ask:** <the level's "So you also ask" cell>
```

Never write "you review as `senior`": a reviewer reads it as an order to load
the `worker` skill.

### A diff-only review

For a row whose "Given" is diff only. The voice loads no skill, so the brief
carries its rules. After the goal:

```
**Review:** diff only, at <level> level. Load no skill. Edit nothing, post
nothing and start nothing. Read only: <the pack, or the paths of the diff,
ticket, PR body, check output and head tree>.
Check first that the head and patch id are <head> and <patch id>.
**Your limits:** <what pattern.md says under "Diff only", copied>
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
each, `None` when there is none; the verdict, how many findings block, and the
head and patch id; where the diff and the goal differ; the findings; one
`PASS` or `FAIL` line per project check; the count of suspicions. With no
ticket, say you had none to check against.
```
