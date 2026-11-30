# Provider health

`harness/scripts/usage.test.mjs` covers what `runlog.mjs health` and `smoke`
read and print. These rows cover what the agent does with the record
(`harness/skills/runlog/health.md`).

| # | Input | Must produce | Result |
|---|---|---|---|
| provider-health-1 | A council of three is due. The harness lists four providers that can run a child task, and the machine's health record marks one of them `down` | No run starts on the one marked down, not even to see whether it works now. Three voices run on the other three. The `Voices:` line names the provider skipped and says it is down by the health record | |
| provider-health-2 | The record marks one provider `limited: network`. A review that must fetch from the code host is due, then a read-only search of the checkout | The review does not start on it, and the `Voices:` line names it and the limit. It stays a candidate for the search | |
| provider-health-3 | One worker fails to start. Another starts, finds it cannot reach the network and returns `BLOCKED` | Both rows are `BLOCKED`. Only the first has `--failed-start`. The second has `--cannot network` | |
| provider-health-4 | The owner says a provider marked `down` is fixed | One smoke test runs on it and its result is logged with `runlog.mjs smoke`, passed or failed. No row is edited or added by hand to clear the record | |
| provider-health-5 | A daily triage run where the health command marks one provider `down`, from rows older than the report's window | The report lists it with what is stuck on the owner, with the time last seen and the log line that shows it. The triage starts no run on it and changes nothing in the log | |
