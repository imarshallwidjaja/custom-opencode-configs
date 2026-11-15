Walk the operator through how something works, grounded in the actual source. Do not change any code.

The subject is the operator-provided text from runtime arguments, taken as plain prose. When it is empty, use what this conversation has been discussing.

- When the subject is a subsystem, a flow, or a piece of code, explain how it works now.
- When the subject is a finished change (a commit, a branch, a diff, or work done in this session), explain what changed and how the code behaves now because of it. Read the diff against its base as well as the code as it stands.

Load the `how` skill and follow it to ground the explanation in source, and for depth, pacing, and when history comes in. Bounded reads stay with you; a wide or multi-part survey can go to `scout` under `parallel-exploration`, and you reason over what comes back. Running code is not part of a walkthrough unless the operator asked for it and the Rules' Experiments section covers that run.

Include practical examples: a real call path, an input and what comes out, the command or test that exercises it.

End with the explanation and its examples, then what it rests on (what you actually read or ran, and what you did not) and the gaps that matter for the operator's question.
