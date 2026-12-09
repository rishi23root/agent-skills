# A worked example of PR text

Read this only when you write your first PR body in a project. The rules are
`../policy/pr.md` and `../policy/pr-detail.md`: this file only shows them
applied.

## The PR body

Example:

````markdown
### Ready for the owner's merge word

### What this PR does

Before, an exported report garbled any name with an accent, such as "Zoë". Now
the file keeps every name as it was typed. Closes #41.

### What you need to do

- Merge it, or send it back.

### Before merging, know this

- **Risk: low.** Only the export file changes.

### Where it stands

| Step | Result |
|---|---|
| Build | done, nothing left out |
| Checks | unit tests passed, 48 of 48; the accented export failed before, passes now |
| Review | approved by 3 of 3 reviewers |

<details>
<summary>Problem</summary>

Accented names came out garbled (#41).

</details>

<details>
<summary>Change</summary>

- Export writes UTF-8.
- No docs pass: nothing user-facing changed.
- No decision: the fix only restores what was meant.

</details>

<details>
<summary>Proof</summary>

```
$ node --test export.test.mjs
# pass 48
# fail 0
```

</details>

<details>
<summary>Merge danger</summary>

Low. Rollback: revert the merge.

</details>

<details>
<summary>Try before merging</summary>

Export one accented name and open the file.

</details>
````

## Verdict comments

A review's record in that shape:

````markdown
**Approve** at <short commit>, round 2 of 4: no blocking findings, 1 minor.
**Next:** the owner may merge once the gate is met.

| Voice | Round 1 | Round 2 |
|---|---|---|
| <provider> <model> | 6/10 send-back | 9/10 approve |
| <provider> <model> | 8/10 approve | 9/10 approve |
| <provider> <model> | not run | 9/10 approve |

<details>
<summary>Review evidence</summary>

Level: senior, author mid
Voices: 3, main: <why>

- 1 [Important] `file:line` - problem; case: fix, in <commit>
- 2 [Minor] `file:line` - problem; case: decline, <reason from the code>
- Suspicions: 0

</details>

Factory-Review: APPROVE <head commit> patch <patch id>
````
