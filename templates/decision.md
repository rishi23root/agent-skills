# Decisions

Why this project is the way it is. Setup copies this file to `decisions.md`.

- **Append only.** A new entry goes at the end, in the PR that carries the
  change. Never rewrite or delete one. To reverse a decision, add an entry
  that names the old one.
- **A build never opens it**, and no task reads it at the start. Open it only
  to plan, to review, or to find what caused a regression. Then search for
  the file or module; never read the whole file, however short.

An entry, with no blank line inside it, so a merge keeps it whole:

```markdown
## <YYYY-MM-DD>: <the decision, in one line>
- **Why:** <the reason, and what showed it>
- **Turned down:** <each other option and why not, or none>
- **How it works now:** <what changed, by file or module, and the behaviour, in a few lines>
- **Links:** issue <url>, PR <url>
- **Replaces:** <the old entry's heading; leave this line out when none>
```
