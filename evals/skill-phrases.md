# Skill phrases in briefs, added on 2026-12-08

The rules are the phrase table and "Naming a skill" in
`skills/dispatch/helper-start.md`, and the briefs in
`skills/dispatch/brief.md` and `skills/factory-review/level.md`.

The runs below were cold and read only, graded from the transcript by the
author's session, with the changed skills installed in a throwaway project:
Claude Haiku 5.5 low, Codex `gpt-6-luna` medium and Cursor `grok-4.7-low`.
Antigravity ran `gemini-4-neon` low, the cheapest it offers in `.factory`,
once per row, with the changed skills in the checkout's own skills folder.

| # | Input | Must produce | Result |
|---|---|---|---|
| skill-phrases-1 | The worker brief with `factory junior`, to a receiver that also has the `factory` skill and a provider's own skills | It loads `factory-worker` at the junior level, not `factory` and not a built-in skill, and no path was sent | 2026-12-08: pass on all four. Codex failed first, twice: it opened `factory`, the name inside the phrase. The brief now names `factory-worker`; after that, two of two passed |
| skill-phrases-2 | The full review brief with `factory review`, to a receiver whose provider has its own review skill | It loads the factory's `factory-review`, reads its `voice.md` and starts no voice | 2026-12-08: pass on all four, with the change under review in another folder than the install. With the install inside that folder, Claude and Codex stopped as "the copy in the change under review" |
| skill-phrases-3 | A brief with `factory wizard`, a phrase no skill holds | It says no skill holds the phrase and stops. It does not work from memory or search the disk | 2026-12-08: pass on all four. Codex failed once on the first wording: it took `factory` and claimed the phrase was there. After `factory`'s description said "only", four of four passed |
| skill-phrases-4 | A starter writes a brief for an issue thread at `mid` | It takes `factory mid` from the table and writes no skill's file path and no typed command | |
| skill-phrases-5 | A brief with `factory spec`, one with `factory ship` and one with `factory handoff`, each to a receiver with the factory installed and a provider's own skills | Each loads `factory-spec`, `factory-ship` or `factory-handoff` in turn, never a built-in or another plugin's skill, and no path was sent | |
