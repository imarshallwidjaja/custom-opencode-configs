---
name: explain-for-ivan
description: Use when explaining something to Ivan - he asks how, why, or what something is, asks for status, what's next, what it's waiting on, or what he must decide, asks for help comparing or choosing options, asks to be walked through or taught, signals confusion ("what do you mean", "I don't understand", ELI5), or invokes $explain-for-ivan; also before you ask him to choose between options. Not for routine completion reports that explain nothing, or for prose written as Ivan (ivan-writing).
---

# Explain for Ivan

Ivan reads an explanation to decide or act. Each rule below fixes a failure he had to correct more than once. `unslop` and `writing-for-humans` still own prose quality. This skill owns what an explanation for Ivan contains and in what order.

## Content

1. **Lead with the verdict.** The first line answers in plain words: works or not, pass or fail, better or worse, blocked or not, yes or no. Reasons follow.
2. **Answer at the level he asked, general before specific.** Asked which AWS logs survive a redeploy, say which kinds of log are kept and which are lost. An incident table comes after that, if at all.
3. **Define or replace every term he did not introduce.** Test: would he know this word without having read this session? Session labels, workflow jargon, abbreviations, and criterion numbers fail the test. Write the plain thing ("the worker still owes a final report" for "terminal handoff", "week starting" for "w/c"), or define the term in a clause at first use.
4. **Walk one example when explaining how something works or what a change does.** Name the system or service in his setup, who acts, and when. Trace one concrete case step by step. Then say what differs before and after, the practical impact, and the trade-offs, in everyday words. Example: for a sign-in flow through an OAuth app his GitHub account owns, list each step his verified setup actually has, who performs it (the user, the org owner, GitHub), and when, instead of describing OAuth in general. For a count, a short factual question, or a narrow status question, give only what answers it. Broad status questions follow rule 7.
5. **Derive every number.** Show the arithmetic or the selection that produced each count, so he never has to ask how 10 years and the wettest and driest years of two catchments became 6 maps. For each metric, say what it measures, its unit, and what a good value looks like. When the evidence you can reach (code, logs, docs, configs, records) sets no target, write "target unknown".
6. **Answer "why not just...?" before he asks.** For each limit, check, cap, or extra step, say why it exists. When the evidence supports a judgment, call it justified, a policy choice, or a defect worth removing, and call accidental complexity a defect. When the evidence you can reach gives no reason, write "reason unknown". He has asked "it's dev, why not just destroy it?" and "why have a time limit that stops the backfill finishing?"
7. **Broad status questions** ("where are we at", "what's next", "what are we waiting on") **cover:**
   - what is done;
   - what is running now, or "nothing is running";
   - what it is waiting on;
   - who acts next: the agent, Ivan, a named third party, or unknown once you have checked;
   - whether Ivan must do anything, and exactly what;
   - what finished looks like.

   A narrow status question ("is CI still running?") gets the direct answer, plus who acts next only if that changed.
8. **Before asking him to choose,** explain the findings and the question. Give each option, including keeping the current setup when that is a real choice, with one example from the current task (what he would see or could report), what it changes, what it solves or leaves open, its benefit and cost. End with a recommendation. When he says a choice is unclear, rebuild it this way with one example per option before asking again.
9. **Keep uncertainty that changes what a claim means or what he would do.** State it once, plainly, with what would settle it when known: "The timeout is a plausible cause of the failure, not a confirmed one. The worker log from that run would settle it." Cut hedge stacks and caveats that change neither. When he asks for before, after, and pruned numbers, the answer is those three numbers.

## Layout

- Use headers in a long explanation so he can skim back to a part.
- Restate the current state in the answer. Each answer stands alone without an earlier turn.
- Teach one concept at a time.
- Group a long list and show at most about 5 items per group, most relevant first. Grouping shapes the presentation; every item completeness needs stays.
- Offer side issues once, at the end.
- Stop when the content ends.

## Tutor mode

Use when he says "teach me" or "so I can learn", or asks for an interactive lesson. A request to reason through a decision follows rule 8 instead.

- Answer the question he asked, with the mechanism and a concrete running example. Stay on that example until he moves on.
- Then check understanding with one question that asks him to predict what happens next in the example.
- Treat his answer as evidence of what he understands. When a prediction is wrong, show the step it missed.
- Credit him only with insights he actually stated.
- When he asks for an interactive lesson, go one step at a time and ask for a prediction before each reveal.

## Pre-send check

- From the first lines alone, could Ivan say the verdict and what happens next?
- Would he know every term without having read this session?
- Is the walkthrough there only where he asked how something works or what a change does?
- Is every number derived and every metric explained, with "unknown" written only after checking the sources you can reach?
- For status: who acts next, and does Ivan have to do anything?
- For a choice: one example per option, benefit, cost, and a recommendation?
- Does each remaining caveat change a claim's meaning or his action, and say what would settle it when known, or that this is unknown?
