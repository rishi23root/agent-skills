# Working in this project

- **What it is:** <project>
- **Check your change:** <check>
- **Never touch:** <never>
- **Other commands, branches and risk rules:** `docs/agents/factory.md`. Open it only when you need one.

## Layout, so that many agents can work at once

1. **Group by domain.** Code of one area lives together (`resume/templates/`, `resume/ats/`), not one folder per thing. A folder is for several files; one small thing is one file.
2. **One entry file per group.** Other code imports only from it, never from inside the group.
3. **Layers are separate.** A layer imports only from the layer below it.
4. **Add a variant by adding a file.** Things of one kind share one interface and register in one registry that finds them by folder. No central list or long `if` chain to edit.
5. **Write it once.** Search for a helper before you write one. Code two groups need moves to the shared folder, in its own small PR first. No second copy of a function, type or constant.
6. **Readable first.** Names say what a thing does, and the folder tree alone shows where a change goes.
