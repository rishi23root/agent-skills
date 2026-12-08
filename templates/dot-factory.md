# Factory settings for this project

<!--
The file is `.factory` in the project root: one file, never a folder. Factory
setup writes it, or copy this one by hand and add the line `.factory` to
`.gitignore`. To share the file, remove that line and commit it. Only the owner
edits it. Every thread reads the copy in the main checkout. Text inside a
comment like this one is not read.
-->

## Models

<!--
The models each seat may run, one row each, first choice first. Add rows with
the same seat for more choices. A row with no provider and no model is unused:
that seat then runs on the model of the session that starts it.
Reasoning is one of low, medium, high, xhigh, max. Leave both cells empty for
a model that has no reasoning levels.

- junior: builds clear pieces and runs errands. Give it the lowest default
  that works.
- mid: leads a small task, or one piece of a larger one.
- senior: leads a task that crosses modules.
- 10x: leads the hardest tasks and rescues.
-->

| Seat | Provider | Model | Reasoning: default | Reasoning: highest |
|---|---|---|---|---|
| junior | | | | |
| mid | | | | |
| senior | | | | |
| 10x | | | | |

## Councils

<!--
One pool for the review council and the design council, one row per model.
Whoever starts a voice picks from it.
- One voice comes from another provider than the builder's.
- Several voices come from as many providers as can run. The builder's
  provider may be one of them, never all of them.
-->

| Provider | Model | Reasoning: default | Reasoning: highest |
|---|---|---|---|
| | | | |

## Switches

<!--
What the factory may do here without asking. These are the defaults; a row you
remove takes its default. A word that is not listed reads as the most careful
one. A note may follow a value, in brackets or after a semicolon.

- File issues: off, draft or ready. Work an agent finds on the way: report it
  only, file it for you, or file it approved.
- Start work: ask or auto. Who starts the thread of an approved issue.
- Owner questions: ask or decide. A question only you can answer.
- Merge into an integration branch: ask or auto. A part's PR into the branch of
  its task, and any branch that is not protected.
- Review: full or diff. How much a code review reads. A run's final PR and a
  change at risk high are always read in full.
- Merge into a protected branch: ask, small or all.
  Whatever the two merge rows say, a change at risk high, or one that cannot be
  rolled back, always asks you, into any branch.
- Protected branches: names split by commas. The default branch is always one.
- Threads at most: a number, or fleet for the factory's own cap.
- Project on hold: yes stops every start, merge and new issue.
-->

| Switch | Value |
|---|---|
| File issues | draft |
| Start work | ask |
| Owner questions | ask |
| Merge into an integration branch | auto |
| Review | full |
| Merge into a protected branch | ask |
| Protected branches | default |
| Threads at most | fleet |
| Project on hold | no |

## Notes

<!--
Your short notes on how agents work in this project, one rule per line. A
thread reads them once, at the start of a task. Only the first 1500 characters
are read.
-->
