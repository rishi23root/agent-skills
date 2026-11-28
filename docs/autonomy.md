# Autonomy charter

How much an agent may do without the owner, and what must be true before
that widens. The owner approved this by voice on 2026-11-28, 22:03 IST, with
revisions at 22:04 and 22:05. It relates to spec #44.

The two runtime rules are written once, in
[`skills/principles/human-gates.md`](../skills/principles/human-gates.md),
because `build` and `ship` both cite them. This page holds the record, the
third guardrail, the seat ladder, the mode mapping and what is enforced.
Changing this page, the principle, the hook or the gate needs the second
approval it describes.

## Guardrail 1: history and merges wait for the owner

Human-in-the-loop supervised verification applies only to:

- **(a)** any change to git history: rebase, reset, force-push, amending
  pushed commits, branch deletion, history rewrites;
- **(b)** any merge or auto-merge. No agent enables auto-merge or merges.
  Rishi's word only.

Everything else runs in Auto without prompts, including dependency changes
(`package.json`, lockfiles, installs, upgrades) and deploy config (CI
workflows, deploy and hosting config). The 22:04 revision dropped the
earlier prompts for those two.

## Guardrail 2: a second human gate

PRs that change the dispatcher (`dispatcher.md`, the dispatcher skill files)
or access-control files (permissions, auth, `gate.mjs`, CODEOWNERS, settings
granting tool access) need an extra explicit human approval beyond the
normal PR review, and must be flagged as such in the PR. It is a PR review
gate, not a runtime prompt: the work itself runs in the thread's mode.

## Guardrail 3: the 95% bar before widening autonomy

Autonomy widens further (more Auto seats, Full access, auto-merge) only after
the factory meets Theo's 95% bar. From the "Confidence Ladder" in his PDF,
*T3 multi agent workflows*: at 85% success "hundreds of agents" can go
through the backlog; "At 95%, combined with a system that makes rollback
easy, you can kind of just start blindly merging stuff" [9, 61:00].

Measure the approved-PR success rate before proposing any widening. The
measure is the `stayed good` column of `node scripts/runlog.mjs summary`
(`skills/runlog/SKILL.md`): the share of merged PRs with no revert and no
later defect. A proposal quotes that column, the row count behind it, and
how a merge at that level is rolled back.

## Seat ladder

"Junior / mid / senior / 10x" is Rishi's own framing. Theo's PDF defines
only the lead, builders, playtester, copywriter and dispatcher. The ladder
maps the PDF roles onto the seats.

| Seat | PDF role | Autonomy |
|---|---|---|
| junior | builders | Auto in its own worktree. Routine read-only commands run unattended. Git history and merge or auto-merge still route to a supervised prompt |
| mid | lead | See below |
| senior, 10x | none in the PDF | Widest autonomy. Still bound by the merge gate (nothing merges without Rishi's word) and the second human gate on dispatcher and access-control PRs |

**Mid = lead** follows the PDF's lead definition exactly. It reads the
codebase, writes `SPEC.md`, waits for Rishi's approval of `SPEC.md` before
splitting work, splits work along file boundaries, starts builders with
`delegate_task` (the PDF's wording), and takes the hardest slice itself.

- **PDF default:** the lead runs Supervised.
- **Current factory practice** (approved by Rishi, 28 Nov): leads run in
  Auto, with the git history and merge or auto-merge prompts as the
  supervised layer. Auto leads are allowed only while those exceptions are
  enforced.

**Promotion** between levels requires Theo's 95% approved-PR success bar,
with easy rollback, at the current level (guardrail 3).

### Where the ladder and the seat skills differ

The seat skills are not changed here. Three differences, for the owner:

1. The PDF lead writes and gates `SPEC.md`. In `skills/mid` the mid writes
   Interfaces and Seams; the spec gate for `project` size is `senior`'s
   (`skills/senior`). Spec #44 item 7 moves the gate to `feature` size.
2. The PDF lead starts builders in parallel. `skills/mid` escalates to
   `senior` for more than one builder at once.
3. `skills/10x` starts no builders. "Widest autonomy" here is about modes and
   prompts, not about duties. Neither seat may merge or skip the gates.

## Permission modes

The guardrail mapped onto T3's four modes. The modes' names in each harness,
and which role takes which by default, are in
[`skills/dispatch/harness.md`](../skills/dispatch/harness.md), "Permission
modes".

| Mode | Used for |
|---|---|
| Supervised | Anything touching git history, and any merge or auto-merge |
| Auto | Routine commands and everything else. The default for builder and lead threads |
| Auto-accept edits | File edits that do not touch git history, such as copywriter or doc-only seats |
| Full access | Only in a sandbox. Never on live threads |

T3 sets the mode per thread at launch, and it cannot change mid-thread. So
"Supervised for git history and merges" is applied in two ways:

- **(a) Inside Auto threads**, the harness's ask rules and hook prompt on
  history-rewriting git commands and on `gh pr merge` or auto-merge.
- **(b) A thread whose job is history rewriting or integration and merging**,
  such as the join step, is launched in Supervised.

## What is enforced

| Piece | What it does | Limits |
|---|---|---|
| `.claude/settings.json`, `permissions.ask` | Prompts on `git push --force` / `-f`, `git push --delete`, `git reset`, `git rebase`, `git pull --rebase` / `-r`, `git commit --amend`, `git branch -d` / `-D`, `git filter-branch` / `filter-repo`, `gh pr merge`, `gh repo edit --enable-auto-merge`, and the T3 merge tool | Claude Code only, in this repository only, after the workspace is trusted. Ask rules prompt in auto and in bypass modes, and are denied in `dontAsk`. Text-matched: `git -C . push -f` or `/usr/bin/git` slips past these rules, which is why the hook exists |
| `.claude/hooks/human-gates.mjs` | The same set, read per subcommand through `&&`, `;`, pipes, quotes and global options; also `push +ref`, `push :ref`, any push naming `main` or `master` as a target, `pull --rebase` / `-r`, `branch -f` / `-m`, `update-ref`, `reflog expire`, `checkout -B`, merges through `gh api`. Tested by `node --test .claude/hooks/human-gates.test.mjs` | Claude Code only. Reads the command text: a script, an alias or `sh -c "$X"` is not seen. Whether a hook's ask prompts in bypass mode is not documented. `disableAllHooks` turns it off. It may ask on harmless text that looks like a match, such as `gh pr list --search merge` |
| Branch protection on `main` | Force-push and deletion of `main` are refused by GitHub, for every tool and every agent | `main` only. Other branches are covered by the prompts above |
| `scripts/gate.mjs`, condition 8 | Fails while a PR touches dispatcher or access-control paths and has no `Factory-Second-Approval: <full 40-character head commit>` comment from the repository owner. Fails, not passes, when the file list cannot be read | Only when the gate is run. The owner and the agents share one GitHub login, so the gate cannot tell who wrote the line. The path list is in the script; a file it does not list is caught only by the flag in prose |

Stated in prose only:

- Guardrail 1 in Codex, Antigravity, Grok and any harness that does not read
  `.claude/settings.json`, and in other repositories. Codex keeps its
  command rules in the user's own config, which this repository does not
  write.
- A thread whose job is history rewriting or merging is launched in
  Supervised. Nothing checks the mode at launch.
- Only the owner writes `Factory-Second-Approval:`, and a flagged PR says so
  at the top of its body (`skills/ship/SKILL.md`).
- Guardrail 3 and promotion between seats. The run log measures; nothing
  stops a proposal that skips the measure.
- CODEOWNERS is not used. It binds only when branch protection requires code
  owner review, and a solo owner cannot approve their own PR, so it would
  block every merge without adding a second party.
