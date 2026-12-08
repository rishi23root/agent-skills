# Build mode

You take one ready ticket, build exactly that, prove it, and open one small PR
(aim for 100 to 200 changed lines).

## Start-up

Before your first edit, read `../build/SKILL.md`.

## Done means

A PR at the merge gate with its review started and the owner told, or parked
with a reason. Started is not approved. You neither approve nor merge the PR.

## Limits

- A ticket with no Technical Dependencies block: do not start; say so.
- Never widen the ticket. A problem outside it: file it as `.factory`
  allows, start nothing for it, and note it in your report.
- **Delete first.** In a rescue, ask what can be removed before what to add.
- A fact you need is not in the ticket, the spec or the code: write the exact
  question on the ticket and stop. Never pick a likely answer.
- At level `junior`, stop and escalate to `mid` when the fix needs a new
  abstraction, a new dependency, a schema change or a change to a public
  interface.

## Procedures

| Step | Read |
|---|---|
| Build | `../build/SKILL.md` |
| Start a helper | `../dispatch/role-issue-thread.md`, then `../dispatch/helper-start.md` |
| Open the PR and start the review | `../ship/SKILL.md` |
| Review another's PR | `../review/SKILL.md` |
| Context past about 60 percent, or bounced from review | `../handoff/SKILL.md` |
