# Context trim, profile, verification and guards

Detail for the Context, Profile, Verification and Guards sections of
[SKILL.md](SKILL.md).

## Context trim

Every session reads each tool's and skill's description before its first
step. One page per provider, `<repo>/harness/docs/context-<name>.md`, lists
what a project can turn off, or says there is no known way.

1. **Measure first,** on a yes: it runs one tiny prompt per provider.

   ```
   node <repo>/harness/scripts/context.mjs
   ```

2. **Show what would be written,** whole, as the script prints it:

   ```
   node <repo>/harness/scripts/setup.mjs --trim
   ```

3. **Ask in one batch:** write it? Keep any item on? Commit the files? Name
   the cost: the files apply to every session in this project, the owner's own
   chats too.
4. **On a yes,** run the same command with `--apply`, and one `--keep <item>`
   for each item to leave on. It writes inside the project only, keeps every
   value already there, and records what it offered in
   `docs/agents/context-trim.json`, so an item the owner later removes stays
   removed.
5. **Commit only if they said so,** with that record. Otherwise leave the
   files uncommitted. Codex reads its file only in a folder the owner has
   trusted.
6. **Measure again** with the same command as step 1. Put both numbers in your
   report, per provider. A row `over` its budget: say so, and run
   `context.mjs --provider <name> --attribute` on a yes to find the item.

- **User-level settings are only told.** Pass on the script's "Only you can
  set these" lines. Never write them.
- **Cursor and Antigravity:** their pages say there is no known way. Say that.

## Profile

The profile is `docs/agents/factory.md` in the project. Every skill reads it
first, so its facts are not guessed again each run. Its template is
`<repo>/templates/factory.md`.

1. **A profile that exists is left alone.** Do not reformat it or fill lines
   the owner left empty. Its Mode line still open: ask about that line only.
2. **With no profile, print the draft.** From the project's folder:

   ```
   node <repo>/harness/scripts/setup.mjs --draft-profile
   ```

   It prints the template with what the repository shows: name, default
   branch, tracker, docs paths, merge method, and the commands it found in
   the package or build files. It writes nothing.
3. **Fill what you can read.** The project's agent instructions, README and
   CI workflow usually name the test and lint commands. Five reads at most.
   Mark each line filled this way with the file it came from, so the owner
   can check it.
4. **Ask for the rest in one batch:** every line still holding the template's
   own words, usually the one-line description, the paths agents must never
   touch, what counts as high risk here, the release note, machines and
   ports. "None" is an answer. A skipped line is written as `not set`, so
   nobody mistakes the template's words for a fact.
5. **Confirm the merge method** when the draft says "Confirm it": it was read
   from how the last PRs landed, a habit, not a rule.
6. **The mode is `pilot`.** Always, in a new profile. Do not ask, and do not
   offer `steady`. Only the owner changes that line, later, by their own
   edit, after one ticket has gone the whole way.
7. **Show the whole file, then write on a yes,** as an uncommitted change in
   the project. Do not commit or push it: the owner reads the diff first.

## Decision record

Part of the Profile section. `decisions.md` is the project's append-only
record of why things are as they are.

- **No record** (no `decisions.md` and no folder of records, such as
  `docs/adr`): offer both writes, and make them on one yes, uncommitted.
  Copy `<repo>/templates/decision.md` to `decisions.md`, and add the line
  `decisions.md merge=union` to `.gitattributes`, keeping every line there.
- **`decisions.md` without that line:** offer the line alone.
- **A folder of records** stays as it is. Convert nothing.
- **The profile's `Decision records` line** names the record. In a profile
  that exists, change only that line and the reading rule under it, as the
  template words it, and only when the line is missing, empty, `none` or
  `not set`. Show it first.

## Verification

A builder learns it is wrong from the project's checks, and a command in the
profile is a claim until it has run, so this section runs them.

Take the commands from the profile, or from the draft when there is none.
Read what each one runs before you offer it. Never offer one that deploys,
publishes, migrates or reaches a live service or real data. Ask one yes for
the whole set, and show each command, the install step it needs, and where it
runs: a throwaway checkout of the current commit, so no edit of the owner's
is touched. A separate checkout is not a sandbox: the project's code runs
with the owner's access.

| Check | Passes when |
|---|---|
| One test alone | The one-test-file command runs one existing test, exits 0, and its output shows that a test ran. "No tests found" with exit 0 is a fail |
| A failure shows | With one assertion of that test broken in the throwaway checkout, the same command exits non-zero because of it |
| Static checks | The type check and the lint each run and exit 0. One the project does not have is named. With neither, this fails |
| One full check | The full suite is one command that exits non-zero when any part fails. Read its definition: `;`, `\|\| true` or a pipe can hide a failure |
| Repeatable | The full check, run twice, gives the same result, and asks nobody anything |

- Report how long the one test and the full check took.
- A command the profile calls "none" is a recorded fact, not a pass.
- Remove the throwaway checkout. Never commit or keep the broken assertion.
- The line is `ok` only when all five passed in runs you saw. A fail makes it
  `missing`. A skip leaves it `unknown`.
- While it is not `ok`, recommend two things: stay in `pilot`, and give no
  ticket to a fast-tier builder. This is advice. The Mode line is the
  owner's, also when it already says `steady`.
- Setup fixes no gap. Name each one as a task the owner can give `/factory`.

## Guards

Two guards. Both are settings on the repository, so each needs its own yes.

### The default branch

The line is `ok` only when the branch requires at least one check, for
administrators too: with none required the merge gate is weak, and with
administrators exempt the owner's own token can merge past a red check.

- **Which checks.** The owner names the checks a pull request must pass. Give
  them to the script, one `--require-check <name>` per check. Each name is
  taken whole, so a matrix job with a comma in its name works. Until they are
  named, the script builds no command; it lists what the newest pull request
  ran, as a hint to ask about. Never require a check that runs only after a
  merge, such as a deploy: no PR could pass it.
- **Use the fix in the table, exactly.** For a branch that already has a
  rule, it only adds a check or includes administrators. Never write a call
  of your own that sets the whole protection of such a branch: that call
  replaces every rule on it, including ones the owner set by hand.
- **An unprotected branch** gets one command that creates the rule: the
  named checks, administrators included, and no review approval, since one
  account cannot approve its own PR. Before the yes, say what follows
  (`<repo>/harness/docs/fleet.md`, "Branch protection").
- **Check again right before you run it.** If time has passed since the
  script ran, run it again first: a rule added in between would be replaced
  by the create command.
- **A refused command ends the attempt.** Show the refusal and stop. Do not
  try another call in its place. A rule that covers the branch by a pattern
  may not accept these calls: the owner then changes it in the settings.
- **No command, only steps:** a name that is not plain text is never put in
  a command, because it could change what the command does. The table then
  gives the steps to do by hand.
- **A fix "by hand"** also appears when the rule exists but status checks
  are off. Give the owner the steps; do not look for a command.
- **A ruleset** shows as `unknown`: the script cannot see who may bypass it.
  The owner looks, and tells you.
- **`unknown`, could not be read:** only an administrator can read branch
  protection. The owner asks one.
- Say what the command changes, run it on a yes, then run the script again
  and show the line.

### Tracker labels

A ticket moves through seven states and an open PR through its stages, each a
label: the tables in `skills/tickets/states.md`, "States", and
`skills/tickets/pr-labels.md`, "PR labels". The
profile may rename them in its "Used here" column. Fill that in first, so the
script checks the names this project uses. A cell empty or `not set` means the
default name.

- On a yes, run the create commands from the table. They add labels. Never
  rename or delete a label that is already there.
- When issues are off, tickets are files in `docs/tickets/`, and no label is
  needed.
