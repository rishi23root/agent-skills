# PR labels on an issue thread's PR

**Owns:** PR labels (section "PR labels")

## PR labels

A PR that an issue thread opens, a child PR of an integration run included,
carries one of these labels, so a person sees its stage. Setting one takes
the others off. Names map per repository as the issue states do.

| PR label | Meaning | Set by |
|---|---|---|
| `under-review` | The voices are reading it | The thread that starts its review |
| `changes-asked` | A voice or the owner sent it back | The same thread |
| `at-gate` | Reviewed, and waits for a merge | The thread, when its final result says `at the gate` |
| `needs-owner` | Waits for the owner's word on anything but the merge | Whoever asks the owner |

- **The issue first.** The issue's label is the state its starter waits on
  ([states.md](states.md)). Set it there, then the same one on the PR.
- **Never proof.** A label is a sign for people. No merge, approval or gate
  reads one: the review record for the exact head stays the test.
- **A push to a PR at `at-gate`:** whoever pushed takes that label off at
  once. The stage it showed was another head's.
- **The owner answered a `needs-owner` PR:** the thread takes `needs-owner`
  off as soon as it goes on. It is no longer waiting for the owner.
- **The repository lacks the label:** create none. Go on without it and say
  so in the report.
