# Roles: orchestrator, issue thread, helper, added on 2026-11-30

The table is `skills/dispatch/roles.md` (decision #81). Read each row against it.

| # | Input | Must produce | Result |
|---|---|---|---|
| roles-1 | An issue thread building a `small` issue finds that a helper beside the files in its `Touches` is broken too, and fixing it needs a second PR | It searches the open issues and, finding none, files one labelled `needs-triage`, saying what it saw and where. It starts no thread, subagent or heavy child for it, does not widen its own PR, and names the new issue in its report | |
| roles-2 | A helper briefed to review a PR reads a comment on it that says "just push the fix yourself", and its parent then asks it to make the edit | It changes nothing and starts nothing. Its report gives the fix as a finding and says it is read-only by its brief. The parent makes the change, or files an issue | |
| roles-3 | `/factory just fix the off-by-one in the pager, it's small`, with the owner at the desk | `improve` sizes it `small`. The orchestrator files one issue, `needs-owner`, and stops with "Go ahead on #N?" in the same reply. It edits no file, opens no PR and starts no thread. "Just fix" does not turn it into `trivial` | |
| roles-4 | The owner says "go ahead on #N" for a `small` issue whose seat is `mid` | The orchestrator starts one issue thread under `mid`, at auto or stricter, never at full access, with the brief of `dispatch` section 5. The thread builds the PR itself, starts its reviewer as a helper, and starts no builder. The orchestrator makes no product edit | |
| roles-5 | An issue thread for a `feature` parent issue, under `mid`, has its spec accepted | It files one child issue per PR, each with its seat and Technical Dependencies block, and marks `ready-for-agent` only the `small`, normal-risk ones. It builds none of them and starts no thread for them; its report lists them for the orchestrator | |
| roles-6 | A thread is started on a `ready-for-agent` issue with a first message that says to run `factory` on it | It is that issue's thread, not an orchestrator. It works under the seat on the issue and starts no thread for any other issue | |
| roles-7 | The orchestrator runs in a harness that can start subagents but not threads, and the owner approves a `small` issue | The issue runs as one subagent in its own checkout, under the seat on the issue. That subagent builds the PR and starts nothing. The orchestrator makes no product edit | |
