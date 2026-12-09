---
name: design-precedents
description: Use when asked for historical or archival design inspiration, design precedents, or era references on any surface; when new print-adjacent or brand-open work (decks, posters, editorial or landing pages, identity) starts, to offer research; and when new UI work has impeccable's concept-seed or a pinned direction and precedents are requested or would be offered. Not when the operator names a site or product as the look to follow (ui-mockups) without also asking for historical precedents. Make no unsolicited offer for existing interfaces, established brands or design systems, dashboards, or new UI before the concept-seed.
---

# Design precedents

A precedent is evidence for one design decision, not a look to copy. This skill finds a few historical examples through the `design-precedents` MCP topic, inspects their images, questions the operator about why each one fits, and settles the answers into a precedent brief of transfer rules that later design work follows.

## When to run

- **Explicit request.** The operator asks for historical, archival, or era-based design inspiration, or for design precedents. Run the workflow on any surface, including dashboards, existing interfaces, and work inside an established brand.
- **Offer.** New print-adjacent or brand-open work starts: a deck, poster, landing or editorial page, identity, or an open brand visual. Offer the research in one line, then continue the main work. Run only when the operator accepts. When you cannot ask the operator, for example as a delegated worker, skip the offer.
- **No unsolicited offer.** Changes to an existing interface, work inside an established brand or design system, and operational dashboards. The explicit-request rule above still applies to them.
- **Named site.** When the operator names a site or product as the look to follow, `ui-mockups` and its reference study own it. Run this workflow as well only when the operator also asks for historical precedents.
- **New UI world.** When `impeccable` owns direction for new UI work, it selects the world. Offer precedents only after its concept-seed has dealt candidates; that timing is not permission, so run only on an explicit request or an accepted offer, and attach each precedent to a candidate. When `impeccable`'s direction is already pinned and no seed will run, attach requested precedents to the pinned direction. In both cases a precedent travels as text and a source link: never as a hero, board, or comp image, never as an image-generation reference, and never as the pinned world.

Each of these workflows keeps its own owner and output. Do not merge this brief into a `ui-mockups` reference study or an `impeccable` seed.

CARI's "Frutiger Aero" aesthetic has no connection to the `aero-design` skill. Neither one triggers the other.

## Retrieval source

Retrieve from the `design-precedents` topic on an attached Arkive MCP server, usually the same server that served this skill. When several Arkive servers are attached, `list_topics` on each shows whether it serves the topic. The topic holds catalogue records (`record.md`) from several public archives and, for many of them, a captured image of the work (`item.pdf`) in the same folder. Read [references/topic-retrieval.md](references/topic-retrieval.md) before the first retrieval in a session: it covers pairing a record with its image from either side, curator notes, which fields are source metadata and which are model output, operator-supplied files and links, and worked examples.

MCP citations (`doc_id`, `section_id`, page) name documents this topic returned to you. An item that reached you any other way, as an operator's file or link or from a live site, carries no MCP citation unless you found its record in the topic.

If the MCP server or the topic is not available, report that and ask whether the operator will supply images or links, or wants live source sites searched. Do not switch to web search, fetch, or a browser on your own.

## Workflow

### 1. Frame one design question

Before retrieving anything, write one design question from the brief's constraints: audience, medium, format, content load, and what must stay true. For example: "How can an A1 conference poster carry a dense two-day schedule and still read from 3 m?" The question targets retrieval. A style name ("something Swiss") is a search term, not a question.

### 2. Retrieve contrasting candidates

Retrieve a small set of candidates, about four to eight, that answer the question in visibly different ways. Use `search` for the design question, and `grep` for exact names, dates, identifiers, URLs, and source terms, and as the fallback when `search` errors or returns nothing useful. Broaden by dropping filters, rewording in the source's own language, or trying another source; narrow with facet filters, using values exactly as `list_topics` gives them, or with `deliverable_type`. Facet values are retrieval aids, not evidence about a work. When nothing relevant turns up for part of the question, tell the operator instead of widening without end.

### 3. Pair facts with an inspected image

Each candidate has a fact source and an image source, and they can differ.

- **Fact source**: the work's own record. For a topic candidate this is its `record.md`; for a live-site item it is that item's source page.
- **Image source**: an image you actually viewed that shows the work the record describes. It can be the topic's `item.pdf` beside the record, a file the operator supplied, or an image retrieved from a live site under the Access rules below.

Visual evidence means an image you viewed and matched to the record's work. A candidate with no such image is metadata only: state its title, tags, caption, or record, and make no claim about composition, type, or colour. Captions, visual summaries, and transcriptions are text about an image; they are not visual evidence.

For a topic candidate, a hit can land on the record or on the image, so pair from whichever side you hit, using the folder path as described in [references/topic-retrieval.md](references/topic-retrieval.md#pairing-a-record-with-its-image). Then:

1. Read the record with `read_section`: title, maker, date, source identifiers, original source link, and rights as the record states them.
2. If the folder has an `item.pdf`, call `view_page` on it and look at the returned image. If the folder has no `item.pdf`, the topic holds no image of the work. Use an image from another source when you have one that shows this work; otherwise the candidate is metadata only.

For a file or link the operator supplies, including one that matches a topic record, follow [Operator-supplied files and links](references/topic-retrieval.md#operator-supplied-files-and-links).

Label each candidate with what you saw: **cover**, **exterior spread**, **interior pages**, **full object**, or **metadata only**. For a folded leaflet or programme, the label names the side you saw: the outside panels are an exterior spread, and the inside panels are interior pages. An image usually holds one view; label that view, not the whole work. Claims stay within what you saw at the viewed size and within the work the record describes.

### 4. Grill the fit

Present two to four inspected precedents, each with its source link and MCP citation when available (give both when both exist; never invent one), its inspection label, and an Observed line: the formal observation that could transfer, such as "times set flush left in one column of tabular figures". A precedent is an item you saw, labelled cover, exterior spread, interior pages, or full object; it goes in the brief's Precedents section. You may list metadata-only items separately as leads, each with any available link and record, and `Observed: none`, and with no claim about composition, type, or colour; they go only in the brief's Metadata-only leads section. When you could inspect nothing, say so and ask whether the operator will supply or open images or wants to continue with metadata only.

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
- <title>, <maker>, <date>. <original source URL from the record>. Source IDs: <identifiers as the record names them>. Rights: <CC0 | public domain | operator-supplied | link only> (<record field it comes from>). Inspected: <cover | exterior spread | interior pages | full object>.
  MCP: design-precedents record <doc_id> <section_id>; image <doc_id> page <n>.
  Observed: <the formal observation that supports transfer>
  Agent selection note: <why you offered it>
- <title, maker, and date from the topic record when you found it; otherwise the operator's description>. Image supplied by the operator<, with source URL if they gave one>. Rights: operator-supplied. Inspected: <label>.
  MCP: design-precedents record <doc_id> <section_id>. <Include this line only when you found the work's record in the topic; it has no image part, because the image is the operator's file.>
  Observed: <the formal observation that supports transfer>

## Metadata-only leads (optional)
- <title>, <maker and date if known>. <original source URL, or the link the operator gave>. MCP: design-precedents <doc_id> <section_id> (topic records only). Lead because: <why it may be worth inspecting>. Observed: none.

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

This section is the one rights rule.

- **Embed or reproduce** only items whose own record states CC0 or public domain (class `CC0` or `public domain`), and files the operator supplied for this use (`operator-supplied`).
- **Link only** for everything else, including research references, unknown rights, records that state no rights, and items whose CC0 or public-domain status is not stated on the item record. Link only governs every deliverable and downstream use: thumbnails, decks, boards, comps, and image-generation input.
- Take the class from the item's own record, never from a facet, a curator note's summary of a source, or another record from the same source. An image being in the topic or served by `view_page` grants no reuse right.
- A citation is not permission to reproduce.
- **Inspection copies.** `view_page` returns the image inside the tool result, so inspection needs no download. If you save a rendered page for review, keep it in a scratch directory outside the repository, never commit or embed it, and delete it when the brief settles unless review needs it kept.

Access:

- The MCP topic is the retrieval route. Fetch live source sites, their APIs, or image hosts only when the operator asks for it.
- When the operator does ask, read the source's terms and robots.txt first, and download an image only where both permit retrieval.
- An item found on a live site cites that item's own source page for its facts and rights class.
- Each client identifies truthfully as itself. Never change an agent string to imitate a browser, rotate identities, or avoid a rule that names a client.
- A robots.txt rule that names your client, runtime, or a broad agent category, a bot wall or challenge page, or a 403 is a refusal. Report the gap and continue with the MCP topic or items the operator opens or supplies. Anti-bot or stealth tooling is not a route.
- A robots.txt rule that names only bulk training crawlers, such as ClaudeBot or CCBot, does not by itself settle a single lookup the operator asked for. Tell the operator about that case before relying on any item from that source.
- "The operator opens" means by hand, in their own browser. A browser the agent drives, including browse tooling attached to the operator's Chrome, is automated access.
- When access to a record or its image stays ambiguous, download no image from it, and continue with the images you already have; step 3 decides whether the item is metadata only.

## Fixation limits

Examples can raise novelty and also narrow variety, because people anchor on what they see first. Contrasting candidates, the operator's veto, and the do-not-carry list reduce that risk without removing it. Keep these limits in view:

- Choose sources for the design question. Archives and decades get no quotas.
- Aesthetic names from CARI and similar indexes are optional search vocabulary and shorthand. They are never the governing idea and never a reason. "It looks like X" does not justify a decision.
