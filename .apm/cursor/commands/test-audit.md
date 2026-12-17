Audit a test suite's outcomes and duplicate coverage, and return the result yourself. This is a read-only suite audit: the audited source and tests stay as found, and every reviewer stays read-only.

The scope is the named roots or the natural-language scope in the operator-provided text from runtime arguments. When it is empty, audit the current repository's test suite. This audits the named suite as it stands; it does not need a diff or a recent change.

Load the `test-quality` skill and follow its suite-audit guidance, including its referenced audit material. If that guidance is not available, report the affected audit gap and stop.

Resolve the scope before any reviewer starts: the roots, the tests in them, and the product contracts and paths those tests exercise. If the scope is ambiguous, ask once, then wait.

Launch `code-reviewer` and `simplicity-reviewer` together, each in a fresh Cursor subagent session, with an explicit test-suite audit assignment, a named-roots audit of the named test roots. `code-reviewer` judges whether the named tests establish the required outcomes with meaningful, non-duplicated evidence; `simplicity-reviewer` looks for redundant, weaker, or overbuilt tests that can be folded or removed while preserving unique coverage. Give each reviewer the named roots, the governing instruction files, the current contracts the tests should establish, and leads marked unverified, and require each to load `test-quality` itself. Add this contract:

```text
This is a read-only suite audit.

Audit the named roots as they stand; no diff is required.
Do not modify files.
Do not apply patches.
Do not create commits, branches, pull requests, plans, or worktrees.
Do not run installs, builds, tests, or other commands that write state; name a command that would settle a question for the parent to run.
Do not launch subagents.
```

When running the suite would settle a material question that reading cannot, follow Runtime Exercise In Reviews from the default Agent Rules: proceed only when an operator instruction already covers that run's purpose, candidate, and effects, and then commission `investigator` under the Rules' Experiments section. Otherwise ask the operator once and wait, or report the missing proof as a coverage gap.

If a reviewer session fails, retry it in a new fresh session rather than resuming the failed one, with what was attempted, where it failed, the relevant error, and the most likely cause.

Challenge each material finding in a fresh reviewer session that did not raise it, under the same read-only contract, and keep the findings that survive.

Do not fix or delete tests, edit source, or start remediation. Remediation needs an explicit follow-up implementation request under the default Agent Rules lifecycle.

Report findings first: an evidence-backed test-quality report with test and source anchors, a keep, rewrite, fold, or remove recommendation for each finding, the unique coverage each change must preserve, and the covered and uninspected areas. Sampling is not exhaustive coverage; say what was sampled.
