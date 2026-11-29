# Council: quota, caps and start order

Part of the optional harness add-on. How many voices a review or a spec takes,
that they come from different providers, and how their answers merge are in
`skills/review/council.md`. This page holds how the top session fits the
voices into one machine's quota and caps.

- **Quota.** The quota floor in `skills/dispatch/allocation.md` applies to
  every voice. The top session reads each provider's quota before it starts
  the voices (`models.md`, "Quota"). A provider below the floor is not a
  voice; a voice from another provider in the same tier takes its place.
- **One model per provider.** Each voice is the strongest model its provider
  can run at the council voice's tier.
- **Caps.** The voices count against the caps in `skills/dispatch/SKILL.md`,
  section 2. In pilot mode three voices is the most that fit: wait for free
  slots rather than start fewer.
- **Start order.** A review already written counts as its provider's answer,
  so only the missing voices start. Start them all at once, as subagents of
  the PR's own thread, so that none reads another. The synthesizer starts
  only when every voice has answered or been skipped.
