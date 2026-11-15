# Pattern catalog: symptoms, diagnosis, remedies, exceptions

## 1. Card soup

**Symptoms**
- Every heading/body cluster has its own rounded box.
- Cards contain cards whose only difference is padding/background.
- Repeated shadow/border/radius creates many equally salient surfaces.

**Diagnosis**
Excessive common-region grouping. The interface is encoding weak or nonexistent semantic boundaries as strong visual boundaries.

**Remedies**
- Remove outer or inner containers.
- Re-group with proximity and alignment.
- Use section rules, indentation, or background planes.
- Let one primary workspace surface contain several typographic sections.

**Valid exception**
A card is a selectable record, draggable object, independently actionable item, or a unit that needs to preserve grouping responsively.

## 2. Radius inflation

**Symptoms**
- 16–24px radius on every component.
- Screenshots, data tables, nav, dialogs, inputs, badges all share one soft geometry.

**Diagnosis**
Shape token used as generic polish rather than semantic/brand system.

**Remedies**
- Define 2–4 shape roles (e.g. dense surface, control, prominent surface, capsule).
- Reduce radius on high-density/structural objects.
- Reserve capsule geometry for compact token-like components.

## 3. Purple/cyan AI landing page

**Symptoms**
- dark navy backdrop;
- blurred violet/cyan blobs;
- gradient headline;
- glass panels;
- neon border/shadow.

**Diagnosis**
Trend/default-style convergence plus effect stacking.

**Remedies**
- remove all effects first;
- establish composition and product artifact;
- reintroduce at most one brand-supported motif;
- choose color from brand/content semantics rather than "AI" category cliché.

## 4. SaaS hero generator

**Symptoms**
Eyebrow pill → centered H1 → muted subtitle → two CTAs → floating screenshot.

**Diagnosis**
Template convergence. Page structure is determined before content/task.

**Remedies**
- identify the strongest product proof or action;
- let real output/data/search/workspace lead;
- choose alignment from reading/content needs;
- demote or eliminate generic marketing chrome.

## 5. Three-card features

**Symptoms**
Three equal columns, each icon + title + two lines.

**Diagnosis**
Grid-driven information architecture; artificial equality.

**Remedies**
- rank features;
- demonstrate the dominant feature with a real artifact;
- show workflow/sequence if causal;
- use comparison if alternatives matter;
- use a compact list if scanning matters.

## 6. Icon badge wallpaper

**Symptoms**
Every heading has a generic line icon in a colored rounded square.

**Diagnosis**
Decorative iconification; repeated salience without information.

**Remedies**
- delete icons and see whether comprehension changes;
- keep icons only for recognition/state/action;
- use domain-specific symbology where justified.

## 7. KPI strip

**Symptoms**
Four statistic tiles at top of any dashboard.

**Diagnosis**
Dashboard cargo cult. Salience is inherited from template convention rather than decision value.

**Remedies**
- ask which values trigger action;
- promote only system-state/decision-critical metrics;
- embed context next to chart/table/object it explains;
- show trends or thresholds where change matters more than absolute value.

## 8. Premium minimalism

**Symptoms**
Huge title, enormous margins, one tiny content block, low-contrast gray, sparse controls.

**Diagnosis**
Showroom optimization over operational efficiency.

**Remedies**
- measure what users need to compare simultaneously;
- increase content density without increasing feature competition;
- use clear rows/columns and typography;
- keep whitespace at major transitions rather than everywhere.

## 9. Component library identity leak

**Symptoms**
The page looks like a shadcn/Radix/Material starter before the logo is visible.

**Diagnosis**
Component-library fingerprinting.

**Remedies**
- preserve behavior/accessibility;
- alter macro composition first;
- establish product-specific type, density, shape, chart, and surface rules;
- customize interaction states, not only colors.

## 10. Fake product proof

**Symptoms**
Fabricated chart, dashboard, map, customer-logo strip, activity feed, or metric.

**Diagnosis**
Decorative product imagery / fictive evidence.

**Remedies**
- use authentic outputs;
- use clearly labeled sample data when real data is unavailable;
- prefer a schematic explaining real functionality over a fake screenshot.

## 11. Uniform salience

**Symptoms**
All sections have same padding, border, heading size, and contrast.

**Diagnosis**
Weak visual hierarchy.

**Remedies**
- assign dominant/supporting/quiet/background roles;
- remove chrome from quiet elements;
- make one object measurably larger or more central;
- use contrast sparingly.

## 12. Mechanical spacing

**Symptoms**
Every gap is the same token regardless of relationship.

**Diagnosis**
Token compliance mistaken for composition.

**Remedies**
- define within-group, between-group, and section-transition spacing roles;
- keep dense local relationships tight;
- use large whitespace selectively to mark major conceptual breaks.

## 13. Accidental geometry

**Symptoms**
- Sibling rows or cards drift in padding or alignment.
- Nested corners look mismatched with their container.

**Diagnosis**
Spacing and shape tokens applied inconsistently, so geometry reads as accidental rather than designed.

**Remedies**
- Reuse the applicable spacing and shape tokens across siblings.
- Compare nested radii with the actual inset; for example, an outer 16 px radius with an 8 px inset may use an 8 px inner radius. The numbers illustrate the geometry, not a required token scale.

**Valid exception**
Different content, optical alignment, or a deliberate shape system calls for different values.

## 14. Icon drift

**Symptoms**
- Icons in comparable rows have inconsistent boxes, baselines, sizes, or stroke weights, so their labels wander.

**Diagnosis**
Icons treated as decoration rather than as a column with one role.

**Remedies**
- Align the icon column and use consistent sizing and stroke within the same role.

**Valid exception**
Distinct icon roles, or the supplied icon set, require a difference.

## 15. Small-text tracking

**Symptoms**
- Tight letter spacing makes small labels or metadata hard to read.

**Diagnosis**
Display-size tracking carried down to sizes it does not suit.

**Remedies**
- Adjust tracking, size, or weight for legibility at the shipped size.

**Valid exception**
The existing tracking stays readable at that size and in its context.

## 16. Competing color emphasis

**Symptoms**
- Many unrelated highlights compete with the action, state, or data a person needs to see.

**Diagnosis**
Color used for decoration instead of meaning and hierarchy.

**Remedies**
- Assign emphasis by meaning and hierarchy, and check contrast.

**Valid exception**
Brand expression or several meaningful data series need several colors. This is not a one-accent rule.

## 17. Ambiguous figures

**Symptoms**
- Comparable numbers use inconsistent precision or units.
- A change is shown without its comparison period.

**Diagnosis**
Figures formatted one at a time instead of as a comparable set.

**Remedies**
- Format comparable values consistently, label the comparison, and align figures where it helps.

**Valid exception**
Different precision, units, or formats communicate a real difference.

## 18. Decorative charts

**Symptoms**
- A sparkline, bar, or chart fills space without showing a useful relationship.

**Diagnosis**
A chart used as texture rather than as evidence.

**Remedies**
- Remove it, or show a meaningful comparison with real data or labelled sample data.

**Valid exception**
A compact chart helps a real trend, comparison, or decision. Preserve meaningful series colors.

## 19. Dead signifiers

**Symptoms**
- Decoration styled like buttons or chips.
- Links or buttons that lead to pages or actions that do not exist.

**Diagnosis**
Misleading signifiers: the interface communicates an action it does not support.

**Remedies**
- Style only controls as controls.
- Remove placeholders, or label them as placeholders.

**Valid exception**
None.

Sections 13 to 18 adapt craft diagnostics from unslop by Damir Sokolovsky (@heydamir), CC BY 4.0, with changes: each issue sits beside its valid exception, and the evidence and the task decide when it applies. See `source-index.md` and `LICENSE.heydamir`. Section 19 restates the interaction-signifier test in `review-rubric.md`.
