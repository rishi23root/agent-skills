# The first message

This is the template of setup's first reply. Fill it for this project, in the
words of [words.md](words.md). Keep its order. Use no tool names and no model
names.

## The opening

Before any command, write these three sentences, filled for this project:

> Setup gets this project ready for the factory: agents that take a task from an issue to a reviewed pull request, with one model building and a model from another company reviewing, and nothing merged without you. First I check this machine and the repository, which changes nothing. Then I ask you at most four questions; nothing is written before you say yes, and your project's code is never changed.

## What setup may add

Right after the opening, show this table, one row per file, from what the check
script found. Leave out a file that already exists, and say "already there"
under the table.

| File | What it is for | Added |
|---|---|---|
| `docs/agents/factory.md` | notes for agents: this project's commands, branch and what is risky. Every task reads it first | yes, committed |
| `.factory` | your choices: which models build and review, and what may run without asking | yes, kept on this machine only: git ignores it |
| `AGENTS.md` | short instructions any coding agent reads | only if you ask, and only when there is none |
| `decisions.md` and one line in `.gitattributes` | a record of why things are as they are | only if you ask |
| `.claude/agents/junior.md`, `.claude/agents/review-voice.md`, `.claude/settings.json`, `.codex/config.toml`, `docs/agents/context-trim.json` | make each agent start with less to read, by turning off tools the factory does not use. Also applies to your own chats here | only if you ask |

Under the table, write: "Nothing else in your project changes."

## Announce each step

Before each group of background work, write one line: what setup is about to
do, and "this changes nothing" or what it changes. After it, write one line:
what it found. The groups are:

- checking the machine and the repository (the check script);
- reading the repository for the notes file and for the checks its pull
  requests run (the draft profile);
- listing the models this app can run (the models report);
- each test run of a model;
- running the project's checks in a throwaway copy;
- each write;
- opening the setup pull request.

Never run a silent stretch of commands and then show a large table. Example
pair:

> Checking this machine and the repository (changes nothing)…
> Found: Node, git and GitHub are ready; no agent can load the factory's skills yet.

## What I found

At most five lines, in plain words: what is ready, and what needs the user's
own act (signing in, installing the skills). No table here: the full check
table comes at the end.

## At most four questions

Ask only the decisions that have no safe default. Number them. Give your
recommendation for each, so that "yes" accepts it.

1. **Models.** A short table of the recommended rows for building and
   reviewing, in plain words. Mark each row "not tested yet" until its test
   run has passed in this run. Then add: "Or give me the path of another
   project's `.factory`, and I start from its models and notes." Never search
   the disk for one.
2. **How much runs without asking.** The four modes of [project.md](project.md),
   "Modes", one line each. Say which one you recommend, and why.
3. **What agents must never touch.** The paths you would propose, from what the
   repository shows, or "nothing beyond the usual".
4. **How pull requests are merged.** The method the repository allows or used
   last, to confirm.

Ask no other question in this message.

## Defaults

Under this heading, write: "On yes, I also do these. Name one to change it:"
Then a numbered list, one line each, with what setup will do:

1. Keep `.factory` on this machine only: git ignores it.
2. Write the notes file with the lines it can fill, and leave the rest marked "not set".
3. Test each recommended model with one short run (say the cost: one short session each).
4. Run the project's checks once in a throwaway copy (name the commands).
5. Create the missing labels on GitHub (say how many, and that they only add).
6. Put setup's files on a branch and open one pull request for them (see
   [SKILL.md](SKILL.md), "Land the files, then test").

Then one line: "Not done unless you ask:" and the optional extras in plain
words: `AGENTS.md`, `decisions.md`, the lighter agent start, protecting the
default branch, a review that starts when any pull request opens, a daily
triage, a check in CI that fails on a wrong import, and the list of files that many tasks edit at once.

## The last line

End with: "Reply yes to all of this, or tell me what to change."
