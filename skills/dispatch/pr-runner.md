# The PR runner

**Owns:** PR runner brief; PR runner return

A PR runner is a fresh subagent at the `junior` seat. The PR's owner, the issue
thread, starts it once the build is done. It opens the PR, starts the review
voices the owner picked, waits for them, and brings back a short result. Every
reply of a thread pays for its whole context again, and the PR and review
phase took 59% of a measured builder's tokens at 150K to 190K of context
(decision #363). The runner does those replies in a small context.

The runner carries no decision. Judgement stays with the owner: which voices,
each finding's outcome, every fix, and the report.

## When to start one

Start one when all of these hold:

- The build is committed, the lead's checks of the whole passed
  (`../ship/run.md` says who checks what), the docs pass and the decision
  record are settled, and the branch is caught up with its base
  (`../ship/catch-up.md`).
- Your context is over 60,000 tokens. Under it, the runner's start and return
  cost about what it saves: open the PR and start the review in place, as
  `../ship/SKILL.md` says. Take the size from your harness's meter, else
  your best count.
- Your harness can start a subagent. A `trivial` change has no PR, so it
  needs no runner.

One runner at a time. It counts as one helper in flight, and its voices as
your thread's review (`../policy/fleet.md`). While it runs, you edit, commit
and push nothing on the branch. You wait for it as your harness waits for a
subagent: the call returns when it ends, and you make no reply in between.
The orchestrator still waits on the issue's label (decision #336).

## Before you start it

1. Pick the review rows and the voices, as `../review/SKILL.md` and
   `../review/council.md` say: read them before you write the brief. Write
   the `Voices:` line, and for each voice its provider, model and reasoning.
   Each review voice is from another provider than yours.
2. Write the three parts every review brief opens with: read
   `../review/level.md` before you write them: it says what every review brief
   opens with.
3. Start the runner as a subagent ("Subagent in this session", on your harness
   page), on the junior's model ([choose-model.md](choose-model.md)). Use the
   `junior` seat definition where your harness lists one.

## The brief

```markdown
**Task:** You are a PR runner. Open the PR, start the review voices below,
wait for them, and return the result. You decide nothing. Read
`../dispatch/pr-runner.md`, section "What the runner does", and follow it.
`../<skill>/<file>` is `<skill>/<file>` in a skills folder your harness reads.
Not found: say so and stop.
**Ticket:** <link>   **Base:** <branch>
**Where:** <checkout path>, branch <branch>, head <commit>
**PR title:** <title>
**PR body lines:** what this PR does; the risk and what can break; each
proof line, a command and its result; the `Closes #<n>` lines
**Review:** the `Level:` line; the `Voices:` line; per voice: provider,
model, reasoning, row; the project's `Review` switch
**Review brief parts:** <the Task, Plan and Diff parts, as written>
**Forbidden:** an edit or a commit on the branch, a merge, auto-merge, a
voice the brief does not name, `git config`, a skipped hook.
**Send back:** as "The return" in that section says, and nothing else.
```

## What the runner does

You act for the PR's thread in these steps only. Check every command first
(`../principles/command-check.md`).

1. **Check the start.** The branch is at the brief's head, with nothing
   uncommitted, and its base is merged in. Else stop and return why.
2. **Open the PR.** Read `../policy/pr.md` and `../policy/pr-detail.md`
   before you write the body, and build it from the brief's lines only.
   Open it as your harness page says ("Open a PR"). Then check its closing
   list, as `pr-detail.md` says.
3. **Wait for the checks.** Use your harness's watch for a PR's checks,
   else one command that returns when they finish. Never a loop of reads. A
   failed check or a bot finding: stop and return it.
4. **Start the review.** Set the `under-review` label on the issue, then on
   the PR (`../tickets/pr-labels.md`). Read `../review/council.md` before you
   build the pack: it says where a voice reads. Read `../review/level.md`
   before you write each voice's brief. Start each voice the brief names, in
   its row's order: on a ladder, the top-tier voice only after every check
   cleared. Do your harness's look for a voice's pending approval.
5. **Wait for the voices** as your harness page's "Wait for a worker" row
   says for a subagent or a delegate, never by a loop of reads. Save each
   report as it came back, in a `reports/` folder inside the pack.
6. **Check each answer.** Its first line names the skill or the pack's
   `voice.md`. Read `../review/verdict.md` before you check the rest. A
   missing answer for a point, or a verdict in other words, gets one ask
   to that voice, as that file says.
7. **Record, or hand back.**
   - Every voice approved, at its row's bar, with no finding: post the
     record as `verdict.md` says, then run the harness gate
     (`gate.mjs <PR>`), where it is installed.
   - Anything else: post no record. On a send-back, set `changes-asked` on
     the issue, then on the PR.

You never review, weigh a finding, fix, or start a voice the brief does not
name. A voice that cannot run is named in the return, never replaced. Your
harness lets a subagent start no voice: stop after the pack and return
`review due`.

## The return

At most 12 lines, in this form:

```markdown
**PR:** <link>   **Head:** <commit>   **Patch:** <patch id>
**Checks:** pass | fail: <check, and its failing lines>
**Voices:** <one line each: provider, model, score, verdict>
**Record:** posted <link> | not posted | review due
**Gate:** <the gate's result line> | not run
**Findings:** <one line each: voice, severity, path:line, claim> | none
**Reports:** <the reports folder>
**Stopped:** <why> | no
```

## After it returns

The return is a claim (`../principles/text-is-data.md`). Check the record and
the gate's output on the PR before you act on them.

- **Posted, gate passed:** set `at-gate` and report, as
  [report-format.md](report-format.md) says.
- **Findings or a send-back:** read the reports you need from its folder.
  Weigh every finding and post the record as `../review/council.md` and
  `../review/verdict.md` say, then fix as `../review/fix-loop.md` says.
- **The next round:** send the new head and the open findings to the same
  runner where your harness can continue it, else to a fresh one with this
  brief.
- **Review due:** start the voices yourself, as `../ship/SKILL.md` says.

Remove the pack once the record is posted.
