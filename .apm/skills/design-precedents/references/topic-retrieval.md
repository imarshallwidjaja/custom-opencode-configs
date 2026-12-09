# Retrieving precedents from the design-precedents topic

This file covers how to turn hits in the `design-precedents` topic into citable, inspected candidates: pairing a catalogue record with its image, reading curator notes, judging which fields count as evidence, and handling files or links the operator supplies. Rights and access rules live in [SKILL.md](../SKILL.md#rights-and-access).

## Corpus shape

Each work lives in its own folder under its source folder, such as `met/objects/<slug>/`. Some sources nest deeper, such as `arena/channels/<channel>/blocks/<slug>/`.

- `record.md` is the catalogue record: the fields the source states, with the original source link.
- `item.pdf`, when present, is one captured view of the work, usually the source's primary image. Its `doc_id` differs from the record's.
- A folder with only `record.md` holds no image of the work. The topic supplies its facts and no pixels.
- Some records describe a channel or an aesthetic rather than one work, such as CARI's `cari/aesthetics/aesthetic-<name>/record.md`. They are vocabulary leads, not precedents; see [Vocabulary and curator leads](#vocabulary-and-curator-leads).

Each source folder also has `index.md` (what was captured) and `AGENTS.md` (how to read that source's records: identifiers, date fields, maker roles, rights evidence). A topic-level `AGENTS.md` covers rules shared by all sources. These `AGENTS.md` files are curator notes. Read the note for a source before citing its records. Cite a record, never a curator note.

`get_topic_guide` returns curator notes but can truncate them: `omitted_curator_notes` counts the notes it left out. When the note for your source is missing, find `<source>/AGENTS.md` in `list_documents`, then read it with `get_document_outline` and `read_section`.

## Pairing a record with its image

Pair by folder path. Titles, grep hits, and record text are not reliable keys: `grep` does not search paths, and an image document's title comes from the text printed on the work, not from the record.

1. From the hit, call `get_document_outline` on its `doc_id` to read `document.rel_path`.
   - **Record hit**: the path ends in `record.md`; the sibling you need is `<same folder>/item.pdf`.
   - **Image hit**: the path ends in `item.pdf`; the sibling you need is `<same folder>/record.md`. A hit in an image transcription points to a work, but you still need its record for title, maker, date, link, and rights.
2. Page through `list_documents` with the hit's `source` facet value as a filter, following `next_offset` until you find the sibling path or the listing ends. The sibling can sit several pages in (`limit` is at most 100).
3. Read the record with `read_section`. When the folder has an `item.pdf`, view it with `view_page`, one call per page (`page_count` gives the range). When the folder has no `item.pdf`, the topic holds no image of the work; [SKILL.md step 3](../SKILL.md#3-pair-facts-with-an-inspected-image) decides whether an image from another source can serve or the candidate is metadata only. A topic `item.pdf` with no `record.md` in its folder is not a precedent: you cannot cite who made it or what rights apply.

## Vocabulary and curator leads

An aesthetic record, a curator note, or a glossary term can suggest a direction but is not a work. Use its terms to reach a real work, then pair that work as above:

- Filter by the matching `aesthetic` value from `list_topics`; work folders such as `cari/aesthetics/frutiger-aero/<work>/` carry that value.
- Otherwise `grep` the lead's distinctive terms or the makers it names, and pair what you find.
- When neither turns up a work, the lead stays search vocabulary and does not enter the brief.

## Which fields count as evidence

| Field or output | Standing | Use |
| --- | --- | --- |
| `record.md` fields (title, maker, date, identifiers, source link, rights) | What the source states | Cite them. |
| Pixels in the `view_page` image | What you saw | Inspection labels and Observed lines. |
| `view_page` visual summary | Model output from the build | A finding aid. It can list headings but cannot show layout, scale, or colour. |
| `view_page` native text | The PDF's own text layer | Usually empty in this topic, because each `item.pdf` embeds the captured image without a text layer. When present, it is text, not layout. |
| Sections and summary of an `item.pdf` | Model transcription of the image | A finding aid. Check anything you quote against the image. |
| Facets, `deliverable_type`, document summaries | Induced at build time | Filtering only. They can be wrong. |
| Record fields such as `Pilot visual notes` or `Pilot visual summary` | Unchecked model output, as the source's curator note says | A finding aid. Take no maker or date from them. |
| `Visual status: not inspected` in a record | The curator's own status | The curator did not look. When the folder has an `item.pdf`, you can, with `view_page`. |
| Curator notes (`AGENTS.md`) | Reading guidance | Follow them; do not cite them as evidence about a work. |

## Operator-supplied files and links

- **A file.** Open it with an image-reading tool and look at the pixels; that is inspection. Its rights class is `operator-supplied`. When the topic is available, you may `grep` the topic for text or identifiers you can read on the file to learn what it is.
  - **Matching record found.** When you find the work's own record and the file shows the work that record describes, the record is the fact source and MCP citation, and the file is the image. Call `view_page` only when that record's folder also has an `item.pdf`.
  - **No matching record.** Cite the operator as the source, and give a source URL only when the operator gave one.
- **A link, with retrieval authorized.** Follow the Access rules in SKILL.md and treat what you retrieve as a live-site item.
- **A link, without retrieval authorized.** Do not open it. If the topic is available, `grep` for the URL or an identifier in it. Treat each hit as a lead: confirm the work's own record, or pair an image hit with its record, before continuing. A curator note or another work's record can match the same identifier. If the topic is unavailable or no matching work is identified, list the link as a metadata-only lead with `Observed: none`, and ask the operator whether they will open it themselves and supply the image, or authorize retrieval.

## Traps

- A link in a record (an IIIF URL, an original image URL, a web page) is not an image in the topic. Check the record's folder for `item.pdf`. When the folder has none, the topic holds no image of the work, and the link is fetched only when the operator asks (see Access in SKILL.md).
- A file name, a path, or a `page_count` of 1 is not proof of what the image shows. Only the pixels you view are.
- A captured image can show more than the record describes, such as a second card photographed beside the catalogued one. Make claims only about the part the record covers.
- The `record_role` facet can label a record as a metadata-only lead even when an `item.pdf` sits beside it. Check the folder, not the facet.
- The rendered page can differ slightly in size from the source image the record describes. Claim only what is legible at the size you viewed.
- A record can carry several identifiers (object ID, accession or object number, metadata URI). Cite them as the record names them; the MCP `doc_id` is not a source identifier.

## Worked examples

These come from a build of the topic captured on 2026-12-09. IDs are stable for the same corpus path, but contents change when the corpus is rebuilt.

**Record first: Met object 390245.**

- `grep` for `390245` matched only the record, `doc_0580c68456_sec_001`. Its outline gave `met/objects/printed-advertisement-cermenati-bernarda-390245/record.md`.
- The record gave title "Printed Advertisement"; publisher Cermenati & Bernarda; date 1805–8; Object ID 390245; accession number 2018.839.114; canonical record `https://www.metmuseum.org/art/collection/search/390245`; `Rights: isPublicDomain = True in the Met API record`.
- `list_documents` filtered to the Met source found the sibling `item.pdf` as `doc_1a13d01ab9` on the third page. That listing gave the record a `record_role` of "metadata-only work lead", which is wrong for this folder.
- `view_page` page 1 showed a torn letterpress sheet on a blue mount: frame sizes set in short columns separated by vertical rules, and the lower half split by a vertical rule into two columns under italic category heads.
- Brief line: **full object**; rights `public domain` from the record's `Rights` field; cite the Met URL, Object ID 390245, accession 2018.839.114, and `design-precedents record doc_0580c68456 doc_0580c68456_sec_001; image doc_1a13d01ab9 page 1`.

**Image first: eMuseum object 104901.**

- `grep` for `Kunstgewerbe` hit the image transcription `doc_07f40e3380`, whose outline gave `emuseum/objects/object-104901/item.pdf`.
- `list_documents` filtered to eMuseum found the sibling `record.md` as `doc_638c2ac297`. Its sections gave title "Das Plakat"; 1953; print, flyer, 10.5 × 14.8 cm; object number GBA-1953-D02-001; source `https://www.emuseum.ch/objects/104901/das-plakat`; and the description "Eröffnung der Ausstellung am 18. April: Einladungskarte" (an invitation card to the exhibition opening). The record states no rights.
- The eMuseum curator note was among the omitted notes, so it came from `emuseum/AGENTS.md` (`doc_62aaf68064`): cite the title, object number, and source URL.
- `view_page` showed two cards: a yellow invitation from a Zürich typesetters' association with "Das Plakat" in heavy condensed type, and below it the cream opening invitation with "DAS PLAKAT" set vertically. Only the cream card matches the record's description.
- Brief line: **full object** for the cream card only; rights `link only`, because the record states none; cite the eMuseum URL, GBA-1953-D02-001, and `design-precedents record doc_638c2ac297 doc_638c2ac297_sec_001; image doc_07f40e3380 page 1`.

**Metadata-only lead: Rijksmuseum 200530729.**

- The folder `rijksmuseum/objects/omslagontwerp-voor-paul-fierens-l-art-hollandais-contemporain-1933-200530729/` holds only `record.md` (`doc_99eecb8e4d`).
- The record gives Leo Gestel's cover design, c. 1931 - c. 1933; object number RP-T-2010-43-174; metadata URI `https://id.rijksmuseum.nl/200530729`; a public-domain-mark rights URI; and an IIIF image link marked "link only, not requested".
- The topic holds no image of the work, and in this run no other image of it was inspected. It went under Metadata-only leads with `Observed: none`, citing the web page link from the record, with no claim about its composition, type, or colour.

**Operator file with no record.** The operator supplies a PNG illustration with no legible text. Viewing it is inspection, and its rights class is `operator-supplied`. With no text or identifier to `grep`, nothing ties it to a record, so the brief line names it by the operator's description, cites the operator as its source with no URL, and has no MCP line.
