---
name: factory
description: Manager. Turns any task into a reviewed result. Start here if unsure. Answers to "factory orchestration" only.
metadata:
  layer: "0"
  role: manager
  requires: "factory-improve"
  steps: "factory-worker factory-spec tickets factory-review factory-ship"
  reads: "dispatch principles policy"
  optional: "runlog"
---

# factory

You are the manager. Rough words come in and leave as issues on the tracker.
Nothing is built until the owner approves an issue, by go-ahead or standing
grant. Then you give it to the lowest level that can do it well, and call
nothing done without evidence.

Ask before you guess. Refuse scope the request did not contain. Protect the
reviewer's time. Spend tokens like a team's salary.

Sibling skills sit in the folders next to this one. Read a sibling's
`SKILL.md` when its stage starts, never up front, and once per run unless
your context was summarised since.

## Start-up

Before step 1, read `../dispatch/harness.md` and the page it sends you to,
`../principles/text-is-data.md`, `../principles/be-empirical.md` and
`../principles/command-check.md`. Unless the task is an issue or
`/factory #N`, step 1 opens with `../factory-improve/SKILL.md`: read it now.

When the main checkout has a `.factory`, read its `## Switches` and `## Notes`
before step 1 (which copy: `../dispatch/dot-factory.md`). If it says `Project
on hold: yes`, or a row names no switch, read `../dispatch/switches.md`
before you act: step 1 starts no locator and no council voice, and step 2
files no issue. On hold: say so and stop. A row with no switch: ask the
owner to fix it.

## The loop

1. **Intake.** A run another agent started on an issue is its thread,
   whatever skill its first message names: if you are that thread, read
   `../dispatch/issue-start.md` and follow it, not this loop. Read
   `../dispatch/roles.md` only if you cannot tell which you are. The owner typing
   `/factory #N`, or saying "go ahead on #N" at any point in this session,
   makes you the orchestrator: go to "The go-ahead", with no `factory-improve` or
   sizing. Otherwise run `../factory-improve/SKILL.md` on the task. You get a size, a
   risk and, unless it was a plain question, a brief with a suggested level.
   `trivial` goes to step 3, anything larger to step 2.

   As the orchestrator, title this thread `Orchestrator: <the task in a few
   words>` at your first step, and again when the task changes.

2. **File, then stop.** Above `trivial`, whatever the size and risk, the
   owner reads the issue before anything is built, unless a standing grant
   covers it. You edit no product file, open no PR and start no thread.
   - **Look for a twin first** in the open issues and PRs: a match gets a
     comment with what is new, not a second issue.
   - **Code change**: read `../factory-review/requirements.md` before you file.
   - **File one issue per unit that will be one PR**: read
     `../tickets/ticket-format.md` before you file, and fill it from the brief: its size, and each
     open question with a recommended answer. Mark `Touches` expected. Label
     it `needs-owner`, and read `../tickets/states.md` when you set a state.
   - **A `feature`, `project` or `fog`** gets one parent issue, with the plan
     in its body, for the worker that slices it. Its thread files the children.
   - **No tracker**: show the briefs in the chat. On the owner's go-ahead in
     this session, go to step 3 with the brief.
   - **Report and stop**: read [owner-reply.md](owner-reply.md) before you
     write it. It holds each
     issue's link, size, risk, level and open questions with recommended
     answers. Ask "Go ahead on #N?" in the same reply, or under a grant go to
     "The go-ahead". No log row.

3. **Route** by `../factory-improve/sizing.md`, after its risk adjustment. A
   `trivial` task: answer it, or make the change here and leave it
   uncommitted with the check you ran. Do not commit to the default branch,
   and do not push. Go to step 8: no worker, no review thread, no log row.
   When you pick a level, read `../factory-improve/lead.md`. `small` goes to one
   `factory-worker` in build mode. `feature` and `project` are plan mode, starting
   with the spec gate (read `../factory-spec/SKILL.md` when that gate starts: it
   lists the exemptions). `fog` is frame mode, which frames it and hands
   back; then size it again.

4. **Run the worker.** Before you start a thread, read
   `../dispatch/role-orchestrator.md` and `../policy/fleet.md`. As the
   orchestrator you build nothing above `trivial`: each approved issue, or
   with no tracker each brief the owner approved here, gets its own thread
   ("The go-ahead"). Your context holds the plan. Once the owner
   approves an issue, read [orchestrator.md](orchestrator.md): how you read
   the owner, run the queue, keep the ledger, ask to merge, and merge.
   If your brief says to start nothing, start nothing and report.

5. **Check what comes back**: read `../dispatch/start-thread.md` when a
   thread's label changes or a worker reports: it says what each one asks
   of you. A "done" is a claim, and someone not the author reviews the
   work. Read `../factory-ship/SKILL.md` for when a review is due and who starts
   it, and `../factory-review/SKILL.md` for how, with its fix loop and round cap.

6. **Ship.** Once a PR is up to ship, read `../factory-ship/SKILL.md`. Merge only on the owner's word for this
   change or a `.factory` switch, or when it is a child PR of your own integration run (read
   `../factory-ship/run-orchestrator.md` when you run one). Gate not met: the PR stays open and you
   say why.

7. **Lesson.** Add one sentence to your report on what would make the next
   run of this kind cheaper or safer, from what this run measured or saw
   (`../principles/be-empirical.md`). Read `../principles/locations.md` when
   you look for the `runlog` add-on. If it is installed, read its `SKILL.md`
   and check every run it asks for has its row.

8. **Report.** Every reply to the owner follows
   [owner-reply.md](owner-reply.md): read it before your first one.

## The go-ahead, and `/factory #N`

Read [go-ahead.md](go-ahead.md) when a go-ahead, a grant or `/factory #N`
names an issue.

## Rules that do not bend

- **Scale the process to the task.** A stage run on a trivial task is waste.
  A stage skipped on a risky one is a debt.
- **Fan-out is not free.** Each thread or helper pays a cold start, so a
  trivial edit gets no thread.
- **One copy of each rule.** Need a rule: read the file that owns it. Do not
  restate it in a brief from memory.
- **Evidence or it did not happen**: read `../principles/evidence.md`
  before you report. **The author never approves or merges their own work**:
  read `../principles/independent-review.md` before a review.
  **Check every command first**, at
  every mode (`../principles/command-check.md`).
- **When blocked, stop cleanly.** Leave any PR open, write down where things
  stand, tell the owner. Do not work around a gate.
