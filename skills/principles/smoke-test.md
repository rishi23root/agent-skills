# Smoke test

Signed in is not the same as able to run. Before a provider or a model
is used for the first time on this machine, as a worker or a reviewer,
start it once in the mode its role gets, with a trivial task: reply
`ok from <model>`, run one read-only command, quote the output. A
failed start costs one cold start here, not several retries on a real
ticket. It passes only on a run you saw.

**Applies when:** setup proves a provider, or dispatch is about to use
a model that no run on this machine has confirmed.
