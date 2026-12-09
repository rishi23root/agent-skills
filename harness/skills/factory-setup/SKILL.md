---
name: factory-setup
description: First-run check that a machine and project are ready for the factory.
disable-model-invocation: true
metadata:
  layer: "2"
  role: first-run
  requires: ""
  reads: "principles dispatch"
---

# factory-setup

Setup runs once on a new machine and once in each new project. It leaves both
ready for `/factory` end to end, or says exactly what is still in the way. You
check, ask and show, and write only what the owner agreed to.

## Typed by the owner, with no ticket

Always typed. It takes no ticket, writes no brief, builds nothing. The
project is the one the owner names, else the current repository. Two fit or
none: ask which, and stop. Safe to type again after an install or a project change. A line already `ok` is left alone.

## What the user sees

Setup's messages follow [words.md](words.md), read before the first message.
The first reply follows [first-message.md](first-message.md), read before the
first command. Each rule has its reason. The user must
understand setup from its opening alone, or cannot judge its questions. Each
background step is announced and reported, so the user is never left in the dark.
At most four questions, in one round, because a wall of decisions gets "yes to
all" unread. The smallest set of files, so the factory does not feel foreign.

## Rules for every section

- **Detect before you ask.** Run the check script first. Ask only what it
  could not find out: a question the machine could answer wastes the owner's
  time and invites a wrong answer.
- **Two rounds at most.** The first message asks the four questions and lists
  the defaults ([first-message.md](first-message.md)). A later question only
  for what the first answer opened, or a step only the owner can do. Any
  item may be answered "skip"; a skipped item keeps its state and is not asked
  again this run.
- **Show, then write on a yes.** Show exactly what a write or a changing
  command does and where it lands. Go ahead only after a yes for that item;
  a yes covers only what it names.
- **Nothing happens on its own.** You install, schedule and change no setting
  on the machine, the account or the repository without a yes. Signing in is
  the owner's act: give the command and wait.
- **Write where the factory already reads.** A fact stored where no skill
  looks is lost, so never invent a file for one.
- **Twice changes nothing.** Check before every write; a value already there
  is not written again.
- **No secret in any file.** A token, a password or a signing secret never
  goes in a file, a PR, a command you show or your report. Never ask the owner
  to paste one: use the harness's private prompt (`../dispatch/harness.md`, "A
  value only the owner has").
- **What you cannot check is `unknown`.** Give the exact steps. When the owner
  says they did them, the Found cell reads "confirmed by the owner". Never
  turn a guess into `ok`.

## The check script

Find the repository (`../principles/locations.md`), then, from the project's
folder:

```
node <repo>/harness/scripts/setup.mjs
```

It reads and never writes, and prints one table: each line `ok`, `missing` or
`unknown`, `required` or `optional`, and each line not `ok` with its fix. Required means a factory run cannot finish without it: a logged PR at the
merge gate. The script exits non-zero while a required line is missing.

If the script cannot run, say why (no Node, or no repository), give the fix,
and stop. Never check by hand what the script checks: the owner would get two answers.

## The sections

In this order: each section unblocks the next (GitHub needs `gh` signed in
first).

| Section | Settles | A yes writes to | Detail |
|---|---|---|---|
| Machine | Node, git, the git identity | nothing: the owner sets it | [machine.md](machine.md) |
| GitHub | `gh` signed in, token scopes, write access, screenshots | nothing: the owner signs in | [machine.md](machine.md) |
| Skills | each agent here can load the skills | that agent's plugins, or the project's skills folders | [machine.md](machine.md) |
| Locations | the scripts are where the skills look for them | `local.md`, through the installer | [machine.md](machine.md) |
| Providers | which providers run, who manages, builds and reviews; a second can review | the Families line of the profile | [fleet.md](fleet.md) |
| Harness settings | permission modes, fallback, resume | nothing: the final reply lists them for the owner | [fleet.md](fleet.md) |
| Project files | `.factory` (models, mode), `AGENTS.md`, `decisions.md` | those files, `.gitignore`, `.gitattributes` | [project.md](project.md) |
| Context | unused tools are off here; each seat has its definition file | provider settings, agent files, `docs/agents/context-trim.json` | [project.md](project.md) |
| Profile | `docs/agents/factory.md` exists and has a mode | that file | [project.md](project.md) |
| Verification | the project's checks fail on a wrong change, unattended | nothing: gaps are reported | [project.md](project.md) |
| Guards | the default branch is protected, the tracker labels exist | the repository's settings | [project.md](project.md) |
| Automation | the PR review webhook, the daily triage | the harness's tasks, one webhook | [fleet.md](fleet.md) |
| Run log | where a run row goes, and that one can be written | nothing: the owner sets the path | [fleet.md](fleet.md) |
| Test run | one tiny task taken to a PR at the gate | nothing: a run of its own | [fleet.md](fleet.md) |

For each section:

1. Run the check script once, announced ([first-message.md](first-message.md)).
2. For each section whose lines are all `ok`, say nothing more about it.
3. For the others, read its part of the detail file. Put what it would ask
   into the first message: a decision among the four questions, the rest among
   the defaults. A `.factory` already there: read [fleet.md](fleet.md),
   "Models", step 6. The `Hot files` line gets its offer every time, `ok`
   included, under "Import rules in CI" in [project.md](project.md), "Hot
   files", as one line under "Not done unless you ask".
4. After the answer, do each write in table order, announced and reported.
   Rerun the script when a later section depends on it.

## Land the files, then test

The test run starts from a fresh checkout of the default branch, so it sees only merged files. Uncommitted files here would make the test prove nothing.

- In a worktree (its folder differs from `git rev-parse --path-format=absolute --git-common-dir` without its last `/.git`), do this after the writes. List the files setup wrote or changed (`git status --porcelain`; git ignores `.factory`). Commit exactly those on the worktree branch, with the Machine section's identity or the `GIT_AUTHOR_*` and `GIT_COMMITTER_*` variables. Push the branch and open one pull request into the default branch, titled "Add factory setup files", its body naming each file and its purpose. The owner's first answer covers this.
- In the main checkout, commit nothing. Name the uncommitted files, and say the test run needs them on the default branch first.

## The final reply

After the last write, run the script once more and show its table whole, as
printed. Never retype it: a line you typed is a claim, not a check.

Change a line only for something the script cannot see, and only to what the
harness reported, the owner confirmed or a run you saw showed, in this run.
Say which in its Found cell. Split a group line as [fleet.md](fleet.md) says.

The reply goes in this order, in the words of [words.md](words.md), under
`../principles/terse-output.md`:

1. **Ready:** one to three lines: what is ready, what you wrote or ran.
2. **Not ready, and why it matters:** only what blocks the factory or what the
   owner chose to do, with each item they skipped and its state. While a
   required line is missing, the factory is not ready: say which, and do not
   soften it. Optional lines the owner cannot act on stay in the full table.
3. **You can set these yourself:** each harness setting from [fleet.md](fleet.md),
   one line each, with its step. Never ask about them.
4. **Next:** exactly one step. In a worktree with a setup pull request open:
   "Merge <the PR's link>. Then type `/factory-setup` again: it checks the
   files are in place and gives you the test run." With nothing to land and
   no test run yet: the test run prompt ([fleet.md](fleet.md), "Test run").
   After an install, a restart of the agent session comes first.
5. **Full check:** under this heading, the script's table whole, inside
   `<details>` where the chat shows it folded, else after the heading.

Under it nothing else.

## Stop when

- The owner says stop. Show the table as it stands.
- A fix needs something only the owner can do, such as signing in or asking
  an administrator. Give the step, then go on with the sections that do not
  depend on it.
- A command would change more than you showed. Do not run it. Show the
  difference and ask again.
