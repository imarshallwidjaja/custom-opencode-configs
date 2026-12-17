---
name: subagent-delegation
description: Use when the Cursor parent Agent has classified work as delegated or needs to coordinate named subagent lanes.
---

# Subagent Delegation

## Purpose

Execute the default Agent Rules' delegation-first policy with named Cursor subagents. The Rules own direct versus delegated classification, the specialist seats, review routing, and integration authority; this skill owns the handoff a child receives, lane setup, scheduling, recovery, and integration detail. `orchestrating-ad-hoc-work` owns the lane inventory, dependency waves, placement, and closure when a request has several outcomes. There is no exact-one-read or exact-one-write quota and no blanket delegation quota.

Children do not inherit your conversation, your loaded skills, or any guaranteed copy of User Rules. The handoff and the agent definition carry what a child needs.

## Start A Lane

1. Select the named specialist from the default Agent Rules.
2. Give one primary goal to one direct child in a fresh separate context. A goal may include tightly coupled code, tests, and docs; do not split it by file or step.
3. Record lane state, dependencies, owned paths, and required verification in the parent working context.
4. Send a self-contained handoff. Critical instructions must be present even when they also appear in User Rules, because child propagation is not guaranteed.
5. Treat the child as terminal. Worker and reviewer agents perform no recursive delegation; the parent owns synthesis.
6. After a child returns, make every follow-up a fresh child, including review fixes. Do not resume the old session.

## Scheduling Rules

- Launch independent read-only seats in one message. A later seat waits only when it needs an earlier result. Blocking does not mean serial.
- Separate context, including a separate assistant session, is not filesystem isolation. A Git branch does not isolate files.
- Every tracked-write lane, including parallel writing lanes and a small mechanical edit, gets its own git worktree or isolated copy, and each placement has one writer. If a separate placement cannot be created, report the blocker. Do not put two writers in one checkout, even on disjoint paths.
- Writing in the active checkout is reserved for an operator-authorized continuation of specific existing uncommitted changes there, without overwriting unrelated work, and for work already inside a worktree dedicated to this change. A dirty checkout alone does not justify it. Non-Git and report-only work needs no placement.
- Shared state, migrations, generated outputs, and a live runtime keep one owner or sequenced access. Separate worktrees do not isolate them.

## Lane Prompt Requirements

Each Cursor subagent or lane prompt must be self-contained and Cursor-native. Do not require OpenCode task-tool semantics unless the user is explicitly asking about OpenCode. Hand the child the target root, scope, and pointers to governing instructions, not pasted bodies. When a governing workspace root differs from the target root, pass it as its own field even when it lies above the Git repository; a child given only the repository may stop its instruction search there. Separate operator requirements, specialist findings, and agent-chosen procedure in that handoff: pass the binding requirements and the evidence, and label procedure the parent chose as procedure.

- Objective and expected output, with what done looks like
- Goal and acceptance criteria
- Target root, and the governing workspace root when it differs
- Files or areas in scope, and files or areas out of scope
- File ownership: the responsibility this child owns, the worktree or placement it may change, and the exact paths concurrent siblings or a public contract own. Cited files are discovery leads, not an allowlist; name exact paths only where siblings or a public contract meet, and keep any hard boundary the operator wrote
- Preserved contracts: behavior, interfaces, and persisted shapes that must not change
- Binding decisions in force, each with the reason the worker needs it; mark sketches and private hints as illustrative so the worker may adapt them
- Known facts and evidence with file and line references; do not write "based on your findings"
- Prior failures: the attempted path, where it failed, relevant errors, and the likely cause
- Dependencies and assumptions
- Constraints, including standing operator requirements copied verbatim
- Pointers to governing instructions
- Authority: the mission mode (implement, fix, refactor, or report-only diagnosis, which includes verify-only work coupled to the lane), whether the child commits and returns a source commit SHA (one per repository when several are involved), whether a new external dependency is authorized, and the decisions made only in this session. A child without commit authority returns the base identity, its attributable changed and untracked files, and the checks it ran. In-place and diagnosis missions authorize no commit; integration, push, and cleanup stay with the parent, and a source-side merge happens only under a reconciliation assignment (below). Standalone diagnosis, experiments, and verify-only runs go to `investigator` with an experiment assignment (below)
- Destination identity: the immediate target and the checkpoint recorded at placement, as path, full ref, and commit (one identity per repository when several are involved), confirmed against the intended target before dispatch, and the instruction to reinspect it at coherent milestones and before returning. Name any separately authorized onward destination and its condition without changing the immediate target
- Placement: the worker's own path and branch in the destination's repository. An isolated placement differs from the destination by design; the destination identity above is what must match the intended target
- Verification commands expected for that lane, and the candidate each result must cover. Name the claim those checks prove, the affected consumers they reach, and the binding gates, as the Rules' Scoped Claims describe; a small single lane gets the same brief as a decomposed batch. When the checks are not settled, say so; the child then selects them with `verification`, starting from the candidate repository's own guidance
- Required skills, named exactly. The child loads each one itself, because parent-loaded skills do not propagate
- Required final summary format
- Prose contract: for a prose deliverable, state the artifact, audience, voice when specified, and the required writing skills, and require the child to load `unslop` and those skills itself
- Instruction to stop and report blockers rather than guessing on unsafe decisions; a child cannot ask the operator, so it returns the question

When key facts are unknown, assign bounded discovery first. On a retry, state the failed approaches, the findings and requirements the new child must meet, and any operator decisions directly in the handoff, not only behind a report reference.

Shape of a worker handoff (fictional repository):

```text
Goal: loadClientConfig (packages/client/src/config.ts:30-58) throws ConfigError('invalid_timeout') for a negative timeoutMs. Done = the new case passes and valid configurations load as before.
Scope: packages/client/src/config.ts and config.test.ts in /work/client. packages/server has its own loader and stays untouched.
Preserve: ConfigError codes, the exported loadClientConfig signature, the default timeoutMs of 30000.
Binding decision: loadClientConfig performs the check because the socket layer must not depend on configuration rules. The error-message wording is illustrative.
Checks: run the package test file and type-check. They prove the negative-timeout rejection and that existing configurations still load for the client package's callers; packages/server reads none of this. Report their output with the commit you tested and the scope it covers.
Authority: fix and commit in your placement and return the exact commit SHA. Do not merge, push, or clean up.
Placement: /work/client-worktrees/negative-timeout on refs/heads/negative-timeout, created from 9f3c2a1.
Destination: /work/client, refs/heads/main, 9f3c2a1. Reinspect before returning and report any movement that touches config.ts.
```

## Reconciliation Assignments

When the destination's same path and ref moved in a way that touches the lane, keep the original checkpoint A unchanged and record the newly observed target T (path, full ref, immutable commit) as a separate identity. A different path or ref, or unrelated history, is not reconciled; ask the operator. Only a lane with commit authority gets a reconciliation assignment, and only after its previous writer has ended. It goes to a fresh `forager` in the same placement and states:

- That it is a reconciliation, with commit authority
- A, the original checkpoint, as comparison history
- S, the current verified source pin
- T, the target to merge, with path, full ref, and commit
- The checks to run on the combined result and the files the move touched
- The return: the new verified pin S' and the T commit it merged

With several repositories, the assignment carries A, S, and T per repository. A lane without commit authority gets no reconciliation assignment: its worker returns the drift as a blocker, and the parent settles it with the operator. Recheck the destination against T immediately before integration; a further move needs a new decision and a new checkpoint, never an overwrite of A or T.

Shape of a reconciliation assignment (fictional repository):

```text
Reconcile, with commit authority, in /work/client-worktrees/negative-timeout (the previous writer has ended).
A (original checkpoint): /work/client, refs/heads/main, 9f3c2a1. Keep for comparison; do not merge it.
S (current verified source pin): 4b7e0d2.
T (target to merge): /work/client, refs/heads/main, c81a5f9. It touched packages/client/src/config.ts.
Merge c81a5f9 into 4b7e0d2 with a normal merge, adapt the timeout check, run the package tests and type-check, and commit.
Return S' and the T commit you merged. Report, do not chase, any move past c81a5f9.
```

## Experiment Assignments

An `investigator` assignment follows the Rules' Experiments section. It names:

- The question, the mode (assess, reproduce or diagnose, experiment, or verify only), and the operator instruction that covers the run
- The subject: for a repository candidate, the checkout, the ref or commit, and the relevant staged, unstaged, and untracked changes, never a HEAD standing in for an uncommitted candidate; for runtime work, the URL, session, service, or environment and its resources; for an assessment, the materials to read
- The behavior, journeys, or outputs to exercise and the evidence that would show them working or failing
- The allowed variants, effects, resources, and scratch paths
- The placement path and branch for a repository run, or the original checkout only under the fallback conditions in `verification` -> `references/experiments.md`
- The evidence destination outside every checkout and placement the run exercises or removes
- The stopping conditions, and who cleans up what

A source assessment omits the run, placement, and cleanup fields.

When the run independently checks implemented work, supply the requirement, binding decisions, candidate, and the project's verification guidance; leave out the author's report, the diff, and your leads; and have the investigator write its expected outcomes to the evidence destination before it inspects or materializes the candidate. A run that is not an independent check keeps the ordinary investigation order.

Shape of an experiment assignment (fictional repository):

```text
Mode: reproduce. Question: does loadClientConfig accept timeoutMs: -1 on the submitted candidate?
Authority: the operator asked to debug this failure locally; installs, a build, and the package tests are covered.
Candidate: /work/client at 9f3c2a1 plus the unstaged diff to packages/client/src/config.ts and the untracked fixture packages/client/fixtures/negative.json.
Placement: /work/client-worktrees/repro-negative-timeout on branch repro-negative-timeout at 9f3c2a1; apply the diff and copy the fixture before the first run.
Variants: one logging probe in config.ts is allowed; label its delta.
Evidence: write logs and the test output to /tmp/client-repro-evidence/.
Stop: when the failure reproduces with a supported cause, or after the unchanged candidate and the probe both run. Clean up your probe and scaffolding; the parent removes the worktree.
```

## Reviewer Packets

Reviewers and advisors do not inherit your context either. For an implementation review, give each reviewer the target root and candidate (ref, commit, or supplied material), the base so removed code stays visible, the paths under review, and pointers to governing requirements: operator requirements, instruction files, and required skills with their scope. Add a review packet so the reviewer can judge how the change fits the system, and keep it focused:

- Purpose: what the change must achieve, with acceptance criteria or the plan reference.
- Boundaries: contracts, interfaces, or persisted shapes the change touches, with known consumers, sibling implementations, and owning tests as paths or symbols.
- Lenses: skills or project rules that bear on this change beyond the required ones.
- Leads: concerns you noticed in the worker report or diff, each with an anchor and the question that would settle it, marked unverified. Leads direct attention without narrowing the reviewer's scope.
- Evidence: the worker's verification commands and results, the scope they cover, stated deviations, and known risks, with its break records (each edit and failing assertion, or the stated red run, exemption, or gap) and its contract-caller record, quoted from its report.
- Re-review: prior findings with your decision on each, the prior review's coverage, the fix range (prior to current candidate), and what the fix can affect.

For an independent challenge on a high-risk surface, send an existing reviewer the same candidate with an explicit adversarial posture and name `adversarial-review` as a required skill. Do not invent a new reviewer.

## File Ownership

For writing Cursor subagents or lanes, assign ownership up front:

- One lane owns each writable file or directory.
- Shared generated files need one owner or a serial integration step.
- Documentation and code that describe the same behavior should either be owned by one lane or integrated serially.
- The parent does not duplicate a delegated lane's implementation. It inspects the returned evidence and actual diff for synthesis and integration. Bounded direct reads stay allowed.

## Cursor Execution Models

- Give each named Cursor subagent a separate self-contained prompt and explicit file ownership.
- Cursor documents isolated project copies for subagents (each in its own Git worktree and branch) and `/worktree` for a whole chat. Use them when they are exposed and you can confirm the child's directory and branch are separate; otherwise create the worktree yourself with `using-git-worktrees`. This package does not validate those documented capabilities, so confirm the placement instead of assuming it.
- Placement and its exceptions follow Scheduling Rules above.
- Keep the parent as integration owner, responsible for reading final summaries, inspecting diffs, resolving conflicts, and running combined verification.
- A scout that must understand a failure still only retrieves evidence; the parent reasons over it. Non-trivial standalone diagnosis goes to `investigator` or `approach-advisor` as a report-only mission, and diagnosis coupled to an implementation lane stays with its `forager`.

## Failure Handling

- Every follow-up after a returned child is a fresh child, including review fixes and retries. Do not resume the old session.
- Continue an existing child session only when the operator explicitly asks for it or a native interrupted-session mechanism does; never infer that from an agent ID, a status, or a transcript.
- If a lane fails, start a fresh named subagent instead of resuming the failed one.
- Pass concise failure context: the attempted path, where it failed, relevant errors, and the likely cause.
- If a child may still be running, wait until it returns. Do not send another prompt into that session or launch an overlapping writer.
- An error or cancellation report, a cancellation request, a closed transcript, or silence does not prove that a writer and the processes it started have stopped. Before a retry or replacement for a writing lane, follow the interrupted-writer steps in `orchestrating-ad-hoc-work`, which establish that the prior writer stopped and what it left.
- Do not let a failed lane block unrelated independent lanes.
- Resolve all lanes before review, integration, cleanup, or final reporting.

## Integration

After lanes finish:

- Read each final summary. Worker prose is attributed evidence, not integrated acceptance; read any reported adaptations and design friction before accepting a green result.
- Read the worker's break records and contract-caller record, then apply the caller-check gate in the Rules' Review Follow-Up before integrating.
- Decide each returned conflict yourself: amend the assignment or ask the operator. A returned unrequested behavior, public-contract, or external-dependency change needs the operator's decision before you authorize it.
- Materialize or integrate isolated results into an integration workspace before assessing the combined change.
- Do not run installs, builds, formatters, generators, or tests in a directory a live writer still occupies.
- Run combined verification in the integration workspace once no live writer occupies it.
- Record the command and the observed output before integrating, with the candidate it covered.
- Inspect status and the actual diff, not only the reports.
- Collect the reviews the Rules require for the settled candidate before remediation: `code-reviewer` and a proportional `simplicity-reviewer` pass for source changes, and `vulnerability-reviewer` when the operator requested that scope. Reviewer severity does not decide acceptance.
- Give the follow-up child the prior and current candidate, the findings to close, the fix diff, and the pertinent evidence. That follow-up is a fresh child.
- Re-review when a fix invalidates evidence, a material finding is newly supported, or a required review is missing. Stop when required reviews and applicable checks hold.
- Keep structural proposals from reviewers separate from findings, and give a follow-up child one only after the Rules' Review Follow-Up has settled its disposition and authority.
- Resolve conflicts intentionally and rerun affected checks.
- Commit only under the integration authority settled before placement and only with the recorded command output.
- Cleanup isolated working directories and temporary artifacts only after integration, verification, diff review, and review gates are complete.
- Declare each repository's history intent before integrating. Squash private worker history when churn is not useful; integrate published commits with a normal merge and verify `git merge-base --is-ancestor <published-tip> <destination>` before removing the source. `finishing-a-development-branch` holds the steps.
- An experiment lane has no integration step: its evidence is the result, and it closes after cleanup.

## Red Flags

- Prompts that require hidden conversation context.
- Pasted bodies of governing instructions where a path and scope would do.
- Multiple lanes with write access to the same file.
- Parallel lanes that depend on the same generated artifact.
- A second Scout sent to check the first Scout.
- Resuming a returned child session, or inferring that continuation is allowed from an ID.
- Treating a lane's prose as integrated acceptance without the recorded command output.
- Running installs, builds, formatters, generators, or tests in a directory a live writer still occupies.
- Remediation that starts before required reviews of the settled candidate.
- Recursive delegation by a worker or reviewer.
- Parent implementation that duplicates an active or completed delegated lane.
- Treating worktree creation as permission to commit, merge, or push.
- Dispatching when the recorded destination's repository, path, full ref, or commit does not match the intended target, or when the worker placement is not the expected isolated path and branch in that repository.
- Treating an isolated placement's own path or branch as a destination mismatch.
- A worker merging the destination into its source without a reconciliation assignment, or merging checkpoint A instead of the recorded target T.
- Merging or applying an investigator's variant code, or treating its evidence as a delivered patch.
- Keeping the only copy of experiment or failure evidence inside a worktree Cursor may prune.

## Provenance

Cursor-only skill with no Hive source skill. Its worker, experiment, and reviewer handoff fields adapt the worker-assignment, experiment-method, review-handoff, and review-follow-up guidance in the agent prompts of Agent Hive (`oc-arkive` package version 5.2.0, commit `e3ac0056ffd231cbbd2e3bef8b4434dd4ac1bf54`) and the invariants of its parallel-dispatch skill, by hand and without Hive tools. The external-dependency authority, returned-change operator decision, and structural-proposal follow-up rules were folded in by hand from Agent Hive `v5.3.0` (commit `5c163be5075e5928bc798b9882ff3c32161e8b8e`). The review-packet break and contract-caller evidence, the caller-check integration hold, the independent investigator expected-outcome rule, and the rule that an error or cancellation report does not prove a writer stopped were folded in by hand from Agent Hive `v6.0.0` (commit `6f2546d47b1698a8a2be84beca81d413a7476929`). This skill is not synced.
