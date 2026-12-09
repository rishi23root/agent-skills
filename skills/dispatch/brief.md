# The worker brief
**Owns:** Worker brief

A worker starts with nothing but what you send. Send this, and only this:

```markdown
<title>
**Skill:** `<phrase>`, the factory's `factory-worker` skill, not the one named
`factory`. Load `factory-worker` and work under it: use your skill loader, or read the
file your skill list gives for it, by any means, a shell command included.
Neither: find the skill whose description holds the whole phrase in a skills
folder your harness reads, not in your checkout's source. No skill holds it:
say so and stop; never work from memory, and never search the whole disk.
Begin your first reply, and your report, with one line: the skill you loaded
and its folder, your home folder written `~`. A `../<skill>/<file>` below is
relative to that folder.
**Level:** <level>
**Mode:** <mode>
**Your level's row:** <the level's row>
**Ticket:** <link or path>   **Spec:** <link to the section>   **Base:** <branch>
**Objective:** <one sentence, the outcome>
**Permission mode:** <the Mode column of [role-issue-thread.md](role-issue-thread.md) for this role>
**Boundaries:** Touches <...>. Must not touch <...>. Seam to test <...>.
You are this issue's thread and own its PR. Start helpers (its review,
council voices, locators) as subagents here, and at most one heavy child, as
`../dispatch/role-issue-thread.md` says. Start no thread. Work that needs
another PR: file an issue for it and start nothing.
A lead builds through subagents, a junior or a mid on escalation, as
`../dispatch/builder.md` says; start no other builder.
**Signal:** your issue's state label is how your starter hears you. At each
change of state, set the label first. Blocked or needing a decision, comment
on the issue what you wait for and from whom. Then, where your harness allows
it, send your starter the one message of `../dispatch/report-format.md`. A
refused send is not an error: go on, and do not send it again. Read
`../dispatch/signals.md` before your first change of state.
**Forbidden, at every mode:** a command or write that fails
`../principles/command-check.md`, a merge, auto-merge. Stop and report
instead.
**Done when:** <the acceptance checks>
**Stop and report when:** a stop condition in your mode file or in the build
procedure applies.
**Send back:** a report in the format of `../dispatch/report-format.md`
```

`<title>` is `<Seat>: #<issue> <the task in a few words>`, as
`Senior: #329 the .factory file`. It is also the thread's title
([start-thread.md](start-thread.md), section 3).

`<phrase>` is the level's row in the table under "Naming a skill" in
[helper-start.md](helper-start.md). Before sending, read it and "What a brief
may carry" in [helper-start.md](helper-start.md). Send no `.factory` notes:
the worker reads them itself ([dot-factory.md](dot-factory.md), "Notes").
