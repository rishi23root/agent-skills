# Depth

A worker starts nothing but one read-only locator. Three runs are not
workers. A manager: the owner's session, or a lead thread that runs
`factory`; it alone starts builders. A thread a manager starts to own a PR:
it builds that PR and starts its read-only voices and at most one heavy
child. A heavy child: it may build, itself, and starts read-only workers
only. Below a manager, nobody starts a builder. Caps count every run.

**Applies when:** starting any worker, council voice or seat.
