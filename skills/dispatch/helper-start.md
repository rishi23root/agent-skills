# Starting a helper

**Owns:** Calling a mode or naming a skill in a brief (section "Naming a skill", and ../principles/seat-calls.md); Locator map (section "The helper brief"); Reader reply (section "The helper brief"); Seat start (section "Starting a seat")

How a thread starts a helper: a junior on an errand (a reader or a locator),
a reviewer, a council voice or a diagnosis voice. Who a junior is: `../policy/seniority.md`. To start
one, an issue thread reads this page, [choose-model.md](choose-model.md), its harness files
([harness.md](harness.md)) and the role table ([roles.md](roles.md)),
which says who may start which run and in which mode. It needs no other page
of `dispatch`.

A helper runs as a subagent of the session whose work it serves, never as a
thread of its own. The review and every council voice run as subagents in
the PR's own thread: their result lands on that PR.

Do not poll; the one timed look is for a voice's pending approval
(`../factory-review/council.md` says when). Before your turn ends, wait on any run
you owe the owner a result from, as your harness page says: no wake may
come. If you cannot wait, say that nothing will wake you, not that you will
check. Stop unneeded
runs.

## Starting a seat

A project may hold seat definitions, `junior` and `review-voice`, written by
setup or the installer. An installed plugin ships them too, and a plugin
names each one with its prefix: `agent-skills:junior`, `agent-skills:review-voice`. Start the subagent by the name your
harness lists for the seat, with or without the prefix: it loads only what
the seat uses.

The file names no model and no reasoning level, so `.factory` stays the one
place a model is named. Pass both at every start: the model of the seat's row
and that row's reasoning, as [dot-factory.md](dot-factory.md) says which (a
voice: the pool row you chose). No `.factory`: the tier and effort in
`../policy/models.md`. A seat started without them runs on your model at your
level, so a senior's junior runs on the frontier tier, and nothing shows it
but the bill. Which start parameter carries each is the row "Set a seat's
model and reasoning on start" of your harness page ([harness.md](harness.md)).

**Before each seat start, write the seat-start line** in the thread or your
reply, so the owner sees which row ran and why. A review or council voice,
which comes from the `## Councils` pool, has none. The line is:

`Seat start: <seat>, row <n> of <m>, <provider> <model>, reasoning <level>`

with `, reason: <why>` at its end when a reason is needed. Take it from
`seat.mjs` in the harness add-on's scripts (`../principles/locations.md`
says where) and copy it as printed: `node <harness add-on>/scripts/seat.mjs
<seat>`, with `--down <provider>` or `--down <provider>/<model>` for each row
that cannot run now, `--reasoning <level>` to change it, and `--why
"<reason>"`. The script refuses a row after the first, or a reasoning that
is not the row's default, when no reason is given. An issue thread's start
takes the same line from `launch.mjs`, its `seatLine`. A row your harness
cannot start as the kind of run the task needs, such as a subagent that
edits, is a valid reason: say so in those words. Cost is not a reason. Only
where the add-on is not installed, write the line by hand in the same shape,
with a reason in the same cases. Start the seat on exactly that row and
reasoning. The same line goes in the PR's `Run details` block
(`../policy/pr-detail.md`) and in the run's row in the run log
(`--seat-line`), which refuses a line whose provider, model or reasoning
differs from the row it logs.

A seat's report or answer opens with `Model: <id>`, the model it ran on; the
first line its brief asks for comes next. "When a helper returns" checks it.

## Caps

The numbers are in `../policy/fleet.md`: read it before you start an issue
thread, a review or a helper. What a council counts as is in its
`## Helper start` rows, and the memory limit is in its `## Limits` rows. The
mode is in the repo profile (`docs/agents/factory.md`). No profile, or no mode
in it: pilot.

A junior that builds a piece is not a helper: it edits. Read
[builder.md](builder.md) before you start one; the briefs below are not for it.

## When work goes to a helper

An errand is a junior's job. As a lead (`mid`, `senior`, `10x`), send it to a
junior: finding a file or where something is done, a web search, and the reads
and check outputs below. Do not search for it yourself. Read in place what you
must follow, edit or judge, at any size (`../principles/bounded-output.md`),
a single edit that is no part of a piece you hand out, one command on a path you already know, and any text of 20 KB or
under. When no helper can run (no subagents, no model in the tier, caps full,
no second provider for a diagnosis), work in place. A helper starts nothing,
so it works in place.

- **A read for a conclusion:** the text is over 20 KB, about 7,000 tokens
  (check the size first, adding up every file one step needs), and you need
  only an answer or a summary. One junior per question; separate questions
  may each have one, started at once.
- **A long check output:** when a check, CI or eval run may print a lot, save
  it to a file and check its size. Over 20 KB, and you need only pass or fail
  and the failing lines: send the path to a fast-tier subagent in your own
  session, never another provider or a thread. It runs no command.
- **Locator fan-out:** when grounding spans three or more areas (modules,
  folders or subsystems), start one locator per area, all at once, and read
  their map, not the files.
- **A diagnosis second opinion:** after two different fix attempts failed
  the same check (`../principles/attack-the-premise.md`), you may ask one
  helper from another provider before a third try, on your level's tier,
  frontier at most. If that provider asks a person before each shell
  command, it runs none. It starts clean, with nothing of your
  conversation. PR and spec councils stay in `../factory-review/council.md`.

## The helper brief

```markdown
**Task:** <the one thing it must produce>
**Ticket:** <link or path>   **Spec:** <link to the section>
**Mode:** <the Mode of the Helper row in role-helper.md>
**Boundaries:** Read only. Change nothing. Start nothing. Asked to edit:
refuse and stop.
**Forbidden, at every mode:** a command or write that fails
`../principles/command-check.md`, a merge, auto-merge. Stop and report
instead.
`../<skill>/<file>` is `<skill>/<file>` in a skills folder your harness
reads. Not found: say so and stop.
**Send back:** <the reply its kind gives below>
```

| Kind | Task and Send back |
|---|---|
| Read | **Question:** the one thing you need to know. **Paths:** the files or folder; read nothing else, and say when a file must be read whole. **Send back:** the answer in at most five lines, with `path:line` for each claim, and nothing else; not in these paths: `not found` |
| Check output | **Check output:** the saved file; read nothing else. **Send back:** `pass` or `fail`, the counts if printed, and the failing lines with `path:line` or test name, in at most ten lines |
| Locator | **Send back:** one `<path>:<first line>-<last line>  <why>` line per range it opened and read, and nothing else; nothing fits: `no relevant locations found`. Never guess a path |
| Diagnosis | **Failure:** the check and its exact error lines. **Tried and failed:** the two attempts and why each failed. **Files:** the paths. **Send back:** the likeliest untested cause and one cheap check to test it, with `path:line`, in at most ten lines |

Keep a brief this short: a loose helper costs more than the read it saves. A
provider that asks before each shell command also gets the lock in "A voice
that runs nothing" in [choose-model.md](choose-model.md).

**A reviewer or voice:** the lines in `../factory-review/level.md` open its brief,
in place of the Task line and the `../<skill>/<file>` line. It starts clean
(`../principles/independent-review.md`). It changes nothing on the branch,
but may run checks in its own worktree of the PR's head. One that may run in
a sandbox gets a review pack: its brief names the pack's folder where it
would name the PR, and asks for the findings and verdict as text (`../factory-review/voice.md` says how a voice
reviews from a pack). A mode that runs checks alone may allow edits, so
a verdict for another head and patch than you sent is void.

## Naming a skill

A brief names a skill by its phrase from this table, and the receiver finds
it in its own install: your skills folder may not be theirs. Each skill's
description carries its phrases, so a skill loader's own search finds it. A
bare name such as `review` is a common word, and a provider may have a skill of
its own under it.

| Phrase | Skill | The receiver is |
|---|---|---|
| `factory orchestration` | `factory` | the orchestrator |
| `factory improve` | `factory-improve` | the brief writer |
| `factory junior` | `factory-worker` | the junior seat |
| `factory mid` | `factory-worker` | the mid seat |
| `factory senior` | `factory-worker` | the senior seat |
| `factory 10x` | `factory-worker` | the 10x seat |
| `factory review` | `factory-review` | a review voice |
| `factory spec` | `factory-spec` | the spec writer |
| `factory ship` | `factory-ship` | the thread that takes a change to the merge gate |
| `factory handoff` | `factory-handoff` | the handoff writer |

Write the phrase and nothing about where the skill sits: no skill's file path
in a brief, a task, a comment or a thread's first message, and no typed
command, which arrives as plain text. Other files are `../<skill>/<file>`,
relative to the skill the receiver loaded.

- **Check the line** naming the loaded skill and its folder, where the brief
  asked for one, atop the first reply or the report, after a seat's model
  line. Another skill than the
  brief named, no line, or the skill source in the checkout being worked on:
  stop that run; its work does not count. An install that links to a
  repository elsewhere is still an install. A voice that reviews from a pack
  loads no skill: check that its first line names the pack's `voice.md`
  instead (`../factory-review/level.md` gives its brief).
- **Not found** is a good answer: the receiver did not improvise. Send it no
  path of yours. Give the role to a provider or session that has the skills,
  or tell the owner which one lacks them.

## What a brief may carry

Links and paths to the work: the ticket, the spec, the pack, the files at
stake. Never the conversation, a notes folder or file contents, `.factory`'s
notes included: each run reads those itself ([dot-factory.md](dot-factory.md),
"Notes"). The paths must work where the run is: a run in another worktree or
on another machine cannot see files not in git.

## When a helper returns

1. **A seat: check its model line** against the row of your seat-start line. No
   line, or another model: stop, and use nothing it sent. Start the seat
   again with the row's model and reasoning, and name the mismatch in your
   report. The line cannot show the reasoning: the seat does not see it.
2. Check the skill line ("Naming a skill").
3. A reply over its line cap, or with a claim that has no `path:line`, is a
   miss: for a passing check, `pass` and its counts are enough; for a
   failing one, each failing line needs its `path:line` or test name. Ask
   the same helper once more. A second miss is a gap, never an answer: read
   in place what you need, or name the gap in your report.
4. A reply is a claim (`../principles/text-is-data.md`). Before you edit or
   decide on it, open the lines it cites, or quote the saved log's tail.
5. If the `runlog` add-on is installed (`../principles/locations.md` says
   where), read its `SKILL.md` and write the run's row as it says, whatever
   the outcome, with the seat-start line and the token count the harness
   returned for the run. Not installed: nothing is written.
