# Smoke test

Signed in is not the same as able to run. Before a provider or model's first
use on this machine, as worker or reviewer, start it once in the mode its role
gets, with a trivial task: reply `ok from <model>`, run one read-only command,
quote the output. It passes only on a run you saw. A failed start costs one
cold start here, not retries on a real ticket. Once a run has confirmed it,
skip this.

**Applies when:** setup proves a provider, or dispatch is about to use a model
that no run on this machine has confirmed.
