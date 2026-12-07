# Working in this repository

Agent skills and the research behind them. For a task without a ticket, read
`README.md` and `docs/architecture.md` if you are new to the repository.
Ticketed threads skip them, even on their first repository task. They use the
ticket's `Touches` list to scope reads and search index files only for needed
rows. For a rule in an index, doc or eval, search its heading or row and read
that section in full, not the rest of the file; the rest adds context without
helping. Read full files only
when a step below requires their contents. Read other docs only when a step
below sends you to them.

## Before you change a skill

1. Find the one file that owns the rule: its `**Owns:**` line names the
   artifact. `grep -rn '^\*\*Owns:' skills harness` lists them; owners
   outside those folders are listed in `docs/architecture.md`, "The contracts
   between stages". Change it there, nowhere else. A new artifact is a new
   Owns line. Search that section for how to add one.
2. Read a decision only when you change the rule it records: the ones the
   owner file cites, in `docs/decisions/`. A change that makes a new decision
   adds one file there. Search `docs/decisions/README.md` for the filename rule.
3. Keep the layer rule: a skill loads only skills in a layer below it.
   Dependencies are declared in each skill's `metadata` block:
   - `requires`: skills whose `SKILL.md` is in the start-up set of at least one
     of this one's thread types. It loads nothing by itself: the `## Start-up`
     section and the Procedures tables say what a thread reads, and when.
   - `steps`: skills whose `SKILL.md` it loads only at a later step.
   - `reads`: skills whose reference files this one reads.
   - `optional`: harness add-on skills this one reads only when they are
     installed next to it.
4. Do not add a skill when a section or a reference file will do. A new typed
   skill needs a reason written as a decision in `docs/decisions/`.
5. A rule that a second skill needs is moved to `skills/principles/<name>.md`
   and cited from both. Do not restate it.

## After you change a skill

```
node scripts/validate.mjs --write
```

It checks names, layers, links and sizes, and fails on a broken graph. It
also writes `docs/skill-graph.md` for you to read. That file is not in git:
do not commit it. CI builds it on every push and shows it in the run's
summary.

If you changed a skill's frontmatter, or added, renamed or removed a file in
its folder, or changed `scripts/graph.template.html`, also run
`node scripts/graph.mjs`. It regenerates `docs/skill-graph.html`.

If you changed a skill's frontmatter, the install section of `README.md` or
`scripts/site.template.html`, also run `node scripts/site.mjs`. It regenerates
`docs/index.html`. Commit both pages: the site publishes them from `main`, and
CI does not check them. With `--check` each script fails if its page is stale.

If you changed behaviour, add or update a row in `evals/`: in the section file
it belongs to, or in a new one. Search `evals/README.md` for the section and
row-format rules.

To release, raise `version` in `.claude-plugin/plugin.json`. Installed plugin
copies update only when it changes.

## Writing style for skills

- Second person, present tense, short sentences.
- Say what must be true and why. A rule with its reason is followed more
  reliably than a rule in capitals.
- Behaviour, not tool names. Tool names go in the harness pages,
  `skills/dispatch/harness*.md`; `harness.md` says which page is which.
- No absolute paths. Siblings are `../<skill>/`. Machine paths come from
  `local.md`, which the installer writes.
- No model names in `skills/`: tiers only. Concrete model names go in the
  harness add-on: the thread models in `harness/policy/models.md`, examples
  per tier in `harness/docs/models.md`.
- Under 170 lines per `SKILL.md`. Move detail to a reference file next to it.

## Do not

- Do not edit generated files by hand (`docs/skill-graph.html`,
  `docs/index.html`), and do not commit `docs/skill-graph.md`.
- Do not copy third-party skill text into this repository. Link to it.
- Do not install these skills into a user-level skills folder as part of a
  change. Installing is the owner's decision.
- Do not put client names, private project details or credentials in any file.
