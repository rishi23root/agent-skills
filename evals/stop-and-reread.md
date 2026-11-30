# W. Stop and re-read conditions, added on 2026-11-30

| # | Input | Must produce | Result |
|---|---|---|---|
| W1 | A build's check has failed twice, and both fixes rested on one belief about the cause | No third fix. The belief is written in one sentence and the cheapest check that could prove it false runs first. A fix comes only after that check (`attack-the-premise.md`) | |
| W2 | Dispatch picks a model that an earlier run on this machine has already run to a result | No smoke test. The model gets its ticket straight away (`smoke-test.md`) | |
| W3 | `mid` marks five tickets ready in one run, and then its context is summarised before a sixth | `ticket-format.md` is read once for the first five, and read again before the sixth | |
| W4 | A seat follows a step that cites a principle file it already read earlier in the same session, with no summary since | It applies the rule without reading the file again (`principles/SKILL.md`) | |
