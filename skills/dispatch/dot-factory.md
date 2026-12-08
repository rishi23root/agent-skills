# The project's `.factory`

**Owns:** Project settings file

One file, `.factory`, in the project root. Never a folder. Only the owner
edits it. It names the models; no skill does.

Git ignores it by default: whoever creates it adds the line `.factory` to the
project's `.gitignore`. An owner who wants to share it removes that line and
commits the file.

## Which copy

Read the copy in the **main checkout**, the first line of `git worktree list`,
also when you work in a worktree. A branch's own copy does not count: a PR
cannot change the settings it is built under. A change takes effect when it
reaches the main checkout.

## Notes

`## Notes` holds the owner's short rules for this project. Read it once, at
the start of a task, and follow it. Read at most the first 1500 characters of
the section. Each thread reads them itself, once, from the main checkout's
file. A brief gives that file's path, never the notes
([helper-start.md](helper-start.md), "What a brief may carry"; decision #355).

## Switches

`## Switches` says what you may do in this project without asking. Read
[switches.md](switches.md) before you start an agent, file an issue, start a
review or merge. `Project on hold: yes` stops all four.

## A seat's model

`## Models` lists, for each seat (`junior`, `mid`, `senior`, `10x`), the
models it may run, first choice first.

- The orchestrator starts an issue thread on the row of the ticket's level.
  A lead starts each subagent on the row of the seat it hands the work to.
- Take the seat's first row that can run now. This order replaces "Choose by
  fit" in [choose-model.md](choose-model.md); the other steps there still say
  what can run. A model that fails to start: take the next row.
- Start at the row's default reasoning. Raise it only when the task needs it,
  and never above the row's highest.
- No file, no row for the seat, or no row that can run: start the work on your
  own session's model, and say once that the row is missing. Do not stop.

## Councils

`## Councils` is one pool for the review council and the design council.
Whoever starts a voice picks a row from it, and sets the reasoning for the
task, up to the row's highest, or takes the default. With no pool, choose
voices as [choose-model.md](choose-model.md) says.

- **One voice:** it comes from another provider than the builder's. No row of
  another provider can run: follow the review's own rule for that gap.
- **Several voices:** from as many providers as can run. The builder's
  provider may be one of them, never all of them.
