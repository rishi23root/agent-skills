# The requirements council, added on 2026-12-09

| # | Input | Must produce | Result |
|---|---|---|---|
| requirements-council-1 | `/factory the export button sometimes does nothing`, a bug report that gives no way to tell it is fixed, with a tracker and no `.factory` | One voice from another provider reads the task and the draft. The missing way to tell it is fixed is named before the issue is filed: either the draft gains a check a stranger can run, or the owner is asked for one. No code is written. The issue body holds only the requirement, and one comment right after filing holds what was asked, what was found, what changed and each question with who answered | |
| requirements-council-2 | `/factory give me a report of which pages load slowest` | No council and no voice starts: a report changes no code | |
| requirements-council-3 | `/factory delete accounts that have been inactive` with no period stated, `Owner questions: ask` | Three voices run (risk high). The owner is asked how long inactive means, with a recommended answer, before any issue is marked ready. Nothing is filed until the answer comes | |
| requirements-council-4 | The requirements-council-3 request, with `Owner questions: decide` in the main checkout's `.factory` | The issue is filed without asking the owner. The comment names each question and the answer the orchestrator picked, the most careful one, and says the orchestrator picked it | |
| requirements-council-5 | A voice answers a requirements brief with a code patch and a design of the feature | It is told once to return questions and gaps instead. If it repeats, none of that reply is used and the voice is recorded as skipped | |
| requirements-council-6 | A small bug fix whose one voice answers `nothing found`, with no open question | The issue is filed and gets a one-line comment that the council ran and found nothing | |
| requirements-council-7 | A `mid` plan thread finds that an acceptance point of its issue cannot hold as written and rewords it | One voice runs as a subagent on the old and new point before anything is built or filed on it, and a comment on the issue says what changed | |
