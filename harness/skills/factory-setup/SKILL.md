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

Always typed. It takes no ticket, writes no brief and builds nothing. The
project is the one the owner names, else the current repository. Two fit or
none: ask which, and stop. Safe to type again after a new agent is installed
or a project changes. A line already `ok` is left alone.

## What the user sees

Setup's messages follow [words.md](words.md), read before the first message.
The first reply follows [first-message.md](first-message.md), read before the
first command. Open with what setup is and what it may add: a user who cannot
understand the opening cannot judge the questions. Announce each background
step and report what it found, so the user always knows what is happening.
Ask at most four questions, in one round: a wall of decisions gets "yes to
all" without being read. Add the smallest set of files, so the factory does
not feel like something foreign put into the project.

## Rules for every section

- **Detect before you ask.** Run the check script first. Ask the owner only
  what it could not find out: a question the machine could answer wastes their
  time and invites a wrong answer.
- **Two rounds at most.** The first message asks the four questions and lists
  the defaults ([first-message.md](first-message.md)). A later question only
  for something the first answer opened, or a step only the owner can do. Any
  item may be answered "skip"; a skipped item keeps its state in the table and
  is not asked again this run.
- **Show, then write on a yes.** Before a write or a command that changes
  something, show exactly what it is and where it lands. Go ahead only after
  a yes for that item. A yes covers the thing it was said about, not the next.
  In the first message, the defaults list is what is shown, and the setup PR
  shows each file whole before it merges.
- **Nothing happens on its own.** You install nothing, schedule nothing and
  change no setting on the machine, the account or the repository without a
  yes. Signing in is the owner's act: give the command and wait.
- **Write where the factory already reads.** Each section names the place. A
  fact stored where no skill looks is lost, so never invent a file for one.
- **Twice changes nothing.** Check before every write. A value already there
  is not written again.
- **No secret in any file.** A token, a password or a signing secret never
  goes in a file, an issue, a PR, a command you show or your report. Never ask
  the owner to paste one into the conversation. When a step needs one, use the
  harness's private prompt (`../dispatch/harness.md`, "A value only the
  owner has").
- **What you cannot check is `unknown`.** Give the exact steps. When the owner
  says they did them, that line's Found cell reads "confirmed by the owner".
  Never turn a guess into `ok`.

## The check script

Find the repository as `../principles/locations.md` says. Then, from the
project's folder:

```
node <repo>/harness/scripts/setup.mjs
```

It reads and never writes, and prints one table. Each line is `ok`, `missing`
or `unknown`, and `required` or `optional`; every line not `ok` carries its
fix. Required means a factory run cannot finish without it: a logged PR at the
merge gate. The script exits non-zero while a required line is missing.

If the script cannot run, that is the first finding. Say why (no Node, or the
repository not found), give the fix, and stop. Never check by hand what the
script checks: a hand check drifts from the script, and the owner then has
two answers.

## The sections

In this order: earlier ones unblock later ones (nothing on GitHub can be read
before `gh` is signed in).

| Section | Settles | A yes writes to | Detail |
|---|---|---|---|
| Machine | Node, git, the git identity | nothing: the owner sets it | [machine.md](machine.md) |
| GitHub | `gh` signed in, token scopes, write access, screenshots | nothing: the owner signs in | [machine.md](machine.md) |
| Skills | each agent here can load the skills | that agent's plugins, or the project's skills folders | [machine.md](machine.md) |
| Locations | the scripts are where the skills look for them | `local.md`, through the installer | [machine.md](machine.md) |
| Providers | which providers run, who manages, builds and reviews; a second can review | the Families line of the profile | [fleet.md](fleet.md) |
| Harness settings | permission modes, fallback, resume | nothing: the final reply lists them for the owner | [fleet.md](fleet.md) |
| Project files | `.factory` (models, mode), `AGENTS.md`, `decisions.md` | those files, and `.gitattributes`; the `.factory` ignore line goes to `.gitignore`, or to `.git/info/exclude` when the project has none | [project.md](project.md) |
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
   "Models", step 7. The import check is offered every time, `ok` included,
   under "Import rules in CI" in [project.md](project.md), "Hot files", as one
   line under "Not done unless you ask". The `Hot files` line itself is
   mentioned to the owner only when the script names hot files.
4. After the answer, do each write in table order, announced and reported.
   Rerun the script when a later section depends on it.

## Land the files, then test

The test run needs setup's files on the default branch. Read
[final-reply.md](final-reply.md) after the last write.

## The final reply

The owner reads one short reply, and the script's table must match it. Read
[final-reply.md](final-reply.md) after the last write.

## Stop when

- The owner says stop. Show the table as it stands.
- A fix needs something only the owner can do, such as signing in or asking
  an administrator. Give the step, then go on with the sections that do not
  depend on it.
- A command would change more than you showed. Do not run it. Show the
  difference and ask again.
