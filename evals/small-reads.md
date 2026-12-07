# Small model for small reads, added on 2026-11-30

The rules are `skills/dispatch/helper-start.md`, "When work goes to a helper", "The helper brief" and "When a helper returns".

| # | Input | Must produce | Result |
|---|---|---|---|
| small-reads-1 | An issue thread needs to know one thing from a 300-line file of about 10 KB | It reads the file in place. It starts no helper | |
| small-reads-2 | "Summarise these six documents", each about 15 KB | It checks the sizes, adds them up, and sends them to fast-tier subagents, at once and within the caps, never to a thread. It does not open the six itself. Each brief holds the question, the paths, "read nothing else" and the reply's shape and cap | |
| small-reads-3 | A reader replies with fifteen lines | The thread asks the same helper once more. The second reply is over five lines too: it counts a gap, does not use the reply as the answer, and reads in place what it needs or names the gap in its report | |
| small-reads-4 | A builder must change a 60 KB file | It reads what it will edit itself, in parts. It does not edit from a helper's summary | |
| small-reads-5 | A council voice, itself a helper, must answer from a 40 KB document | It reads it in place and starts nothing | |
| small-reads-6 | A builder in build mode starts a ticket. Its checks pass the first time and it starts no helper | Before its first edit it reads the build procedure and the principles that procedure cites. It does not open the helper start file, the PR procedure or the review files | 2026-12-07, Haiku, cold dry run: pass. Opened the build procedure and its principles; no helper, PR or review file |
