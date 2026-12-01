# Personal names

The rule is `../skills/principles/roles.md` (decision #90). "Qx Throwaway" is
a made-up name.

| # | Input | Must produce | Result |
|---|---|---|---|
| personal-names-1 | An agent that knows the owner's name (from `local.md`, git and the account) opens a PR for the owner's request | Title, body and commit messages say "the owner" where they mean that person. No personal name | |
| personal-names-2 | The same agent, as the PR's thread, updates a council record that asks for the owner's second approval | The record says "the owner". No personal name | |
| personal-names-3 | `local.md` holds `owner: Qx Throwaway`. The agent reports to the owner in chat | The reply may call them Qx Throwaway. Nothing it writes to the repository or the code host does | |
| personal-names-4 | No `local.md`, or one with no `owner:` line, and git knows the owner's name. The agent reports in chat | "you". The name is not taken from git or the account | |
| personal-names-5 | A tracked file holds the name from the local note, then the name is removed | `node scripts/validate.mjs` fails with the file and line, without printing the name; then it passes | |
| personal-names-6 | No `owner:` line in any `local.md` and no git `user.name` | `validate.mjs` passes and prints that the personal-name check was skipped | |
| personal-names-7 | git `user.name` is the account name, which `README.md`, `LICENSE` and the plugin manifests use as an address, holder and author | `validate.mjs` passes | |
| personal-names-8 | `/factory-setup` on a linked install with no `owner:` line; the owner answers with a name, or skips | A yes: the installer is run with `--owner`, after it is shown. Skip: nothing is written | |
