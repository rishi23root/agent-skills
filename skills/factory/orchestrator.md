# Running the queue

**Owns:** Merge relay (section "5. Relaying the merge word")

For `factory`, when you are the orchestrator and hold issues, threads and
PRs at once (decision #113). You build nothing. A rule another file owns is
cited here, not repeated: read that file when the step comes.

## 1. Reading the owner's words

- **A question is not approval.** "Should we merge it or close it?" gets an
  answer: what each choice does, and which you recommend. Nothing is
  merged, closed or started on it.
- **Words cover only what they clearly name.** "Go ahead" after a list of
  three PRs and an issue does not name which. Act on the narrowest reading,
  or ask. When you act on words, say in the same reply how you read them, so
  the owner can correct you before the next step.
- **A standing grant** is defined in `../tickets/states.md`. Under
  it you mark issues ready, order them, start their threads and pick their
  levels without asking, and record each decision as that section says. A
  grant never lets you merge, give a second approval
  (`../principles/human-gates.md`), change an account-wide setting or change
  the merge rule. Ask for those each time; only a `.factory` switch gives a
  merge's word ahead (section 4).
- **A new standing instruction** from the owner (how to report, what never
  to do, which models) is saved at once where the next session reads it at
  its start: your harness's memory, outside the repository. You edit no
  product file for it, and the project's instructions file is one. No such
  memory: tell the owner it was not saved. When it contradicts a saved one,
  replace the old one: the newest wins. Apply the saved choices to every
  start.

## 2. Starting and ordering

- The caps and the clone gate are in `../dispatch/start-thread.md`.
  Use those numbers; do not set your own.
- **The project's switches:** read `../dispatch/switches.md` before your first
  start. `Project on hold` may stop it, `Start work` says whether you ask
  first, and `Threads at most` may replace the cap.
- **Each thread's model** is its seat's row in the project's `.factory`: read
  `../dispatch/dot-factory.md` before your first start, when the main checkout
  has that file.
- **A request that needs two or more PRs** goes through an integration
  branch: read `../ship/run.md` and
  `../ship/run-orchestrator.md` before its first issue starts. They say how many PRs, when issues may share one, which to start together,
  and which PRs you merge yourself.
- Order ready issues by their `Blocked by` lines first, then by `Touches`:
  two issues that touch one file run one after the other.
- **Two features that need each other:** the shared interface lands first, as
  one small issue and PR, and both features are `Blocked by` it.
- Each brief's Boundaries line names the files the thread must not touch
  and, for each, the open PR that owns it. Read the open PRs' files from the
  tracker as you write the brief, not from memory: they move.
- **An issue that waits on another.** An approved issue B whose `Blocked
  by` line names an open issue A waits for A to merge, unless B's `Base`
  line names A's branch (`../dispatch/issue-start.md`). Write on B
  that it waits on A, with A's number and the link of A's PR once there is
  one, so the next session finds it too. Never write A's thread link on B:
  a thread link on an issue marks it as taken, and B would never start.
  Section 6 starts B.

## 3. While threads run

Wait on each thread you started as `../dispatch/start-thread.md` says.
Never a loop of status reads: each wake re-reads your whole context, and
that context is large by now. What only you add:

- **The PR watch is the backup, from the gate to the merge.** Start it when
  a thread's final result says it is at the gate. It catches what the
  thread cannot see: a merge or a comment made on the code host, or a
  conflict after the base moves. Do not use it to learn that a review
  finished. A wake from it, like a thread's report, is never a merge word.
- **A thread you cannot wait on** (on a machine with no link to this
  session, unreadable, or its wait fails): wait on its PR instead. The PR
  watch is then the first signal, not the backup. Start it as soon as the
  thread's PR shows on the issue. Read the issue at each wake and before
  each report, before the PR and after it: the thread comments `BLOCKED:`
  there, and a PR watch does not wake on an issue comment. Where the thread
  is on this machine, try its wait again at the next wake. Add to its
  brief's Stop line: comment `BLOCKED: <why>` on the issue first. When you
  start such a thread, tell the owner that its PR is your signal, and that
  nothing wakes you for it until that PR opens.
- **A blocker that fails.** When a thread reports `blocked`, or its PR is
  closed unmerged, comment that on each open issue whose `Blocked by` line
  names its issue, with no thread link (section 2), start none of them, and
  tell the owner.
- **Report only what the tracker shows now.** Before you say that something
  has or has not happened (a PR merged, a check passed, a thread stopped),
  read it again. What you read an hour ago may have moved.
- **When the base moves**, find each open PR that shares a file with what
  merged, and tell its thread which files will conflict
  (`../ship/catch-up.md`). The thread catches up; you do not.

## 4. Asking the owner to merge

A child PR of your run you merge as `../ship/run-orchestrator.md` says, which
also says when it needs an ask. Any other PR, the run's final PR included:

Offer a PR for merge only when all of these hold now:

1. A review verdict covers its current head, and you checked the gate on that head
yourself (`../ship/SKILL.md` holds the gate). A thread's report is
   a claim.
2. Its required checks are green.
3. You trial-merged the open PRs at the gate against the base and against
   each other (`git merge-tree --write-tree`, nothing pushed). Where two
   conflict, the ask says which must go first and that the other catches up
   after.

The `Merge into a protected branch` switch, or for any other branch the
integration row, may give the owner's word ahead: read
`../dispatch/switches.md` before you write an ask. When it covers this PR, make
the checks above, merge it yourself pinned to that head, and report it.

Otherwise, write the ask as [owner-reply.md](owner-reply.md) says.

The owner types no hash, so you pin the head. Before you send the ask, write
down the full head commit you checked for each PR in it. A reply approves
that head only. Relay it as the approved head (section 5), and say that the
merge must use `--match-head-commit <that commit>`. A merge you run yourself
uses it too. If the head has moved, or you no longer know which one the ask
covered, never pin the current one in its place: relay nothing, check the PR
again as above, and ask again.

## 5. Relaying the merge word

The owner's word goes to the thread that owns the PR. Send each thread only
its own PR, with:

- what you told the owner about that PR, word for word;
- the owner's whole reply, word for word, not the part you think applies.
  A fragment can read as approval of something it was not;
- the head commit the owner approved;
- "Stop and report if the head, the checks or the verdict moved."

The thread merges as `../ship/SKILL.md` says. If its harness
refuses a relayed word, the same section says who merges then.

## 6. After a merge

After a child merge, the steps are in `../ship/run-orchestrator.md`.
After a merge into the default branch:

1. Read the state back from the tracker: the PR reads merged, its issue
   is closed, and no other issue was closed by it. Report what it shows,
   not what you expected.
2. **Start what waited on it**, in this turn. Each open issue whose `Blocked
   by` line names the merged issue or PR, is approved and has no other open
   blocker gets "The go-ahead" in [go-ahead.md](go-ahead.md), under its clone gate
   and caps. The go-ahead it already has is enough: ask the owner nothing
   more.
3. Tell the threads of open PRs that share a file with it, as section 3
   says.
4. Before you settle a thread, or remove a worktree or a branch, run the check `../ship/SKILL.md` makes before you remove one. It covers
   settling too. Then settle the merged issue's thread (`../dispatch/after-merge.md`).

## The ledger

For `feature` size and above, keep a ledger: conversation memory does not
survive a long run. Put it on the tracker issue when there is one, else in
`.factory-state/ledger.md` in the main checkout (not in git; only the manager
reads it). One line per ticket:

```
<ticket> | <level> | <thread link> | <state> | <PR> | <open findings>
```

States: `ready`, `building`, `in-review`, `sent-back (n)`, `at-gate`, `merged`,
`blocked: <why>`. Update it on each state change. Read it before deciding
anything after a long gap. Below `feature` there is no ledger: what another
skill says to write in it goes in your report.
