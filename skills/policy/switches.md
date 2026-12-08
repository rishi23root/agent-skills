# Switches

**Owns:** Policy: switches

**Read when:** you need a switch's values or its default. A project's profile
may name its own copy of this file under `## Policy`; then read that copy
instead, whole. A project changes a switch in its `.factory`, never here: a
copy may not make a default less careful, and `launch.mjs` reads this file.

## Switches

| Switch | Values, most careful first | Default |
|---|---|---|
| File issues | `off`, `draft`, `ready` | `draft` |
| Start work | `ask`, `auto` | `ask` |
| Owner questions | `ask`, `decide` | `ask` |
| Merge into an integration branch | `ask`, `auto` | `auto` |
| Review | `full`, `diff` | `full` |
| Merge into a protected branch | `ask`, `small`, `all` | `ask` |
| Protected branches | branch names, or `default` | `default` |
| Threads at most | `1`, a number, `fleet` | `fleet` |
| Project on hold | `yes`, `no` | `no` |
