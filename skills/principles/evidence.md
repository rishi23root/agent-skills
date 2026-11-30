# Evidence

A claim that something works counts only with output someone saw. Report each
check as exactly one of:

- **passed**: run and seen to pass. Quote the last lines of output.
- **failed**: run and failed. Say how.
- **not run**: say why. A check that could not run is not a pass.

"Tests pass" with no output is a sentence, not evidence. A change a user can
see also needs [visual-proof.md](visual-proof.md).

**Applies when:** a builder reports, a reviewer checks an acceptance check, a
manager reads a worker's `DONE`, or a PR claims proof.
