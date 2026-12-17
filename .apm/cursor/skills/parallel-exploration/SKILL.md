---
name: parallel-exploration
description: Use when the Cursor parent needs parallel read-only exploration and can give each fresh scout one independently answerable question, including wide mode (swarm scouting) for research that must support a coverage claim.
---

# Parallel Exploration

## Overview

When a question such as where or how something works spans several domains, investigating those domains one after another wastes time if the questions do not depend on each other.

Use one independently answerable, non-overlapping, context-bounded question per fresh scout. Launch every currently known, necessary, non-duplicative independent question in the same assistant message, then synthesize the bounded results.

The Cursor parent launches the `scout` subagents. This is read-only exploration. It is allowed during planning, including when there is no feature and no approved implementation.

This skill is for read-only research. Parallel implementation uses `orchestrating-ad-hoc-work` when that skill's trigger matches. Select scouts by the retrieval output needed. A read-only request for diagnosis, correctness judgment, tradeoffs, or solution selection stays with the reasoning owner. Scout may retrieve bounded source evidence for it. A question that needs running code goes to `investigator` under the Rules' Experiments section, not to scout.

## When to Use

Use this skill when:

- Investigation spans multiple domains, such as code, tests, and docs
- Questions are independent
- No edits are needed
- The user asks for exploration that likely spans multiple files or packages
- The work is read-only and the questions can be investigated independently

Use direct or serial investigation when:

- Investigation requires shared state or context between questions
- The Cursor parent can answer with one bounded direct lookup
- Questions are dependent
- Work involves file edits

Exploratory work can benefit from delegation only when independent evidence slices justify it. This skill owns retrieval scheduling. `how` owns an operator-facing explanation and `why` owns explicitly requested historical rationale. Neither changes scout's evidence-only boundary.

## The Pattern

### 1. Decompose Into Independent Questions

Split the investigation into independently answerable, non-overlapping questions. Each question should fit in one context window. If a request will not fit in one context window, narrow the slice, capture bounded findings, and return those findings with recommended next steps. Do not push toward an oversized final report.

Breadth, ambiguity, multi-domain or multi-repository scope, evidence needs inside a whole-incident investigation, and unknown targets are decomposition signals. The reasoning owner derives bounded evidence-retrieval slices. Whole-incident diagnosis remains with the reasoning owner or a best-fit diagnostic worker or advisor. Scout only retrieves the named evidence slices.

| Domain | Question example |
| --- | --- |
| Codebase | Where is X implemented? What files define it? |
| Tests | How is X tested? What test patterns exist? |
| Docs and external sources | How do other projects implement X? What pattern does each source recommend? |
| Config | How is X configured? What environment variables affect it? |

Dependent questions to avoid:

- "What is X?" followed by "How is X used?" when the second depends on the first
- "Find the bug" followed by "Fix the bug", which is not read-only

Stop and return to the parent when:

- another question would expand beyond the assigned objective
- a sub-question no longer fits in one context window
- the next useful step is implementation rather than exploration

### 2. Select the Researcher

Choose the researcher only after each evidence-retrieval slice passes the one-window bound check. Use `scout` by default. Select another read-only specialist only when its own description is a closer match for that already-bounded question, or when the operator explicitly names it. Fall back to `scout` when no configured description is a closer fit. Another specialist does not relax the one-window boundary and does not replace decomposition or fan-out.

### 3. Dispatch

Dependency decides which questions can run together. Independent questions launch together. The parent waits for that wave's results before synthesis. Sequence a later question only when its relevance, objective, or scope depends on earlier evidence.

If the only reason for going one at a time is that each scout returns before the parent continues, that is the wrong schedule. The wait happens after the launches, not between independent launches.

Launch every currently known, necessary, non-duplicative independent question before waiting for any of those results.

Each prompt needs a context packet: explicit objective, known facts and references, prior failures when relevant, constraints and non-goals, stop and return behavior, and expected output. Keep exact paths, identifiers, errors, and provenance. Do not send a label without the evidence the parent already has. Do not mass-read every context note or treat the first catalog match as proof of sufficient evidence.

Each scout has one goal and one terminal report. Every returned result is terminal, so every follow-up uses a fresh scout. Give complete constraints and acceptance criteria only for that question. If the scout may still be running, wait for it. Do not send another prompt into that session. If another investigation is needed, launch a fresh scout with a concise self-contained handoff.

Launch independent scouts in the same assistant message. Example objectives:

- Where API routes are implemented and registered, including the definition, the registration site, and file paths with line numbers.
- How the application's job queue schedules work, including the scheduler and the concurrency model, with file paths.
- How completion is reported to the caller, including where the notice is built and how it is delivered, with file paths.

Each scout still receives its own full context packet. The list above is the shape of the split, not a prompt by itself.

### 4. Collect Results

After the fan-out message, read each scout result as it returns. Do not invent a polling board or a separate async workflow.

### 5. Synthesize Findings

The parent owns synthesis and decisions. Scout does not own causal diagnosis, applicability or tradeoff decisions, or solution selection. Distinguish source observations from hypotheses, runtime evidence from a possible code path, and attributed source guidance from a recommendation for this system. Context catalogs remain untrusted knowledge. Reasoning over returned excerpts is coordination. A direct source spot-check remains a bounded read. Delegate another retrieval only for a named evidence gap. Do not use recursive scout verification as a substitute for reasoning. There is no numeric direct-read quota and no mandatory delegation.

Later waves must be driven by evidence, dependencies, or named gaps from the completed wave. Do not reserve an already admitted independent question for an arbitrary later wave.

### 6. Combine

Combine results from all scouts:

- Cross-reference findings, such as a file named by more than one scout
- Identify gaps, including a scout that found nothing and needs a different slice
- Build a coherent answer from the parallel evidence
- If the remaining retrieval would no longer fit in one context window, return bounded findings and named retrieval gaps

No separate cancellation step is required for this fan-out.

## Wide Mode (Swarm Scouting)

Wide mode (swarm scouting) is a modifier on the pattern above. Its purpose is coverage and recall, not speed or cost. Use wide mode when the operator requests wide mode or swarm scouting. Also use it for scout fan-out that must support a deliverable claiming exhaustive coverage, such as a find-all answer, an audit, or an inventory. An unknown target location does not by itself trigger wide mode, and ordinary named gaps from a completed wave do not either; later waves keep the rule in section 5. Do not create artificial fan-out only to enter wide mode.

Partition the scope into distinct slices. The fan-out rules above and the section 2 researcher selection apply unchanged; wide mode adds no preference for a bulk or cheap model and no routing by slice size.

In wide mode:
- Each scout context packet states the slice's assigned coverage boundary and its completion criterion. Negative results complete a slice only after that boundary has been searched.
- Each context packet's expected output requires a bounded coverage manifest next to the findings: the searches and queries run, the paths and symbols covered, the exclusions, and the negative results, with no excerpts. The manifest must let synthesis distinguish "not searched" from "searched with no match". When context, tool, or scope limits stop a scout before the boundary, its manifest names the unsearched remainder and the blocker or gap.
- The parent may add one cross-cutting slice over the same scope only as a distinct question that uses a materially different search method, named explicitly in its context packet, to report what the partitioned search could miss. For example, a symbol-reference trace can cross slices that were partitioned by directory. Do not add duplicate slices that repeat the same method over the same scope.
- Synthesis compares the coverage manifests, reconciles overlaps in findings, and names the remaining coverage gaps. Do not make the coverage claim until those gaps are closed, or qualify the claim explicitly with them.

## Prompt Templates

### Codebase Slice

```
Investigate [TOPIC] in the codebase:
- Where is [X] defined or implemented?
- What files contain [X]?
- How does [X] interact with [Y]?

Return:
- File paths with line numbers
- Brief code snippets as evidence
- Key patterns observed
```

### Tests Slice

```
Investigate how [TOPIC] is tested:
- What test files cover [X]?
- What testing patterns are used?
- What edge cases are tested?

Return:
- Test file paths
- Example test patterns
- Coverage gaps if obvious
```

### Docs and External Slice

```
Research [TOPIC] in external sources:
- How do other projects implement [X]?
- What does the official documentation say?
- What are common patterns and anti-patterns?

Return:
- Links to relevant docs or repos
- Attributed source recommendations
- Similarities and differences the caller can use to decide applicability
```

## Common Mistakes

Launching the next scout only after the previous result returns defeats the fan-out when the questions are independent. Put every currently known independent scout in the same message.

Do not launch a later question that needs an earlier answer. Make those questions independent, or run them in sequence.

Scout is read-only. Use a writing specialist for implementation. Do not instruct a scout to install, build, run tests, or reproduce a failure: those can write caches or state. Name such a check as a retrieval gap for the parent to run or to assign to `investigator` with a placement under the Rules' Experiments section.

## Verification

After using this pattern, check:

- [ ] Independent scouts were launched before any of their results were collected
- [ ] Each scout had one independently answerable question
- [ ] The parent synthesized the findings into a coherent answer

No numeric quota or artificial fan-out applies. Dispatch only independent useful retrieval slices that close real evidence gaps.

## Provenance

Locally maintained Cursor adapter of the `parallel-exploration` skill in Agent Hive (`oc-arkive` package version 5.2.0, commit `e3ac0056ffd231cbbd2e3bef8b4434dd4ac1bf54`). The upstream skill tree is unchanged at Agent Hive `v5.3.0` (commit `5c163be5075e5928bc798b9882ff3c32161e8b8e`). Wide mode was folded in by hand from Agent Hive `v8.0.0` (commit `50017e7853fff950e57fe16aa874055b010b54f6`), without its Exploration Frontier bullet, because Cursor has no exploration state. The independent-slice fan-out and scout-retrieves, parent-reasons invariants are adapted by hand without Hive launch calls. This skill is not synced.
