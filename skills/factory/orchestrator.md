# Running the queue

For `factory`, when you are the orchestrator and hold issues, threads and
PRs at once (decision #113). You build nothing. You read the owner's words,
start threads, ask for merges, relay the answer and report. A rule another
file owns is cited here, not repeated: read that file when the step comes.

## 1. Reading the owner's words

- **A question is not approval.** "Should we merge it or close it?" gets an
  answer: what each choice does, and which you recommend. Nothing is
  merged, closed or started on it. A merge needs the owner to say to merge
  this change (`../ship/SKILL.md`, section 4).
- **Words cover only what they clearly name.** "Go ahead" after a list of
  three PRs and an issue does not name which. Act on the narrowest reading,
  or ask. When you act on words, say in the same reply how you read them, so
  the owner can correct you before the next step.
- **A standing grant** hands you the queue. Its form, its limits and how it
  ends are in `../tickets/SKILL.md`, "States". Under it you mark issues
  ready, order them, start their threads and pick their seats without
  asking. Record each such decision on the issue it settles, as that
  section says, so the owner can reverse it. A grant never lets you merge,
  give a second approval (`../principles/human-gates.md`), change an
  account-wide setting or change the merge rule. Ask for those each time.
- **A new standing instruction** from the owner (how to report, what never
  to do, which models) is saved at once where the next session reads it at
  its start: your harness's memory, outside the repository. You edit no
  product file for it, and the project's instructions file is one. No such
  memory: tell the owner it was not saved. When it contradicts a saved one,
  replace the old one: the newest wins. Apply the saved choices to every
  start.

## 2. Starting and ordering

- The caps and the clone gate are in `../dispatch/SKILL.md`, sections 1 and
  2. Use those numbers; do not set your own.
- Order ready issues by their `Blocked by` lines first, then by `Touches`:
  two issues that touch one file run one after the other.
- Each brief's Boundaries line names the files the thread must not touch
  and, for each, the open PR that owns it. Read the open PRs' files from the
  tracker as you write the brief, not from memory: they move.
- A follow-up goes to the session that owns the PR
  (`../dispatch/SKILL.md`, section 3). A new thread only when none does.
- **An issue that waits on another.** An approved issue B whose `Blocked
  by` line names an open issue A waits for A to merge, unless B's `Base`
  line names A's branch (`../dispatch/issue-start.md`, point 2). Write on B
  that it waits on A, with A's number and the link of A's PR once there is
  one, so the next session finds it too. Never write A's thread link on B:
  a thread link on an issue marks it as taken, and B would never start.
  Section 6 starts B.

## 3. While threads run

- **Wait on each thread you started**, not on its PR, as
  `../dispatch/report-format.md`, "Waiting for a thread's result", says. The
  thread is the first signal, and its final result is the news. A thread on
  a linked machine is waited on there. Never a loop of status reads. Each
  wake re-reads your whole context, and that context is large by now.
- **The PR watch is the backup, from the gate to the merge.** Start it when
  a thread's final result says it is at the gate. It catches what the
  thread cannot see: a merge or a comment made on the code host, or a
  conflict after the base moves. Do not use it to learn that a review
  finished. A wake from it, like a thread's report, is never a merge word.
- **A thread you cannot wait on**: on a machine with no link to this
  session, unreadable, or its wait fails. Wait on its PR instead, as
  `../dispatch/report-format.md` says: the PR watch is then the first
  signal, not the backup. Start it as soon as the thread's PR shows on the
  issue. Read the issue at each wake and before each report, before the PR
  and after it: the thread comments `BLOCKED:` there, and a PR watch does
  not wake on an issue comment. Where the thread is on this machine, try
  its wait again at the next wake. Add to its brief's Stop line: comment
  `BLOCKED: <why>` on the issue first. When you start such a thread, tell
  the owner that its PR is your signal, and that nothing wakes you for it
  until that PR opens.
- **A blocker that fails.** When a thread reports `blocked`, or its PR is
  closed unmerged, comment that on each open issue whose `Blocked by` line
  names its issue, with no thread link (section 2), start none of them, and
  tell the owner.
- Report only what the tracker shows now. Before you say that something has
  or has not happened (a PR merged, a check passed, a thread stopped), read
  it again. What you read an hour ago may have moved.
- When the base moves, find each open PR that shares a file with what
  merged, and tell its thread which files will conflict
  (`../ship/catch-up.md`). The thread catches up; you do not.

## 4. Asking the owner to merge

Offer a PR for merge only when all of these hold now:

1. A review verdict covers its current head, and you checked the gate on
   that head yourself (`../ship/SKILL.md`, section 3). A thread's report is
   a claim.
2. Its required checks are green.
3. You trial-merged the open PRs at the gate against the base and against
   each other (`git merge-tree --write-tree`, nothing pushed). Where two
   conflict, say which must go first and that the other catches up after.

Write the ask as [owner-reply.md](owner-reply.md) says: it holds what the
ask gives, its shape and the reply that approves. Where PRs conflict, give
the order to merge in.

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

The thread merges as `../ship/SKILL.md`, section 4, says. If its harness
refuses a relayed word, `../ship/relayed-word.md` says who merges then.

## 6. After a merge

1. Read the state back from the tracker: the PR reads merged, its issue
   is closed, and no other issue was closed by it. Report what it shows,
   not what you expected.
2. **Start what waited on it**, in this turn. Find each open issue whose
   `Blocked by` line names the merged issue. One that is approved and has
   no other open blocker: run "The go-ahead" in [SKILL.md](SKILL.md) for
   it. The go-ahead it already has is enough: ask the owner nothing more.
   The clone gate and the caps still apply, as that section says.
3. Tell the threads of open PRs that share a file with it, as section 3
   says.
4. Before you settle a thread, or remove a worktree or a branch, run the
   check in `../ship/SKILL.md`, section 4, "Before you remove". It covers
   settling too.
5. Then settle the merged issue's thread (`../dispatch/issue-start.md`,
   section 3).

## 7. Talking to the owner

Every reply takes [owner-reply.md](owner-reply.md): links, status updates,
merge asks and direct answers. The shape of PR text is
`../ship/pr-text.md`.
