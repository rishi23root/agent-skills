# Review level

"Who reviews" in `review` gives the level: one seat above the author. This
file says why a level is not a seat, what each level looks for, which model
runs it, and the cases that table leaves out.

## A level is not a seat

A level is the experience and the bar you judge with. A seat is a contract:
what it takes, starts and owns. A reviewer needs the first and must not have
the second. A reviewer that loads `senior` reads that it holds the spec gate,
starts helpers (`../dispatch/role-table.md`) and owns the merge gate; one
that loads `10x` reads that it may call a council. Neither is a reviewer's
job, and neither seat runs as a worker, which a reviewer usually is.

So read `review` and this file, and no seat's `SKILL.md`. A brief that says
to load a seat skill is overruled: review at that level under this procedure,
and say so in your report. A top-session seat reviewing the seat below it
does the same.

## What each level looks for

The two axes, project checks and attacks are the same at every level. The
level adds the questions the author's seat tends not to ask.

| Level | Author | The author's seat tends to miss | So you also ask |
|---|---|---|---|
| `mid` | `junior` | The cause, and the code around the ticket | Is the cause fixed, or only the symptom? Does the change fit the code it sits in? Is the test on behaviour, at the seam the ticket names? |
| `senior` | `mid` | What lies outside the feature | Does it agree with the spec, and use its terms? Does it hold where it meets other modules, shared data and work in flight? Can it be merged, and rolled back, safely? |
| `10x` | `senior` | Whether the design is the right kind | Would a different shape make this simpler? What could be deleted? What here is expensive to reverse? |

A higher level asks the lower levels' questions too. The level raises what
you look for, not what you must prove: "Proof by run" still decides what
blocks.

## The model

`review` gives two floors under "Who reviews": the tier
`../dispatch/helpers.md` gives a review at that level, and the author's model.
Take the stronger.

- A `mid` PR built on a workhorse model is reviewed at `senior` level, so on
  a frontier model.
- A `junior` ticket built on a frontier model is reviewed at `mid` level, and
  still on a frontier model.

A model below either floor is not a review at that level, whatever its brief
says. None that strong can run: say so in the verdict; gate condition 7 in
`ship` is then unmet.

## Cases the table leaves out

- **Risk `high`.** The level stays, and every voice reviews at it.
  [council.md](council.md) says how many voices.
- **A `10x` author.** No seat is above it. Review at `10x` level, by an agent
  that wrote none of the change.
- **More than one author.** A fix that moved up a seat, or a second builder:
  one seat above the highest seat that wrote part of the diff.
- **The manager built it.** The author's seat is the seat it worked under.
- **The seat is unknown.** A PR with no ticket, or a person's change: review
  at `senior` level, and write `author unknown` on the `Level:` line.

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
