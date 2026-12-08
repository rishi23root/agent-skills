# Factory settings for this project

<!--
Copy this file to `.factory` in the project root: one file, never a folder.
Add the line `.factory` to `.gitignore`. To share the file, remove that line
and commit it. Only the owner edits it. Every thread reads the copy in the
main checkout. Text inside a comment like this one is not read.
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

## Notes

<!--
Your short notes on how agents work in this project, one rule per line. A
thread reads them once, at the start of a task. Only the first 1500 characters
are read.
-->
