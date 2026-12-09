# Splitting a task

**Owns:** Task split

Read it before you file tickets for a task, and before you hand one task to
more than one builder.

## Inside the thread, by default

One issue, one thread, one PR. A lead that needs to split its work keeps it
in its thread: it writes a plan for each piece, hands each piece to a junior
or a mid subagent (`../dispatch/builder.md`), and every piece lands in the
one PR. So you file one ticket for the task.

**Example.** A feature changes two modules: an API route and the page that
calls it. One ticket. Its lead plans two pieces, a junior builds each, and
one PR holds both.

## Sub-issues, only when needed

File one sub-issue per feature only when both of these hold:

- The task is several features that depend on each other.
- Together they are too large to review as one diff (read `../factory-ship/SKILL.md`
  when you judge it: it says what one reviewer can judge whole).

In doubt, inside the thread. Before you file them, write on the task why it
could not stay one thread.

**Example.** Five features each need the one before: sign-in, accounts,
billing, invoices, reports. Each is a diff one reviewer can judge whole, and
all five together are not. Five sub-issues, built into one integration
branch, with one integration PR: that is what gets reviewed as a whole, and
what the owner sees (`../factory-ship/run.md`).

Each sub-issue is a ticket in the usual format, with these lines:

- `Sub-issue of: #<task>`: the task it belongs to.
- `Level:` its lead's seat. Each sub-issue has its own thread, with its own
  lead, and that thread starts at this seat.
- `Base:` the run's integration branch.

You start no thread for them: the orchestrator does, and runs the branch.
You stay the task's lead. Read `../factory-ship/run.md` before the
first check: it says who checks what, in both forms.
