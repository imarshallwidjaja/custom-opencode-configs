Implement what this conversation agreed, as ad-hoc work under the default Agent Rules lifecycle. Treat the operator-provided text from runtime arguments as further context and steering in plain words, not options to parse; when it is empty, the conversation alone scopes the work.

This request is the authority to implement that scope. Loading a skill, earlier history, or a bare alignment confirmation is not. It does not authorize creating a formal plan, push, pull request, publish, or release.

Before any placement or worker:

- Rebuild the scope from the latest agreement, with newer instructions overriding older ones: the outcome, constraints, non-goals, and acceptance criteria; the decisions the conversation superseded or rejected, which stay out; which claims the work depends on are verified in source and which only the conversation asserts; and the open material issues. Scope is what was agreed, not everything mentioned.
- Settle where the result lands: the immediate target the Rules resolve under Default Lifecycle step 3 (Resolve the intended target), by default the active intended checkout, and, recorded separately, any onward destination the operator named. The current directory or the main branch becomes a destination only through those rules or the operator's words.
- Read the code the scope touches and resolve discoverable facts yourself; ask the operator only about decisions that are theirs.
- When the approach is unsettled (competing routes, or a risk the conversation did not weigh), ground a first pass in source, then ask `approach-advisor` to look for what would make your preferred route wrong, bounded to the consequential choice. Uncertainty about a consequential choice is a reason for that challenge, never a reason to skip it. A choice an established pattern already settles, with evidence and no consequential uncertainty left, needs neither alternatives nor advice. Reviews or advice the operator explicitly required still apply.
- Ask material operator decisions (scope, behavior, public contract, persistence, data, security, external effect) one at a time: say what you found, what each option changes, and your recommendation.
- When the scope is not ready, say what is unready, why it matters, and the recommended next step, such as `/grill` for broad open questions or a narrower scope. Start no worker until it is resolved.
- Before dispatch, check the lanes already active in this session: reconcile the new scope with any live or retained lane, and do not launch a writer that overlaps one whose state is uncertain.

Once open issues are resolved within the scope, proceed without asking for approval again. State the scope in a few lines (outcome, constraints, acceptance) so the operator and the lane handoffs share one reading. Then hand off to the Rules' Default Lifecycle, which runs from the target resolved above through integration into the immediate target, any authorized onward delivery, and cleanup. Give every worker the scope above.

Stay on the agent and model selected for this session.
