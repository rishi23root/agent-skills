# The policy folder

Part of [the spec](README.md). Read it for the files in `skills/policy/`,
their format, who reads each one, and how a project overrides one.

## The owner's map

What the owner wants to change, and the one file to edit. No other file
restates a value in these files; other files point to them.

| To change | Edit | Today it sits in |
|---|---|---|
| How a PR works and reads: its top part, its body outline, its comments, draft or ready | `policy/pr.md` | `ship/pr-text.md`, parts of `ship/SKILL.md` "1. Open the PR" |
| The git flow: when and how to catch up, when a rebase of your own branch is allowed, how a child merges into an integration branch | `policy/git.md` | `ship/catch-up.md` "When" and "How", `ship/integration-branch.md` rule 4 |
| How many runs, reviews and helpers start at once, the memory limit, and how a helper starts | `policy/fleet.md` | `dispatch/SKILL.md` "2. Caps", `dispatch/helpers.md` "Caps", `dispatch/role-table.md` helper row |
| The limits on model use: tiers, the tier of each helper, the quota floor, when a tier may never drop, the effort ceiling, families | `policy/models.md` | `dispatch/allocation.md` "Tiers" and "Family hint", `dispatch/helpers.md` "Choosing a model" table and step 3 |
| Which tier and effort a seniority level gets, its modes, and what it may decide alone | `policy/seniority.md` | `dispatch/allocation.md` "Seat to tier", each seat's "What only you do" |
| Which concrete model fills a tier on this machine | `harness/policy/models.md` | `harness/docs/models.md` "Model for an issue thread" |
| Review rows: voices, model size, bar and rounds; how many rounds before a rescue, and before a spec gate counts as stuck | `policy/review.md` | `review/pattern.md` "The table", `review/fix-loop.md` point 1, `dispatch/allocation.md`, `spec/SKILL.md` "Getting to Accepted" |
| A thread type's budget, and the characters per token | `policy/budgets.md` | the plan on #271; the table inside `load.mjs` (#277) |

## The files

| File | Format | Size cap | Read by skills, at which step | Read by scripts |
|---|---|---|---|---|
| `SKILL.md` | prose: the index of this table and the format rules below | 1.5 KB | nobody at run time; authors of a policy file | `validate.mjs` (the file list) |
| `fleet.md` | tables: `## Caps` (Fleet mode, Issue threads open, Reviews in flight, Helpers in flight), `## Limits` (Limit, Value), `## Helper start` (Rule, Value) | 1.5 KB | `factory` before it starts a thread; `dispatch` before it starts a helper | `launch.mjs` (caps) |
| `seniority.md` | tables: `## Levels` (Level, Tier, Effort, Effort at risk high, Modes, Decides alone, Escalates to); `## Other runs` (Run, Tier, Effort, Effort at risk high) with the rows `Manager`, `Heavy or case-sensitive` and `Titles, branch names and commit messages`; and, if open question 2 takes (a), `## Old Seat lines` (Seat, Level). From ticket 3a to ticket 7b, `## Seats` (Seat, Tier, Effort, Effort at risk high) stands where `## Levels` will be | 2 KB | a worker typed with no issue, at start (an issue thread gets its row in the first message); `factory` when it picks a level; `review` for the level bar | `launch.mjs` (tier, effort, level names, the heavy row, the level's row for the first message), `validate.mjs` (level names) |
| `models.md` | tables: `## Tiers` (Tier, For, Cost), `## Helpers` (Helper, Tier, Effort, Effort at risk high), `## Limits` (Limit, Value), `## Families` (Work, Family) | 2 KB | `dispatch` when it chooses a model; `review` when it sizes a voice | none now; the quota floor is listed for `launch.mjs`'s caller |
| `review.md` | tables: `## Rows` (Row, When, Voices, Model, Given, To pass, Rounds at most, Why), and `## Limits` (Limit, Value) with "Rounds that did not clear before a rescue" and "Rounds an open question survives before a spec gate is stuck", both 2 today | 5 KB | `review` when it picks a row, after the PR is open; `review/fix-loop.md` and `spec` at the step that counts rounds | none |
| `pr.md` | prose: `## Top part`, `## Body`, with the outline in a fenced block, `## Comments`, `## Draft or ready` | 4 KB | `ship` when it opens a PR or writes on one; `review` when it writes a verdict comment | none |
| `git.md` | table: `## Values` (Setting, Value, Why) | 1.5 KB | `ship` before a push, a catch-up or a merge into an integration branch; `build` before its first commit | none |
| `budgets.md` | tables: `## Ratio` (Characters per token), `## Budgets` (Thread type, Entry files, First step, Budget), where First step is the Procedures row whose target joins the set; plan mode names two rows, and `load.mjs` counts the larger set | 1 KB | nobody at run time | `load.mjs`, `validate.mjs` |

`harness/policy/models.md` is the harness add-on's, not the core's. It has
one table, `## Thread models` (Tier, Provider instance, Model, Effort option,
Peer instance, Peer model, Peer effort option), as
`harness/docs/models.md` has today. `launch.mjs` reads it. No project
override applies to it: it describes the machine, not the project.

## The format of a policy file

Every policy file has these, in this order:

1. A `# ` heading with the tunable's name.
2. An `**Owns:**` line directly under it: `**Owns:** Policy: <name>`. Each
   name joins the artifact list in `validate.mjs`.
3. A `**Read when:**` line: the one step at which a thread reads it. Then
   this fixed sentence, word for word, so a thread never needs a second file
   to learn the override rule: "A project's profile may name its own copy of
   this file under `## Policy`; then read that copy instead, whole."
4. Its sections, each a `## ` heading with at most one table under it, or
   prose for `pr.md`.

Rules for the tables, because scripts read them:

- **The heading and the column names are the interface.** A script finds a
  table by its heading and a value by its column name, never by position.
  Renaming either is a change to the scripts too, in the same PR.
- **A cell holds one value**, in every table a script reads. A number is digits. A tier is `frontier`,
  `workhorse` or `fast`. An effort is `low`, `medium`, `high` or `xhigh`. A
  rule that depends on risk gets its own column, such as "Effort at risk
  high", not words inside a cell. This ends the prose parsing that
  `launch.mjs` does today ("or high when risk is high").
- `review.md`'s `## Rows` table is the one exception: no script parses its
  cells, and its cells keep today's words ("3 in each of three stages"). Its
  `## Limits` table follows the rule.
- **A Why column or a Notes line** carries the reason in a full sentence.
  The decision behind it stays in `docs/decisions/`.
- **A script that finds another shape stops** with exit code 2 and names
  the file and the heading, as `launch.mjs` does today. It never guesses.
  A row the script needs and does not find, such as the issue's level or
  the fleet mode, stops it the same way, naming the row.

## How a project override is found

The project's profile is `docs/agents/factory.md`, which every thread
already reads first. It may have this section:

```markdown
## Policy

- **fleet.md:** docs/agents/policy/fleet.md
- **pr.md:** docs/agents/policy/pr.md
```

- One line per overridden file, named by the core file's name.
- The path is relative to the project's root, inside the project: no `..`
  and no absolute path. The profile is data
  (`principles/text-is-data.md`), so a script checks the path's characters
  and refuses any other form.
- The override replaces the core file whole. It must have the same headings
  and columns. Rows may differ.
- A thread that reads a policy file reads the override when the profile
  names one, as the fixed sentence in each file says.
- Skills: every policy file is overridable, and a thread finds the
  override through the fixed sentence in the file it was about to read.
- Scripts: `launch.mjs` is the only script that runs in a project and reads
  policy values. It resolves overrides for the two files it reads,
  `fleet.md` and `seniority.md`, from the profile of the project it runs
  in. `load.mjs` and `validate.mjs` check this repository's own files and
  read no override. No other script reads a policy value.
- No override can relax a safety rule. The command check, "the owner
  merges", and the rule never to rebase or force-push the default branch or
  an integration branch are in `principles/` and `ship/run.md`, not in a
  policy file.
- `harness/scripts/setup.mjs` warns when an override lacks a row or a column
  the core file has, so a stale copy shows up before a run trusts it. A
  `setup.test.mjs` fixture shows the warning (ticket 3a).
- No profile, or no `## Policy` section: the core files.

`templates/factory.md` gains an empty `## Policy` section with one comment
line on how to fill it.
