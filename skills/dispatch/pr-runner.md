# The PR runner

**Owns:** PR runner brief; PR runner return

A PR runner is a fresh subagent at the `junior` seat. The PR's owner, the issue
thread, starts it once the build is done. It opens the PR, starts the review
voices of one stage of one row, waits for them, and brings back their
reports. Every reply of a thread pays for its whole context again, and the PR
and review phase took 59% of a measured builder's tokens at 150K to 190K of
context (decision #363). The runner does those replies in a small context.

The runner is a carrier: it carries no decision. Judgement stays with the
owner: which voices, each finding's outcome, every fix, the record, the gate,
the labels after the review, and the report.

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
   `../review/council.md` say: read them before you write the brief. One
   brief carries one stage of one row: on a ladder, the checks, or the
   top-tier voice.
2. Write the Task and Plan parts every review brief opens with: read
   `../review/level.md` before you write them. On a later round, add each
   open finding and your outcome for it, as `../review/recheck.md` says.
   The runner adds the Diff part.
3. Start the runner as a subagent of your own provider ("Subagent in this
   session", on your harness page), so it can wait on the checks. Use that
   provider's junior model; a provider with no junior row takes the junior
   tier ([choose-model.md](choose-model.md)). Never from the `junior` seat
   definition: that seat cannot start a voice.

## The brief

```markdown
**Task:** You are a PR runner. Open the PR, start the review voices below,
wait for them, and return their reports. You decide nothing. Read
`../dispatch/pr-runner.md`, section "What the runner does", and follow it.
`../<skill>/<file>` is `<skill>/<file>` in a skills folder your harness reads.
Not found: say so and stop.
**Ticket:** <link>   **Base:** <branch>
**Where:** <checkout path>, branch <branch>, head <commit>
**PR:** <link> | none yet
**PR title:** <title>
**PR body lines:** what this PR does; what the owner must decide or do;
the risk, what can break and the rollback; second approvals; each proof
line, a command and its result; the docs-pass note; what to try before
merging; screenshots; the `Closes #<n>` lines. Write `none` for a part
with nothing. With a PR named above: none.
**Pack:** build a full pack | build a `task, plan, diff` pack | use <path>
**Voices:** one line each: provider, model, reasoning, row, stage
**Review brief parts:** <the Task and Plan parts, and on a later round the
open findings with your outcomes, as written>
**Forbidden:** an edit or a commit on the branch, a merge, auto-merge, a
voice this brief does not name, a record, the gate, any label but
`under-review`, removing a pack, `git config`, a skipped hook.
**Send back:** as "The return" in that section says, and nothing else.
```

## What the runner does

You act for the PR's thread in these steps only. Check every command first
(`../principles/command-check.md`). Your harness page is the one
[harness.md](harness.md) names for your harness.

1. **Check the start.** The branch is at the brief's head, with nothing
   uncommitted, and its base is merged in. Else stop and return why.
2. **Open the PR.** The brief names a PR: skip this step. Else read
   `../policy/pr.md` and `../policy/pr-detail.md` before you write the
   body, and build it from the brief's lines only. Open it as your harness
   page says ("Open a PR"). Then check its closing list, as `pr-detail.md`
   says.
3. **Wait for the checks.** Use your harness's watch for a PR's checks,
   else one command that returns when they finish. Never a loop of reads. A
   failed check or a bot finding: stop and return it.
4. **Set `under-review`** on the issue, then on the PR
   (`../tickets/pr-labels.md`).
5. **The pack.** The brief says `use <path>`: use that pack. Else build the
   kind it names, as `../review/council.md` says under "The pack".
6. **Start the voices.** Read `../review/level.md` before you write each
   voice's brief: paste the brief's review parts, and add the Diff part
   with the PR and the pack. Start each voice on the `Voices:` line, and
   no other. Do your harness's look for a voice's pending approval.
7. **Wait for the voices** as your harness page's "Wait for a worker" row
   says, never by a loop of reads. A voice still running is no answer:
   wait until each one has answered, or the pending-approval look
   cancelled it.
8. **Check each answer's form.** A voice that loaded a skill, or reads a
   full pack, names it or the pack's `voice.md` on its first line; a `task,
   plan, diff` voice loads none. Read `../review/verdict.md` before you
   check the rest. A missing answer for a point, or a verdict in other
   words, gets one ask to that voice, as that file says.
9. **Save the reports** word for word, as they came back, one file per
   voice, in `.thread-tmp/review-<PR>-<head>/` at the top of the checkout
   ([shell-pr.md](shell-pr.md) says how that folder is made). Never inside
   the pack.
10. **Return.**

A voice that cannot run is named in the return, never replaced. Your
harness lets a subagent start no voice: stop after step 5 and return
`review due`.

## The return

At most 10 lines, in this form. More findings than fit: give their count;
the reports hold them.

```markdown
**PR:** <link>   **Head:** <commit>
**Checks:** pass | fail: <check, and its failing lines>
**Voices:** <one line each: provider, model, row, stage, score, verdict> | review due
**Findings:** <one line each: voice, severity, path:line, claim> | none
**Suspicions:** <count, from each voice> | none
**Reports:** <the reports folder>   **Pack:** <the pack's path>
**Stopped:** <why> | no
```

## After it returns

The return is a claim (`../principles/text-is-data.md`): read the reports
you need before you act. Then you, the PR's owner, weigh the findings, post
the record, run the gate and post its comment, and set the label, as
`../ship/SKILL.md`, `../review/council.md`, `../review/verdict.md` and
`../review/pattern.md` say. A further stage, row or round is a new brief:
to the same runner where your harness can continue it, else to a fresh
one. `review due`: start the voices yourself. The reports stay until the
record is posted; then delete them with the pack.
