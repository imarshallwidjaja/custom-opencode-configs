# Perception and layout

Use these entries when the question is whether a page, slide, screen or sheet groups, separates and orders the right things. Each entry gives RPDC's claim, where it comes from, how strong the evidence is, one worked design choice, when it fails, and a check that tells the cases apart.

The diagrams are plain text so that any agent can read them. Each one compares two versions of the same content; the caption says what changed and what the reader should see.

## RPDC 07 Gutenberg Diagram

Source: https://rpdc.xiaohongshu.com/52-design-principles/gutenberg-diagram

**RPDC's claim.** On a page read left to right, the eye starts at the top left (the primary optical area), drifts to the bottom right (the terminal area), and gives less attention to the top right and bottom left (the fallow areas). RPDC applies it by putting brand or identity top left and the main confirming action bottom right.

**Origin.** RPDC credits Johannes Gutenberg in the 1950s. That cannot be right, because Gutenberg died in the fifteenth century. Design literature credits the American newspaper designer Edmund Arnold, who described this "reading gravity" from editorial practice and named the diagram after the printing tradition. Colin Wheildon's *Type & Layout*, which RPDC cites, reported comprehension tests that favoured layouts following reading gravity.

**Evidence and limits.** Practice. Arnold's model began as editorial observation, and it is not a gaze map of any particular page. RPDC itself limits it: a heavy image or headline may be seen first, the path may differ in right-to-left scripts, and people who know a page scan it by habit (carousel blindness).

```text
+--------------------------+--------------------------+
| PRIMARY OPTICAL AREA     | strong fallow area       |
| reading starts here      |                          |
|      \                   |                          |
|       '------------.     |                          |
+---------------------\----+--------------------------+
| weak fallow area     \   | TERMINAL AREA            |
|                       '->| reading ends here        |
+--------------------------+--------------------------+
```

Caption: Arnold's four quadrants for an evenly weighted page in a left-to-right script. The arrow is the predicted diagonal, not a measured eye path.

**Worked application.** A one-page event handout set entirely in text: put the event name top left and the "how to register" block bottom right, where the predicted path ends, instead of centring the registration block mid-page, where it competes with body copy. On a dashboard the diagram does not apply: people go to the panel their task names, so place by task, not by quadrant.

**Fails when.** The page has a dominant image or headline, or readers arrive looking for one item; salience and task location then decide where the eye goes. In a right-to-left script, do not assume the mirrored path without observing readers.

**Check.** Where gaze order matters, use eye tracking or observe where readers' attention goes while they do the real task. A five-second test, where people report what they noticed, shows what they remembered, not the order in which they looked; use it only to see whether the registration block was noticed at all.

## RPDC 25 Common Fate

Source: https://rpdc.xiaohongshu.com/52-design-principles/common-fate

**RPDC's claim.** Elements that move in the same direction at the same speed are seen as one group. RPDC's example: when tabs switch, all content below slides in the same direction, telling the viewer it belongs together. RPDC quotes Paul Martin Lester: five fingers pointing up read as a group, and one finger pointing down breaks away.

**Origin.** Max Wertheimer's grouping laws (1923), part of Gestalt psychology with Kurt Koffka and Wolfgang Köhler.

**Evidence and limits.** Measured. Shared motion is one of the strongest grouping cues in perception experiments and can override static similarity. It only works while things move, so it disappears in print and in screenshots, and reduced-motion settings can weaken or remove it.

```text
frame 1                  frame 2                  frame 3
+--------------------+   +--------------------+   +--------------------+
|      [A] [B] [C]   |   |   [A] [B] [C]      |   |[A] [B] [C]         |
|                    |   |                    |   |                    |
| [D]                |   | [D]                |   | [D]                |
+--------------------+   +--------------------+   +--------------------+
  A, B and C each move three columns left per frame: one group.
  D does not move: it reads as separate, though it sits in the same panel.

frame 1                  frame 2                  frame 3
+--------------------+   +--------------------+   +--------------------+
|      [A] [B] [C]   |   |   [A] [B]   [C]    |   |[A] [B]     [C]     |
+--------------------+   +--------------------+   +--------------------+
  A and B move three columns per frame; C moves only one. Viewers split
  C off, even though frame 1 is identical to the first strip.
```

Caption: Same starting layout, different motion. Shared speed and direction makes a group; a mismatched speed breaks it.

**Worked application.** In a slide build, three bullets that make one argument enter together, with the same direction and timing, and the counterpoint enters on its own afterwards. The alternative, a staggered cascade of all four bullets, implies a sequence instead of two groups. In a list, when a row is deleted, every row below slides up together, so the remaining rows read as one list.

**Fails when.** Decorative motion moves unrelated items together (parallax layers, shared entrance animations), which signals a grouping that does not exist. It also fails as the only cue, because reduced-motion settings can reduce or remove the motion.

**Check.** Turn motion off or take a still frame: the grouping must still read through proximity or a shared region. With motion on, ask viewers which items belong together; if they name a set that moved together but is unrelated, remove the shared motion.

## RPDC 26 Law of Prägnanz

Source: https://rpdc.xiaohongshu.com/52-design-principles/law-of-pragnanz

**RPDC's claim.** Faced with a complex or ambiguous figure, people perceive the simplest stable organization. RPDC's example: the Olympic rings read as five overlapping circles, not as a tangle of curved pieces. In interface work RPDC applies it to wireframes arranged so that a page can be read as one whole.

**Origin.** Gestalt psychology. RPDC tells the story of Max Wertheimer noticing that flashing railway signals appeared to move (around 1910). That anecdote is the origin of Wertheimer's work on apparent motion, which launched Gestalt psychology in general, rather than of the Prägnanz law specifically.

**Evidence and limits.** Measured as a tendency, but "simplest" has no agreed formal definition, so the law describes outcomes better than it predicts them. Use it to explain a misreading after a test, not to prove that a design will be read as intended.

**Worked application.** A logo built from two overlapping rings: check that viewers see two rings, not a single lens-shaped form with two crescents, before committing to it. In a line chart, keep each series a smooth line of one colour, so a crossing reads as two lines crossing rather than two lines touching and bouncing back.

**Fails when.** The simplest reading is the wrong one: an icon whose simplest interpretation is a different object, or accidental shapes in negative space that viewers see first.

**Check.** Show the mark for about a second and ask people to sketch it from memory. The sketches show the structure they perceived. If most sketches simplify to a different figure, the design is relying on a reading viewers do not make.

For a historical poster where separate marks are read as continuous numerals, see [precedents.md](precedents.md#illustration-an-exhibition-poster-built-from-separate-marks).

## RPDC 30 Contrast

Source: https://rpdc.xiaohongshu.com/52-design-principles/contrast

**RPDC's claim.** Within one area, differences in colour, style or size make higher-priority elements stand out and guide action. RPDC's limit: too much contrast creates too many focal points, and viewers lose the intended action.

**Origin.** No single origin. RPDC traces it to art practice, including Renaissance light-and-dark modelling.

**Evidence and limits.** Measured for salience: in visual search, an item that differs on one strong feature is found fast. The step from "salient" to "correct priority" is a design judgment. Emphasis contrast is separate from legibility contrast. Legibility has a measured floor (for example the WCAG contrast ratio), and no amount of emphasis replaces it.

```text
EVERYTHING EMPHASISED                 ONE ELEMENT EMPHASISED
 ▓▓▓▓▓▓▓▓▓▓ ██████████ ▓▓▓▓▓▓▓▓▓▓      ░░░░░░░░░░ ██████████ ░░░░░░░░░░
 ▓▓▓▓▓▓▓▓▓▓ ██████████ ▓▓▓▓▓▓▓▓▓▓      ░░░░░░░░░░ ██████████ ░░░░░░░░░░
   Basic       Team       Pro            Basic       Team       Pro
```

Caption: Each block is a plan's header fill, with the plan name below it. `░` is a light tone, `▓` a dark tone and `█` the darkest. Left, three dark fills of similar weight; the eye has no first stop. Right, one dark fill between two light ones; the recommended Team plan is seen first.

**Worked application.** A printed price sheet with three plans: only the recommended plan gets a filled header and the other two stay outlined. The alternative, a different strong colour per plan, ranks nothing. On a poster, use one decisive size jump between headline and body instead of five intermediate sizes.

**Fails when.** Everything is emphasised (contrast inflation), emphasis relies on hue alone so some viewers cannot see it, or the emphasised element is not the actual priority.

**Check.** View the design in greyscale and blurred. Write down the order in which elements are seen and compare it with the intended priority order. Then compute text contrast for legibility separately, for example with the contrast script in `stop-design-slop`.

## RPDC 31 Uniform Connectedness

Source: https://rpdc.xiaohongshu.com/52-design-principles/uniform-connectedness

**RPDC's claim.** Elements joined by a line, or enclosed in one box or region, are perceived as related more strongly than elements that are only near each other. RPDC says this matters most on pages with many elements, and warns that added lines can damage the visual quality.

**Origin.** RPDC files it under Gestalt theory, and its claim mixes two principles that perception research separates:

- Connected marks: elements physically joined by a line or a continuous region of the same colour or texture. Stephen Palmer and Irvin Rock named this uniform connectedness in "Rethinking perceptual organization: The role of uniform connectedness" (*Psychonomic Bulletin & Review*, 1994, https://pubmed.ncbi.nlm.nih.gov/24203413/). They note that the original Gestalt psychologists did not include it.
- Common region: separate elements enclosed by one boundary, such as a box or a background panel. Palmer described this in "Common region: a new principle of perceptual grouping" (*Cognitive Psychology*, 1992, https://pubmed.ncbi.nlm.nih.gov/1516361/).

**Evidence and limits.** Measured in perception demonstrations. Both principles can outweigh proximity and similarity in those demonstrations, so a wrong connection or enclosure is also strong: one stray rule or panel can override a whole spacing system. How strongly they win in a real layout depends on the sizes, gaps and contrast involved.

```text
SPACING ALONE                         SPACING PLUS ONE CONNECTING LINE
  o  o        o  o        o  o          o  o--------o  o        o  o
  \__/        \__/        \__/              \______/
  pair        pair        pair              read as a unit,
                                            across the wider gap
```

Caption: The dots are in the same positions in both rows. On the left, the gaps alone make three pairs. On the right, one line joins the second and third dots (connected marks), and that connected pair is seen as a unit even though the gap between them is wider than the gaps inside each pair.

**Worked application.** A settings page with thirty toggles: enclose each related set in a bordered region with a heading (common region), instead of relying on whitespace alone. Regions survive a narrow reflow, where spacing groups often collapse. In a printed timetable, a thin rule running through one train's stops joins them across the columns (connected marks). A rule placed between two columns does the opposite: it separates them.

**Fails when.** Lines or boxes connect unrelated items. A border around every element makes each element its own group, so nothing groups. Heavy borders also add noise (see RPDC 48).

**Check.** Reflow the layout to its narrowest width and ask "which settings belong with X?". If the answers still follow the regions, the enclosure is doing the work. If answers follow an accidental line, remove or move that line.

## RPDC 32 Figure-Ground

Source: https://rpdc.xiaohongshu.com/52-design-principles/figure-ground

**RPDC's claim.** Perception separates what it sees into figure and ground, so important information must sit on the figure level. The stronger the difference between figure and ground, and the more prominent the position, the easier the figure is to find.

**Origin.** RPDC places it under Gestalt theory. The analysis is usually credited to Edgar Rubin (1915), whose reversible vase-and-faces drawing is the standard demonstration.

**Evidence and limits.** Measured. Smaller, enclosed and convex regions, and regions that differ clearly in tone, tend to be seen as figure. When figure and ground are similar in area and tone, the reading can flip, which artists sometimes use deliberately.

```text
FIGURE TONE CLOSE TO GROUND           FIGURE TONE FAR FROM GROUND
▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒      ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░
▒▒▒▒▒▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▒▒▒▒▒      ░░░░░██████████████████████░░░░░
▒▒▒▒▒▓▓  Delete file?    ▓▓▒▒▒▒▒      ░░░░░██  Delete file?    ██░░░░░
▒▒▒▒▒▓▓ [Cancel][Delete] ▓▓▒▒▒▒▒      ░░░░░██ [Cancel][Delete] ██░░░░░
▒▒▒▒▒▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▒▒▒▒▒      ░░░░░██████████████████████░░░░░
▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒      ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░
```

Caption: The dialog has the same size, position and text in both; the blank cells inside each dialog are its text area. `░` is a light tone, `▒` a middle tone, `▓` a dark tone and `█` the darkest. Left, the dialog border (`▓`) is only one step from the page tone (`▒`), so dialog and page read as one plane. Right, the darkest border on the lightest page reads as figure at once. The direction can reverse: a light dialog on a dark page works as well, because the difference in tone does the work, not which side is dark.

**Worked application.** A modal dialog dims the page behind it, so the page becomes ground and the light dialog becomes figure. The alternative, a light dialog over a light page with no scrim, makes both read as one surface. On a poster with a photograph, keep headline text off regions whose tone matches the text, where the letters sink into the image.

**Fails when.** Figure and ground have similar area and tone, producing reversal; text sits over a busy image; a background texture has more contrast than the content.

**Check.** Convert to greyscale and blur slightly: the intended figure must remain a distinct shape. For text over an image, measure contrast at the worst spot, not the average.

## RPDC 33 Proximity

Source: https://rpdc.xiaohongshu.com/52-design-principles/proximity

**RPDC's claim.** People read elements that are physically close as strongly related, so spacing must follow how related the information is. RPDC adds that proximity is perceived more readily than shape or colour.

**Origin.** Max Wertheimer's grouping laws in Gestalt psychology.

**Evidence and limits.** Measured. Proximity is a strong, early grouping cue, but connection and common region can override it (see RPDC 31). Spacing groups also break when content reflows.

```text
EQUAL GAPS: AMBIGUOUS                 GAP FOLLOWS RELATION: CLEAR
Name                                  Name
                                      [______________________]
[______________________]
                                      Email
Email                                 [______________________]

[______________________]              Phone
                                      [______________________]
Phone

[______________________]
```

Caption: Same labels and fields. Left, each label sits midway between two fields, so "Email" could belong to the field above or below. Right, each label touches its own field and a larger gap separates the pairs.

**Worked application.** In a form, the gap between a label and its field is clearly smaller than the gap to the previous field. The alternative, one uniform spacing value everywhere, leaves labels floating. In print, a caption sits closer to its image than to the body text.

**Fails when.** Spacing values are chosen for rhythm and not for relationships, every gap is the same, or a responsive layout changes gaps so that a label drifts toward the wrong field.

**Check.** Cover the field borders and ask someone to point to the field for "Email". Then measure: the within-group gap should be visibly smaller than the between-group gap at every breakpoint.

## RPDC 34 Continuation

Source: https://rpdc.xiaohongshu.com/52-design-principles/continuation

**RPDC's claim.** The eye follows lines and curves smoothly in their existing direction, so elements arranged on a line or curve read as related. RPDC's example: a horizontal row of same-size cards, which tells the user that more of the same content continues to the side.

**Origin.** The Gestalt principle of good continuation.

**Evidence and limits.** Measured for contour perception. The step to "a cut-off card means the row scrolls" is a design convention that works for people who know scrolling rows.

```text
ROW ENDS FLUSH: NO HINT                 ROW CUT AT THE EDGE: THE LINE CONTINUES
|+------+ +------+ +------+|            |+------+ +------+ +------+ +---|
|| card | | card | | card ||            || card | | card | | card | | ca|
|+------+ +------+ +------+|            |+------+ +------+ +------+ +---|
```

Caption: Left, the last card ends exactly at the frame, so the row looks complete. Right, a partly visible fourth card carries the row past the frame edge and implies more content.

**Worked application.** A horizontal list on a phone shows a partial last card at the edge instead of ending flush. In a print spread, the edges of an image, its caption and the text column sit on one vertical line, so the eye runs straight down instead of jumping.

**Fails when.** A cut-off element looks like a rendering bug, a wide screen places the cut on empty space, or the line leads the eye away from the action.

**Check.** Ask a first-time user whether there is more content in the row, or watch whether they swipe without prompting.

For a historical poster where rows of separate marks are read as continuous paths, see [precedents.md](precedents.md#illustration-an-exhibition-poster-built-from-separate-marks).

## RPDC 35 Constancy

Source: https://rpdc.xiaohongshu.com/52-design-principles/constancy

**RPDC's claim.** People perceive familiar objects as keeping their size, shape and colour despite changes in perspective, light or distance. RPDC extends this to design: do not style non-interactive elements like buttons, give scale cues for unfamiliar objects, and keep internal and external consistency (which overlaps with RPDC 29).

**Origin.** Robert H. Thouless, "Phenomenal Regression to the Real Object" (*Nature*, 1933).

**Evidence and limits.** Measured for perception. The extension to interface conventions is an analogy: it borrows the idea of a stable perceived identity and applies it to learned styles.

**Worked application.** A product photograph of an unfamiliar handheld sensor includes a hand holding it, so viewers can judge its size. The alternative, the object alone on white, leaves size unknown. In an interface, a status label is styled so it does not resemble the familiar button shape.

**Fails when.** Viewers do not know the object, so there is nothing to keep constant, or brand colour is expected to stay constant across papers and screens that render it differently.

**Check.** Ask viewers to estimate the object's real size from the image. In an interface, log clicks or taps on non-interactive labels.

## RPDC 36 Alignment

Source: https://rpdc.xiaohongshu.com/52-design-principles/alignment

**RPDC's claim.** Arranging elements along shared vertical, horizontal or central axes increases unity and cohesion and makes the layout look stable and orderly. RPDC's example is a grid system for a website.

**Origin.** Long craft practice; RPDC cites *Universal Principles of Design* (Lidwell, Holden and Butler).

**Evidence and limits.** Practice, with a clear mechanism for numbers: when place values line up, magnitudes can be compared by the length of the digit string. Alignment that the reader cannot see does no work.

```text
LEFT-ALIGNED, MIXED DECIMALS          RIGHT-ALIGNED, FIXED DECIMALS
Item        Cost                      Item              Cost
Paper       12.5                      Paper            12.50
Ink         1,240.00                  Ink           1,240.00
Binding     310                       Binding         310.00
Freight     86.75                     Freight          86.75
```

Caption: Same four values. Left, the numbers share a left edge, so units, tens and hundreds sit in different positions and 310 and 86.75 must be read digit by digit to compare. Right, decimal points and place values line up, so 1,240.00 is visibly the longest and the order of magnitude can be read at a glance. Tabular (fixed-width) figures make the right-hand version work in a proportional typeface.

**Worked application.** Right-align numeric columns, fix the number of decimal places, and use tabular figures; left-align text columns. The alternative, centring every column, makes both numbers and text harder to scan. For a historical print example where runs of measurements share baselines and short vertical bars separate neighbouring groups, see [precedents.md](precedents.md#illustration-a-printed-advertisement-of-frame-sizes). It shows shared baselines, not decimal alignment.

**Fails when.** A rigid grid forces awkward line breaks, centred alignment is used for lists people scan, or alignment depends on content that changes length.

**Check.** Ask readers to find the largest value in a column and time it, or count misreadings. For printed tables, check that each column has one clean edge.

## RPDC 46 Horror Vacui

Source: https://rpdc.xiaohongshu.com/52-design-principles/horror-vacui

**RPDC's claim.** Some people tend to fill every empty space. Density and whitespace send different signals to different audiences: supermarket flyers are dense, luxury product pages are sparse. RPDC says it is not an absolute rule: whitespace suits scenes that must look refined, and density suits scenes that need efficiency.

**Origin.** Latin for "fear of empty space", after the Aristotelian idea that nature abhors a vacuum. The critic Mario Praz used it against the cluttered interiors of the Victorian era.

**Evidence and limits.** Practice and cultural observation. Density reads as a price or quality signal only within a culture and category, and that reading changes over time.

**Worked application.** A weekly grocery flyer is correctly dense, because readers compare many prices and expect a bargain register. A gallery catalogue cover is sparse, because the work is the subject. An operations dashboard is dense because monitoring needs many values at once; the density is structured by alignment and grouping, not left as clutter.

**Fails when.** Whitespace is used as a quality signal on a comparison task, forcing extra scrolling or pagination, or density has no structure.

**Check.** Measure time to find a specific item and the number of scroll or page moves. When the signal itself matters (a brand register), test perception with the actual audience.

## RPDC 48 Signal-to-Noise Ratio

Source: https://rpdc.xiaohongshu.com/52-design-principles/signal-to-noise-ratio

**RPDC's claim.** Signal-to-noise is the ratio of relevant to irrelevant information. A design with a high ratio delivers information more effectively. RPDC's example: hide information and entry points that are irrelevant to the user's main purpose.

**Origin.** An engineering measure for electronic signals, used in design as a metaphor. Edward Tufte's data-ink ratio is a related idea for charts.

**Evidence and limits.** Tool. "Noise" is always relative to a task: an element that is noise for one reader is signal for another.

**Worked application.** In a line chart, lighten gridlines instead of deleting them, and label each line directly instead of using a separate legend. Deleting the gridlines entirely would remove the reader's way of reading values.

**Fails when.** The removed "noise" was someone's signal: units, axis labels, a secondary action that experts need, or system status.

**Check.** List each element and the reader question it answers. An element that answers no question is a removal candidate. Then test a value-reading task with and without it.
