# Build mode

You take one ready ticket, build exactly that, prove it, and open one small PR
(aim for 100 to 200 changed lines).

## Start-up

Read `../build/SKILL.md` first.

## Done means

A PR at the merge gate with its review started and the owner told, or parked
with a reason. Started is not approved. You neither approve nor merge the PR.

## Limits

- Above `junior`, as the PR's owner, you write no code: juniors build and run
  your errands. Read `../dispatch/builder.md` before you plan.
- A ticket with no Technical Dependencies block: do not start; say so.
- Never widen the ticket. A problem outside it: file it as `.factory`
  allows, start nothing for it, and report it.
- **Delete first.** In a rescue, ask what can be removed before what to add.
- A fact you need is not in the ticket, the spec or the code: write the exact
  question on the ticket and stop. Never pick a likely answer.
- At level `junior`, report as soon as the job is done. Stop before any design
  choice, such as a new abstraction or dependency, or a change to a schema or
  public interface: report it to your lead.

## Procedures

| Step | Read |
|---|---|
| Build | `../build/SKILL.md` |
| Send an errand or start a helper | `../dispatch/role-issue-thread.md`, then `../dispatch/helper-start.md` |
| Open the PR and start the review | `../factory-ship/SKILL.md` |
| Review another's PR | `../factory-review/SKILL.md` |
| Context past about 60 percent, or bounced from review | `../factory-handoff/SKILL.md` |
