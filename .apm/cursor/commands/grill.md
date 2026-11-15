Pressure-test the context supplied in this conversation until the operator and you understand it the same way. Keep that alignment in the conversation.

This command sets the endpoint: confirmed alignment on the supplied context, with its scope, constraints, non-goals, and acceptance criteria settled for the next step. Load the `grilling` skill and follow its method and its close and destination rule; the skill owns the research, one material question at a time, falsification, the three-way confirmation, and the closing readback of every question and answer. If `grilling` is not available, say so and stop. Skip questions nothing downstream would use. Keep operator decisions, operator preferences, verified facts, assumptions, and open risks apart. A named destination may receive only the confirmed brief. An explicit instruction given upfront to continue after alignment, such as "then draft a plan", authorizes only the one next stage it names, once alignment is confirmed.

Use the operator-provided context from runtime arguments when provided, as plain prose. Take that context as the topic. Do not assume it is software, an implementation, or a follow-on command.

During grilling, do not implement anything, create a plan or other durable state, or show the operator your internal dependency frontier.

Once alignment is confirmed and the closing readback is given, recommend the next step the result calls for, unless the operator already asked for the next stage: a direct answer when that settles it, `/implement` when the scope is clear enough to build as ad-hoc work, a plan in Cursor's Plan mode when the work needs a reviewed plan and task breakdown, or `/investigate` when an open question needs evidence first. If that step needs a different agent or mode than the one in use, name it and let the operator switch; do not switch for them. When more than one step fits, give the main alternative with a pro and a con for each.

A bare confirmation is understanding only. Planning, implementation, or any other follow-on work requires a separate operator request.
