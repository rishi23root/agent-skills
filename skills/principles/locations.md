# Locations

The repository is the folder that holds `scripts/`. Take the first that
exists:

1. The `repo` line in `local.md` next to the skill.
2. Two folders above the skill's own folder, when `scripts/lib.mjs` is there
   (a plugin install).

Neither exists: the scripts are not installed. Carry on without them and say
so in your report.

The harness add-on's scripts are in the repository too: in `scripts` inside
its `harness` folder. The step that runs one names the file.

**Applies when:** a step runs a factory script.
