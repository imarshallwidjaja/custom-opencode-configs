# Retrieving precedents from the design-precedents topic

This file turns hits in the `design-precedents` topic into citable, inspected candidates. Every call goes to the one server selected in [SKILL.md](../SKILL.md#retrieval-source); rights and access rules live in [SKILL.md](../SKILL.md#rights-and-access).

## Facets

Facet keys and values differ between snapshots, and `get_topic_guide` can describe them incompletely. For example, one snapshot names the Met source `The Metropolitan Museum of Art` and another names it `met`.

- **`source`** names the archive. Filter by it when one archive dominates the hits.
- **`record_kind`**, where `list_topics` lists it, separates the kinds of file: works' records (`work_metadata`), works' images (`artwork_image`), `vocabulary`, and `archival_context`. Filter to `work_metadata` when vocabulary or context records crowd out works.

Facets serve filtering only. The folder and the record decide what a file is and what it says about a work.

## Corpus shape

Each work lives in its own folder under its source folder, such as `met/objects/<slug>/`. Some sources nest deeper, such as `cari/aesthetics/<aesthetic>/<work>/` or `peoplesgdarchive/items/<slug>-<item id>/`.

- `record.md` is the work's catalogue record: the fields the source states, with the original source link.
- `item.pdf`, when present, is one captured view of the work, usually the source's primary image. Its `doc_id` differs from the record's.
- A folder with only `record.md` holds no image of the work. The topic supplies its facts and no pixels.
- Vocabulary records describe an aesthetic or a term, not a work: Aesthetics Wiki articles (including their lead-image `item.pdf`), CARI aesthetic definitions (`cari/aesthetics/aesthetic-<name>/`), and the CARI glossary. They are leads; see [Vocabulary and curator leads](#vocabulary-and-curator-leads).
- Archival-context records describe the archive, not a work: PGDA `collections/` and `pages/`, the Are.na channel record, and every source's `index.md`. A PGDA collection lists items that a user grouped; each listed item still needs its own record.

## Curator notes

Curator notes are `AGENTS.md` files: one at the top of the topic (path `AGENTS.md`) with rules shared by all sources, and one per source folder that explains how to read that source's records (identifiers, date fields, maker roles, rights evidence). A source folder usually also has an `index.md` describing what was captured.

- Read the topic-level note, when the snapshot has one, and the source's `AGENTS.md` before citing any record from that source. The source's `index.md` does not replace its `AGENTS.md`.
- Read the source's `index.md` too when a curator note asks for it before using the source.
- Cite a record, never a curator note or an index.

`get_topic_guide` returns curator notes but can leave some out: `omitted_curator_notes` counts them. Recover an omitted note by [exact path lookup](#exact-path-lookup) and read it with `get_document_outline` and `read_section`:

- The topic-level note's path is `AGENTS.md`.
- A source's note is `<source folder>/AGENTS.md`, and its index is `<source folder>/index.md`. Take the source folder from the first path component of a `rel_path` the server returned for that source, not from the `source` facet label.

Read each note once per server and snapshot, and reuse lookups already made in the same snapshot. When a source's `AGENTS.md` is absent or its lookup stays unresolved, report that and cite none of that source's records.

## Exact path lookup

Use this when you know the exact `rel_path` of a document you need: the sibling of a hit, or an omitted curator note or index. `search` and `grep` do not search paths, and some image documents have no text to hit, so `list_documents` is the route. It lists documents in path order, which allows a binary search with one document per call.

1. **Target.** Build the target path from a `rel_path` the selected server returned: replace only the last component (`record.md` with `item.pdf`, or the reverse), or use `<source folder>/AGENTS.md` or `<source folder>/index.md`.
2. **Reuse.** If a `list_documents` result from the selected server already returned the target `rel_path`, use that entry's `doc_id` and stop. A document at a neighbouring offset is not the sibling until its `rel_path` matches.
3. **Total.** Call `list_documents(topic, versions="all", limit=1, offset=0)` and read `total`. Every later call uses the same arguments with no `filters` and no `deliverable_type`, and changes only `offset`. `versions="all"` keeps superseded documents in the listing. While `total` stays the same, later lookups on this server reuse it and the probes already made.
4. **Search.** Set `lo = 0` and `hi = total`. While `lo < hi`, set `mid = floor((lo + hi) / 2)`, call with `offset=mid`, and read `p`, the returned document's `rel_path`.
   - If `p` equals the target exactly, the lookup has found it. Take that entry's `doc_id`.
   - If the target sorts before `p`, set `hi = mid`. Otherwise set `lo = mid + 1`.
5. **Comparison.** Split both paths on `/` and compare component by component. Compare two components case-sensitively by Unicode code point, never by locale or by comparing the joined strings. The first differing component decides. When one path runs out of components first, it sorts first. Within one component, a string that is a prefix of the other sorts first: `a/x` sorts before `a-h/x`, because component `a` sorts before `a-h`.
6. **Result.** A document whose `rel_path` matches exactly is found. When `lo` reaches `hi` without a match, and every call succeeded with the same `total`, the document is absent from this snapshot.
7. **Unresolved.** An error, an empty or truncated page, a changed `total`, or a path that contradicts earlier probes establishes nothing. Restart from step 3 once, keeping no probe from the failed attempt. A changed `total` means the server's snapshot changed: discard every `doc_id` and note gathered before the change, and use none of them with the new snapshot. If the restart also fails, stop and report the lookup as unresolved. An unresolved lookup does not show that the document is absent or that the work has no topic image, and it is not a reason to turn to a live site.

The search needs about log2(`total`) calls after the first: about 16 for 50,000 documents, 11 for 1,200. A sequential walk through `next_offset` pages costs hundreds of calls on a large snapshot.

## Pairing a record with its image

Pair by folder path. Titles, grep hits, and record text are not reliable keys: an image document's title comes from the text printed on the work, not from the record.

1. From the hit, call `get_document_outline` on its `doc_id` to read `document.rel_path`.
   - **Record hit**: the path ends in `record.md`; the sibling you need is `<same folder>/item.pdf`.
   - **Image hit**: the path ends in `item.pdf`; the sibling you need is `<same folder>/record.md`. A hit in an image transcription points to a work, but you still need its record for title, maker, date, link, and rights.
2. Find the sibling by [exact path lookup](#exact-path-lookup). An absent `item.pdf` means the topic holds no image of the work. An unresolved lookup leaves the candidate unresolved: report it as such, with no claim about whether the topic holds an image.
3. Read the record with `read_section`. When the folder has an `item.pdf` and the record does not mark it as a link preview, view it with `view_page`, one call per page (`page_count` gives the range). When the topic holds no image of the work, [SKILL.md step 3](../SKILL.md#3-pair-facts-with-an-inspected-image) decides whether an image from another source can serve or the candidate is metadata only. A topic `item.pdf` with no `record.md` in its folder is not a precedent: you cannot cite who made it or what rights apply.

## Vocabulary and curator leads

An aesthetic definition, a glossary term, an Aesthetics Wiki article, or a curator note can suggest a direction but is not a work. Use its terms to reach a real work, then pair that work as above:

- When `list_topics` on the selected server lists an `aesthetic` facet with the lead's name, filter by that value.
- Otherwise `grep` the lead's name or distinctive terms in work records. On a snapshot with `record_kind`, filter to the archive and `work_metadata`. For example, CARI work records state their aesthetic in an `Aesthetic:` line, so `grep` for `Frutiger Aero` with `source` `cari` and `record_kind` `work_metadata` reaches works such as `cari/aesthetics/frutiger-aero/<work>/record.md`. Read each hit's record to confirm it is a work and carries the term.
- `grep` the makers or titles a lead names, and pair what you find.
- When none of these turns up a work, the lead stays search vocabulary and does not enter the brief.

## Which fields count as evidence

| Field or output | Standing | Use |
| --- | --- | --- |
| `record.md` fields (title, maker, date, identifiers, source link, rights) | What the source states | Cite them, as the source note for that source explains. |
| Date fields | Each has its own role | A work date (such as `Work date`) dates the work. `Submitted`, `Post date`, `Last edited`, and `Captured` date the archive entry, post, revision, or capture. A vocabulary record's period or decade dates the aesthetic. |
| Pixels in the `view_page` image | What you saw | Inspection labels and Observed lines. |
| `view_page` visual summary | Model output from the build | A finding aid. It can list headings but cannot show layout, scale, or colour. |
| `view_page` native text | The PDF's own text layer | Usually empty in this topic, because each `item.pdf` embeds the captured image without a text layer. When present, it is text, not layout. |
| Sections and summary of an `item.pdf` | Model transcription of the image | A finding aid. Check anything you quote against the image. |
| Facets, `deliverable_type`, document summaries | Corpus classification and build-time summaries | Filtering and finding only. Take facts about a work from its record. |
| Record fields such as `Pilot visual notes` or `Pilot visual summary` | Unchecked model output, as the source's curator note says | A finding aid. Take no maker or date from them. |
| `Visual status: not inspected` in a record | The curator's own status | The curator did not look. When the folder has an `item.pdf` that the record does not mark as a link preview, you can, with `view_page`. |
| Curator notes (`AGENTS.md`) | Reading guidance | Follow them; do not cite them as evidence about a work. |

## Operator-supplied files and links

- **A file.** Open it with an image-reading tool and look at the pixels; that is inspection. Its rights class is `operator-supplied`. When the topic is available, you may `grep` the topic for text or identifiers you can read on the file to learn what it is.
  - **Matching record found.** When you find the work's own record and the file shows the work that record describes, the record is the fact source and MCP citation, and the file is the image. Call `view_page` only when that record's folder also has an `item.pdf` that the record does not mark as a link preview.
  - **No matching record.** Cite the operator as the source, and give a source URL only when the operator gave one.
- **A link, with retrieval authorized.** Follow the Access rules in SKILL.md and treat what you retrieve as a live-site item.
- **A link, without retrieval authorized.** Do not open it. If the topic is available, `grep` for the URL or an identifier in it. Treat each hit as a lead: confirm the work's own record, or pair an image hit with its record, before continuing. A curator note or another work's record can match the same identifier. If the topic is unavailable or no matching work is identified, list the link as a metadata-only lead with `Observed: none`, and ask the operator whether they will open it themselves and supply the image, or authorize retrieval.

## Traps

- Some PGDA `item.pdf` files are only the item page's link preview, because the item's media are PDFs or videos. The record says so in an `Artwork note (corpus)` field. Such a file is not an image of the work; treat the candidate as having no topic image.
- An Aesthetics Wiki `item.pdf` is the article's lead image. It illustrates the article, not a catalogued work, and carries no work's maker, date, or rights.
- A link in a record (an IIIF URL, an original image URL, a web page) is not an image in the topic. Check the record's folder for `item.pdf`. When the folder has none, the topic holds no image of the work, and the link is fetched only when the operator asks (see Access in SKILL.md).
- A file name, a path, or a `page_count` of 1 is not proof of what the image shows. Only the pixels you view are.
- A captured image can show more than the record describes, such as a second card photographed beside the catalogued one. Make claims only about the part the record covers.
- When a result reports `excluded_superseded_count` above 0, repeat the call with `versions="all"` before concluding a document is missing.
- The rendered page can differ slightly in size from the source image the record describes. Claim only what is legible at the size you viewed.
- A record can carry several identifiers (object ID, accession or object number, metadata URI). Cite them as the record names them; the MCP `doc_id` is not a source identifier.

## Worked examples

The paths below come from snapshots of the topic; a snapshot may lack some of them, such as the PGDA item. Take each `doc_id` from the selected server's own results, never from this file.

**Record first: Met object 390245.**

- `grep` for `390245` matched the record. Its outline gave `met/objects/printed-advertisement-cermenati-bernarda-390245/record.md`.
- The record gave title "Printed Advertisement"; publisher Cermenati & Bernarda; date 1805–8; Object ID 390245; accession number 2018.839.114; canonical record `https://www.metmuseum.org/art/collection/search/390245`; `Rights: isPublicDomain = True in the Met API record`.
- Exact path lookup for `met/objects/printed-advertisement-cermenati-bernarda-390245/item.pdf` found the image.
- In an earlier inspection, `view_page` page 1 showed a torn letterpress sheet on a blue mount: frame sizes set in short columns separated by vertical rules, and the lower half split by a vertical rule into two columns under italic category heads. View it again before writing an Observed line.
- Brief line: **full object**; rights `public domain` from the record's `Rights` field; cite the Met URL, Object ID 390245, accession 2018.839.114, and the record and image `doc_id` values the selected server returned.

**Image first: eMuseum object 104901.**

- `grep` for `Kunstgewerbe` hit an image transcription whose outline gave `emuseum/objects/object-104901/item.pdf`.
- Exact path lookup for `emuseum/objects/object-104901/record.md` found the record. Its sections gave title "Das Plakat"; 1953; print, flyer, 10.5 × 14.8 cm; object number GBA-1953-D02-001; source `https://www.emuseum.ch/objects/104901/das-plakat`; and the description "Eröffnung der Ausstellung am 18. April: Einladungskarte" (an invitation card to the exhibition opening). The record states no rights.
- When `get_topic_guide` omits the eMuseum note, exact path lookup for `emuseum/AGENTS.md` finds it: cite the title, object number, and source URL.
- In an earlier inspection, `view_page` showed two cards: a yellow invitation from a Zürich typesetters' association with "Das Plakat" in heavy condensed type, and below it the cream opening invitation with "DAS PLAKAT" set vertically. Only the cream card matches the record's description.
- Brief line: **full object** for the cream card only; rights `link only`, because the record states none; cite the eMuseum URL, GBA-1953-D02-001, and the `doc_id` values the selected server returned.

**Link preview: PGDA item 5873.** The record at `peoplesgdarchive/items/1110-wbt-the-hello-henry-collection-5873/record.md`, "1110 WBT The Hello Henry Collection", has an `item.pdf` beside it, but its `Artwork note (corpus)` field says that file is the item page's Open Graph preview image, and its `Listed media` names a PDF. The topic holds no image of the work, so the candidate is metadata only unless another image of the work is inspected.

**Metadata-only lead: Rijksmuseum 200530729.**

- Exact path lookup for `item.pdf` in `rijksmuseum/objects/omslagontwerp-voor-paul-fierens-l-art-hollandais-contemporain-1933-200530729/` ends with no match: the folder holds only `record.md`.
- The record gives Leo Gestel's cover design, c. 1931 - c. 1933; object number RP-T-2010-43-174; metadata URI `https://id.rijksmuseum.nl/200530729`; a public-domain-mark rights URI; and an IIIF image link marked "link only, not requested".
- The topic holds no image of the work, and no other image of it was inspected. It goes under Metadata-only leads with `Observed: none`, citing the web page link from the record, with no claim about its composition, type, or colour.

**Operator file with no record.** The operator supplies a PNG illustration with no legible text. Viewing it is inspection, and its rights class is `operator-supplied`. With no text or identifier to `grep`, nothing ties it to a record, so the brief line names it by the operator's description, cites the operator as its source with no URL, and has no MCP line.
