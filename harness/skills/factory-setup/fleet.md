# Providers, models, harness settings, automation, run log and test run

Detail for these sections of [SKILL.md](SKILL.md). A script cannot see most
of this: the harness knows it, or only the owner does. Tool names are in
`../dispatch/harness.md`; settings in `<repo>/harness/docs/t3.md`, under
"Settings the factory relies on". Use your harness's column. What to tell
the owner, where this page says so, is in `<repo>/harness/docs/fleet.md`,
"Setup, explained".

## Providers

The merge gate needs a reviewer from another provider than the builder's, so
this section comes before anything is built.

1. **Ask the harness what can run a worker now.** Signed out, disabled or
   reporting an error: not a candidate. The script's "signed in" line is a
   hint, not the answer.
2. **Summarise the candidates as providers** in the first message, as
   [first-message.md](first-message.md) says, each with the tiers it can
   fill. The full list is shown only when the owner asks. Two accounts or
   setups of one provider are one provider. Tiers and model names are placed
   by `../dispatch/heavy-child.md`; write a model name nowhere else.
3. **Put the choice in question 1 of the first message:** which provider
   manages, which builds, which reviews. It is not a batch of its own.
   Recommend the family hint in `heavy-child.md`: builders on one provider,
   reviewers on another. The manager is the session the owner types in.
4. **Warn plainly when no provider other than the builder's can review.**
   Say: every pull request will stop at the last check before merging,
   because that check needs a review by a model from another company, and you would have to waive it in
   writing on each PR. Then give the way out: sign in to a second provider.
   The line is `missing`. Do not soften it, and do not offer the same
   provider as its own reviewer, not even when the owner says "that one for
   all of it". Say that no reviewer can be written yet, and step 7 writes
   `reviewers none`.
5. **Test each recommended provider with one short run.** This is one of
   the defaults in the first message, and it costs one short session each.
   Use the smoke test in `../principles/smoke-test.md` for the builders' and
   reviewers' providers, the reviewer's first, each in its role's mode. The
   manager's needs none: it is this session. A model fails: try the next on
   that provider, then the next
   provider, and report each failure with its error. A provider that asks
   before each command can run checks only while the owner is at the desk:
   say so. Unattended, it can only be a voice that runs nothing
   (`../dispatch/choose-model.md`), which is no second provider for review.
   Every row you show in the first message is marked "not tested yet": no
   check has run then. The checks run after the yes and before `.factory` is
   written. A model whose check fails is left out of the rows and put in
   `leaveOut` ([project.md](project.md)); show the new preview and ask again
   before the write, and the final reply says why. A model whose check could
   not start stays in the rows and is named "not tested yet" in the final
   reply. The line is `ok` only after a run you saw. Setup never edits an existing
   `.factory` (decision #337).
6. **Codex on Linux.** When the script's Codex sandbox line is `missing`,
   every Codex worker fails before its first command. The fix is one AppArmor
   profile and one reload, both as root, so both are the owner's:
   - Print the profile with the command in that line and show it whole. Say
     what it allows and what it costs (`<repo>/harness/docs/fleet.md`,
     "Codex and AppArmor"), and name the
     stricter option there: the system's own `bwrap-userns-restrict` profile.
   - On a yes, the owner saves it as the file its first line of `profile`
     names, in the system's AppArmor folder, and reloads it with
     `sudo apparmor_parser -r <that file>`. You run neither: you have no
     password, and you never ask for one in the conversation.
   - Run the script again. The line must read `ok` before Codex is offered
     as a reviewer.
   - **To remove it**, the owner unloads it first, with
     `sudo apparmor_parser -R <that file>`, then deletes the file. You run
     neither. Then stop offering Codex as a reviewer until the line reads
     `ok`, and say why.
7. **Write the choice on a yes**, to the Families line in the Fleet section
   of the project's profile: `manager <provider>, builders <provider>,
   reviewers <provider>`. Providers, not models. Only the builder's provider
   can run: write `reviewers none`, never its name. Change that one line only.
   `heavy-child.md` reads it before its own hint.

## Models

For the Project files section. `.factory` names the models; no skill does.

1. **Ask the harness what can run now** and every model each provider offers,
   with its reasoning levels (`<repo>/harness/docs/t3.md`, "The models
   report"). Save the answer as the `--report` file. Every row you show or
   propose comes from this run's report: never a model from memory, an older
   run or another project, unless the report names it. The script refuses the
   others.
2. **Do not show the list** the script prints from it. Say to the owner how
   many models can run, how many the report did not name, and that the owner
   can ask for the whole list. It leaves out what cannot run. A "Not complete"
   line: get the missing names before you recommend, or say to the owner, in
   plain words, how many models the app did not name. Never show a harness's
   own provider id in a message.
3. **Recommend** a table for every seat and for the council pool, as
   `<repo>/harness/docs/models.md`, "Ranking what the harness reports", says.
   Give each row one line of reason.
4. **The rows are question 1 of the first message,** not a batch of their
   own. Show each seat's rows and the pool's rows there, in the order they
   may run, each with a default and a highest reasoning level. "Yes" accepts
   a row. Put in `models` and `councils` only rows the owner saw and accepted.
5. **Copy from another project.** When the owner gives the path of another
   project's `.factory`, run
   `node <repo>/harness/scripts/setup.mjs --init --report <file> --from <that path>`.
   Show what it copied and what it did not copy, and why. Ask for a path;
   never search the disk for one. Keep `--from <that path>` on every later
   `--init` command of this run, the `--apply` one included: the copied notes
   come only from that option.
6. Pass on what the script says under the list, such as seats that share a
   model.
7. **Typed again later,** run the script with `--init --report <file>` alone.
   For each row it says cannot run, propose one replacement row with its
   reason.

## Harness settings

Never ask about these. Read "Settings the factory relies on" in
`<repo>/harness/docs/t3.md`. List in the final reply only each row that
applies to this harness and that the harness could not read, under "You can
set these yourself" ([final-reply.md](final-reply.md), "The final reply"),
one line each with its step. Then, for each row:

- **The harness can report it:** read it. Its table line is `ok` when the
  harness has the row's value; else show its step in the reply.
- **It is "by hand":** the owner sets it. Its table line is `unknown` unless
  the harness reported it.
- **Never change a harness setting yourself**, even when a tool could. The
  default permission mode and the fallback model decide what runs unattended
  and on whose subscription. Those are the owner's.
- Read a second machine's settings only when the profile names one, or the
  owner says they have one.

In the full table, replace the script's one Harness line with one line per
setting. A setting the harness did not report is `unknown`.

### An outside agent

Only when the owner says an agent outside the harness should drive it, such
as an always-on dispatcher. The steps, all the owner's, are in
`<repo>/harness/docs/t3.md`, under "Connect an outside agent".

- **Approve it as supervised, or read-only when it only has to look. Never
  full access.** It reads text that strangers write, and the level approved
  is the most any thread it starts can have.
- Say what that costs: a thread it starts stops at each approval until the
  owner answers. Do not offer a looser level to avoid the wait.
- The address of the environment and any pairing code or token stay out of
  the conversation and out of every file, command you run, issue, PR and
  report. The owner copies them straight into the other agent.
- Its line in the final table is `ok` only when the owner names the level
  they approved, and it is not full access.

## Automation

Two templates exist, from the repository's `harness/templates/automation/`
folder, each with its own yes. Neither is offered in the first message beyond
its line under "Not done unless you ask" there. When the owner asks for one,
go on as this section says. The dispatcher is not offered here: it starts
agents from other people's text, and has blanks only the owner can fill.

First read the harness's list of scheduled and webhook tasks for this
project. A task whose prompt is a template's block exists: do not create a
second. The daily triage is then wired: say so. The PR review webhook is
wired only when the script's webhook line also counts one; a task with no
webhook is half wired, and the owner adds the webhook as step 4 says.

**The PR review webhook** (`pr-opened.md`). Without it, a PR opened outside
the skills gets no review until someone starts one.

1. Say what a yes starts, from `<repo>/harness/docs/fleet.md`, "The PR
   review webhook".
2. On a yes, create the webhook task in the harness, with the template's
   block as its prompt and the placeholder its first lines name. Limit it to
   the event of a PR being opened, so an edit or a close starts nothing.
3. The harness returns the task's address. It is a secret: whoever holds it
   can start an agent on this machine. The owner adds the repository's
   webhook with it, not you. Do not repeat it in a command, a file, an
   issue, a PR, a message or your report.
4. Give the owner the steps. In the harness's settings, copy the task's
   address. In the repository's settings, under Webhooks, add one: that
   address as the payload URL, content type JSON, and only the
   "Pull requests" event. Anyone with admin rights on the repository can
   read the address there: say so. A signing secret is the owner's to set,
   on both sides: in that webhook form's Secret field, and on the harness's
   side through its private prompt. You never see it. Wait for them to say
   it is done.
5. Run the script again. The webhook line now counts one. Tell the owner to
   open the next PR while they watch, and to approve the task's recurring
   prompts once: a mode that asks before acting stalls with nobody there.

**To remove the PR review webhook**, the owner does both, in this order, so
no event reaches a task that is gone:

1. In the repository's settings, under Webhooks, delete the webhook whose
   payload URL is the task's address.
2. In the harness's list of scheduled and webhook tasks, delete the task.

Run the script again: the webhook line no longer counts it.

**Daily triage** (`daily-triage.md`). Ask for the time of day. On a yes,
create a task for weekday mornings at that time, with the template's block as
its prompt. Report when it next runs.

If the script says a webhook already fires on pull requests and the
harness's list has no matching task, stop and show both facts. Something else
owns that webhook. Do not add a second.

## Run log

The script's line names the file a run row goes to and whether one could be
written there. It writes none. Line `ok`: ask nothing.

- **`missing`:** show the fix. Making a folder writable is the owner's act.
- **The owner wants another file:** the factory reads the path from the
  `AGENT_RUNLOG` environment variable. Give the line for their shell profile
  and let them add it: a profile file is theirs, and a variable set only in
  this session sends the next session's rows somewhere else.
- **The log is on another path than they expected:** say so plainly. Rows in
  two files cannot be summed.

## Test run

One tiny task, taken the whole way to a PR at the merge gate, and not merged:
the only check that every part works together.

- The test run checks that every part works together, from a fresh session
  on the default branch. It needs setup's files on that branch, so offer it
  only when no required line is `missing` (else it fails on that line and
  teaches nothing) and those files are merged ([final-reply.md](final-reply.md),
  "Land the files, then test"). In a worktree, that is after the setup PR is
  merged and `/factory-setup` is typed again.
- Ask: "Start one test run now? It opens one small pull request, has a model
  from another company review it, and stops before merging. It costs one
  build and one review."
- Its prompt is the command in the script's Test run line, word for word. It
  tells the manager what the test is for, to skip no step for being small,
  and to stop when the notes file is missing.
- **On a yes,** start it as a session of its own, with its own checkout,
  where the harness can, and put its link under the reply. Otherwise give
  the prompt for the owner to type in a fresh session. Never run the factory
  in setup's own session: the layer rule forbids a procedure loading the
  manager, and a shared context would not test a cold start.
- The line turns `ok` only from the check: after the test, the owner types
  `/factory-setup` again, or runs `node <repo>/harness/scripts/setup-test.mjs`.
  It reads the test PR, the run log and the default branch, and reports each
  part as ok or missing. A manager's report that the PR is "at the gate" is a
  claim, not the check.
- The PR is a test: the owner closes it without merging.
