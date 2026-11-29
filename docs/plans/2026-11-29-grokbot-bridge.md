# Plan: wake Grok Bot when a turn ends on backroom (2026-11-29)

Status: **plan only, waiting for the owner's approval.** Nothing is
installed. Item 8 of spec #44 (approved 2026-11-28), tracked in issue #52.
Written by the manager after reading the upstream repository at the pinned
commit.

## The decision

1. **Install the smallest part of the bridge that does the job.** The job is
   one thing: a finished turn in a worktree that Grok Bot launched wakes Grok
   Bot. That needs the `Stop` hook, `notify.sh`, its config parser and the
   script that stores the webhook. Nothing else is copied.
2. **Do not run upstream `install.sh`.** It also writes `~/.codex/hooks.json`,
   adds `Notification` and `UserPromptSubmit` hooks to every Claude config
   directory, and copies the Atoll, registry and OpenBot helpers. Each of
   those is a separate decision. Phase 2 lists them.
3. **Pin one commit and check file hashes.** Upstream changed ten times in
   November. A later commit is a new review, not an update.
4. **Reference upstream, never vendor it.** No upstream file is copied into
   this repository. `upstream.lock.json` is not used: it lists skill
   libraries, and `scripts/sync-upstream.mjs` and the extras generator read
   every source in it as one. The pin lives here instead, in the same shape.

## The pin

| Field | Value |
|---|---|
| Repository | `https://github.com/DoubleDipCode/grokbot-t3-bridge.git` |
| Commit | `4938ea98d0b81ae7641671fd45a94392f888c4a2` (2026-11-27, upstream `HEAD` on 2026-11-29) |
| License | MIT |
| `hooks/notify.sh` | sha256 `7db0eb977cf4344b0d2594bc425deac5342b031e7219c6b0c27903a885c7bfe1` |
| `hooks/config-lib.sh` | sha256 `0c2b4e2f9f57aa80d902f1d9aa60a86790bd164a1044556059b42e6b929f3446` |
| `hooks/set-webhook.sh` | sha256 `b019a5a98fb83b18985771cd084f249669d2b652735d6192a12730ad1c6de800` |

## Read-through of the hook

`notify.sh` is 974 lines of bash. It runs on **every** turn end of **every**
Claude Code session on backroom, not only Grok Bot's. Read at the pinned
commit, with `registry-lib.sh`, `atoll-lib.sh` and `openbot-sign.py` absent,
as this plan installs it.

**What the synchronous part does** (the harness waits for this, timeout 15 s):
reads the hook's JSON from stdin, takes `cwd`, `session_id`,
`transcript_path` and up to 1,500 bytes of `last_assistant_message`, runs
`git rev-parse --show-toplevel`, and writes one timestamp file if the
worktree has a marker. Then it starts a background worker and exits 0. It
never blocks or fails a turn.

**What the background worker reads:**

- `<worktree>/.grokbot` (first line, the bot name, cut to `a-z0-9_-`) and
  `<worktree>/.grokbot-status` (first 2,000 bytes). It also accepts `.atoll`
  and `.atoll-status`.
- `~/.grokbot-hooks/config`, parsed line by line, never run.
- `~/.grokbot-hooks/<bot>.env`, which is **sourced as shell**. It runs as
  code.
- Its own state: `markers.tsv`, `state/`, `notify.log`.
- For the sweep, every worktree in `markers.tsv`: `git` metadata, `pgrep`
  and `lsof` for harness processes and their working directory, and `find`
  for recently changed files and Claude session logs under
  `~/.claude/projects/`.
- For a marked worktree that has disappeared: `gh pr list` against GitHub
  with the owner's `gh` login, read-only, at most five per run.

**What it writes:** only under `~/.grokbot-hooks/` (mode 700, files 600).
`notify.log` gets a `no-marker <path>` line for every turn of every session,
rotated once at about 1 MB.

**What it sends, and where:** HTTP `POST`s, about marked worktrees only, to
the URL in that bot's env file, with the `Authorization` header from the
same file. One goes at each turn end whose status is new. `needs_input` and
`failed` are sent even when repeated. `waiting` is skipped, then sent once
as `stale waiting` after two hours. The sweep, which any session's turn end
starts, can also send `stalled ...` or `worktree_missing` for another marked
worktree, with an empty `last_message`. The body:

| Field | Content | Can carry private text |
|---|---|---|
| `bot`, `harness`, `event`, `ended_at` | names and a time | no |
| `worktree`, `cwd`, `transcript_path` | absolute paths on backroom | project names |
| `branch`, `session_id` | from git and the harness | branch names |
| `status` | up to 2,000 bytes of `.grokbot-status` | yes |
| `last_message` | up to 1,500 bytes of the agent's last message | **yes** |
| thread fields, `my_open_threads` | empty in this install | no |

Nothing else leaves the machine. With `atoll-lib.sh` absent, nothing goes to
Atoll. The only other network call is the read-only `gh pr list` above.

**What could go wrong:**

| Risk | Effect | Guard |
|---|---|---|
| `last_message` or `status` holds a secret or a client detail | It reaches Grok Bot | Markers only in worktrees Grok Bot launched. The brief footer tells the agent what the status file holds |
| The `Authorization` value, the URL and the whole body are `curl` arguments for up to 10 s. Up to 1,500 bytes of every session's last message, marked or not, are arguments of the background worker while it runs | Another local user could read them with `ps` | backroom has one user. OpenBot mode removes only the `curl` part (Phase 2) |
| The env file is sourced | Whoever can write it runs code at every turn end | Mode 600 in a mode 700 folder. Anything that can write there already runs as the owner |
| A cloned repository commits a `.grokbot` file | That worktree's turns ping the bot | The routine treats the payload as untrusted (upstream `templates/routine-prompt.md`) |
| A new upstream commit is pulled | Unread code runs at every turn end | Install from the pinned commit only, after the hash check |
| `sqlite3` is missing on backroom | No registry, so `thread_id` is empty | Not installed. The routine falls back to `branch` and `worktree` |
| The sweep walks many worktrees | A little CPU after each turn | Background, behind a lock, capped per run |
| The hook breaks | No ping. The turn is not affected | It always exits 0. Grok Bot's backup check still runs |

## Phase 1: install the Stop hook

| # | Ticket | Seat | Touches | Done when |
|---|---|---|---|---|
| T1 | **Owner approves this plan** on issue #52 | owner | none | A comment on #52 says approved |
| T2 | **Owner creates the routine.** In Grok Bot, a webhook routine named "T3 callback", prompt from upstream `templates/routine-prompt.md` at the pinned commit. Copy its URL and `Authorization` value from the routine panel | owner | Grok Bot | The routine exists. The two values are only in the routine panel |
| T3 | **Fetch and check the pin** outside any repository | owner, or an agent | a temporary folder | `git rev-parse HEAD` and the three hashes match the table |
| T4 | **Install three files and the config** | owner, or an agent | `~/.grokbot-hooks/` | Three files, mode 700. The config has the five lines below |
| T5 | **Owner stores the webhook** in their own terminal | owner | `~/.grokbot-hooks/<bot>.env` | The file exists, mode 600. No value appears in any transcript, issue or PR |
| T6 | **Add the Stop hook** to `~/.claude/settings.json` only | owner, or an agent | `~/.claude/settings.json` | One `Stop` entry runs `notify.sh claude`. Every other key is unchanged |
| T7 | **Add the marker to Grok Bot's briefs** | owner | Grok Bot | Every brief writes `.grokbot` first and excludes it from git |
| T8 | **Test** in a scratch worktree | owner, or an agent | a scratch worktree | `notify.log` shows `webhook http=200` once, and the routine runs |

The exact commands, in order. `<bot>` is the bot's name: lowercase letters,
digits, `-` and `_`.

T3, in a temporary folder:

```bash
d="$(mktemp -d)" && cd "$d"
git clone https://github.com/DoubleDipCode/grokbot-t3-bridge.git src && cd src
git checkout --detach 4938ea98d0b81ae7641671fd45a94392f888c4a2
git rev-parse HEAD
sha256sum hooks/notify.sh hooks/config-lib.sh hooks/set-webhook.sh
```

Stop if a hash differs from the table.

T4:

```bash
install -d -m 700 ~/.grokbot-hooks
install -m 700 hooks/notify.sh hooks/config-lib.sh hooks/set-webhook.sh ~/.grokbot-hooks/
printf '%s\n' GROKBOT_REGISTRY=0 GROKBOT_T3_DB_LOOKUP=0 GROKBOT_ROUTE_PARENT=0 \
  GROKBOT_ROUTE_PROJECT=0 GROKBOT_APPROVAL_MINUTES=0 > ~/.grokbot-hooks/config
chmod 600 ~/.grokbot-hooks/config
```

The config lines keep the hook off T3's database and off routing for
unmarked threads, even if a helper file is added later.

T5, typed by the owner in a terminal no agent reads. Do not run it through an
agent or a `!` line in a chat, because the input would land in a transcript.
The URL prompt is visible, the `Authorization` prompt is hidden.

```bash
~/.grokbot-hooks/set-webhook.sh <bot> grokbot
stat -c '%a %n' ~/.grokbot-hooks/<bot>.env   # 600
```

T6. The `jq` merge is the one upstream `install.sh` uses, for one file and one
event:

```bash
f=~/.claude/settings.json
cp -p "$f" "$f.bak-grokbot-$(date +%Y%m%d-%H%M%S)"
jq --arg cmd "$HOME/.grokbot-hooks/notify.sh claude" \
  '.hooks = (.hooks // {}) | .hooks.Stop = ((.hooks.Stop // []) + [{hooks: [{type: "command", command: $cmd, timeout: 15}]}])' \
  "$f" > "$f.tmp" && cat "$f.tmp" > "$f" && rm -f "$f.tmp"
jq '.hooks.Stop' "$f"
```

Run it once: a second run adds a second entry. Sessions that are already
running keep their old hooks. Test in a new one.

T7. The first step of every brief Grok Bot sends, run at the worktree root.
A marker in a subfolder is not found:

```bash
cd "$(git rev-parse --show-toplevel)"
echo '<bot>' > .grokbot
x="$(git rev-parse --git-common-dir)/info/exclude"
grep -qxF '.grokbot*' "$x" 2>/dev/null || echo '.grokbot*' >> "$x"
```

And before every turn ends, the agent overwrites `.grokbot-status`. Its first
line is `done`, `needs_input` or `failed`, then a short note with no secrets.
Upstream's current footer writes `.atoll` instead. The hook reads both. This
plan uses `.grokbot`, as the spec says.

T8. Start a new Claude Code session in a scratch worktree, never a client
repository. Run the T7 lines, write `done` and a test note to
`.grokbot-status`, and end the turn. Then:

```bash
tail -n 5 ~/.grokbot-hooks/notify.log
```

Expected: a `status=done` line, then `webhook http=200 result=0`. A turn in
an unmarked worktree logs `no-marker` and sends nothing. Any other result:
remove it (below) and report on #52.

## Phase 2: separate decisions, not part of this plan

| # | Ticket | Seat | Touches | Done when |
|---|---|---|---|---|
| T9 | **Codex threads.** A `Stop` hook in `~/.codex/hooks.json`, trusted in `/hooks` | owner | `~/.codex/hooks.json` | Owner decides on #52 |
| T10 | **Thread ids in the payload.** Needs `sqlite3` (a package install) and `registry-lib.sh`, which reads T3's internal database | owner | backroom packages | Owner decides on #52 |
| T11 | **Approval-prompt and dead-turn pings.** The `Notification` and `UserPromptSubmit` hooks | owner | `~/.claude/settings.json` | Owner decides on #52 |

## How to remove it

1. Remove the `Stop` entry. Either copy the `.bak-grokbot-*` backup back, if
   nothing else changed since, or run:

   ```bash
   f=~/.claude/settings.json
   jq '.hooks.Stop = ((.hooks.Stop // []) | map(if (.hooks | type) == "array" then (.hooks |= map(select((.command // "") | contains("grokbot-hooks/notify.sh") | not))) | select((.hooks | length) > 0) else . end))
       | if .hooks.Stop == [] then del(.hooks.Stop) else . end | if .hooks == {} then del(.hooks) else . end' \
     "$f" > "$f.tmp" && cat "$f.tmp" > "$f" && rm -f "$f.tmp"
   ```

2. Delete the folder, secret included: `rm -rf ~/.grokbot-hooks`.
3. In Grok Bot, delete the "T3 callback" routine. That revokes its URL and
   key.
4. Take the T7 lines out of Grok Bot's briefs. Old `.grokbot` files are
   harmless once the hook is gone. They are excluded from git and go with
   their worktree.

Check: `jq '.hooks' ~/.claude/settings.json` shows no `grokbot-hooks`, and
`~/.grokbot-hooks` does not exist.

## What the owner provides

- Approval of this plan, on issue #52.
- The bot's name.
- The webhook URL and the `Authorization` value from the Grok Bot routine.
  They are typed into `set-webhook.sh` and live only in
  `~/.grokbot-hooks/<bot>.env` on backroom. They never go in a file in a
  repository, an issue, a PR, a brief or a chat.
- The brief footer change in Grok Bot (T7).
- The Phase 2 decisions, whenever they want them.

## Checked on backroom (2026-11-29, read-only)

Linux. Present: `bash`, `jq`, `git`, `perl`, `shasum`, `curl`, `lsof`,
`pgrep`, `gh`, `python3`. Missing: `sqlite3`. One Claude config directory,
`~/.claude`, with no hooks today. No `~/.grokbot-hooks`. No T3 CLI at
`~/.t3/bin/t3`.
