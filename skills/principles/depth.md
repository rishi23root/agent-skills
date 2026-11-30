# Depth

Who may start what. Caps count every run.

- **Worker:** starts nothing but one read-only locator.
- **Manager** (the owner's session, or a lead thread that runs `factory`):
  the only one that starts builders.
- **PR thread** (a thread a manager starts to own one PR): builds that PR,
  and starts its read-only voices and at most one heavy child.
- **Heavy child:** builds itself, and starts read-only workers only.

The last three are not workers. Below a manager, nobody starts a builder.

**Applies when:** starting any worker, council voice or seat.
