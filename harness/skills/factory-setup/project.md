# Project files, context trim, profile, verification and guards

Detail for the Project files, Context, Profile, Verification and Guards
sections of [SKILL.md](SKILL.md).

## Project files

What `/factory` needs in the project: `.factory` (the owner's models and
switches), a very small `AGENTS.md`, and `decisions.md`. One script writes all
of them, so do not write any by hand.

```
node <repo>/harness/scripts/setup.mjs --init --report <file> --choices <file> [--from <file>]
```

It prints each file whole and writes nothing. The same command with `--apply`
writes them. It creates only what is absent, and never overwrites a file. Keep
the two input files in a temporary folder, never in the project. Keep `--from`
on the preview and on `--apply` when the owner named another project's `.factory`.

1. **Models.** Read [fleet.md](fleet.md), "Models". It gives you `--report`
   and the `models` and `councils` rows.
2. **Mode, question 2 of the first message.** Name the setting "how much runs
   without asking" ([words.md](words.md)). Show the four modes one line each,
   in the words of [first-message.md](first-message.md), "Four questions",
   item 2: they say what runs and merges without asking. The "For" column of
   "Modes" below helps you choose. Say which one you recommend,
   with one line of reason. Recommend one that fits what the project is, from
   what the repository shows; with no clear fit, recommend `Ask at every
   stage`. Do not list the switches: no question here asks about them. The
   session settings for each mode (`<repo>/harness/docs/t3.md`, "Session
   settings per mode") change nothing here: list them under "You can set
   these yourself" in the final reply, one line each, as steps the owner
   takes.
3. **"Go with the flow"** means the recommended mode exactly: put its name in
   `mode` and no `switches`. Otherwise the owner picks a mode, then may change
   single switches: put only those in `switches`.
4. **Defaults and facts.** `.factory` stays on this machine (`commit: false`)
   by default; that is one of the defaults. `AGENTS.md` and `decisions.md` are
   written only when the owner asked for them; otherwise put both in `skip`.
   When the owner asked for `AGENTS.md`, fill its three facts from what you
   already have, and ask nothing more: what the project is (the README), the
   command that checks a change (the notes file's check command), and what an
   agent must never touch (the answer to question 3).
5. **Write the choices file.** Leave out any key with no answer.

   ```json
   {
     "models": [{ "seat": "junior", "provider": "", "model": "", "default": "", "highest": "" }],
     "councils": [{ "provider": "", "model": "", "default": "", "highest": "" }],
     "mode": "Review",
     "switches": { "Threads at most": "4" },
     "commit": false,
     "agents": { "project": "", "check": "", "never": "" },
     "skip": ["AGENTS.md"],
     "leaveOut": [{ "provider": "", "model": "" }]
   }
   ```

   A model with no reasoning levels has no `default` and no `highest`. `skip`
   names a file the owner said no to. `leaveOut` names each model whose
   quick check failed, so no row copied with `--from` brings it back.
6. **Show the files in the defaults list.** "Show" here means the defaults
   list of the first message: each file, where it lands and what it holds,
   one line each. `.factory` also gets its folded preview there
   ([first-message.md](first-message.md)). The whole text of each file is in
   the setup PR, which the owner reads before it merges. On a yes, run the
   same command with `--apply`, with both input files unchanged. A change
   after the yes means a new preview and a new yes.
7. **Commit nothing in this section.** [final-reply.md](final-reply.md),
   "Land the files, then test", commits the repository files at the end.
   `.factory` is never committed unless the owner asked.

- **An existing `AGENTS.md`:** write nothing to it. Read it, and say which of
  the three facts it does not state. With no layout rules in it, show the
  "Layout" section of `<repo>/templates/agents.md` for the owner to paste.
- **An existing `.factory`:** the script lists what is missing and each row
  that cannot run now. Propose a replacement for each, as fleet.md says. The
  owner edits the file.
- **A folder of records** (`docs/adr`, `docs/decisions`) stays as it is.
  Convert nothing.

## Modes

A mode only fills in switch values. `.factory` holds the values, never the
mode's name. The rules no switch removes hold in every mode. The script reads
this table.

| Mode | For | File issues | Start work | Owner questions | Merge into an integration branch | Review | Merge into a protected branch |
|---|---|---|---|---|---|---|---|
| Ask at every stage | client or production work | `draft` | `ask` | `ask` | `ask` | `full` | `ask` |
| Review | a product the owner ships: agents work, the owner reviews the result | `draft` | `auto` | `ask` | `auto` | `full` | `ask` |
| Partly automated | a personal project | `ready` | `auto` | `decide` | `auto` | `diff` | `small` |
| Fully automated | a prototype or throwaway work | `ready` | `auto` | `decide` | `auto` | `diff` | `all` |

## Context trim

This section is offered only as one line under "Not done unless you ask" in
the first message. When the owner asks for it, go on as below.

Every session reads each tool's and skill's description before its first
step. One page per provider, `<repo>/harness/docs/context-<name>.md`, lists
what a project can turn off, or says there is no known way.

1. **Measure first,** on a yes: it runs one tiny prompt per provider.

   ```
   node <repo>/harness/scripts/context.mjs
   node <repo>/harness/scripts/context.mjs --provider claude --agent junior
   node <repo>/harness/scripts/context.mjs --provider claude --agent review-voice
   ```

   The last two measure each seat's first turn against its budget, from its
   definition file in `.claude/agents/`; skip one whose file is not there yet.
   With no file, that seat starts as a plain subagent: compare its record's
   first turn, from `usage.mjs`, with the `subagent` row of
   `<repo>/skills/policy/budgets.md`, "First turn".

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
6. **Measure again** with the same commands as step 1. Put both numbers in
   your report, per provider, and per seat too. A row `over` its budget: say
   so, and run `context.mjs --provider <name> --attribute` on a yes to find
   the item.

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
4. **Ask only what the first message asks.** Two answers may fill lines: the
   paths agents must never touch (question 3), and the merge method (question
   4, when the draft says "Confirm it"). "None" is an answer. Every other line
   still holding the template's own words is written as `not set`, so nobody
   mistakes the template's words for a fact. The defaults list gives the
   number of lines that stay open, so the owner knows how many to fill later.
5. **Confirm the merge method** when the draft says "Confirm it": it was read
   from how the last PRs landed, a habit, not a rule. Question 4 of the first
   message asks it.
6. **The mode is `pilot`.** Always, in a new profile. Do not ask, and do not
   offer `steady`. Tell the user in [words.md](words.md)'s words, not as a
   mode name. Only the owner changes that line, later, by their own edit,
   after one ticket has gone the whole way.
7. **Write the profile on the first answer's yes,** as part of the files the
   setup PR lands ([final-reply.md](final-reply.md), "Land the files, then
   test"). Show it in the defaults list, and in whole in the PR, which the
   owner reads before it merges. Do not commit or push it in this section.

## Hot files

A hot file is one that most changes edit, so threads that run at once meet
there. The check script reads them from the git history and prints one line
each, with the usual fix.

- **Report and propose.** When the script names hot files, show each line,
  then open the file and say whether the fix suits it: the script guesses
  from the name. Mention the hot files line only when it names some.
- **Change no code.** Each fix the owner wants is a task they can give
  `/factory`.
- **Import rules in CI.** Where the project's language has a tool that fails a
  check on a wrong import (such as `dependency-cruiser` for JavaScript,
  `import-linter` for Python, `depguard` for Go), offer it as one line under
  "Not done unless you ask" in the first message. Name the rules it would
  hold: imports go through a group's entry file, and only to a layer below.
  On a yes, that too is a task for `/factory`. Setup adds no tool.

## Decision record

Part of the Profile section. `decisions.md` is the project's append-only
record of why things are as they are. "Project files" above creates it, with
its `decisions.md merge=union` line in `.gitattributes`.

- **The profile's `Decision records` line** names the record. In a profile
  that exists, change only that line and the reading rule under it, as the
  template words it, and only when the line is missing, empty, `none` or
  `not set`. Show it first.

## Verification

A builder learns it is wrong from the project's checks, and a command in the
profile is a claim until it has run, so this section runs them.

Take the commands from the profile, or from the draft when there is none.
Read what each one runs before you offer it. Never offer one that deploys,
publishes, migrates or reaches a live service or real data. The yes for the
whole set is one of the defaults of the first message. Name each command, the
install step it needs, and say that it runs in a throwaway checkout of the
current commit, so no edit of the owner's is touched. A separate checkout is not a sandbox: the project's code runs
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
Creating the missing labels is one of the defaults of the first message: it
only adds. Protecting the default branch is not. It is one line under "Not
done unless you ask", and it names as the checks it would require the ones
that recent pull requests ran (the check script's "Checks that run on pull
requests" line). When the owner asks for it, go on as this section says.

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

A ticket and its open PR each show their state as one label, `blocked` and
`paused` among them: the tables in `skills/tickets/states.md`, "States", and
`skills/tickets/pr-labels.md`, "PR labels". The
profile may rename them in its "Used here" column. Fill that in first, so the
script checks the names this project uses. A cell empty or `not set` means the
default name.

- On the first message's yes, run the create commands from the table. They
  add labels. Never
  rename or delete a label that is already there.
- When issues are off, tickets are files in `docs/tickets/`, and no label is
  needed.
