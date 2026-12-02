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
- **Seat:** junior | mid | senior
- **Risk:** normal | high
- **Touches:** <paths or globs this ticket may change>
- **Must not touch:** <paths or modules that are off limits>
- **Seam to test:** <public boundary, and the check to run there>
- **Runs on:** <the port and local database name this ticket uses, or none>
- **Blocked by:** <ticket links, or an open final PR, or none>
- **Base:** default branch | <branch of the blocking ticket> | <the run's integration branch>
- **One PR with:** <issues> (only on a group's lead; else leave the line out)
```

## Why each line exists

| Line | What goes wrong without it |
|---|---|
| Seat | The ticket goes to a model too weak or too expensive for it |
| Risk | A risky change gets a routine review |
| Touches | Two builders edit one file and one branch is thrown away |
| Must not touch | A builder "tidies" a module someone else depends on |
| Seam to test | Tests hit internals and break on the next refactor |
| Runs on | Two builders use one port or local database. A worktree separates files, not ports or data |
| Blocked by | A ticket is built before the thing it needs exists |
| Base | A stacked ticket is cut from the wrong branch and cannot merge |
| One PR with | A group's thread leaves a member unbuilt (`../ship/integration-branch.md`) |

Any overlap in `Touches` with a ticket in flight makes the new ticket wait
(the clone gate in `dispatch`).
