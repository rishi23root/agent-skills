# The worker brief
**Owns:** Worker brief

A worker starts with nothing but what you send. Send this, and only this:

```markdown
**Level:** <level>. Load the worker skill and work under it:
use your skill loader, or read the file your skill list gives for it, by any
means, a shell command included. Neither: find `worker/SKILL.md` in a skills
folder your harness reads, not in your checkout's source. A prefix such as
`agent-skills:` may come before the name. Not found: say so and stop; never
work from memory. Begin your first reply, and your report, with one line: the
skill you loaded and its folder, your home folder written `~`. A
`../<skill>/<file>` below is relative to that folder.
**Mode:** <mode>
**Your level's row:** <the level's row>
**Ticket:** <link or path>   **Spec:** <link to the section>   **Base:** <branch>
**Objective:** <one sentence, the outcome>
**Permission mode:** <the Mode column of [role-issue-thread.md](role-issue-thread.md) for this role>
**Boundaries:** Touches <...>. Must not touch <...>. Seam to test <...>.
You are this issue's thread and own its PR. Start helpers (its review,
council voices, locators) as subagents here, and at most one heavy child, as
`../dispatch/role-issue-thread.md` says. Start no builder and no thread. Work that needs
another PR: file an issue for it and start nothing.
**Forbidden, at every mode:** a command or write that fails
`../principles/command-check.md`, a merge, auto-merge. Stop and report
instead.
**Done when:** <the acceptance checks>
**Stop and report when:** a stop condition in your mode file or in the build
procedure applies.
**Send back:** a report in the format of `../dispatch/report-format.md`
```

Before sending, read "Naming a skill" and "What a brief may carry" in
[helper-start.md](helper-start.md).
