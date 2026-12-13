# Scope and tradeoffs

Use these entries when the question is what to include, cut, defer or simplify, and how much is enough: deciding between features, weighing cost against benefit, choosing defaults and judging when a design is good enough to ship.

## RPDC 01 Pareto Principle

Source: https://rpdc.xiaohongshu.com/52-design-principles/pareto-principle

**RPDC's claim.** Also called the 80/20 rule: in most systems a few variables determine most of the results, so identify and extract the most important 20%. RPDC's example: preselect the most common option in a form. RPDC's limit: the principle suits analysing existing products better than planning new ones, because during planning nobody knows which 20% will matter, and people tend to cut toward the work they find interesting.

**Origin.** Joseph Juran developed it from Vilfredo Pareto's observation that about 80% of land in Italy was owned by about 20% of the people. Mathematically it follows a power-law (Pareto) distribution, which some natural and economic data approximate.

**Evidence and limits.** Tool. The 80/20 split is not a constant; the real share must be measured for each dataset, and some datasets are not concentrated at all.

**Worked application.** Usage logs show that two export formats account for most exports. Make the most common one the default and keep the others one step away. The alternative, assuming that 20% of features matter without looking at data, cuts by guesswork.

**Fails when.** There is no data, or the long tail contains rare but critical tasks such as accessibility needs or legal reporting.

**Check.** Compute the actual cumulative share from data. Review rare-but-critical tasks separately before cutting anything from the tail.

## RPDC 02 Flexibility Tradeoffs

Source: https://rpdc.xiaohongshu.com/52-design-principles/flexibility-tradeoffs

**RPDC's claim.** Adding functions lets a product meet more needs, but lowers usability. *Universal Principles of Design* uses the Swiss Army knife: flexible, but each tool is worse than a single-purpose one. When needs are unclear, flexibility can serve needs nobody anticipated; when needs are clear, a focused product is easier to use. RPDC cites Nielsen's heuristic on accelerators, which serve experts without getting in the way of novices, and separates this principle from feature creep (RPDC 47), which concerns cost and schedule more than experience.

**Origin.** Lidwell, Holden and Butler, *Universal Principles of Design*. RPDC's illustration: Burbn, a check-in, planning and photo-sharing app, was cut down to photo sharing, renamed Instagram, and grew very fast.

**Evidence and limits.** Practice. The Burbn story is one company's history, not a controlled comparison of focused and flexible designs.

**Worked application.** A slide template offers three fixed layouts that cover the team's known slide types, instead of thirty adjustable options. Experts get keyboard shortcuts for the frequent actions rather than extra visible controls.

**Fails when.** The real needs are unknown and the product is cut too early, or flexibility is added for hypothetical users.

**Check.** List the target tasks and mark which ones each option serves. Measure time on the core task with and without the extra options.

## RPDC 03 Cost-Benefit

Source: https://rpdc.xiaohongshu.com/52-design-principles/cost-benefit

**RPDC's claim.** A product's value depends on its costs and benefits; add a function only when its benefit exceeds its cost. RPDC's illustrations: milk sells in square cartons and cola in round bottles, because refrigerated shelf space is costly and cola sits on cheaper open shelves where a round, easier-to-hold bottle pays for itself. RPDC also cites Yu Jun's user-value formula: user value = (new experience - old experience) - switching cost. RPDC's limits: costs and benefits depend on whose standpoint is used, and some values are hard to quantify.

**Origin.** The French engineer-economist Jules Dupuit, in the 1840s, measured the social value of roads and bridges by what people would be willing to pay, set against the cost of building and maintaining them.

**Evidence and limits.** Tool. Its output is only as good as its estimates.

**Worked application.** A redesign of a form that existing users know well must be better by more than the cost of relearning it. Count that switching cost from the users' side as well as the build cost from the team's side.

**Fails when.** Only one stakeholder's costs are counted, or a hard-to-measure value (trust, accessibility, wellbeing) is dropped because it has no number.

**Check.** List costs and benefits per stakeholder, and mark each one as measured or estimated.

## RPDC 05 Form Follows Function

Source: https://rpdc.xiaohongshu.com/52-design-principles/form-follows-function

**RPDC's claim.** A product's form should be determined by its function: consider function first and decoration second. RPDC's example: the width of an input field is a cue; a very long field for a small amount can mislead people and make them uneasy.

**Origin.** Louis Sullivan, "The Tall Office Building Artistically Considered" (1896), written as steel-frame skyscrapers rose in Chicago after the 1871 fire. The idea became a core of modernist functionalism.

**Evidence and limits.** Tool. It is a design philosophy, not a finding about people. What counts as "function" is a choice: emotional, brand and cultural functions are functions too.

**Worked application.** Size each form field to its expected content (short for a postcode, long for a street address), so the field width tells people what to enter. In a report, the layout follows the reading task, for example a summary table before the methods.

**Fails when.** "Function" is defined narrowly to exclude identity or delight, and the slogan justifies a bland design.

**Check.** For each major form decision, name the function it serves. For fields, check whether people enter the expected format the first time.

## RPDC 06 Ockham's Razor

Source: https://rpdc.xiaohongshu.com/52-design-principles/ockhams-razor

**RPDC's claim.** "Entities should not be multiplied without necessity." When several designs achieve the same result, choose the simplest. RPDC's example: a search home page with only the search box and a few common links. RPDC's limits: the razor does not mean pursuing minimalism at any cost, and it is a philosophical guide, not a proven theorem.

**Origin.** Attributed to William of Ockham in the fourteenth century, building on earlier philosophers.

**Evidence and limits.** Tool.

**Worked application.** Two designs give equal task results in a test; choose the one with fewer elements and fewer states, because each extra part needs maintenance and explanation. The razor applies only after the equal outcome is established.

**Fails when.** Simplification removes needed function, or moves complexity to someone else (see RPDC 11).

**Check.** Confirm equal performance on the stated task first, then count elements and states in each design.

## RPDC 14 Garbage In, Garbage Out

Source: https://rpdc.xiaohongshu.com/52-design-principles/garbage-in-garbage-out

**RPDC's claim.** Correct input gives correct output; wrong input gives wrong output, unless the design intervenes. RPDC's example: entering a password twice to catch typing mistakes.

**Origin.** RPDC says no source settles it. William D. Mellin used the phrase in 1957, and the IBM programmer George Fuechsel is also said to have used it when teaching.

**Evidence and limits.** Tool.

**Worked application.** In design research, a sample recruited only from power users produces findings that do not describe new users. In forms, catch errors at entry with format hints and visible validation. Double entry is one option; a "show password" toggle is another that avoids the second field.

**Fails when.** Input quality is assumed rather than checked, or validation rejects valid but unusual input.

**Check.** Trace one wrong output back to its input. For research, compare the sample to the target audience before drawing conclusions.

## RPDC 28 Hierarchy of Needs

Source: https://rpdc.xiaohongshu.com/52-design-principles/hierarchy-of-needs

**RPDC's claim.** User needs form five levels: functionality, reliability, usability, proficiency and creativity. RPDC derives this from Abraham Maslow's theory of motivation and illustrates it with the evolution of a water container from cupped hands to shells, handles and creatively designed spoons. RPDC's limits: most behaviour has several motives at once, and the levels overlap.

**Origin.** Maslow, "A Theory of Human Motivation" (1943), with the human levels physiological, safety, belonging, esteem and self-actualisation. The five design levels come from the adaptation in *Universal Principles of Design*, not from Maslow.

**Evidence and limits.** Contested. Empirical support for a strict order of human needs is weak; the design version is a prioritisation heuristic.

**Worked application.** Before polishing the visuals of a booking tool, make sure booking works and does not fail intermittently. The alternative, a visual refresh while bookings still fail, spends effort on a level users cannot reach.

**Fails when.** The order is treated as strict: on a persuasive landing page, identity and delight can matter from the first release.

**Check.** List known defects by level. If lower-level defects are open while higher-level work proceeds, record that as a deliberate choice or reorder.

## RPDC 37 Modularity

Source: https://rpdc.xiaohongshu.com/52-design-principles/modularity

**RPDC's claim.** Break a complex system into subsystems that work independently, which eases maintenance, evaluation and iteration. RPDC's example: a design component library built from atomic modules.

**Origin.** RPDC traces modules to the standard measurement units of classical architecture, to biology (organisms as integrated systems of parts) and to industrial mass production. It cites Wagner, Pavlicev and Cheverud (*Nature Reviews Genetics*, 2007) and Huang and Kusiak (*IEEE Transactions on Systems, Man, and Cybernetics*, 1998).

**Evidence and limits.** Practice.

**Worked application.** A print catalogue is built on a grid of modular spreads, so a product block can move between pages without redesign. A slide library uses modules that each carry one kind of content.

**Fails when.** Module boundaries do not match the content, so content is cut or padded to fit a card, or every page made from the same modules looks the same.

**Check.** Change one module and confirm no other module needs editing. Fill modules with real content at its longest and shortest and check that nothing is truncated.

## RPDC 41 Convergence

Source: https://rpdc.xiaohongshu.com/52-design-principles/convergence

**RPDC's claim.** Similar features in similar environments evolve independently toward similar results. In design, products with similar goals, audiences and contexts end up alike, and a working solution is quickly copied by competitors. RPDC's example: phones have kept the black rectangle form for over a decade. RPDC's limits: convergence is not a guiding principle and often reflects time and cost pressure; iteration is easier than invention; there will never be one design theory that fits every need.

**Origin.** The biological concept of convergent evolution; RPDC traces it to the nineteenth-century biologist Richard Owen.

**Evidence and limits.** Analogy, from biology.

**Worked application.** Treat a common pattern as evidence of shared constraints. Checkout flows look alike partly because payment systems and legal requirements are alike. Before copying the pattern, list those constraints; differentiate where your constraints differ.

**Fails when.** Similarity is mistaken for proof of quality, or difference is pursued where the constraints are the same.

**Check.** List the constraints that produced the common pattern and mark which of them apply to your case.

## RPDC 47 Feature Creep

Source: https://rpdc.xiaohongshu.com/52-design-principles/feature-creep

**RPDC's claim.** During development, new features keep being added. This makes the product harder to use and raises budget and schedule costs, so set a stopping point in time. RPDC's example: a tool with too many functions costs its users far more effort.

**Origin.** RPDC traces the term at least to a 1990 comment about the San Francisco MacWorld Expo, and to "creeping featurism" in the Jargon File (version 4.1.0, 1999).

**Evidence and limits.** Practice.

**Worked application.** Fix the feature list for a release. A new request goes to the backlog with the evidence for it, instead of into the current build.

**Fails when.** No stopping point exists, or each feature is judged alone instead of by its effect on the whole product.

**Check.** Track the feature count against time on the core task, and record usage evidence for each added feature.

## RPDC 51 Satisficing

Source: https://rpdc.xiaohongshu.com/52-design-principles/satisficing

**RPDC's claim.** Under real constraints, seek a solution that is good enough, not the optimum, because pursuing the optimum can waste time, energy and resources. RPDC's example: a search feature ships with one sort order and adds others in later releases. RPDC notes that people using an interface also satisfice: every step has an interaction cost, and they weigh it against finding a better answer.

**Origin.** Herbert Simon combined "satisfy" and "suffice"; the idea starts in *Administrative Behavior* (1947), and Simon developed it in 1956.

**Evidence and limits.** Tool, and an established model of bounded rationality with empirical support for how people choose under limits.

**Worked application.** Two uses. In the design process, define "good enough" criteria before the work starts. For users, assume people pick the first plausible option, so make the first plausible option correct: the first search result, the first link label that seems to match.

**Fails when.** "Good enough" is defined after the fact to fit what shipped, or the design relies on people comparing all options.

**Check.** Write the acceptance criteria before the work. In tests, record whether people's first clicks are correct.
