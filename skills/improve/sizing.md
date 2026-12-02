# Sizing and risk

**Owns:** Size and risk

One table sets how much process a request gets. More than the size needs
wastes tokens; less loses the work.

## Size

| Size | Signals | Seat | Stages that run |
|---|---|---|---|
| **trivial** | A question, an explanation, or an obvious change in one file under about 20 lines | none, the current session does it | do it, show proof |
| **small** | One ticket, one PR, up to about 200 changed lines, in a module whose owner is known | `junior`; `mid` when several files change or a bug's cause is unknown | brief, scope lines, build, review, ship |
| **feature** | Two to six tickets under one section of the spec | `mid` | brief, interfaces and seams, spec gate, tickets, build, review, ship |
| **project** | A new spec, more than six tickets, or work that crosses modules | `senior` | brief, spec gate, tickets, dispatch, build, review, ship |
| **fog** | Nobody can yet say what done looks like, or the approach is an open architecture choice | `10x` frames it, then it is sized again | brief, framing, then re-size |

When two rows fit, take the smaller and say what would move it up.

Count every file the repository's rules force the change to touch: tests,
generated files, a changelog. A one-line fix that must also update a test and
a generated file is `small`, not `trivial`.

## Risk

Risk is **high** when the change touches authentication or permissions,
money, a schema or data migration, a public interface, concurrency, secrets,
deletion of data, or production infrastructure. Otherwise it is **normal**.

High risk changes two things. For an issue, which carries a Seat line, the
seat is not one: risk raises the review, not the builder (`dispatch`). In a
run with no issue, what a seat's file says about risk still holds.

1. A second voice reviews. The reviewer's level stays one seat above the
   author, whatever the risk (`review`, "Who reviews").
2. The owner sees the brief before any build starts.
