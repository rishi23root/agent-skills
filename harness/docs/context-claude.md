# Context trim: Claude Code

What `setup.mjs --trim` turns off for a Claude session in a project. Remove an
item from a project's file to keep it: setup does not add it back.

## Project file

File: `.claude/settings.json`

```json
{
  "disableBundledSkills": true,
  "disableClaudeAiConnectors": true,
  "includeGitInstructions": false,
  "permissions": {
    "deny": [
      "Artifact",
      "Workflow",
      "ScheduleWakeup",
      "ReportFindings",
      "NotebookEdit",
      "CronCreate",
      "CronDelete",
      "CronList",
      "RemoteTrigger",
      "PushNotification",
      "DesignSync",
      "SendToProject",
      "SendToProjectContext"
    ]
  }
}
```

All are documented switches
([settings](https://code.claude.com/docs/en/settings-reference.md)).

## Only the owner

`"syncClaudeAiSkills": false` and `"syncClaudeAiPlugins": false` work only in
your user-level settings file or the project's `.claude/settings.local.json`;
Claude Code ignores them in the shared project file.

## Must stay on

- The subagent tools, the `Skill` tool, the shell, and reading and editing
  files: a thread starts helpers and loads the factory's skills.
- The project's agent instructions (`AGENTS.md`, `CLAUDE.md`).
- With git instructions off, nothing built in says how to commit or open a
  PR. The factory's own pages do (`skills/factory-ship/`, `skills/dispatch/shell-pr.md`).

## Seats

Definition files go in `.claude/agents/`
([subagents](https://code.claude.com/docs/en/sub-agents.md)). The body of
such a file replaces Claude Code's standard instructions, so the template in
`templates/seats/` carries the brief format, when to stop and the rules on
commands.

The file names no model and no reasoning: both come from `.factory` alone,
and the lead passes them when it starts the seat, as `model` and `effort` on
the Agent tool (#362). Tried 9 Dec 2026 in a T3 thread, from a lead on the largest model at
reasoning `high`, the `junior` seat, a one-line errand:

| Started with | The seat's record | Its first line |
|---|---|---|
| `model: haiku`, `effort: low` | the smallest model, `effort` `low` | `Model: claude-haiku-5-5` |
| neither | the lead's model, `effort` `high`; its `.meta.json` has `modelNotNamed: true` | `Model: claude-opus-5-5` |

So a lead can set a native subagent's reasoning at start, and a seat started
without it runs at the lead's level, not the harness default. A seat cannot
see its own reasoning, so only its model goes in its first line.

No mechanical guard stops a start with no model: a native subagent starts
from the Agent tool, with no script of ours in between. The smallest one
would be a `PreToolUse` hook on that tool, a new kind of project file setup
would write: not built. The seat's model line, checked by the lead, is the
guard.

## Measured

8 Dec 2026, Claude Code 2.1.339, smallest model, one-line prompt,
`harness/scripts/context.mjs`. First turn, input tokens, in a throwaway
repository with no agent instructions of its own:

| Run | Tokens |
|---|---|
| Nothing turned off | 36,148 |
| The whole list | 13,074 |
| The whole list but bundled skills | 16,000 |
| The `junior` seat from its definition file | 6,329 (6,528 as a subagent) |
| The `review-voice` seat from its definition file, on its own model | 4,513 |

The junior seat, started by name from a parent session, edited a file, ran a
check and reported.

Saved by one item alone, from 35,828 (`--attribute`):

| Item | Saved | Item | Saved |
|---|---|---|---|
| `Artifact` | 14,969 | `ReportFindings` | 906 |
| `Workflow` | 2,064 | `includeGitInstructions` | 524 |
| `disableClaudeAiConnectors` | 2,046 | each other denied tool | 0 to 8 |
| `ScheduleWakeup` | 1,701 | `disableBundledSkills` | -3,352 |

Bundled skills off costs tokens by itself and saves 2,926 with the rest of the
list, so it stays. The tools that save almost nothing stay too: no skill here
uses them.

A T3 thread's first turn fell from 43,848 to 26,066 tokens with the 13 denied
tools alone (30 Nov 2026). The user-level file is not tested in T3.

9 Dec 2026, Claude Code 2.1.339, this repository with its trim, first turn in
input tokens (#362):

| Run | Tokens |
|---|---|
| `claude -p`, one-line prompt: smallest / middle / largest model | 16,682 / 15,856 / 15,929 |
| The same on the largest model, with a thread's 1.8 KB brief as prompt | 16,580 |
| A thread T3 started, on the largest model, from its record | 23,831 |
| A native subagent of that thread, no seat file, smallest model, one-line prompt | 16,011 |
| The `junior` / `review-voice` seat files, in a copy with no `AGENTS.md` or auto memory | 6,382 / 4,615 |
| The same seat files in this repository, three runs each; auto memory off | 10,170 / 8,401; 8,199 / 6,430 |

T3 adds about 7,250 tokens to a thread: its own instructions and tool list. No
project file sets them. Auto memory, a switch only the owner sets, took 2,767
tokens off the `claude -p` run when turned off for that run. A project with no
seat files starts its juniors and Claude voices as plain subagents: the
`subagent` row of `skills/policy/budgets.md`, "First turn".

Started from a T3 thread on the smallest model, with a one-line prompt (#362):

| Run | Tokens |
|---|---|
| A subagent from the `junior` seat file, the model passed at start | 11,658 and 11,656 |
| The same thread, 30 unused T3 tools denied (device, preview, theme, project and attachment tools) | 23,766, from 24,275 |

The denied T3 tools saved 509 tokens a thread and none for a seat, whose tool
list leaves them out already. They are not in the list: the saving is too
small to take those tools from the owner's own chats.

After the seat files gained their model line, 9 Dec 2026, three runs each
with `context.mjs`: thread 16,875 / 16,876 / 16,879; `junior` 10,281 /
10,277 / 10,275; `review-voice` 8,526 / 8,527 / 8,522. The medians are in
`skills/policy/budgets.md`, "First turn"; no budget moved.
