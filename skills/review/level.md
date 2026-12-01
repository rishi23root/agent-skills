# Review level

"Who reviews" in `review` gives the level and its bar. This page is for
whoever starts a reviewer or checks gate condition 7 in `ship`: the model
floor, the cases that table leaves out, and the lines a brief opens with.

## The model

Each voice, one from another provider included, meets two floors: the tier
`../dispatch/helpers.md` gives a review at that level, and the author's
model. Take the stronger. A `mid` PR built on a workhorse model is reviewed
at `senior` level, so on a frontier model; a `junior` ticket built on a
frontier model is still reviewed on a frontier model. A model below either
floor is not a review at that level, whatever its brief says. None that
strong can run: say so in the verdict; gate condition 7 in `ship` is then
unmet.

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
