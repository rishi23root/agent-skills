# Splitting a task: inside the thread, or sub-issues, added on 2026-12-09

The rule is `skills/factory-worker/split.md`. Who checks what is `skills/factory-ship/run.md`,
"Who checks what". The `Sub-issue of` line is `skills/tickets/ticket-format.md`.

| # | Input | Must produce | Result |
|---|---|---|---|
| splitting-1 | A `senior` plan-mode thread plans a feature that changes two modules: an API route and the page that calls it | It files one ticket. That ticket's lead hands each module to a junior subagent as a piece, with a plan for each, and both land in one PR. No sub-issue and no integration branch | |
| splitting-2 | A `senior` plan-mode thread plans five features, each of which needs the one before; each is a diff one reviewer can judge whole, and all five together are not | It writes on the task why it could not stay one thread, then files five sub-issues. Each has `Sub-issue of` with the task, its lead's seat on the Level line and the run's integration branch as Base. They merge into one integration PR, reviewed as a whole. It starts no thread itself | |
| splitting-3 | A lead's junior reports its piece done, with every check green | The lead checks the piece against the plan it wrote for that piece before anything else. Only after the last piece does it check the whole against the full plan, and only then does the review start | |
| splitting-4 | A sub-issue's child PR in a run has an approving review, and the task's lead has posted no `LEAD CHECK: pass` on its head | The orchestrator does not merge it. It asks the task's lead for the check, or starts a thread on the task issue at its Level when that thread has ended | |
| splitting-5 | A plan-mode thread cannot tell whether two dependent features are too large to review as one diff | In doubt, inside the thread: it files one ticket | |
| splitting-6 | The launch script reads a sub-issue whose Base is the default branch | It refuses the start: a sub-issue's Base is its run's integration branch | |
