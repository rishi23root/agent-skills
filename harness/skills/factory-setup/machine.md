# Machine, GitHub, skills and locations

Detail for the first four sections of [SKILL.md](SKILL.md). The script's
table holds each line's fix. This file says what to ask, what a yes allows,
and what stays the owner's act.

## Machine

| Line | Ask | On a yes |
|---|---|---|
| Node, git | Nothing. Give the fix from the table | Nothing. Installing a runtime is the owner's act |
| git identity | "Commit on this machine as this name and this address?" Show the two commands from the table | Nothing. The owner runs them in their own terminal: they write git config, which no agent changes (`../principles/command-check.md`). Then run the script again and take the line from it |

- The table offers the GitHub account's noreply address, which keeps the
  owner's real address out of public history; GitHub still credits the
  commits to them. The owner gives another name or address: use theirs.
- The table offers that address only when `gh` is signed in. A placeholder:
  do the GitHub section first and run the script again.
- An identity set only inside this project counts as `ok`. Say that other
  repositories on the machine still have none.
- Until the owner sets it, an agent that must commit passes the identity per
  command through `GIT_AUTHOR_*` and `GIT_COMMITTER_*` environment variables,
  as `../dispatch/harness.md` says.

### Unused tools

The line `Unused Claude Code tools denied` is for Claude Code only. Owner
does not use it: skip the line. The script reads the project's
`.claude/settings.json` and the user-level `settings.json` (in
`CLAUDE_CONFIG_DIR` when set, else `~/.claude`). It writes neither.

| Line | Ask | On a yes |
|---|---|---|
| Unused tools | Show the list, the numbers and the cost ("Unused tools" in `<repo>/harness/docs/fleet.md`). Then: "Do you want these denied in every project, in your user-level file?" | You still write nothing. Only after that yes, show the block and the user-level file's path. The owner adds it by hand, keeping what the file already holds. When they say it is done, run the script again |

```json
{ "permissions": { "deny": ["Artifact", "Workflow", "ScheduleWakeup",
  "ReportFindings", "NotebookEdit", "CronCreate", "CronDelete", "CronList",
  "RemoteTrigger", "PushNotification", "DesignSync", "SendToProject",
  "SendToProjectContext"] } }
```

- **Numbers:** a T3 thread's first turn fell from 43,848 to 26,066 tokens
  with the list in project-level files (30 Nov 2026, smallest model,
  one-line prompt).
- **Never write the user-level file,** on a yes either: it is an
  account-wide setting, so it is the owner's.

## GitHub

Nothing is written here. The owner signs in, in their own terminal: the
sign-in ends with a token that you must never see.

| Line | Tell the owner |
|---|---|
| GitHub CLI | Install it. The table has the link |
| Signed in | Run `gh auth login`, then say when it is done |
| Scope `repo` | Run the `gh auth refresh` line from the table. Without it no PR can be opened, commented on or merged, and branch protection cannot be read |
| Scope `workflow` | Optional. Needed only to push a PR that edits a CI workflow file |
| Scopes `unknown` | The token is a fine-grained one, which lists no scopes. Go by the Repository line and the Guards lines. If a later step is refused, the token lacks that permission: say which |
| Screenshots attached | Optional. Without it, visual proof is reported `not run` (`../principles/visual-proof.md`). The Found cell has the `gh` version, the access and the token type; give the fix for the one that falls short. Upgrading `gh` is the owner's act. `unknown`: the owner says whether an attached image uploads here |
| Repository | The account needs write access. With read access only, the owner asks for access or works in a fork they own |

After the owner says they signed in, run the script again and take the
result from it.

## Skills

One line per agent, and one required line: at least one agent must load the
skills, or `/factory` cannot be typed anywhere.

| Way to install | Offer it when | Command |
|---|---|---|
| Plugin | The owner wants the skills in every project, updating themselves | The line in the table, the one in the repository's README |
| Linked into this project | They want to try one project first, or they work on the skills from a clone | `node <repo>/scripts/install.mjs --project <project>` |

- Installing is the owner's decision. Say what the command changes before
  the yes: a plugin installs for the user, in every project; the linker adds
  two skills folders to this project and nothing outside it.
- Run the linker with `--dry-run` first and show what it printed.
- Skip a line for an agent the owner does not use. One agent is enough.
- `unknown`: the agent's own plugin list did not answer. Ask the owner to
  run the table's command and say what it shows.
- The script asks an agent for its plugin list only when that agent has run
  on this machine before, so it creates no settings folder.
- **Antigravity**: its line is about `~/.gemini/config/skills`, read for
  every project, so it can read `missing` while the project's
  `.agents/skills` holds the skills. Say before the yes, and again after an
  install, that no run has yet shown it loading a skill from there
  (`<repo>/harness/docs/fleet.md`, "Antigravity's skills folder"). Its fix writes into the owner's home
  folder, outside the project, and the line alone does not satisfy
  "Reachable in at least one agent".
- A harness that drives other agents shows a thread the skills its
  provider's agent can load, so those agents' lines are the ones that count
  there.
- New skills appear only after the agent session restarts. Setup itself goes
  on. Say so in the last part of your report.

## Locations

The rule is `../principles/locations.md`. The script follows it.

| Line | Means | On a yes |
|---|---|---|
| Factory scripts | The folder the script ran from holds the other scripts too | Nothing. If it is `missing`, this copy is incomplete: install again |
| A skills folder whose `local.md` "does not lead to the scripts" (on a Skills line) | The skills were linked or copied, and `local.md` is gone or names a folder that moved | Run the linker again for that project. It rewrites `local.md`. Never write `local.md` by hand: the installer owns its format |

A plugin install has no `local.md` and needs none: the scripts are found two
folders above each skill.

### The owner's name

Everything written names people by role; a chat reply to the owner may use
their name (`../principles/roles.md`). It is stored only in `local.md`, which
is not in git.

| When | Ask | On a yes |
|---|---|---|
| `local.md` next to this skill has no `owner:` line | "What name may chat use for you? It stays on this machine. Skip it and chat says \"you\"." Never fill in one from git or the account | Show, then run the linker again with the options this install used (`--project` or `--target`, `--copy` if copied) plus `--owner "<name>"`. It writes the line into each skill's `local.md`, and later runs keep it |

Ask once. A line already there is left alone. A plugin install has no
`local.md`: do not ask, and chat says "you".
