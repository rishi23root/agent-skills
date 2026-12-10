# PR

**Owns:** Policy: pr

**Read when:** before you open a PR, or write its body or a comment on it.
A project's profile
may name its own copy of this file under `## Policy`; then read that copy
instead, whole.

## Top part

For `factory-ship` and for `factory-review`'s comments. A reader must be able to stop above
the first `<details>` and know what happened and what is asked of them. The
full evidence sits below, collapsed: nothing is dropped, and the proof
required is the same. Write it all under `../principles/terse-output.md`.
Above the first `<details>`, each sentence is whole, so it reads alone.

Everything above the first `<details>`. In a comment it is at most ten lines,
not counting blank ones, and a line is one short sentence, not a paragraph. A
PR body's top has no line cap: its parts have their own limits.

Nothing that changes the reader's decision is only in a collapsed block. A
check that failed or did not run (`../principles/evidence.md`), an unmet gate
condition, a review that fell short of what was called for, and a full
sentence of warning about risk or an irreversible step all stay on top.

### Read at a glance

The top part is read in one look, so each piece of it stays small. This section
is about the PR body's top part and its tables, and verdict and gate comments
follow their own sections in
`pr-detail.md`.

- A sentence of "What this PR does", and any other line or bullet on top, has
  at most 30 words and one fact per subject. Count them. One that runs over
  keeps its fact and moves the rest to a block.
- A table cell, on top or in a block, has at most 20 words and one fact per
  subject. The long notes of a block table's row go in a bullet list in the
  next block, so nothing is dropped.
- Each part on top has at most six bullets, numbered items or table rows.
- A list on top names at most six PRs or issues. A longer list becomes a
  count ("9 small PRs"), and the list goes in a block.
- Rounds, voices and scores go in the review row of the table, as one clause,
  or in a block, never in the risk bullet.

## Body

A reader first asks what the PR changes. A body can meet every limit and still
not say it. So the top part has these parts, in this order, with headings
between them:

1. **The state, and who it waits on.** The first line, as a heading or one bold
   sentence: "Ready for the owner's merge word", or "Not ready to merge: one
   check fails". Edit it and the table of part 5 when the state changes.
2. **What this PR does**, under that heading. Say what was true before and what
   is true now, in plain words a reader outside the work understands. One
   change: one short paragraph. A run's final PR: one numbered item for each
   change, of two to four sentences. More than six changes: group those that
   belong together, and list each in a block. No ticket number is the subject
   of a sentence. A word only this repository uses comes with its meaning. The
   ticket link goes here.
3. **What the owner must decide or do**, as short bullets under its own
   heading. Nothing is asked: leave the part out.
4. **What to know before merging:** the risk level and what can break, any
   second approval `../principles/human-gates.md` asks and why, any gap in the
   review, and anything not live yet. Second approvals, and the issues a final
   PR left out, get one bullet for each PR or issue, so no line carries them
   all. When that would pass the part's six bullets, give a count and put the
   list in a block. A missing profile is one bullet:
   `Profile: missing; assumed <what you used in its place>`.
5. **Where it stands**, a small table: the build, the checks and the review.
   Each check has its result and its number. When rows run out, passing checks
   share one. A check that failed or did not run keeps its own row.

Everything else is collapsed.

Before you write the collapsed blocks, a closing keyword or any comment on a
PR, read `pr-detail.md`, next to this file.

## Draft or ready

Open a real PR, not a draft, so checks and review bots run. A run's final PR
alone starts as a draft.
