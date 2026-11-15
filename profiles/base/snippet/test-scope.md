---
description: Choose verification based on the change and its risks
---

Choose checks based on what changed, the behavior and callers it affects, and what could go wrong. Use the smallest credible set of checks that covers those risks, including edge and error paths where they matter. Go wider when shared or public boundaries, state, integrations, or uncertain impact call for it. Run the checks required by the project and task. Add tests when they can catch meaningful regressions, not to mirror the implementation or pad coverage.

Reuse passing evidence while the tested code and inputs still apply; rerun affected checks for changes, failures, or concrete concerns. Stop once required checks pass and you've verified the affected behavior. Say what the evidence proves and what remains unverified.
