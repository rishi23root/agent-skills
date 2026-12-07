# Thread models

`harness/scripts/launch.mjs` reads this file, which describes this machine, not a project, so no project override applies.

## Thread models

| Tier | Provider instance | Model | Effort option | Peer instance | Peer model | Peer effort option |
|---|---|---|---|---|---|---|
| frontier | `antigravity` | `claude-opus-5-5` | `thought_level` | `claudeAgent` | `claude-opus-5-5` | `effort` |
| workhorse | `antigravity` | `gemini-4-neon` | `thought_level` | `claudeAgent` | `claude-sonnet-5-5` | `effort` |
| fast | `antigravity` | `gemini-4-hydrogen` | `thought_level` | `claudeAgent` | `claude-haiku-5-5` | `effort` |
