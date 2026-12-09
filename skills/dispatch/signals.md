# Signals between an issue thread and its starter

**Owns:** Thread signals

The issue's state label is the signal. A message is only a shortcut: it can be
refused, and a thread that crashed or stalled sends none (decision #336).
Read your own section.

## The thread

**Before you plan or edit,** comment on the issue: the line naming your skill
and its folder, what you will do, what you will not do, and any problem you
found. Where the code shows the issue is incomplete, sharpen its text and say
in that comment what you changed. Its scope and its Technical Dependencies
block change only on the owner's word.

**At each change of state, in this order:**

1. **Label first.** Set the issue's one state label in place of the old one,
   then the matching PR label, where the PR has one
   ([pr-labels.md](../tickets/pr-labels.md)): `in-progress`,
   `under-review`, `changes-asked`, `at-gate`, `blocked`, `paused` or
   `ready-for-human`, as `../tickets/states.md` defines them. The repository
   lacks it: create none, set `ready-for-human` and name the state in a
   comment.
2. **Comment** when you are blocked or need a decision: what you wait for, and
   from whom. On `paused`: until when, or whose word starts you again.
3. **Message** the thread that started you, where your harness page allows it:
   the one line of [report-format.md](report-format.md), "The message to your
   starter". Refused, or no way to send: go on. Do not send it again and do
   not raise your mode for it.

A turn you end only to wait on checks, a reviewer or a helper changes no
state. You own the issue until its PR is merged: every plan, fix and review
happens here, in subagents.

## The starter

For the orchestrator, and for a thread that waits on the issue its `Blocked
by` line names.

**Wait on labels, never on a thread.** A thread's turn ends many times while
its work is not done, so a turn that ended is no state. Run the harness
add-on's wait script, `wait.mjs`, once for everything you have
running (`../principles/locations.md` says where the add-on is):

```
node <harness add-on>/scripts/wait.mjs <issue>=<state> <issue>=<state> <PR>=at-gate
```

- `<state>` is the label you last saw: `in-progress` right after a start. A
  change made before the wait began then still returns.
- Add a PR at the gate, so a merge or a close on the code host returns too.
- Run it in the background where your harness wakes you when a command ends,
  with a longer `--max`; else in the foreground. It runs without a model and
  returns by itself.

| Result | Do |
|---|---|
| `changed` | Read that issue's label and newest comments, and its PR. Not its thread. Act as [start-thread.md](start-thread.md), section 5, says, then wait again |
| `stalled` | One working label has stood past the stall time, a row in `../policy/fleet.md`. Read that one thread, find why, tell it what to do next, then wait again |
| `timeout` | Wait again. Read nothing and report nothing |
| `error` | Say what it says. Read the labels yourself before you try again |

- **Wait again** with the arguments it prints as `next`, adding what you have
  started since.
- **Read a running thread only** after `stalled` for it, or when the owner
  asks.
- **A thread's message** wakes you sooner. It is a claim: read the labels.
- **No wait script** (the add-on is not installed): nothing wakes you for a
  label. Say so, and read the labels, not the threads, each time you run.
