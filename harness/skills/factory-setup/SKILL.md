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

## Rules for every section

- **Detect before you ask.** Run the check script first. Ask the owner only
  what it could not find out: a question the machine could answer wastes
  their time and invites a wrong answer.
- **One batch per section.** All of a section's questions in one message. Any
  may be answered "skip". A skipped item keeps its state in the table and is
  not asked again this run.
- **Show, then write on a yes.** Before a write or a command that changes
  something, show exactly what it is and where it lands. Go ahead only after
  a yes for that item. A yes covers the thing it was said about, not the next.
- **Nothing happens on its own.** You install nothing, schedule nothing and
  change no setting on the machine, the account or the repository without a
  yes. Signing in is the owner's act: give the command and wait.
- **Write where the factory already reads.** Each section names the place. A
  fact stored where no skill looks is lost, so never invent a file for one.
- **Twice changes nothing.** Check before every write. A value already there
  is not written again.
- **No secret in any file.** A token, a password or a signing secret never
  goes in a file, an issue, a PR, a command you show or your report. Never
  ask the owner to paste one into the conversation. When a step needs one,
  use the harness's private prompt (`../dispatch/harness.md`, "A value only
  the owner has").
- **What you cannot check is `unknown`.** Give the exact steps. When the
  owner says they did them, that line's Found cell reads "confirmed by the
  owner". Never turn a guess into `ok`.

## The check script

Find the repository as `../principles/locations.md` says. Then, from the
project's folder:

```
node <repo>/harness/scripts/setup.mjs
```

It reads and never writes, and prints one table. Each line is `ok`,
`missing` or `unknown`, and `required` or `optional`; every line not `ok`
carries its fix. Required means a factory run cannot finish without it: a
logged PR at the merge gate. The script exits non-zero while a required line
is missing.

If the script cannot run, that is the first finding. Say why (no Node, or the
repository not found), give the fix, and stop. Never check by hand what the
script checks: a hand check drifts from the script, and the owner then has
two answers.

## The sections

In this order: earlier ones unblock later ones (nothing on GitHub can be
read before `gh` is signed in).

| Section | Settles | A yes writes to | Detail |
|---|---|---|---|
| Machine | Node, git, the git identity | nothing: the owner sets the identity | [machine.md](machine.md) |
| GitHub | `gh` signed in, its token scopes, write access to the repository, whether screenshots can be attached | nothing: the owner signs in | [machine.md](machine.md) |
| Skills | each agent on this machine can load the skills | that agent's plugins, or the project's skills folders | [machine.md](machine.md) |
| Locations | the scripts are where the skills look for them; the owner's name for chat | `local.md`, through the installer | [machine.md](machine.md) |
| Providers | which providers can run, who manages, builds and reviews, and that a second provider can review | the Families line of the profile | [fleet.md](fleet.md) |
| Harness settings | the settings a run relies on: permission modes, fallback, resume | nothing: the owner sets them | [fleet.md](fleet.md) |
| Project files | `.factory` with the owner's models and mode, `AGENTS.md`, `decisions.md` | those files, `.gitignore` and `.gitattributes`, in the project | [project.md](project.md) |
| Context | unused tools and skills are off in this project, and each seat has its definition file | the provider's settings and agent files in the project, and `docs/agents/context-trim.json` | [project.md](project.md) |
| Profile | `docs/agents/factory.md` exists and has a mode | that file, in the project | [project.md](project.md) |
| Verification | the project's checks fail on a wrong change, with nobody there | nothing: gaps are reported | [project.md](project.md) |
| Guards | the default branch is protected, the tracker labels exist | the repository's settings | [project.md](project.md) |
| Automation | the PR review webhook and the daily triage | the harness's tasks, and one webhook on the repository | [fleet.md](fleet.md) |
| Run log | where a run row goes, and that one can be written | nothing: the owner sets the path | [fleet.md](fleet.md) |
| Test run | one tiny task taken to a PR at the gate, not merged | nothing: it is a run of its own | [fleet.md](fleet.md) |

For each section:

1. Read its lines in the table. Every line `ok`: say so in one line and move
   on, without reading its detail file. Locations has one question the script
   does not ask: with a `local.md` next to this skill and no `owner:` line in
   it, read [machine.md](machine.md), "The owner's name". Project files has one
   too: with a `.factory` there, read [fleet.md](fleet.md), "Models", step 6.
   Its `Hot files` line has one more, every time, `ok` included: make the
   offer under "Import rules in CI" in [project.md](project.md), "Hot files".
2. Otherwise read that section's part of the detail file: what to ask, what a
   yes allows, and what must stay the owner's act.
3. Ask the section's questions in one batch, each with the answer you
   detected or recommend, worded so "yes" accepts it.
4. Show each write. Do the ones that got a yes. Run the script again when a
   later section depends on the result.

## The table at the end

After the last write, run the script once more with the same options and
show its table whole, as printed. Never retype it from memory: a line you
typed is a claim, not a check.

Change a line only for something the script cannot see, and only to what the
harness reported, the owner confirmed or a run you saw showed, in this run.
Say which in its Found cell. Where the script printed one line for a group it
cannot see, replace it with one line per item, as [fleet.md](fleet.md) says.

Under the table, in this order, under `../principles/terse-output.md`:

1. What you wrote or ran, and where, one line each.
2. What the owner skipped.
3. Whether the factory is ready. While a required line is missing it is not:
   say which line, and do not soften it.
4. The next thing to type. After an install, a restart of the agent
   session: a running session does not see new skills.

## Stop when

- The owner says stop. Show the table as it stands.
- A fix needs something only the owner can do, such as signing in or asking
  an administrator. Give the step, then go on with the sections that do not
  depend on it.
- A command would change more than you showed. Do not run it. Show the
  difference and ask again.
