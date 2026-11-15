Investigate a problem from evidence before anyone changes code. This is a report-only diagnosis.

The problem is the operator-provided text from runtime arguments, taken as plain prose and not options to parse. When it is empty, investigate the problem this conversation is about.

Work out what is actually going on and back it with evidence. Reproduce the problem, or find the observation that tells the competing explanations apart, and try to knock those explanations down instead of settling on the first plausible one. When one structural change could explain or remove several symptoms at once, weigh it beside the local fix; when the evidence points at one local cause, a local fix is fine. For a bug or unexpected behavior, load the `systematic-debugging` skill.

Route the work under the default Agent Rules. A non-trivial standalone diagnosis goes to `investigator` as a report-only mission; bounded source retrieval can go to `scout`, and the parent reasons over what comes back. When a run would settle something that reading cannot, follow the Rules' Experiments section: its Authority rule decides what may run, and this command does not approve running code that rule does not already cover. When a run you need is not covered, ask the operator once, naming its purpose, the candidate, and its effects. Anything that changes source runs in a disposable placement, the evidence goes to a destination outside every placement the run uses or removes, and whoever started a process or placement cleans it up. Anything paid, external, or non-disposable needs the operator's explicit go-ahead first.

Keep this to diagnosis. Do not fix product code, start implementation, commit, or merge from this command; the operator decides what happens next. If a capability you need is missing, such as running code or a browser tool, say which one and what it leaves unproven; do not switch agents or models or improvise an equivalent tool.

End with:

## What Is Happening

The explanation and the evidence for it, with file and line references or command output and the candidate it covers.

## Ruled Out

The explanations you eliminated and the observation that eliminated each.

## Proposed Fix

The fix you would propose, and the success criteria that would show it worked.

## Open Items

Assumptions, gaps in the evidence, and the decisions the operator needs to make.
