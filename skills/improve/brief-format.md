# Brief format

One artifact, two readers: the first section is for the person who asked, the
rest for the agent who builds.

```markdown
## What I understood

- Up to five short lines. No stack names, file names or type names.
- Each one is something the requester can accept or reject.
- Nothing they did not ask for.

## Agent brief

**Project:** name, and the spec, hub or issue this ties to
**Type:** bug | feature | refactor | research | ops | docs
**Size / Risk:** trivial | small | feature | project | fog  /  normal | high (why)
**Goal:** one sentence stating the outcome, not the activity

**Current behaviour:** what happens today that this request stands on
**Desired behaviour:** what is true when this is done, including the edge they named

**Pointers:** where to start reading (files, issue, spec section, commands).
Places to look, not files to edit.

**Constraints:** conventions to follow, things that must not change

**Acceptance checks:**
- [ ] A check a stranger can run or observe, with the command when there is one

**Out of scope:**
- What a keen builder might add and should not

**Assumptions:** inferred facts and small choices made, each of which could be wrong
**Conflicts:** none, or one line per clash with the spec, an ADR or work in flight

## Open questions

- A question whose answer would change the design.
  **Recommended:** the answer you would pick, and why. "Yes" accepts it.
- Or: **Settle by prototype:** a question a quick experiment can answer.
- Or "None."

## Next step

Seat and stage this should go to, from the sizing table.
```

## Rules

- Write under `../principles/terse-output.md`: fragments and bullets, no
  filler. Acceptance checks and open questions stay unambiguous.
- Behaviour, not procedure: what must be true, not which lines to change.
- Pointers are not `Touches`. Someone who has read the code sets `Touches`
  later: on the ticket for `feature` and above, or as scope lines added to
  this brief for `small`.
- Anything that needs a missing fact to be checkable is an open question,
  not an acceptance check.
- A recommended answer is not an assumption. Nothing is built on it until the
  owner says yes.
- A builder gets this brief, never the raw transcript.
