# Sizing and risk

**Owns:** Size and risk

One table sets how much process a request gets. More than the size needs
wastes tokens; less loses the work.

## Size

| Size | Signals | Mode | Stages that run |
|---|---|---|---|
| **trivial** | A question, an explanation, or an obvious change in one file under about 20 lines | none, the current session does it | do it, show proof |
| **small** | One ticket, one PR, up to about 200 changed lines, in a module whose owner is known | build | brief, scope lines, build, review, ship |
| **feature** | Two to six tickets under one section of the spec | plan | brief, interfaces and seams, spec gate, tickets, build, review, ship |
| **project** | A new spec, more than six tickets, or work that crosses modules | plan | brief, spec gate, tickets, dispatch, build, review, ship |
| **fog** | Nobody can yet say what done looks like, or the approach is an open architecture choice | frame, then it is sized again | brief, framing, then re-size |

Above `trivial`, name a level, the lead's seat: read [lead.md](lead.md) when
you pick it.

When two rows fit, take the smaller and say what would move it up.

**A size the owner states stands.** When the owner's message names a size,
use that row and run every stage it lists, even when the task looks smaller.
Do not argue it down by cost: the owner may be testing the path that size
takes. Write `(set by the owner)` after the size on the brief's Size line,
so the owner sees it held.

Count every file the repository's rules force the change to touch: tests,
generated files, a changelog. A one-line fix that must also update a test and
a generated file is `small`, not `trivial`.

## Risk

Risk is **high** when the change touches authentication or permissions,
money, a schema or data migration, a public interface, concurrency, secrets,
deletion of data, or production infrastructure. Otherwise it is **normal**.

High risk changes two things. For an issue, which carries a Level line, the
level is not one: risk raises the review, not the builder (`dispatch`). In a
run with no issue, risk `high` work is `senior`'s: a `junior` or `mid` worker
escalates it.

1. A second voice reviews. The reviewer's level stays one level above the
   author (`senior` at the highest), whatever the risk (`factory-review` says
   who).
2. The owner sees the brief before any build starts.
