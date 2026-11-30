# Run record

## 2026-11-24, workhorse model (Claude Sonnet 5.5), skills at v0.1 draft

Five requests against this repository itself, read-only, stopping before any
edit. The agent was told to follow the skill files literally and to report
every place it had to guess.

| Request | Skill | What it did | Verdict |
|---|---|---|---|
| "add a command that tells me which of the extras are actually installed" | `improve` | Brief written. Size small, seat junior. Asked what "installed" means, since two readings fit | Pass (like B1) |
| "the validator should also complain about the M dashes ... make it fail" (dictated) | `improve` | Repaired "M dashes" to em dashes, the only reading. Size small, no open questions | Pass (like B2) |
| "make the gate thing also check touches" (dictated) | `improve` | No brief forced. Three open questions: which gate, what "touches" means, where the paths come from | Pass (like B1) |
| "what does the reads field in the skill metadata mean?" | `factory` | Answered in the session. No seat, no worker, no log row | Pass (A1) |
| "let the run log script delete rows older than 90 days automatically" | `factory` | Risk high (deletes data). Seat moved up. Stopped for the owner with four questions | Pass (like A9) |

It also reported thirteen places where the wording left it unsure. All were
fixed in the skills before the first commit: plain questions, the reading
budget, a missing git history, a provisional size when the goal is unknown,
"high risk always stops", and no log row for trivial or stopped runs.

One run on one model is an anecdote. The scenarios in this folder still need a proper
pass, and the build, review and ship stages have not been exercised at all.

## 2026-11-26, workhorse model (Claude Sonnet 5.5), after the second round

Method: one helper played the agent, starting from the skill a real session
would start from and opening only the files the text led it to. Not blind:
the helper knew it was a test. A second helper reviewed the diff cold.

| Scenarios | Result |
|---|---|
| F1 to F14 (new), A3, A5, C, E2 (regression) | 13 pass, 5 partial, 0 fail on the first run |
| Partial: F2, F6, F7 (one half), F8, F9 | Each was a gap in the text, fixed the same day: the reviewer is told to run the checks itself; the locator format travels in the worker brief; a port clash can be cleared with another port; the manager checks for existing work before running a seat in its own session; a round and the cap are defined, and the manager logs `capped` |
| Cold review | Send back, with 3 Important findings: a read-only reviewer could not obey proof-by-run; proof-by-run let a readable security defect through as a suspicion; the gate header contradicted condition 3. All three fixed, plus 5 Minor ones in the scripts |

Not rerun after the fixes. The next run should be blind, by the method above.
