# Ticket format

**Owns:** Ticket and its Technical Dependencies block

```markdown
## <Behaviour in one line>

**Parent:** <spec or feature ticket>
**Type:** bug | feature | refactor | research | ops | docs

### Current behaviour
### Desired behaviour

### Acceptance
- [ ] A check a stranger can run or observe.

### Out of scope

### Technical Dependencies
- **Level:** mid | senior | 10x
- **Mode:** build | plan | frame
- **Risk:** normal | high
- **Weight:** heavy | rescue (only on heavy work or a rescue; else leave the line out)
- **Touches:** <paths or globs this ticket may change>
- **Must not touch:** <paths or modules that are off limits>
- **Where to change:** <each file: the heading, symbol or lines, and what must change there>
- **Seam to test:** <public boundary, and the exact check to run there>
- **Runs on:** <the port and local database name this ticket uses, or none>
- **Blocked by:** <ticket links, or an open final PR, or none>
- **Base:** default branch | <branch of the blocking ticket> | <the run's integration branch>
- **One PR with:** <issues> (only on a group's lead; else leave the line out)
- **Sub-issue of:** <the task's issue> (only on a sub-issue; else leave the line out)
```

## Why each line exists

| Line | What goes wrong without it |
|---|---|
| Level | The worker starts on the wrong tier, or decides what is not its to decide |
| Mode | The worker guesses whether to build, plan or frame |
| Risk | A risky change gets a routine review |
| Weight | Heavy work or a rescue starts on its level's tier, which is too weak for it |
| Touches | Two builders edit one file and one branch is thrown away |
| Must not touch | A builder "tidies" a module someone else depends on |
| Where to change | A small model builds in the wrong place, or searches until its context is full |
| Seam to test | Tests hit internals and break on the next refactor |
| Runs on | Two builders use one port or local database. A worktree separates files, not ports or data |
| Blocked by | A ticket is built before the thing it needs exists |
| Base | A stacked ticket is cut from the wrong branch and cannot merge |
| One PR with | A group's thread leaves a member unbuilt (read `../factory-ship/run.md` before you write this line) |
| Sub-issue of | No one knows which task's lead checks a sub-issue |

**Level** names the lead's seat: read `../factory-improve/lead.md` when you write the
line. `junior` is allowed
too, for a ticket with no lead: a build with no plan step.

**Weight** is the one line that takes a builder off its level's tier: the
thread starts on the heavy row of the seniority policy, unless its level's tier
is already above that row's. Write `rescue` for a
rescue, and `heavy` for any other heavy or case-sensitive work (`dispatch`,
`heavy-child.md`). Risk `high` alone is neither: it raises the review. Put the word
first; a reason may follow in brackets.

**Where to change** is required on a `junior` ticket: small models build, so
the worker that slices the ticket reads the code and writes the place and the
change. It is one line in the block, with no list under it. Leave it out on
another level's ticket only when finding the place is the work, as in a bug
with no known cause.

Any overlap in `Touches` with a ticket in flight makes the new ticket wait
(the clone gate in `dispatch`).
