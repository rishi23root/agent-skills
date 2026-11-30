# Contracts

Each stage hands the next a fixed artifact. Each format has exactly one
owner. This folder says which file that is: one file per contract. To change
a rule, find its contract here and change the owner file. This layout is
decision #106.

```sh
grep -ri "merge gate" docs/contracts/   # find a contract by any word in it
tail -n +1 docs/contracts/*.md          # read them all
```

The harness add-on's own artifacts are in the table under "The harness
add-on" in [../architecture.md](../architecture.md#the-harness-add-on).

## A contract file

Named for its artifact, in lowercase words joined by hyphens, such as
`merge-gate.md`. Two branches that add the same name conflict, as they should:
they are writing one contract.

```markdown
# <Artifact>

**From, to:** <who hands it to whom>

**Owned by:** <the one file, as a path from the repository root in backticks>
```

Each of the three parts is one line. A new contract is a new file here.

## What the validator checks

`node scripts/validate.mjs` fails when:

- this folder is missing, or holds anything but `README.md` and files named
  as above,
- a contract file is not exactly the three parts above, in that order,
- two files have the same heading,
- `docs/architecture.md` has no heading `## The contracts between stages`, so
  the next check cannot be turned off by a rename,
- the section under that heading holds a table row. A branch made before this
  layout can bring one back, and a row there is not one of the contracts.
