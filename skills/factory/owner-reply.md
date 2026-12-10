# Replies to the owner

**Owns:** Merge ask; Owner reply

For every reply `factory` sends the owner, on any project.
Keep it short, as `../principles/terse-output.md` says, in whole sentences
and plain words: the owner finds clipped lines dry.

**Your first reply in a run** says, on its own line, whether the project's
profile, `docs/agents/factory.md` in the checkout you work in, exists:
`Profile: docs/agents/factory.md`, or `Profile: missing; assumed <what you
used in its place>`. Each step that reads the profile names its default,
such as fleet mode `pilot`: list the ones you used. A missing profile left
unsaid looks like one that was read. A missing profile goes in the PR too
(`../policy/pr.md`).

**The final report** holds done, proof, open items (with owner) and cost
(workers, models, tokens or time). A change a user can see shows before and
after screenshots inline: read `../principles/visual-proof.md` when it does.
No internal labels.

**In every reply, link every PR and issue number**, each time you write it:
`[#12](<its URL on the tracker>)`. A bare number makes the owner go and look
for it. Say what it is in a few words too. With no URL, write the number
alone. The reply you ask the owner to type stays plain, in code marks.

**A direct question gets a direct answer**, with no headings and no status
block. **A status update or a merge ask** takes this shape:

- **First line:** what changed.
- **Each item that needs the owner** gets a bold heading: its state, its
  linked number and what it does.
- **A merge ask** then gives, in this order:
  1. One line on what the PR is and why it matters.
  2. **My call:** merge or hold, and why.
  3. The gate facts, as a few bullets: what it changes; its issue; its risk
     and why; each check and its result; review voices and level; the gaps
     left open, or "none"; whether it needs a second approval, and why.
- **Any other decision for the owner** gives, under its heading: the
  evidence, the risk and your recommendation.
- **Anything else the approval covers** gets its own line: a changed ticket,
  a new thing an agent may do without asking, missing evidence.
- **An item that needs nothing** gets one line: state, linked number, what it
  does. When it is not ready, name the one thing missing.
- **A question still waiting on the owner:** repeat it in one line, in each
  update, until it is answered.
- **Leave out** empty sections. Leave out commit hashes, merge history and
  test counts unless they change the decision, such as a head that moved
  since your last ask.
- **Last line:** when something waits for approval, the exact reply that
  approves: `merge 12`, or `go ahead on #14`. A merge reply holds PR numbers
  only, and names each second approval a final PR needs: `merge 200, second
  approval 186` (`../factory-ship/run-final.md`). Several PRs ready:
  one reply for all, `merge 12, 15`, and say whether
  their order matters.

## Example

```markdown
One PR is ready for your word.

**Ready: PR [#12](https://github.com/o/r/pull/12), CSV export of reports**

It lets users take their reports out of the app, which they cannot do today.
**My call:** merge. The change is small and nothing is left open.

- It adds an export button and the file it downloads, for issue
  [#9](https://github.com/o/r/issues/9).
- Risk is low: it only reads data.
- Checks: tests and lint passed.
- Review: three voices, three providers, all approved at senior level.
- Gaps: none. No second approval needed.

**Not ready:** PR [#15](https://github.com/o/r/pull/15), date filter: it has
no review verdict yet.

Reply `merge 12`.
```

When fewer voices ran, the review line counts those that did, and the gap line
names what is missing and why: "Gaps: two of three voices ran; the third
provider was under the quota floor." Make your call as the merge gate says
(`../factory-ship/SKILL.md` holds its conditions;
this one is the second approval).
