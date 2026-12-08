---
name: design-precedents
description: Use when asked for historical or archival design inspiration, design precedents, or era references on any surface; when new print-adjacent or brand-open work (decks, posters, editorial or landing pages, identity) starts, to offer research; and when new UI work has impeccable's concept-seed or a pinned direction and precedents are requested or would be offered. Not when the operator names a site or product as the look to follow (ui-mockups) without also asking for historical precedents. Make no unsolicited offer for existing interfaces, established brands or design systems, dashboards, or new UI before the concept-seed.
---

# Design precedents

A precedent is evidence for one design decision, not a look to copy. This skill finds a few inspected historical examples, questions the operator about why each one fits, and settles the answers into a precedent brief of transfer rules that later design work follows.

## When to run

- **Explicit request.** The operator asks for historical, archival, or era-based design inspiration, or for design precedents. Run the workflow on any surface, including dashboards, existing interfaces, and work inside an established brand.
- **Offer.** New print-adjacent or brand-open work starts: a deck, poster, landing or editorial page, identity, or an open brand visual. Offer the research in one line, then continue the main work. Run only when the operator accepts. When you cannot ask the operator, for example as a delegated worker, skip the offer.
- **No unsolicited offer.** Changes to an existing interface, work inside an established brand or design system, and operational dashboards. The explicit-request rule above still applies to them.
- **Named site.** When the operator names a site or product as the look to follow, `ui-mockups` and its reference study own it. Run this workflow as well only when the operator also asks for historical precedents.
- **New UI world.** When `impeccable` owns direction for new UI work, it selects the world. Offer precedents only after its concept-seed has dealt candidates; that timing is not permission, so run only on an explicit request or an accepted offer, and attach each precedent to a candidate. When `impeccable`'s direction is already pinned and no seed will run, attach requested precedents to the pinned direction. In both cases a precedent travels as text and a source link: never as a hero, board, or comp image, never as an image-generation reference, and never as the pinned world.

CARI's "Frutiger Aero" aesthetic has no connection to the `aero-design` skill. Neither one triggers the other.

## Workflow

### 1. Frame one design question

Before retrieving anything, write one design question from the brief's constraints: audience, medium, format, content load, and what must stay true. For example: "How can an A1 conference poster carry a dense two-day schedule and still read from 3 m?" The question targets retrieval. A style name ("something Swiss") is a search term, not a question.

### 2. Retrieve contrasting candidates

Retrieve a small set of candidates, about four to eight, that answer the question in visibly different ways. Start from [references/sources.md](references/sources.md): each source entry gives routes, rights, access notes, and its retrieval helper where one exists. Use the browser, fetch, or API tools the environment exposes, within Rights and access below. When no exposed tool can reach a source, report the gap and use the sources you can reach.

### 3. Inspect before claiming

Look at each image when the environment permits: download it for inspection (see Rights and access) and open it with an image-reading tool, screenshot it in a browser, or use an image the operator supplies. Label each candidate with what you saw: **cover**, **exterior spread**, **interior pages**, **full object**, or **metadata only**. For a folded leaflet or programme, the label names the side you saw: the outside panels are an exterior spread, and the inside panels are interior pages. Claims stay within what you saw. A metadata-only item gets its title, tags, caption, or record stated, and no claim about composition, type, or colour.

### 4. Grill the fit

Present two to four inspected precedents, each with its source link, its inspection label, and an Observed line: the formal observation that could transfer, such as "times set flush left in one column of tabular figures". A precedent is an item you saw, labelled cover, exterior spread, interior pages, or full object; it goes in the brief's Precedents section. You may list metadata-only items separately as leads, each with its link, its record, and `Observed: none`, and with no claim about composition, type, or colour; they go only in the brief's Metadata-only leads section. When you could inspect nothing, say so and ask whether the operator will supply or open images or wants to continue with metadata only.

Ask exactly one question at a time about fit or reason, for example "Which of these handles the schedule density the way you want, and why?" Use the question tool when it is exposed. Let each answer steer the next retrieval: narrow toward what the operator valued, and drop what they rejected.

Stop when the direction settles or when the operator says stop. When the operator says none fits, record that and stop; do not invent a direction to fill the gap.

### 5. Write the precedent brief

Save the brief in the design project, beside its other design documents. Put it in chat only when the project has no suitable location.

```markdown
# Precedent brief: <project or surface>

Status: research evidence for design decisions; not a pinned look or world.
Design question: <the question from step 1>
Direction: <the chosen direction as a governing idea, for example "schedule as a typographic grid that reads at distance">

## Operator criteria (their words)
- <what the operator said they value or reject, quoted>

## Precedents
- <title>, <maker>, <date>. <URL>. Rights: <CC0 | public domain | operator-supplied | link only>. Inspected: <cover | exterior spread | interior pages | full object>.
  Observed: <the formal observation that supports transfer>
  Agent selection note: <why you offered it>

## Metadata-only leads (optional)
- <title>, <maker and date if known>. <URL>. Lead because: <why it may be worth inspecting>. Observed: none.

## Transfer rules
1. <a design decision, for example "Set times in one column of tabular figures, flush left">
(3-6 rules)

## Do not carry
- <what stays behind: a period motif, a palette, a typeface, a cliché>

## Rejected
- <candidate or direction>, because <operator's reason>
```

Write transfer rules as design decisions a designer can apply and check. "Looks like X" is not a rule.

## Downstream use

Transfer rules move downstream; pictures do not. Pass a precedent image to image generation only when the operator explicitly asks for an era look and the item may be embedded under the rights rule below. The `impeccable` path above never passes images.

## Rights and access

This section is the one rights rule; [references/sources.md](references/sources.md) says which class each source's items can reach.

- **Embed or reproduce** only items whose own record states CC0 or public domain (class `CC0` or `public domain`), and files the operator supplied for this use (`operator-supplied`).
- **Link only** for everything else, including research references, unknown rights, and items whose CC0 or public-domain status is not verified on the item record. Link only governs every deliverable and downstream use: thumbnails, decks, boards, comps, and image-generation input.
- A citation is not permission to reproduce.
- **Inspection copies.** Downloading an image makes a temporary copy. Download only where the access rules below and the source's terms permit retrieval. For each source listed in [references/sources.md](references/sources.md), its Inspection line is the authority on whether an inspection download is permitted. When that line names no download route, or the source is not listed, do not download: inspect in a browser view or from images the operator supplies, or keep the item metadata only. Save an inspection copy only to a scratch directory outside the repository, never commit or embed it, and delete it when the brief settles unless review needs it kept.

Access:

- Each client identifies truthfully as itself. A runtime fetch or browser tool sends its own agent string, and the helper snippets in [references/helpers.md](references/helpers.md) send their `UA` constant. Never change any of these strings to imitate a browser, to rotate identities, or to avoid a rule that names a client.
- A robots.txt rule that names your client or runtime or a broad agent category, a bot wall or challenge page, or a 403 is a refusal. Respect it: report the gap, then continue with other sources or with items the operator opens or supplies. Anti-bot or stealth tooling is not a route.
- "The operator opens" means by hand, in their own browser. A browser the agent drives, including browse tooling attached to the operator's Chrome, is automated access.
- A rule that names only bulk training crawlers, such as ClaudeBot or CCBot, does not by itself settle a single on-request lookup. Anthropic separates its ClaudeBot crawler from Claude-User access that a user asks for ([support.claude.com article 8896518](https://support.claude.com/en/articles/8896518)). Record such a case with the retrieval results. State it to the operator when you first present candidates from that source, in whichever round that happens, and before relying on any of them. sources.md marks the known cases.
- When access to a record or to its separate image host stays ambiguous, download no image from it. Treat the item as metadata only and continue.

## Fixation limits

Examples can raise novelty and also narrow variety, because people anchor on what they see first. Contrasting candidates, the operator's veto, and the do-not-carry list reduce that risk without removing it. Keep these limits in view:

- Choose sources for the design question. Archives and decades get no quotas.
- Aesthetic names from CARI and similar indexes are optional search vocabulary and shorthand. They are never the governing idea and never a reason. "It looks like X" does not justify a decision.
