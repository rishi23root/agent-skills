# The first message

This is the template of setup's first reply. Fill it for this project, in the
words of [words.md](words.md). Keep its order. Use no tool names. Name a model
as words.md says.

The order of the whole message: the opening; the check script, announced and
then reported; the table of files; the other announced steps; What I found;
the four questions; Defaults; the last line.

## The opening

Before any command, write these three sentences, filled for this project:

> Setup gets this project ready for the factory: agents that take a task from an issue to a reviewed pull request, with one model building and a model from another company reviewing, and nothing merged without you. First I check this machine and the repository, which changes nothing. Then I ask you at most four questions; nothing is written before you say yes, and your project's code is never changed.

## Announce each step

Before each group of background work, write one line: what setup is about to
do, and "this changes nothing" or what it changes. After it, write one line:
what it found. The first group is the check script. Its two lines come before
the table of files. Example pair:

> Checking this machine and the repository (changes nothing)…
> Found: Node, git and GitHub are ready; no agent can load the factory's skills yet.

## What setup may add

This table depends on what the check script found. So it comes right after the
script's "Found" line, not right after the opening. Show it, one row per file,
from what the check script found. Leave out a file that already exists, and say
"already there" under the table. Show the last row only when the Skills line
`Reachable in at least one agent` is `missing`.

| File | What it is for | Added |
|---|---|---|
| `docs/agents/factory.md` | notes for agents: this project's commands, branch and what is risky. Every task reads it first | yes, committed |
| `.factory` | your choices: which models build and review, and what may run without asking | yes, kept on this machine only: git ignores it |
| `AGENTS.md` | short instructions any coding agent reads | only if you ask, and only when there is none |
| `decisions.md` and one line in `.gitattributes` | a record of why things are as they are | only if you ask |
| `.claude/agents/junior.md`, `.claude/agents/review-voice.md`, `.claude/settings.json`, `.codex/config.toml`, `docs/agents/context-trim.json` | make each agent start with less to read, by turning off tools the factory does not use. Also applies to your own chats here | only if you ask |
| `.claude/skills`, `.agents/skills`, and two links in `.claude/agents` | links to the factory's skills, and to the instructions for the model for small tasks and for a reviewing model, so agents here can load them | yes, when no agent can load them yet; links on this machine only, not committed |

Under the table, write: "Nothing else in your project changes."

## The other announced steps

After the table, announce and report each group the same way. The groups are:

- reading the repository for the notes file and for the checks its pull
  requests run (the draft profile);
- listing the models this app can run (the models report);
- each test run of a model;
- running the project's checks in a throwaway copy;
- each write;
- opening the setup pull request.

Never run a silent stretch of commands and then show a large table.

## What I found

At most five lines, each one sentence, in plain words: what is ready, and what
needs the user's own act (signing in, installing the skills). Name that act in
plain words, with no command and no file path. A command goes after the yes.
The only file path allowed here is one setup would add. No table here: the full
check table comes at the end.

## At most four questions

Ask only the decisions that have no safe default. Number them. Give your
recommendation for each, so that "yes" accepts it.

1. **Models.** A short table of the recommended rows for building and
   reviewing, in plain words. Show only recommended rows, each named as
   words.md says. Mark each row "not tested yet" until its test run has passed
   in this run. Say how many models can run, and how many the report did not
   name. Say that the owner can ask for the whole list. Then add: "Or give me
   the path of another project's `.factory`, and I start from its models and
   notes." Never search the disk for one.
2. **How much runs without asking.** The four modes of [project.md](project.md),
   "Modes", one line each. Say which one you recommend, and why.
3. **What agents must never touch.** The paths you would propose, from what the
   repository shows, or "nothing beyond the usual".
4. **How pull requests are merged.** The method the repository allows or used
   last, to confirm.

Ask no other question in this message. The line `Unused Claude Code tools
denied` is never a question of its own in this message: when it is `missing`,
it is named under "Not done unless you ask".

## Defaults

Under this heading, write: "On yes, I also do these. Name one to change it:"
Then a numbered list, one line each, with what setup will do. Item 0 is there
only when the Skills line `Reachable in at least one agent` is `missing`:

0. Link the factory's skills into this project only, so agents here can load them (adds `.claude/skills`, `.agents/skills` and two links in `.claude/agents`, links only; all stay on this machine, are not committed, and git is told to ignore them; I show the dry run first). Or say "plugin" to install them for every project instead.
1. Keep `.factory` on this machine only: git ignores it.
2. Write the notes file with the lines it can fill, and leave the rest marked "not set".
3. Test each recommended company's first model with one short run, the reviewing companies first (say the cost: one short session each, and how many).
4. Run the project's checks once in a throwaway copy (name the commands).
5. Create the missing labels on GitHub (say how many, and that they only add).
6. Put setup's files on a branch and open one pull request for them (see
   [SKILL.md](SKILL.md), "Land the files, then test").

Then one line: "Not done unless you ask:" and the optional extras in plain
words: `AGENTS.md`, `decisions.md`, the lighter agent start, protecting the
default branch, a review that starts when any pull request opens, a daily
triage, a check in CI that fails on a wrong import, the list of files that many
tasks edit at once, and, when the line `Unused Claude Code tools denied` is
`missing`, turning off the unused Claude tools in every project, in your own
user-level settings (you add it by hand).

## The last line

End with: "Reply yes to all of this, or tell me what to change."
