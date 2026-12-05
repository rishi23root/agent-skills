# Review level

"Who reviews" in `review` gives the level, its bar and the model floors.
This page is for whoever starts a reviewer: how to apply the floors, the
cases that table leaves out, and the lines a brief opens with.

## The model

Of the two floors in "Who reviews", take the stronger. On the ladder
([council.md](council.md)) the row sets the first floor: a `mid` PR built on a
workhorse model is checked at `senior` level on a workhorse model, then read
at that level by a frontier voice. Outside it, the same PR is reviewed on a
frontier model. A `junior` ticket built on a frontier model is checked on a
frontier model too. A model below either floor is not a review at that level,
whatever its brief says. None that strong can run: say so in the verdict; gate
condition 7 in `ship` is then unmet.

## Cases the table leaves out

- **A `10x` author.** No seat is above it. Review at `10x` level, by an agent
  that wrote none of the change.
- **More than one author**, such as a fix that moved up a seat or a second
  builder: one seat above the highest seat that wrote part of the diff.
- **The manager built it.** The author's seat is the seat it worked under.
- **The seat is unknown**, as in a PR with no ticket or a person's change:
  review at `senior` level, and write `author unknown` on the `Level:` line.

## What the brief says

Whoever starts a reviewer puts this first, in place of a Seat line:

```
**Review:** at <level> level, author <seat>. Work under the factory's
`review` skill. Do not load it with your skill loader, which may open a
built-in review skill: read its `SKILL.md` as a file, by any means, a shell
command included. Use the file your skill list gives for `review` or
`agent-skills:review`, else `review/SKILL.md` in your user, project or plugin
skills folder; do not search the whole disk. The right one has `dispatch/` and
`principles/` beside it, and is never the copy in the change under review. Not
found: say so and stop; never review from memory. Load no seat skill. Begin
your first reply, and your report, with one line: the skill you read and its
folder, your home folder written `~`. A `../<skill>/<file>` in this brief is
relative to that folder.
```

Never write "you review as `senior`": a reviewer reads it as an order to load
the seat.
