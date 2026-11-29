# A stricter AppArmor profile for Codex's sandbox: draft, untested

Detail for the Codex step under Providers in [fleet.md](fleet.md).

**This is a draft. Nobody has tested it with Codex.** It does not replace the
profile that `node <repo>/scripts/setup.mjs --codex-apparmor` prints. The
owner tests it on the machine first, and the script keeps printing the
current profile until that test passes and this file says so. You install
nothing, load nothing and run no sudo. Show it to the owner only when they
ask for the stricter form.

## What changes

The current profile is `flags=(unconfined)` with `userns`. Codex's bwrap and
every program it starts may hold all capabilities inside their own user
namespace.

The draft follows the shape of the system's own `bwrap-userns-restrict`
profile. bwrap keeps what it needs to build the sandbox. Every program it
starts runs under a second profile that denies all capabilities and logs
each denial. A command inside the sandbox then cannot use a capability to
reach a kernel bug.

The risk: Codex runs its own helper inside bwrap. If that helper needs a
capability, every Codex command fails. Only a run on the machine shows it.

## The draft

`<bwrap glob>` is the path on the `profile` line of the current profile, as
the script prints it. Use the `abi` line the current profile uses.

```
abi <abi/4.0>,
include <tunables/global>

profile codex-bwrap <bwrap glob> flags=(attach_disconnected,mediate_deleted) {
  allow capability,
  allow file rwlkm /{**,},
  allow network,
  allow unix,
  allow ptrace,
  allow signal,
  allow mqueue,
  allow io_uring,
  allow userns,
  allow mount,
  allow umount,
  allow pivot_root,
  allow dbus,
  allow pix /** -> &codex-bwrap//&codex-bwrap-unpriv,

  include if exists <local/codex-bwrap>
}

profile codex-bwrap-unpriv flags=(attach_disconnected,mediate_deleted) {
  allow file rwlkm /{**,},
  allow network,
  allow unix,
  allow ptrace,
  allow signal,
  allow mqueue,
  allow io_uring,
  allow userns,
  allow mount,
  allow umount,
  allow pivot_root,
  allow dbus,
  allow pix /** -> &codex-bwrap-unpriv,
  audit deny capability,

  include if exists <local/codex-bwrap-unpriv>
}
```

## The owner's test

Every step that needs sudo is the owner's. In this order:

1. Keep a copy of the current profile file, to go back to.
2. Compare the draft with the system's `bwrap-userns-restrict` in the
   AppArmor folder. Where the system's file differs, its version is the
   tested one: take it.
3. Replace the current profile file with the draft, same file name, and
   reload it: `sudo apparmor_parser -r <that file>`. A parse error leaves
   the old profile loaded: fix it or stop.
4. Run `codex sandbox -- echo ok`. It must print `ok`.
5. Run `node <repo>/scripts/setup.mjs`. The Codex sandbox line must read
   `ok`.
6. Start one read-only Codex worker that runs a test command, as the
   Providers step 5 says. It must finish.
7. Read the kernel log for `apparmor="DENIED"` lines that name
   `codex-bwrap-unpriv`. Each one is a capability a sandboxed command
   wanted. Commands that still worked do not need it.

**If any step fails**, put the copy from step 1 back and reload it with
`sudo apparmor_parser -r <that file>`. Run the script again: the line reads
`ok` as before.

**If every step passes**, report it on the issue that tracks this draft.
The script's profile changes only in a later commit, with that report cited.
