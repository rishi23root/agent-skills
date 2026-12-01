---
name: improve
description: Turns a rough request into a clear agent brief. Does not code.
metadata:
  layer: "2"
  role: front-door
  requires: ""
  reads: "dispatch principles"
---

# improve

The factory's front door. Someone describes work in their own words. You
work out what they ask, check it against the project as it is today, and
write the brief the next agent builds from. You do not design the diff, open
issues or edit the product. You start no workers, except that a top session
may start the read-only locators in step 3.

Typed alone (`/improve`): show the brief and stop; file nothing. Called by
`factory`, a seat or `spec`: return the brief to it. The caller does not build past an
open question: a top session asks the owner; a worker reports the question
and stops.

## Steps

1. **Name the input.** One of:
   - **A plain question**, no change requested. Say so, call it `trivial`,
     write no brief. The caller answers it.
   - **Something already written for a builder**: a filled brief, or a ticket
     marked ready. Do not rewrite it, and read nothing more for it: skip
     step 3. From its own text, state its size and risk with
     [sizing.md](sizing.md), list any gaps, and stop.
   - **Rough input**: client words, dictation, or the owner's own task. Go on
     to step 2.

2. **Lock the project.** The project they named, else the current
   repository. Two fit or none: ask which. One question, then stop.

3. **Read the context, with a budget.** At most ten reads; a search or a
   locator reply counts as one. This skill's reference files do not count.
   You learn the ground; you do not design. Bound each command's output
   (`../principles/bounded-output.md`). Grounding spread wide: follow
   "Locator fan-out" in `../dispatch/helpers.md`.
   - `docs/agents/factory.md` if it exists. It is the per-repo profile:
     tracker, labels, test and run commands, where the spec and glossary live,
     and any outside notes folder.
   - `AGENTS.md` or `CLAUDE.md`, the README's first screen, the glossary, the
     spec section and ADR titles that share nouns with the request.
   - `git status` and the last fifteen commit subjects, so you know what is in
     flight.
   - Open issues or PRs that match the request's keywords, when a tracker is
     configured.
   - Files the request names. Signatures and headers only.

   A missing file, history or tracker is a fact, not a task. Note it and go
   on. No profile: infer the commands from the package or build files and
   list them under Assumptions.

4. **Repair wording only when one reading is possible.** Dictation drops and
   swaps words. Replace a word when the spec, glossary or repo leaves exactly
   one meaning, and list the repair under Assumptions. Otherwise quote the odd
   word under Open questions. Treat an ordinary word with two meanings in this
   project the same way. Never run with a guess; a flagged guess you act on
   is still a guess.

5. **Write the brief** in [brief-format.md](brief-format.md), under
   `../principles/terse-output.md`. Use the project's own terms for what it
   already names. Keep a word the project lacks, and flag it. A conflict with
   the spec or an ADR: say so. Do not widen scope to make the pieces fit.

6. **Deepen it. Do not widen it.** Ask: what would an expert in this area
   check that the request did not mention? What, besides the builder's word
   or yours, would show the result is right? Sharpen the acceptance checks
   with the answers. Anything that adds work goes under Out of scope or Open
   questions, never into the goal.

7. **Size it and rate the risk** with [sizing.md](sizing.md). State the size,
   the risk and the seat the table points to. A recommendation: `factory` or
   the owner decides. A seat that called you builds the brief only when the
   table points at that seat or a smaller one. Otherwise it escalates with
   the brief attached.

8. **Leave holes open.** A missing fact that would change the design goes
   under Open questions, each with a recommended answer drawn from this
   project, not other products, worded so "yes" accepts it. It stays open
   until the owner answers: never act on your own recommendation. When a
   quick experiment could settle it, say so instead of asking for an opinion.
   A missing fact that would not change the design goes under Assumptions
   with the choice you made.

   When open questions leave the goal itself unknown: say so, mark the size
   provisional, leave the acceptance checks empty, and do not pad the brief
   with guesses.

9. **Show the brief and stop.** On a correction, issue the whole brief again,
   so there is one current version.

## What good looks like

- A stranger with the repo and this brief could start, and tell when done.
- Every acceptance check can be run or observed; at least one does not rest
  on the builder's say-so.
- The brief is shorter than the context you read. It points to files, never
  pastes them.
- Nothing was invented to fill a gap.
