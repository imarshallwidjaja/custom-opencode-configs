# Interaction and control

Use these entries when the question is whether people can find, reach, operate, predict and recover: target size and placement, choices, response time, confirmation and undo, control layout, conventions and what people expect a system to do.

## RPDC 08 Fitts's Law

Source: https://rpdc.xiaohongshu.com/52-design-principles/fittss-law

**RPDC's claim.** The larger and closer a target, the faster it is reached and the fewer errors occur. Movement time is T = a + b log2(D/W + 1), where D is the distance to the target, W its width, and a and b are constants fitted to the device and person. RPDC's example: important buttons span the full width and sit in the lower half of a phone screen, within easy reach. RPDC's limit: because the relation is logarithmic, enlarging a target that is already large gains little.

**Origin.** Paul Fitts (1954) asked people to tap a stylus back and forth between two metal plates while he varied their width and separation. He described the movement as one fast ballistic phase toward the target, followed by small corrections to land on it.

**Evidence and limits.** Measured and widely replicated for pointing with hands, mice and styluses. The formula predicts movement time, not the probability of missing; measure misses separately. For targets on a screen, which width counts depends on the direction of approach: I. Scott MacKenzie and William Buxton, "Extending Fitts' law to two-dimensional tasks" (CHI '92, https://www.yorku.ca/mack/CHI92.html), found that using the width along the line of approach, or the smaller of width and height, predicts better than the horizontal width alone. The law models movement only: it says nothing about the time to decide where to click or to find the target. On touch screens the finger also hides what it touches.

```text
SAME START, NARROW AND SHORT TARGET    SAME START, WIDE AND TALLER TARGET
+------------------------------+       +------------------------------+
|                              |       |               [             ]|
| (*) -------------->[Pay]     |       | (*) --------->[     Pay     ]|
|                              |       |               [             ]|
|                              |       |                              |
+------------------------------+       +------------------------------+
```

Caption: Both thumbs start at the same point and move sideways, and both targets have their centres at the same distance, so D is equal. Left, the target is narrow along the approach line and short. Right, it is wider along the approach line and taller, so the predicted movement time is shorter. Because this approach is horizontal, the width along the approach does most of the work; the extra height adds tolerance for a thumb that drifts up or down.

**Worked application.** On a phone checkout, the primary "Pay" action is wide and tall enough for a thumb and sits within reach. A destructive "Delete account" keeps an adequate target size and is placed apart from frequent targets, so it is not hit by accident; separation, not a hard-to-hit target, is the protection. With a mouse, screen edges stop the pointer, which makes menus placed against an edge effectively very deep targets.

**Fails when.** Enlarging one target crowds its neighbours and raises their miss rate, width is enlarged on an axis the hand does not approach along, or the slow part of the task is decision or search, not movement.

**Check.** On the real device, measure time to tap, and separately count missed or wrong taps for the target and its neighbours. Check that targets meet the platform's minimum touch size.

## RPDC 09 Hick's Law

Source: https://rpdc.xiaohongshu.com/52-design-principles/hicks-law

**RPDC's claim.** The more choices (n), the longer the reaction time: RT = a + b log2(n). RPDC applies it to simple decisions: reduce options, and layer or chunk a navigation bar instead of laying out every link. RPDC's own limits: it does not apply to complex choices that need reading and thought, and for familiar words, scanning time does not grow as items are added.

**Origin.** W. E. Hick (1952) and Ray Hyman (1953) measured how long people took to respond to one of several lights, each mapped to a learned response.

**Evidence and limits.** Measured for choice reaction time with practised stimulus-response pairs. The CHI 2020 paper "How Relevant is Hick's Law for HCI?" (https://dl.acm.org/doi/10.1145/3313831.3376878) argues that this paradigm rarely matches interface tasks, where visual search and decision dominate. It also notes that the logarithm argues against "less is better": one larger menu may be faster than several nested levels. No fixed menu size follows from the law.

**Worked application.** A command palette where people know command names: the hypothesis is that one flat, searchable list will be faster than nesting twelve commands into three menus of four, which adds navigation steps; the check below tests it. A printed restaurant menu: Hick does not tell you to cut dishes; grouping by course and a consistent order support the search people actually do.

**Fails when.** It is used to justify hiding options or to set a cap on menu length.

**Check.** Time people finding a named item in the flat and the nested version, and count wrong selections. Decide from that measurement, not from the formula.

## RPDC 11 Tesler's Law

Source: https://rpdc.xiaohongshu.com/52-design-principles/teslers-law

**RPDC's claim.** Also called the law of conservation of complexity: every system has some complexity that cannot be removed, only moved or balanced. Larry Tesler argued that an engineer should spend an extra week reducing complexity rather than make millions of users each spend an extra minute. RPDC's example is search autocomplete. RPDC also notes that games add complexity on purpose, and quotes Don Norman's *Living with Complexity*: what people call simplicity is really a better conceptual model.

**Origin.** RPDC places it at Xerox PARC in the 1980s. In his own interview for Dan Saffer's *Designing for Interaction* (archived at https://web.archive.org/web/20160301081614/http:/www.designingforinteraction.com/tesler.html), Tesler dates the formulation to his work at Apple on MacApp, around 1983 to 1985.

**Evidence and limits.** Practice: an aphorism from experience, not a measured law.

**Worked application.** Address entry: the system absorbs the complexity by looking up the address from a postcode, and the user only confirms. The guess must stay editable, because an absorbed complexity that cannot be corrected becomes a trap. The alternative, one free-text box, moves the parsing work to the staff who process the orders later.

**Fails when.** Automation hides complexity so that errors cannot be diagnosed, or the complexity lands on a different person (an administrator, a support team) without anyone deciding that.

**Check.** Before and after the change, list where each piece of complexity lands: user, system or support. Count corrections and support contacts for the affected step.

## RPDC 12 Doherty Threshold

Source: https://rpdc.xiaohongshu.com/52-design-principles/doherty-threshold

**RPDC's claim.** A system must respond within 400 ms to keep people focused and productive, and Walter Doherty considered systems faster than that addictive. RPDC's example: show a page skeleton while content loads, to fill the wait and reduce anxiety. RPDC also quotes a critique ("Doherty's Threshold Is a Lie") which notes that perceived speed includes transitions, and lists other commonly quoted timings.

**Origin.** A 1982 IBM report by Walter Doherty and Ahrvind Thadani, "The Economic Value of Rapid Response Time" (archived copy: https://web.archive.org/web/20110101110316/http://www.vm.ibm.com/devpages/jelliott/evrrt.html), on interactive mainframe work. RPDC cites a blog reproduction of it.

**Evidence and limits.** Contested. The report is a vendor document that draws on several IBM projects and studies, all from interactive mainframe work, and 400 ms is not a universal threshold: acceptable delay depends on the action, what the person expects, and whether progress is shown. The "addictive" claim has no support in RPDC's sources.

**Worked application.** Acknowledge every input immediately with a pressed state or an optimistic insert, and show real progress for long work. Use a skeleton only when the final layout is known. The alternative, a blank screen followed by a late spinner, leaves people unsure whether their action registered.

**Fails when.** Speed is faked (a skeleton that stays longer than a spinner would have), optimistic updates must be rolled back without a clear notice, or "speed" is tuned to drive compulsive use.

**Check.** On the target device and network, measure the time from input to the first visible response and to completion. Compare task completion and abandonment, not only the milliseconds.

## RPDC 23 Confirmation

Source: https://rpdc.xiaohongshu.com/52-design-principles/confirmation

**RPDC's claim.** Before critical information is submitted, the system shows a dialog asking the person to confirm, which gives a buffer against mistakes. RPDC's limit: confirmations should not appear often, only when they actually protect, and their text should not put people off reading it.

**Origin.** RPDC says the origin cannot be traced. It cites Microsoft's design guidance: a confirmation shows the result of the action, verifies that the person wants to continue, and consists of a simple question with two or more answers.

**Evidence and limits.** Practice. Practitioners widely report that people habituate to routine confirmations and accept them without reading, which removes the protection the dialog was meant to give.

**Worked application.** Confirm only actions that cannot be undone and are costly, and name the consequence on the button ("Delete 14 files", not "OK"). For actions that can be reversed, use undo instead (see RPDC 40). The alternative, "Are you sure?" with OK and Cancel on every delete, trains people to click through.

**Fails when.** It is routine, its labels are generic, or it substitutes for a recoverable design.

**Check.** Count confirmations per session in common flows. If logs show nearly every confirmation accepted and later restore requests for the same actions, investigate habituation: watch a few people meet the dialog, or compare restore requests with and without it. The log pattern alone does not prove that people stopped reading.

## RPDC 27 Mapping

Source: https://rpdc.xiaohongshu.com/52-design-principles/mapping

**RPDC's claim.** Controls and the things they control need a strong correspondence in layout or movement, so operation feels intuitive. Don Norman calls mapping the expression of the control-effect relationship. Norman names two ways to build a good mapping: physical analogy (such as spatial position) and cultural standards (such as "up means more"), which vary between cultures. RPDC's example is the stove: four burners in a rectangle with the knobs in a row are hard to match; a layout where the knobs repeat the burner arrangement is easy.

**Origin.** Donald Norman, *The Design of Everyday Things* (1988). The stove problem had already been tested: Alphonse Chapanis and Lionel E. Lindenbaum, "A Reaction Time Study of Four Control-Display Linkages" (*Human Factors*, 1959, https://journals.sagepub.com/doi/10.1177/001872085900100401), compared stove control layouts and found that the layout whose controls matched the burner arrangement gave faster responses and fewer errors.

**Evidence and limits.** Measured for spatial mappings. Cultural mappings are learned and vary.

```text
KNOBS IN A ROW: WHICH KNOB IS C?       KNOBS REPEAT THE BURNER LAYOUT
+-------------------------+            +-------------------------+
|   (A)            (B)    |            |   (A)            (B)    |
|                         |            |                         |
|   (C)            (D)    |            |   (C)            (D)    |
+-------------------------+            +-------------------------+
|  o      o      o      o |            |            o  o         |
+-------------------------+            |            o  o         |
                                       +-------------------------+
```

Caption: Same four burners. Left, four knobs in a line force the cook to learn or read a label for each. Right, the knobs form a 2-by-2 grid matching the burners, so the bottom-left knob controls the bottom-left burner.

**Worked application.** In a stacked bar chart on a slide, the legend lists series in the same top-to-bottom order as the stack. The alternative, an alphabetical legend, makes the reader match colours one by one. A volume slider raises volume when moved up or right.

**Fails when.** A cultural mapping is assumed to be universal (red and green for stock price movement differ between markets; see RPDC 49), or several mappings are plausible and none is signalled.

**Check.** Remove labels and ask people to operate a named target. Count wrong first attempts.

## RPDC 29 Consistency

Source: https://rpdc.xiaohongshu.com/52-design-principles/consistency

**RPDC's claim.** Consistent visuals and interaction make a product easier to use and help people see the relations between consistent things. Jakob Nielsen's heuristic says people should not have to wonder whether different words, situations or actions mean the same thing. RPDC distinguishes internal consistency (within a product) and external consistency (with platform and industry conventions). RPDC's example: in a set of square card images, one round image makes people ask why it is different. RPDC's limit: design systems meet cases that need to break consistency, and new consistency forms as the product matures.

**Origin.** Jakob Nielsen's usability heuristics (*Usability Engineering*, 1993, and the 1994 list of ten heuristics).

**Evidence and limits.** Practice, codified as a heuristic.

**Worked application.** One action has one name and one place across all screens. In a report deck, a colour means the same entity on every chart. A deliberate inconsistency is reserved for something that really is different, such as a destructive action (see the consistency and contrast tension in [tensions.md](tensions.md#consistency-against-contrast)).

**Fails when.** It preserves a bad convention, or it hides a real difference by styling a dangerous action like a safe one.

**Check.** Build a short inventory of names, looks and behaviours. Look for one thing with two names, or two different things with one look.

## RPDC 39 Constraint

Source: https://rpdc.xiaohongshu.com/52-design-principles/constraint

**RPDC's claim.** Limit what people can do so that errors cannot happen. Norman distinguishes psychological constraints, which use symbols and meaning to limit what people attempt, from physical constraints, which simplify operation and block dangerous input. RPDC lists four kinds: physical (a round key cannot enter an oval keyhole), cultural (social rules), semantic (meaning of the situation) and logical (spatial or functional relations). RPDC's example is warning signage.

**Origin.** Donald Norman, *The Design of Everyday Things*.

**Evidence and limits.** Practice with strong case support.

**Worked application.** A booking date picker disables dates that cannot be booked, and says why when someone tries one. A printed form uses one box per character for a fixed-length code. The alternative, free text followed by an error message, lets the error happen first.

**Fails when.** The constraint blocks legitimate cases (names with apostrophes, addresses without postcodes), or controls are disabled with no visible reason.

**Check.** Collect real input values and test them against the constraint, including edge cases. For each disabled control, check that the person can find out why.

## RPDC 40 Forgiveness

Source: https://rpdc.xiaohongshu.com/52-design-principles/forgiveness

**RPDC's claim.** Use constraints and visible affordances to prevent errors, and make actions reversible after errors happen. *Universal Principles of Design* says all designs should forgive the mistakes people make. RPDC's example: in a complex form, offer undo or a way back to the previous step.

**Origin.** Fault tolerance in computing. Apple's 2006 Human Interface Guidelines recommended forgiving actions such as undo and revert to encourage exploration. About ten years later, Bruce Tognazzini and Don Norman criticised the guideline's disappearance in "How Apple Is Giving Design a Bad Name".

**Evidence and limits.** Practice.

**Worked application.** Deleting an item moves it to a recoverable state with a visible undo, instead of asking for confirmation first. Drafts save automatically. The alternative, a confirmation dialog, protects less once people habituate to it (see RPDC 23).

**Fails when.** Undo is hard to find or expires too quickly, or the action is reversible in the interface but not in its side effects, such as an email already sent.

**Check.** For every destructive action, write down the recovery path and how long it stays available, then make the mistake deliberately and recover.

## RPDC 42 Flow

Source: https://rpdc.xiaohongshu.com/52-design-principles/flow

**RPDC's claim.** Flow is the state of full absorption in a task. Mihaly Csikszentmihalyi's three-channel model holds that flow occurs when challenge matches skill; too much challenge brings anxiety, too little brings boredom. RPDC's example: short-video interfaces strip unrelated controls so viewers can be immersed. RPDC's limit: distinguish flow, where the person and product grow together, from compulsion loops that keep people stuck.

**Origin.** Mihaly Csikszentmihalyi (1975), from studies of artists and others absorbed in their work.

**Evidence and limits.** Measured as a psychological construct, mostly through self-report and experience sampling. Causal claims about which interface features produce flow are practice.

**Worked application.** A writing tool offers a focus mode that hides menus but keeps save status visible, and lets the writer leave at a natural stopping point. A training tool raises difficulty as accuracy improves. The alternative, endless autoplay, keeps attention without matching challenge to skill.

**Fails when.** Interruptions break the task, hidden status leaves people unsure their work is safe, or "flow" is the stated goal for a compulsion loop.

**Check.** Count interruptions during the core task, ask people how focused they felt, and check that they can stop cleanly when they choose.

## RPDC 45 Feedback Loop

Source: https://rpdc.xiaohongshu.com/52-design-principles/feedback-loop

**RPDC's claim.** In a feedback loop, earlier output returns as input and shapes the next output. Loops are positive (reinforcing) or negative (balancing). A thermostat is a negative loop: it stops heating at the set temperature and starts again when it drops. RPDC's example is a channel for user feedback that shapes the next release. RPDC notes that some well-known designers ignore user feedback because they believe they are ahead of users.

**Origin.** Self-regulating mechanisms are ancient; control theory formalised them.

**Evidence and limits.** Tool, from systems thinking.

**Worked application.** At interaction scale, show state after each action and show remaining effort, so people can regulate their own pace. At product scale, watch for reinforcing loops: a feed that ranks by popularity makes popular items more popular. The design choice is which loop to let run and which to dampen.

**Fails when.** A reinforcing loop amplifies bias, or a delay in the loop makes people overcorrect (a slider whose preview lags behind it).

**Check.** Draw the loop: what is measured, who sees it, how long the delay is, and whether the loop dampens or amplifies.

## RPDC 49 Mental Model

Source: https://rpdc.xiaohongshu.com/52-design-principles/mental-model

**RPDC's claim.** A mental model is a person's prediction of how something will work; design should match the target group's conventions and habits. RPDC's example: red reads as danger, so products use it for errors and alarms; but in some Asian cultures red stands for wealth or good luck, and Chinese stock charts show rising prices in red while US charts show them in green. RPDC's limits: base models on research, not copying, and expect them to change.

**Origin.** Kenneth Craik's *The Nature of Explanation* (1943). Donald Norman brought the idea into design. Alan Cooper distinguished implementation, mental and represented models (1996).

**Evidence and limits.** Tool. Mental models are an established concept. Which model a given audience holds must be found by research.

**Worked application.** A file service shows whether deleting a file on one device deletes it everywhere, in words that match a "sync" model rather than exposing the storage implementation of replicas and versions.

**Fails when.** The model is assumed without research, or it belongs to a different culture or a past version of the product.

**Check.** Before people act, ask them to predict the outcome, then compare with what the system does. A high mismatch rate shows the represented model is wrong for this audience.
