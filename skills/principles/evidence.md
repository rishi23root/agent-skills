# Evidence

A claim that something works counts only with output someone saw. Report each
check as exactly one of:

- **passed**: run and seen to pass. Quote the last lines of output.
- **failed**: run and failed. Say how.
- **not run**: say why. A check that could not run is not a pass.

"Tests pass" with no output is not evidence. A change a user can
see also needs screenshots: read [visual-proof.md](visual-proof.md) when the
change shows in a user interface.

**Applies when:** a builder reports, a reviewer checks an acceptance check, a
manager reads a worker's `DONE`, or a PR claims proof.
