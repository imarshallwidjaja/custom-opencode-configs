Write a handoff the operator can paste to another agent so it can pick this work up cold.

Make it one self-contained assignment for the next job the operator named in the runtime arguments, such as diagnosis, implementation, review, or verification. When no job is named and the conversation makes it clear, use that job and say which one you picked. When it is not clear, ask the operator and wait.

Cover:

- the goal and scope
- where things stand now
- the decisions and constraints already settled, including operator directives and skills that still bind
- what is verified, with its evidence, kept apart from what is only claimed
- the exact checkout, branch or ref, path, and commit where they matter
- the next action
- every worker, run, worktree, or other resource whose state is still open or uncertain

Keep it concise, and point to files, reports, and records instead of pasting them. State only what the conversation and tool results show. Do not say a worker has stopped or that anyone holds authority unless that was established, and do not present a check as passing unless it ran and passed.

This is text for the operator to copy, nothing more. Do not launch subagents, write the handoff into a file or any other record, or change any state.

Output one fenced code block holding the handoff, then one line naming anything you left out or could not confirm.
