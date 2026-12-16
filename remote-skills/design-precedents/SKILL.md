---
name: design-precedents
description: Use when asked for historical or archival design inspiration, design precedents, or era references on any surface; when new print-adjacent or brand-open work (decks, posters, editorial or landing pages, identity) starts, to offer research; and when new UI work has impeccable's concept-seed or a pinned direction and precedents are requested or would be offered. Not when the operator names a site or product as the look to follow (ui-mockups) without also asking for historical precedents. Make no unsolicited offer for existing interfaces, established brands or design systems, dashboards, or new UI before the concept-seed.
---

# Design precedents

A precedent is evidence for one design decision, not a look to copy. This skill finds a few historical examples through the `design-precedents` MCP topic, inspects their images, settles with the operator which one fits and why, and records the chosen transfer before production so the proof can be checked against it.

## When to run

- **Explicit request.** The operator asks for historical, archival, or era-based design inspiration, or for design precedents. Run the workflow on any surface, including dashboards, existing interfaces, and work inside an established brand.
- **Offer.** New print-adjacent or brand-open work starts: a deck, poster, landing or editorial page, identity, or an open brand visual. Offer the research in one line, then continue the main work. Run only when the operator accepts. When you cannot ask the operator, for example as a delegated worker, skip the offer.
- **No unsolicited offer.** Changes to an existing interface, work inside an established brand or design system, and operational dashboards. The explicit-request rule above still applies to them.
- **Named site.** When the operator names a site or product as the look to follow, `ui-mockups` and its reference study own it. Run this workflow as well only when the operator also asks for historical precedents.
- **New UI world.** When `impeccable` owns direction for new UI work, it selects the world. Offer precedents only after its concept-seed has dealt candidates; that timing is not permission, so run only on an explicit request or an accepted offer, and attach each precedent to a candidate. When `impeccable`'s direction is already pinned and no seed will run, attach requested precedents to the pinned direction. In both cases a precedent travels as text and a source link: never as a hero, board, or comp image, never as an image-generation reference, and never as the pinned world.

Each of these workflows keeps its own owner and output. Do not merge this brief into a `ui-mockups` reference study or an `impeccable` seed.

CARI's "Frutiger Aero" aesthetic has no connection to the `aero-design` skill. Neither one triggers the other.

## Retrieval source

Retrieve from the `design-precedents` topic on one Arkive MCP server:

- **Operator's choice.** When the operator selects a server, use it. If that server or its topic is unavailable, report that and ask the operator before using any other server; do not search for or switch to another server on your own.
- **No operator choice.** Use the server that served this skill. When that origin is unclear or that server is unavailable, call `list_topics` on each attached Arkive server and use the only one that serves the topic. When several serve it, ask the operator once which to use.
- When you cannot ask the operator, return the question to whoever assigned the work.

Run the whole retrieval on that one server. Servers can hold different snapshots of the topic, so a `doc_id`, `section_id`, or facet value from one server is never passed to another, and results from two servers are never combined.

The topic holds catalogue records (`record.md`) from several public archives and, for most works, a captured image of the work (`item.pdf`) in the same folder, plus vocabulary and archival-context records that are not works. Read [references/topic-retrieval.md](references/topic-retrieval.md) before the first retrieval in a session: it covers facets, curator notes, exact path lookup, pairing a record with its image from either side, vocabulary leads, which fields are source metadata and which are model output, operator-supplied files and links, and worked examples.

MCP citations (`doc_id`, `section_id`, page) name documents the selected server returned to you. An item that reached you any other way, as an operator's file or link or from a live site, carries no MCP citation unless you found its record in the topic.

If the MCP server or the topic is not available, report that and ask whether the operator will supply images or links, or wants live source sites searched. Do not switch to web search, fetch, or a browser on your own.

## Workflow

### 1. Frame one design question

Before retrieving anything, write one design question from the brief's constraints: audience, medium, format, content load, and what must stay true. For example: "How can an A1 conference poster carry a dense two-day schedule and still read from 3 m?" The question targets retrieval. A style name ("something Swiss") is a search term, not a question.

### 2. Retrieve contrasting candidates

Retrieve a small set of candidates, about four to eight, that answer the question in visibly different ways. Use `search` for the design question, and `grep` for exact names, dates, identifiers, URLs, and source terms, and as the fallback when `search` errors or returns nothing useful.

Start unfiltered. Narrow with facet filters or `deliverable_type` when one source dominates the hits or a part of the question gets no relevant hits. Take facet keys and values from a live `list_topics` call on the selected server, exactly as it gives them; [Facets](references/topic-retrieval.md#facets) explains why. Broaden by dropping filters or rewording in the source's own language. Facet values are retrieval aids, not evidence about a work. When nothing relevant turns up for part of the question, tell the operator instead of widening without end.

### 3. Pair facts with an inspected image

Each candidate has a fact source and an image source, and they can differ.

- **Fact source**: the work's own record. For a topic candidate this is its `record.md`; for a live-site item it is that item's source page.
- **Image source**: an image you actually viewed that shows the work the record describes. It can be the topic's `item.pdf` beside the record, a file the operator supplied, or an image retrieved from a live site under the Access rules below.

Visual evidence means an image you viewed and matched to the record's work. A candidate with no such image is metadata only: state its title, tags, caption, or record, and make no claim about composition, type, or colour. Captions, visual summaries, and transcriptions are text about an image; they are not visual evidence.

For a topic candidate, a hit can land on the record or on the image, so pair from whichever side you hit, using the folder path as described in [references/topic-retrieval.md](references/topic-retrieval.md#pairing-a-record-with-its-image). Then:

1. Read the record with `read_section`: title, maker, date, source identifiers, original source link, and rights as the record states them.
2. If the folder has an `item.pdf`, call `view_page` on it and look at the returned image, unless the record says the file is only a link preview (see [Traps](references/topic-retrieval.md#traps)); a preview is not an image of the work. If the folder has no `item.pdf`, the topic holds no image of the work. Use an image from another source when you have one that shows this work; otherwise the candidate is metadata only.

For a file or link the operator supplies, including one that matches a topic record, follow [Operator-supplied files and links](references/topic-retrieval.md#operator-supplied-files-and-links).

Label each candidate with what you saw: **cover**, **exterior spread**, **interior pages**, **full object**, or **metadata only**. For a folded leaflet or programme, the label names the side you saw: the outside panels are an exterior spread, and the inside panels are interior pages. An image usually holds one view; label that view, not the whole work. Claims stay within what you saw at the viewed size and within the work the record describes.

### 4. Settle the fit

Present two to four inspected precedents, each with its source link and MCP citation when available (give both when both exist; never invent one), its inspection label, and an Observed line: a visible relationship that could transfer, such as "times set flush left in one column of tabular figures, under day heads twice their size". List metadata-only items separately as leads, with any link and record, `Observed: none`, and no claim about composition, type, or colour. When you could inspect nothing, say so, ask once whether the operator will supply images or wants metadata only, and stop the visual transfer there.

Ask one question at a time about fit or reason, for example "Which of these handles the schedule density the way you want, and why?" Use the question tool when it is exposed, and ask in chat when it is not. Let each answer steer the next retrieval: narrow toward what the operator valued, and drop what they rejected. Record reasons in the operator's words; when they give none, record none.

The operator chooses. You choose only when the operator granted this choice, in their own words or through a parent that relays those words; label the choice and its reason as yours. An assigned task or silence is not that grant. When you cannot reach the operator and hold no grant, return the candidates and your fit question to whoever assigned the work.

Until a direction is chosen, and for research-only work, deliver the candidates, their Observed lines, and the leads. Select no direction, write no Transfer, claim no proof, and start no production they would govern.

Stop when the direction settles or when the operator says stop. When none fits or nothing could be inspected, record that and invent no direction. Whether the work goes on without precedents is the operator's decision, or the assignment's.

### 5. Write the brief before production

Write the brief after the choice and before the first production decision it governs, such as generating artwork, setting the title, or handing the work to a maker. Work it does not govern does not wait for it. Save it beside the project's other design documents, or in chat when there is no suitable location. Keep it short enough to act on, and leave out empty sections:

```markdown
# Precedent brief: <project or surface>

Status: research evidence for design decisions; not a pinned look or world.
Design question: <the question from step 1>
Retrieved from: <the MCP server name as attached in this session>, topic `design-precedents`
Direction: <the chosen precedent and the relationship it sets in this work, or "none: no useful transfer">
Chosen by: <operator | agent, under the operator's grant: "<their words>">. Reason: <the operator's words, or the agent's reason labelled as the agent's>

## Precedents
- <title>, <maker>, <date>. <original source URL from the record>. Source IDs: <identifiers as the record names them>. Rights: <CC0 | public domain | operator-supplied | link only> (<record field it comes from>). Inspected: <cover | exterior spread | interior pages | full object>.
  MCP: design-precedents record <doc_id> <section_id>; image <doc_id> page <n>.
  Observed: <the visible relationship>

## Transfer
- From <precedent title>: <what its Observed relationship changes in the new work, compared with a generic treatment of the same content>.
  Check: <what the proof must show>.

## Original and brand decisions
- <a consequential choice that no precedent supplies, such as the title's type or a required brand treatment>. Reason: <what it does for this content or brand>. Check: <what the proof must show>.

## Do not carry
- <period motifs, palette, typefaces, and material the rights class keeps out>

## Rejected
- <candidate or direction>, because <the reason given>

## Metadata-only leads
- <title>. <source URL or the operator's link>. MCP: design-precedents <doc_id> <section_id> (topic records only). Observed: none.
```

For an operator-supplied image, the rights are `operator-supplied`. With no matching topic record, title it by the operator's description and give only the URL or identifiers they supplied. With a matching record, cite the record and leave out the image part of the MCP line. [Operator-supplied files and links](references/topic-retrieval.md#operator-supplied-files-and-links) covers the rest.

A Transfer entry turns a relationship you saw in that precedent into a decision that a generic treatment of the same content would not make, and that the proof can show. Legibility, contrast, and whitespace are owed by every design and are not a transfer by themselves. Observed states what the source shows. The Transfer is your interpretation for new content, never attributed to the source. When precedents inform production, record at least one Transfer, or set Direction to none and treat the work as ordinary design work. One strong entry is enough.

**Prominent type.** The title's face, weight, scale, case, italics, and any mix of faces or styles are composition decisions. Before production, record each consequential one as a Transfer or an original or brand decision, with a reason in what it does for this content or brand, such as the hierarchy between two words or a required brand treatment. "Distinctive" or "elegant" is not a reason. A brand that sets work titles in italic beside upright speaker names has its reason. When a mix has no reason yet, compare it with a simpler treatment at the same content, size, and layout, and keep only the styling the comparison shows earns its place. Identify a historic typeface in a source only when its record or the operator names it, never by eye. The fonts you choose for the new work can be named.

### 6. Review the proof against the brief

Review every proof or finished artifact the brief governed, including one you made yourself. View the rendered image beside the inspected precedents and the brief, and check:

- Each Transfer against its Check line.
- Each original and brand decision, including the title's type, against its reason and Check line.
- The Do not carry list, and the rights class of anything reproduced.

Fix each drift, or record the actual constraint that justifies it. A fix never overrides the operator's veto or a rights class. Report which comparisons you made from pixels and which a missing proof or source image prevented. An unseen proof does not pass, and a legibility fix does not replace this comparison.

## Downstream use

Transfer decisions move downstream; pictures do not. Pass a precedent image to image generation only when the operator explicitly asks for an era look and the item may be embedded under the rights rule below. The `impeccable` path above never passes images.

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
