# The first message

This is the template of setup's first reply. Fill it for this project, in the
words of [words.md](words.md). Keep its order. Use no tool names. Name a model
as words.md says. A newcomer who has never seen the factory must follow every
word, so explain each term the first time it appears.

The order of the whole message: the opening; the check script, announced and
then reported; the table of files; the other announced steps; What I found;
the four questions; Defaults; the last line.

## The opening

Before any command, write these paragraphs, filled for this project:

> Setup gets this project ready for the factory: agents that take a task from
> an issue to a reviewed pull request, with one model building and a model
> from another company reviewing. By default it adds two files: notes for
> agents, which you commit, and your settings, which stay on this machine.
> It may also link the factory's skills (the factory's instructions that
> agents load, such as the `/factory` command) on this machine only, and add
> status labels on GitHub. Your project's code is never changed. First I check this machine and the
> repository, which changes nothing. Then I ask you four questions, and
> nothing is written before you say yes.

The opening names the two default files and says what each is for, then the
links and labels, and explains "skills" the first time it appears. It does
not promise that nothing merges: what merges on its own depends on the mode
you pick in question 2.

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
- each quick check of a model;
- running the project's checks in a throwaway copy;
- each write;
- opening the setup pull request.

Never run a silent stretch of commands and then show a large table.

## What I found

At most five lines, each one sentence, in plain words: what is ready, and what
needs the user's own act (signing in, installing the skills). Name that act in
plain words, with no command and no file path. A command goes after the yes.
The only file path allowed here is one setup would add. A line about an app's
own skills folder names the app with its own name (words.md, "agent app"), such
as Claude Code or Antigravity. No table here: the full check table comes at
the end.

## Four questions

Ask only the decisions that have no safe default. Number them. Give your
recommendation for each. Each question ends with a question mark, worded so
that "yes" accepts the recommendation.

1. **Models.** Ask: "Use these models for building and reviewing?" Show a
   table with three columns: "Role", "Model" and "Reasoning: usual / highest".
   Show only recommended rows, in the order they may run, each named as
   words.md says. Label the reviewing rows
   "Reviewing model, 1st choice", "2nd choice", "3rd choice", with the words.md
   line on how one is picked: the first one that is not from the building
   company reviews. Mark each row "not tested yet" until its quick check has
   passed in this run. Under the table, say once what the levels mean, in the
   words of words.md: "how long a model thinks before it answers. Each row
   starts at its usual level and goes up to its highest only when a task
   needs it. `xhigh` is extra high; `max` is the most".

   Then say: "The app lists only some models at first: N more exist that it
   did not list. Ask for the whole list if you want it." Then add: "Or give me
   the path of another project's `.factory`, and I start from its models and
   notes." Never search the disk for one.

   A company whose models you cannot rank is not recommended. Say: "I could
   not tell how strong <app>'s models are, so I recommend none of them."

2. **How much runs without asking.** Ask: "Use <recommended mode> for how much
   runs without asking?" Then show the four modes of [project.md](project.md),
   "Modes", one line each, with exactly this wording:

   - Ask at every stage: asks you before it starts work, before every merge, and with every question.
   - Review: starts approved work on its own and merges into its own working branches; asks you before anything merges into your main branch.
   - Partly automated: also answers its own questions, and merges small changes into your main branch on its own.
   - Fully automated: also merges every change into your main branch on its own.

   Then say which one you recommend, and why, from what the repository shows.

3. **What agents must never touch.** Name the paths you would propose, from
   what the repository shows, and ask: "Keep agents away from <paths>?" With
   none, write: "I found nothing to fence off. Leave it at that? Or name the
   paths agents must keep away from." Then a yes means none. Never write "the
   usual".

4. **How pull requests are merged.** Name the method the repository allows or
   used last, and ask: "Merge pull requests by <method>, as your last ones
   were?"

Ask no other question in this message. The line `Unused Claude Code tools
denied` is never a question of its own in this message: when it is `missing`,
it is named under "Not done unless you ask".

## Defaults

Under this heading, write: "On yes, I also do these. Name one to change it:"
Then a numbered list from 1, one line each, with what setup will do. Item 1 is
there only when the Skills line `Reachable in at least one agent` is
`missing`; the others follow it.

1. Link the factory's skills into this project only, so agents here can load them (it adds `.claude/skills`, `.agents/skills` and two links in `.claude/agents`; they stay on this machine, are not committed, and git is told to ignore them). Or say "plugin" to install them once for every project on this machine instead. Your yes covers the link as described. Before linking, I show the list of links it would make, which changes nothing.
2. Run a quick check of one model from each recommended company: its first reviewing model if it reviews, else its first building model. The reviewing companies go first. Say the cost: one short session each, and how many. The checks run before `.factory` is written. A model whose check fails is left out, and you see the changed file before it is written; one whose check cannot start stays in, marked "not tested yet".
3. Write `.factory`. It holds the models of question 1 and the rules of the mode in question 2. Git ignores it: it stays on this machine. Show the file as it would be written, folded in `<details>`: the preview of `node <repo>/harness/scripts/setup.mjs --init --report <file> --choices <file>`, built from your recommendations. The owner must see exactly what lands (decision #337), so a change to the recommendations after the yes means a new preview.
4. Write the notes file, `docs/agents/factory.md`, which you commit. It fills the lines it can read: <what it fills>. N lines stay open for you to fill later.
5. Run the project's checks once in a throwaway copy: <the commands>. (One test is broken on purpose in the copy, to see that the checks catch a wrong change; the full check runs twice, to see it gives the same result.) Nothing of yours is touched.
6. Create the N missing status labels on GitHub, such as `in-progress` and `at-gate`, that show where each task stands. They only add.
7. Setup's files: in a worktree, "Commit setup's files on this branch (`<branch>`) and open one pull request for them." In the main checkout, "Leave setup's files uncommitted, and tell you which they are."

Then one line: "Not done unless you ask:" and the optional extras, one short phrase
each, with what it is:

- `AGENTS.md` (short instructions any coding agent reads)
- `decisions.md` (a record of why things are as they are)
- a lighter start for agents (turns off tools the factory never uses, in this project)
- protecting the main branch (a pull request must pass named checks)
- a review that starts whenever a pull request opens
- a daily sort of new issues
- a check in CI that fails when code imports across the project's layers (the groups of code that may use only the groups below them)
- turning off the <n> Claude Code tools the factory never uses (the number on the check's `Unused Claude Code tools denied (<n>)` line), in every project (you add it to your own settings by hand). Show this item only when the line `Unused Claude Code tools denied` is `missing`
- the files that many tasks edit at once, named only when the check script names some; otherwise leave this item out

## The last line

End with: "Reply yes to all of this, or tell me what to change."
