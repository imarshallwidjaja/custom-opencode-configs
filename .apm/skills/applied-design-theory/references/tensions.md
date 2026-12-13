# Tensions between principles

Principles often point in different directions on one design. Each section names the pull, the question that decides it in a specific case, and the evidence that settles it. A principle never wins a tension by being better known; the task, the brief and observed behaviour decide.

## Consistency against contrast

RPDC 29 Consistency says like things look and behave alike. RPDC 30 Contrast says the priority element must look different. Decide by asking whether the element really is a different kind of thing. A destructive action is different and earns a different treatment; a promoted feature that works like its neighbours is not, and making it look different teaches a false distinction. Check: list what the different treatment means, and confirm that every element with that treatment shares the meaning.

## Proximity against uniform connectedness

RPDC 33 Proximity and RPDC 31 Uniform Connectedness both group. In perception demonstrations, connected marks and enclosing regions often outweigh spacing when they disagree (see the diagram in RPDC 31), but the outcome depends on the sizes, gaps and contrast in the actual layout. Use spacing for the default grouping and reserve lines and regions for groups that must survive reflow or override spacing. Check: look for any line, border or background that joins items the spacing separates, and decide which grouping is intended.

## Fewer choices against flexibility and discoverability

RPDC 09 Hick's Law and RPDC 06 Ockham's Razor are often used to cut options. RPDC 02 Flexibility Tradeoffs and RPDC 24 Progressive Disclosure warn that hidden or missing options cost the people who need them. Decide with usage data and search behaviour, counting options people check without changing as well as options they edit: show what most people use, keep rare but high-stakes settings visible or clearly summarised, keep the rest one step away with a summary of values changed from their defaults, and cut only what nobody uses or checks. Check: time to find a hidden option, how often people search for something the screen no longer shows, and whether observed sessions reveal options people look at but never edit.

## Confirmation against forgiveness

RPDC 23 Confirmation stops an action before it happens; RPDC 40 Forgiveness lets it happen and allows reversal. Prefer undo whenever the action and its side effects can be reversed. Keep confirmation for irreversible, costly actions, and name the consequence on the button. Check: for each action, write whether its side effects can be reversed, then count confirmations in routine flows.

## Constraint against desire lines

RPDC 39 Constraint blocks paths; RPDC 44 Desire Line says observed paths show what people want. Accommodate a desire line unless the blocked path protects safety, data or legal obligations. When a constraint stays, explain it where people meet it. Check: list each blocked path with the harm it prevents; a blocked path with no named harm is a candidate to open.

## Simplicity against conserved complexity

RPDC 06 Ockham's Razor and RPDC 48 Signal-to-Noise Ratio push toward fewer elements. RPDC 11 Tesler's Law says the complexity that remains goes somewhere. Before removing an element, name who will carry its work afterwards: the person, the system or support staff. Check: compare corrections and support contacts before and after the simplification.

## Whitespace against density

RPDC 46 Horror Vacui and RPDC 48 Signal-to-Noise Ratio can be read as "more whitespace is better". Monitoring, comparison and price-shopping tasks need density, structured by RPDC 36 Alignment and RPDC 33 Proximity. Decide by the task, not by a register: sparse for reading and persuading, dense for comparing and operating. Check: time to find or compare a specific value in each version.

## Reading order against reach and task location

RPDC 07 Gutenberg Diagram predicts the end of the reading path at the bottom right; RPDC 08 Fitts's Law places actions where the hand or pointer already is; on a dashboard, people go where their task points. For evenly weighted text, follow the reading path. For touch screens and tools, follow reach and task. Check: observe where people look for the action, on the target device.

## Familiarity against differentiation

RPDC 49 Mental Model, RPDC 35 Constancy and RPDC 04 Mere-Exposure Effect favour familiar forms. RPDC 41 Convergence warns that copying produces sameness, and a brand may need distinctiveness. Keep familiar forms for controls and conventions people must operate; spend distinctiveness on identity, content and composition. Check: can first-time users operate the controls without help, and can they tell the product from a competitor's in a quick recognition test?

## Concentration against the long tail

RPDC 01 Pareto Principle concentrates effort on the most-used part. RPDC 43 Normal Distribution warns that the tail holds real people and rare but critical tasks. Prioritise by frequency, then review the tail for accessibility, legal and safety tasks before cutting. Check: list the tail tasks with their consequence if unsupported.

## Group input against single ownership

RPDC 50 Designed By Committee warns against decisions by many hands; RPDC 52 Not Invented Here warns against rejecting outside ideas. Gather input broadly, review it blind against written criteria, and let one owner decide. Check: every accepted or rejected input has a recorded reason tied to a criterion.

## Engagement against the person's own goal

RPDC 22 Zeigarnik Effect, RPDC 19 IKEA Effect, RPDC 20 Framing, RPDC 42 Flow and RPDC 45 Feedback Loop can all be bent into pressure: manufactured incompleteness, effort traps, shaming frames and compulsion loops. Use them only where they serve a goal the person holds, such as finishing their own application or learning a skill. Check: would the person, shown the mechanism, agree it serves them? If the design works only while the mechanism stays hidden, it is a dark pattern.
