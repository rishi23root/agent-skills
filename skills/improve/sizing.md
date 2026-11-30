# Sizing and risk

One table sets how much process a request gets. More than the size needs
wastes tokens; less loses the work.

## Size

| Size | Signals | Seat | Stages that run |
|---|---|---|---|
| **trivial** | A question, an explanation, or a change that is obvious, in one file, under about 20 lines | none, the current session does it | do it, show proof |
| **small** | One ticket, one PR, up to about 200 changed lines, in a module whose owner is known | `junior`; `mid` when several files change or a bug's cause is unknown | brief, scope lines, build, review, ship |
| **feature** | Two to six tickets under one section of the spec | `mid` | brief, interfaces and seams, spec gate, tickets, build, review, ship |
| **project** | A new spec, more than six tickets, or work that crosses modules | `senior` | brief, spec gate, tickets, dispatch, build, review, ship |
| **fog** | Nobody can yet say what done looks like, or the approach is an open architecture choice | `10x` frames it, then it is sized again | brief, framing, then re-size |

When two rows fit, take the smaller and say what would move it up.

Two to six alike `trivial` or `small` issues may share one PR as a batch:
one `small` of up to about 300 lines, its reason in the PR description.
Propose it when the conditions in [../tickets/SKILL.md](../tickets/SKILL.md),
"One PR per ticket, a join, or a batch", hold.

Count every file the repository's rules force the change to touch: tests,
generated files, a changelog. A one-line fix that must also update a test and
a generated file is `small`, not `trivial`.

## Risk

Risk is **high** when the change touches any of: authentication or
permissions, money, a schema or data migration, a public interface,
concurrency, secrets, deletion of data, or production infrastructure.
Otherwise it is **normal**.

High risk changes three things:

1. The seat moves up one (`junior` to `mid`, `mid` to `senior`).
2. A second voice reviews. The reviewer's level does not move with risk: it
   stays one seat above the author (`review`, "Who reviews").
3. The owner sees the brief before any build starts.
