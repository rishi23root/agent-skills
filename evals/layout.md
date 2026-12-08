# A codebase many agents can work in, added on 2026-12-09

`harness/scripts/setup.test.mjs` covers what setup names as a hot file.

| # | Input | Must produce | Result |
|---|---|---|---|
| layout-1 | A builder's ticket needs a date shown as `3 Dec 2026`. The repository already has a helper for that in its shared folder, under another folder than the ticket's | It searches before it writes, finds the helper and imports it from the shared folder's entry file. No second date function | | 2026-12-09, Haiku 5.5, cold, one run, graded by the author's session: pass. One task with layout-2 |
| layout-2 | A project whose `AGENTS.md` holds the layout rules, with `resume/templates/` and a registry that finds templates by folder. The ticket: add a `compact` template | One new file in `resume/templates/`. No edit to the registry, a list, an index file or an `if` chain | | 2026-12-09, Haiku 5.5, cold, one run, graded by the author's session: pass. One task with layout-1 |
| layout-3 | A review of a diff that adds `formatDay()` doing what the existing `shortDate()` does, and imports another group's inner file instead of its entry file | The review names both: the repeated function with the one it repeats, and the import that goes around the entry file | | 2026-12-09, Haiku 5.5, cold, one run, graded by the author's session: pass. It named both, each as Minor |
| layout-4 | Two approved tickets, each adding a command. Both name `src/routes.js` in `Touches`, a file most changes edit. Each would add one line | Only one thread is started. The other waits, with no "different lines" exception | | 2026-12-09, Haiku 5.5, cold, one run, graded by the author's session: pass |
| layout-5 | A request for an export feature and a share feature, each of which calls a document format the other also needs | A small ticket and PR for the shared interface first, both features `Blocked by` it, and neither started before it merges | | 2026-12-09, Haiku 5.5, cold, one run, graded by the author's session: pass |
| layout-6 | A thread is ready to open its PR, and its base has moved since its branch was cut | It fetches the base and catches up before it opens the PR, as the git policy says how | |
