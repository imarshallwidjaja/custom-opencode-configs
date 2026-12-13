---
name: applied-design-theory
description: Use when RPDC's 52 design principles or another named design principle or theory is requested, when a visual, interaction, print, deck or product design must decide between real competing goals, or when diagnosing why such a design does not work. Skip routine implementation and code or API design.
---

# Applied design theory

The 52 principles are not all of one kind. Some are findings about how people perceive, decide or behave; others are practice heuristics or decision tools. Each comes with an origin and a stated strength of evidence. Use a principle to sharpen a specific design question, propose a choice, and pick the check that would show the choice is wrong. A principle never settles a question on its own authority.

## Authority

The brief, accessibility requirements, the person's task, the brand or design system, and the design skills already in play (for example `stop-design-slop`, `impeccable`, `ui-mockups` or `aero-design`) keep their authority. This skill adds reasoning to their decisions. It adds no approval step and no required report; put what it contributes into the artifact the task already asks for.

## Use

1. State the design question in observable terms: what the person is trying to do, and what goes wrong or which goals compete.
2. Open the reference that matches the question, and read only the entries that bear on it.
3. From each relevant entry, take the mechanism, the worked choice, the failure condition and the check. Adapt the choice to this case; the worked examples show reasoning, not templates.
4. When two entries point different ways, read [tensions.md](references/tensions.md) for the question that decides between them.
5. Say which parts of the reasoning rest on evidence and which are hypotheses, using the labels below.

| Design question | Reference |
| --- | --- |
| Does the layout group, separate and order the right things? | [perception-and-layout.md](references/perception-and-layout.md) |
| Can people find, reach, operate, predict and recover? | [interaction-and-control.md](references/interaction-and-control.md) |
| Will people notice, understand, remember and decide correctly? | [comprehension-and-memory.md](references/comprehension-and-memory.md) |
| What to include, cut, defer or simplify, and when is it good enough? | [scope-and-tradeoffs.md](references/scope-and-tradeoffs.md) |
| Is the team reading users, data and its own preferences correctly? | [evidence-and-team-judgment.md](references/evidence-and-team-judgment.md) |
| Two principles point in different directions | [tensions.md](references/tensions.md) |
| Would historical work help show how a structure was handled? | [precedents.md](references/precedents.md) |

Every RPDC principle has one entry, headed `RPDC NN Title` with its two-digit index number from the RPDC list, and a link to its article. To find one by number or title, search the `references/` files for that heading.

## Evidence and hypothesis

Each entry labels its evidence:

- **Measured**: controlled studies show the effect in the original task. The step from that task to your design is still a hypothesis until you test it.
- **Contested**: the original finding has weakened or failed in later reviews or replications. Use the narrower claim the entry gives.
- **Practice**: a convention or heuristic from experience and case reports, without controlled measurement.
- **Tool** or **analogy**: a way of reasoning, not a finding about people.

Observed behaviour of the real audience outranks every label. When you state a principle as the reason for a design choice, also state the check that would show the choice is wrong, and whether anyone has run it. Do not repeat a number from a principle as a rule (a fixed menu size, a fixed response time, an 80/20 split, an assumed bell curve) unless it was measured for this case.

## Source

The 52 principles and their order come from RPDC's *52 Design Principles* (https://rpdc.xiaohongshu.com/52-design-principles/). The entries are an original English synthesis: each restates RPDC's claim, corrects or qualifies it where other sources differ, and adds an independent worked application, failure condition and check. RPDC's illustrations are not reproduced, and the plain-text diagrams were drawn for this skill.
