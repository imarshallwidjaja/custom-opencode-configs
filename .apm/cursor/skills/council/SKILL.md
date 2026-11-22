---
name: council
description: Use when the operator asks for a council of Cursor subagents or for several named subagents to weigh in on one question, when the condition of an operator instruction to use a council has been met (such as being stuck after being told to use a council when stuck), or when asked to draft or prepare a council directive. Ordinary uncertainty without such a request or instruction is not a trigger.
---

# Council

A council is a set of named read-only Cursor subagents, its seats, that answer one directive in parallel. The convenor briefs every seat the same way and synthesizes what comes back. A council advises; it decides nothing and changes nothing.

`/council <text>` loads this skill with the text as the directive. Treat that text as ordinary prose, including quotes, line breaks, and flag-like text such as `--group`; nothing is parsed out of it as an option. Blank text means the current operator request is the directive. A plain-prose request that never uses the command, such as "ask code-reviewer and approach-advisor whether this plan holds" or "draft a council directive for this decision", follows the same sections.

## 1. Which Case

- **Draft only.** When the operator asks you to draft or prepare a council directive, write the directive and launch nobody. Ask at most two short questions, one at a time, when the objective or the desired output is missing; infer low-risk details. The draft holds the objective, context and evidence pointers, constraints, assumptions to validate, the desired output, suggested seats, and a natural-language invocation such as `/council ask code-reviewer and approach-advisor to assess this plan` followed by the directive. Suggest only read-only seats from section 3, and label the suggestion unvalidated because the session that runs the draft may have a different set of subagents installed. The invocation uses words, not flags. When the work needs a clean context, add a paste-ready block for a new chat. Drafting edits no files, creates no plan, branch, worktree, patch, or commit, and invents no repository fact the session has not established.
- **Conditional.** When an operator instruction says to use a council under a condition, such as "use a council if you get stuck", the instruction stays in force for later turns of the session until the operator withdraws it. Before you convene, name the concrete blocker and the evidence that progress stopped. While progress continues, continue the assignment. Being stuck without a council instruction does not call for a council.
- **Run.** The operator asked for a council, or the condition above is met. Continue with sections 2 to 6.

## 2. Who Can Convene

Only the parent Agent convenes. A subagent, including any worker, reviewer, or advisor that meets this skill, launches no seat. It follows its own reporting rules and returns a council request in its terminal report: the question, the concrete blocker, the evidence, what it tried, and suggested seats labelled unvalidated. The parent decides whether to convene.

When the parent cannot launch Cursor subagents in this session, tell the operator that subagent launch is missing and stop. Do not answer the directive yourself as a stand-in council.

## 3. Resolve The Seats

Cursor has no configured council rosters. The eligible seats are the read-only subagents of this bundle that are installed in this session: `scout`, `approach-advisor`, `plan-reviewer`, `code-reviewer`, `simplicity-reviewer`, and `vulnerability-reviewer`. `forager` and `investigator` write files, so they are never seats.

- **Explicit seats.** When the operator explicitly names seats, use those names exactly; a first word or a passing mention is not a selection. Skip each named seat that is not an eligible installed subagent, with its reason (not installed, writes files, or unknown).
- **Named council or group.** Cursor has no named councils, so a request for one, such as "the security council", cannot run as named. Report that, list the eligible seats, and launch nobody.
- **Default seats.** When the operator names no seats, choose the smallest useful set of eligible seats for the directive, usually two to four, and say why each was chosen.
- **No usable seat.** When the explicit names or the default choice leave zero eligible seats, stop before any launch. Report what was requested, why each name was skipped or that no eligible subagent is installed, and the seats that are available, and launch nobody.

Never substitute a default set, another group, or an unrequested seat for an explicit request or a named council. The selected seats are fixed before the first launch.

## 4. Brief And Launch

Shape the directive: the question, the evidence pointers every seat needs, constraints, and the output you want back. Ask at most two clarification questions before running, and only when the answer changes the question; infer low-risk details.

Launch each selected seat exactly once, in a fresh Cursor subagent session, together in one message when the environment supports parallel subagents; otherwise run them serially. Wait for every seat's final report before synthesizing. When a seat's session fails or returns nothing, retry that seat once in a new fresh session with what was attempted, where it failed, the relevant error, and the likely cause; do not resume the failed session. The retry is the same seat, not an additional one: it adds no seat to the count, and the seat's result is whatever the retry returns.

Every brief carries the same directive and evidence pointers, the seat's lens from section 5, and this read-only contract:

```text
This is a read-only council session.

You may inspect repository context and use read, search, and research tools if available.
Do not modify files.
Do not apply patches.
Do not create commits, branches, pull requests, plans, or worktrees.
Do not run installs, builds, tests, or other commands that write state.
Do not launch subagents.
Do not claim to have changed anything.

Return analysis, risks, tradeoffs, and recommendations only.
```

Ask each seat to return a one-paragraph recommendation, key reasoning, risks or objections, assumptions and unknowns, and a recommended next step; section 5 changes this for some seats.

The convenor stays read-only too until the synthesis is delivered: no file edits, patches, commits, or state-changing commands.

## 5. Seat Lenses

- `scout` returns evidence, unknowns, and contradictions only, with no recommendation. A missing Scout recommendation is not agreement.
- `vulnerability-reviewer`, given a design or plan, assesses trust boundaries, attacker control, and missing controls as risks and leads. Its "no confirmed vulnerabilities" on something not yet implemented is not security clearance. It runs no shell commands at all.
- Other seats answer within their role's usual bar.

## 6. Synthesize

Synthesize from the reports actually returned. Ground claims in session evidence, separate established facts from assumptions, do not average opinions into a bland compromise, and keep decision-relevant disagreement visible.

- Count each selected seat once. Count agreement and dissent only among the seats that gave a recommendation, and say how many seats that is. Cite a seat that returned evidence without a recommendation, as `scout` does, as evidence, never as agreeing or disagreeing.
- Keep three things apart: seats skipped before launch, seats that failed or returned nothing after their retry, and real disagreement between seats that answered. Silence is not agreement.
- When no seat returned usable evidence, say that no recommendation is supported.

A council recommendation does not satisfy a required code review, plan assessment, or approval; those still run. When the council was convened for a stuck lane, the decision returns to the owning workflow: continue with a fresh worker whose handoff carries the synthesis only when the council resolved the blocker and the work is still authorized. When no recommendation is supported, or a decision that belongs to the operator remains open, report it or ask the operator instead of starting a worker.

Use this output format when the council runs:

## Council Directive

- objective
- constraints
- context and evidence pointers
- assumptions needing validation
- desired output

## Recommendation

## Agreement And Dissent

State how many seats gave a recommendation and how they split.

## Evidence And Unknowns

## Risks

## Suggested Next Step

## Council Members

List each seat that ran and why it was chosen, each skipped seat with its reason, each seat that was retried, and each seat that failed or returned nothing after its retry.

## Provenance

Cursor-local adapter of the `council` skill and `/council` command of Agent Hive `v6.0.0` (`oc-arkive` package version 6.0.0, commit `6f2546d47b1698a8a2be84beca81d413a7476929`), written by hand. It keeps that release's cases, convening limits, no-substitution rule, seat lenses, read-only contract, and synthesis rules. Cursor has no council roster tool or configured groups, so seats come from the installed read-only subagents of this bundle. This skill is not synced, so `scripts/sync-cursor-hive-skills.py` never overwrites it.
