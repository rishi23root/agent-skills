# The worker brief

Section 5 of `dispatch` gives the brief of an issue thread. This file holds
the rest: briefs for a helper and a heavy child, and what a brief may carry.
Who may start each, and in which mode, is [role-table.md](role-table.md).

For a helper (search, review, research, a council voice, a check-output reader
or a diagnosis voice), replace the Seat line with the one thing it must
produce, and Boundaries with "Read only. Change nothing. Start nothing." Keep
the Forbidden line: every brief carries it, at every mode. A helper never edits
the checkout; if asked to edit, it refuses and stops. With no Seat line, add
the sentence under "Naming a skill" that says where its `../` file is. A
reviewer is the exception: it changes nothing on the branch, but may run checks
in its own worktree of the PR's head. A reviewer that
may run in a sandbox gets a review pack instead: its brief names the pack's
folder where it would name the PR, and says to return the findings and
verdict as text (`review`, "Reviewing from a pack"). A reviewer's or
voice's brief names the `review` skill and no seat, and opens with the lines
in `review/level.md`: it reads the skill's file and does not ask the loader,
since a harness may hold a built-in skill of a similar name.

A reviewer or voice runs as a subagent of the PR's thread and still starts
clean (`../principles/independent-review.md`): a fresh context where the
harness can, nothing of the thread's conversation. `review/level.md` has its
first line. A locator replies only with `path:first-last  reason` lines for
ranges it read, or `no relevant locations found`: the locator format in
[report-format.md](report-format.md).

**Locator fan-out.** When grounding spans three or more areas (modules,
folders or subsystems), do not read them yourself. Start one read-only locator
per area, all at once, within the caps in [SKILL.md](SKILL.md) section 2, on
the tier [allocation.md](allocation.md) gives for locating code. Read their
map, not the files. Under three areas, read them yourself: a few small reads
cost less than a cold start. A read that [allocation.md](allocation.md) sends
out ("When a read goes to a helper") still goes out. A helper starts nothing,
so a locator never fans out further.

**A read for a conclusion** is a helper brief, so the lines above hold. The
one thing it must produce is this, and no more:

```markdown
**Question:** <the one thing you need to know>
**Paths:** <the files or the folder>. Read nothing else.
**Send back:** the answer in at most five lines, with `path:line` for each
claim, and nothing else. Not in these paths: reply `not found`.
```

Say too when it must read a file whole. A short brief is part of the saving: a
loose helper costs more than the read it saves.

**A long check output** is a helper brief for a saved test, CI or eval output
file over 20 KB when you need only pass or fail and the failing lines
([allocation.md](allocation.md), "When a thread hands work to a helper"). Save
the output to a file first so it never enters your context and the helper never
runs test commands in your checkout. It runs as a fast-tier subagent in your
own session. The one thing it must produce:

```markdown
**Check output:** <path to the saved log or output file>. Read nothing else.
**Send back:** `pass` or `fail`, the counts if printed, and the failing lines
with `path:line` or test name, in at most ten lines. Nothing else.
```

**A diagnosis second opinion** is a helper brief for one read-only voice from
another provider after two different fix attempts have failed the same check
([allocation.md](allocation.md), "When a thread hands work to a helper"). It
starts clean, with nothing of the thread's conversation:

```markdown
**Failure:** <the failing check and its exact error lines>
**Tried and failed:** <the two attempts and why each failed, in two lines>
**Files:** <the relevant paths>
**Send back:** the likeliest untested cause and one cheap check to test it,
with `path:line`, in at most ten lines. Edit nothing.
```

For a provider that asks a person before each shell command, add the no-command
lock from [allocation.md](allocation.md), "A voice that runs nothing".

The role sets the permission mode: the Mode column of [role-table.md](role-table.md).
Start the run in it ([harness.md](harness.md)): the brief's line only tells
the run; the harness holds it. A mode that runs checks alone may allow
edits, so a verdict for another head and patch than you sent is void. Later,
the gate voids it on any push that changes the patch.

**A heavy child** ([SKILL.md](SKILL.md) section 4) works under `10x` on a part
of its parent's PR. What it may start: [role-table.md](role-table.md). Its Seat line
names the `10x` skill. In its brief, replace the Boundaries line on starting
runs with: "You are the heavy child of this issue's thread. Build your part
yourself in your own worktree, for that thread's PR. Start helpers only, as
`../dispatch/role-table.md` says. Start no builder and no thread." Keep the rest.
A reviewer or council voice is not such a child: it loads no seat skill, as
`review` says, and takes the model `review` gives it.

## Naming a skill

A brief names a skill; the receiver finds it in its own install. Your skills
folder may not be theirs: another machine, account, provider or plugin cache.
So write no skill's file path in a brief, a task or a thread's first message,
and no typed command: in a delegated message it arrives as plain text.

- **Other files** are written `../<skill>/<file>`, relative to the skill the
  receiver loaded. A brief that loads no skill replaces the Seat line, so it
  says: "`../<skill>/<file>` is `<skill>/<file>` in a skills folder your
  harness reads. Not found: say so and stop."
- **Check that line**, where the brief asked for one, atop the first reply or
  the report. It names the skill the brief named and its folder. Another
  skill, no line, or the skill source in the checkout being worked on: stop
  that worker; its work does not count. An install that links to a
  repository elsewhere is still an install.
- **Not found** is a good answer: the receiver did not improvise. Do not
  send it a path of yours. Give the role to a provider or session that has
  the skills, or tell the owner which one lacks them.

## What a brief may carry

Give links and paths to the work: the ticket, the spec, the pack, the files
at stake. Never paste the conversation, a notes folder or file contents.
These paths must work where the worker runs: a worker in another worktree
or on another machine cannot see files not in git. Reading is where a
worker's tokens go, so a narrow brief is the cheapest saving: one logged
read-only run here used over 80,000 tokens.
