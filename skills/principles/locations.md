# Locations

The repository is the folder that holds `scripts/`. Take the first that
exists:

1. The `repo` line in `local.md` next to the skill.
2. The nearest folder up to three levels above the skill's folder that
   holds `scripts/lib.mjs` (a plugin install).

Neither exists: the scripts are not installed. Carry on and say so.

The harness add-on is the repository's `harness` folder, with its scripts
in `scripts` there. An add-on skill (`runlog`) is installed when it is next
to your skill or, in a plugin, in `skills` there.

**Applies when:** you need a factory script or an add-on skill.
