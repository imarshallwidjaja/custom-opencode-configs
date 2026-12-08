# Precedent sources

Checked 2026-12-09. Routes and access behaviour change; when a route below fails, report what you saw and use the fallback. Each entry gives what the source is best for, how to enter and search it, what evidence it returns, how to inspect images, which rights class its items can reach, and what to do when access is refused or the route has changed.

Rights classes and the embed and link-only rule are defined once, in [SKILL.md](../SKILL.md#rights-and-access). So are the access rules: truthful identification, what counts as a refusal, the training-crawler case, and what "the operator opens" means. Each entry below states only how those rules apply to the source.

## CARI (Consumer Aesthetics Research Institute)

- **Best for:** naming and dating consumer and corporate aesthetics from about the 1950s on, and finding curated image channels for each one. Use the names as search vocabulary only; see Fixation limits in [SKILL.md](../SKILL.md).
- **Route:** the index at `https://cari.institute/aesthetics` filters by `?keyword=<word>` and `?decade=<1970|1980|1990|2000|2010>`. The same filters return JSON from `https://cari.institute/api/aesthetics?keyword=<word>&decade=<year>&page=<n>`, with pages numbered from 0, grouped by initial letter, and with `urlSlug`, `startYear`, `endYear`, `decadeYear`, and `displayImageUrl` per aesthetic. For era ranges, use the index page's range fields in a browser; their query-string form was not confirmed.
- **Evidence:** each `https://cari.institute/aesthetics/<slug>` page lists the namesake, prominent motifs, period of relevance, alternate names, research credits, and links, usually including an Are.na channel (for example `https://www.are.na/consumer-aesthetics-research-institute/frutiger-aero-ptg8tgmzbig`).
- **Inspection:** the aesthetic page gallery in a browser, or the linked Are.na channel page on `www.are.na` (see Are.na below). Most gallery items carry a title, date, and designer in their description.
- **Rights:** link only. CARI states that its artifacts are for research and reference, not a source of free assets, and asks users to credit original creators. Cite the original item and creator, not CARI alone.
- **When refused or changed:** robots.txt allowed all agents on the check date. If the API path changes, read the slugs from the HTML index (`urlSlug="..."` attributes).

## Design Reviewed

- **Best for:** printed graphic design from the 1860s to recent decades: posters, brochures, books, annual reports, packaging, brand guidelines, and ephemera, with designer and country metadata.
- **Route:** `https://designreviewed.com/archive/?format=<format>&designer=<designer>&decade=<1960s>&artefact_search=<text>`; values come from the archive page's filter menus (formats such as `poster`, `brochure`, `annual-report`, `brand-guidelines`; decades `1860s` onward; designer slugs). Landing pages: `/design-movement/<slug>/` (for example `art-deco`), `/country/<slug>/` (for example `switzerland`), `/decade/<1960s>/`, `/format/<slug>/` (for example `poster`), `/designer/<slug>/`. Records live at `/artefacts/<slug>/`.
- **Evidence:** artefact records with title, date, designer, format, and country. A markdown or text conversion of a record can omit the main scan; read the HTML for `wp-content/uploads/` image URLs. The page HTML also carries images of related artefacts, so match the URL to this record's scan.
- **Inspection:** open the record in a browser, or download one of this record's `wp-content/uploads/` image URLs that the HTML actually lists, at a mid size, and read it. Size variants differ per record, and some exist only as WebP; choose from the URLs present rather than constructing one.
- **Rights:** link only. The archive is public to view; some articles and themes are for members. Cite the record; it grants no reproduction right.
- **When refused or changed:** robots.txt allowed the archive and artefact pages on the check date and disallowed `/search/` and feeds. Use the filter menus or landing pages instead of site search.

## Gurafiku

- **Best for:** Japanese graphic design, 1800s to 2010s: posters, book covers, magazines, album covers, film posters, theatre, advertising, typography, ukiyo-e, plus women designers and non-Japanese work about Japan.
- **Route:** keyless Tumblr v1 API at `https://gurafiku.tumblr.com/api/read?num=50&tagged=<tag>` (XML) or `/api/read/json` (JavaScript-wrapped JSON); page with `start=<n>`. Useful tags: `poster`, `illustration`, `woman designer`, `typography`, `book cover`, `magazine`, `movie poster`, `theater`, `advertising`, `album cover`, `outside japan`, `ukiyoe`; decade tags such as `1960s`; and lowercase designer names such as `shin matsunaga`. Helper: [Gurafiku tag query](helpers.md#gurafiku-tag-query-tumblr-v1-api).
- **Evidence:** a short caption ("Japanese Poster: <title>. <designer>. <year>"), tags including decade and designer, and image URLs in listed size slots up to `max-width="1280"`. The largest slot points at the largest listed variant, which can be smaller than 1280 px (for example a `_640` file). Captions are thin; there is no dimension, printer, or source record. The corpus stopped growing in 2019 (latest post 2019-04-01).
- **Inspection:** download the largest listed variant for inspection and read it, or have the operator open the post. Check the downloaded file's actual pixel dimensions, and claim only what is legible at that size.
- **Rights:** link only. No reuse licence. Link the post and name the designer.
- **Access case:** `gurafiku.tumblr.com/robots.txt` disallows named training crawlers, including ClaudeBot, anthropic-ai, CCBot, and Google-Extended, from the whole host, which covers `/api/read`. This is the training-crawler case in SKILL.md: record it with the retrieval results, and state it to the operator when you first present Gurafiku candidates, in whichever round that happens, and before relying on any of them. If the operator or their policy treats the rule as binding, have them open posts by hand or skip the source. Images come from a separate host (`64.media.tumblr.com`), which had no robots.txt on the check date.

## eMuseum (Museum für Gestaltung Zürich)

- **Best for:** Swiss and international posters, typography, packaging, and product design; about 150,000 objects.
- **Routes for the operator:** these come from earlier evidence and were not reverified on 2026-12-09, because the automated check met a challenge page. Give them to the operator to open by hand: `https://www.emuseum.ch/search/<term>/objects`, `/people/<id>/objects`, `/objects/<id>`, `/themes/` (the "In Focus" selections), and `/en/vocabularies/terms`. Object metadata is in German even on `/en/` routes, so search German terms:

  | German | English |
  | --- | --- |
  | Plakat | poster |
  | Ausstellungsplakat | exhibition poster |
  | Typografie | typography |
  | Schrift | typeface, lettering |
  | Signet | logo, mark |
  | Verpackung | packaging |
  | Buchumschlag | book cover |
  | Zeitschrift | magazine |
  | Prospekt | brochure |
  | Inserat | advertisement |
  | Werbung | advertising |

- **Evidence:** object records with maker, date, technique, dimensions, and holding collection (earlier evidence).
- **Inspection:** what the operator sees in their own browser, or screenshots they supply.
- **Rights:** link only. Images are reproduced by permission only.
- **When refused or changed:** automated fetches receive a "Making sure you're not a bot!" challenge page (Anubis); on the check date that included robots.txt itself, and earlier evidence records that robots.txt disallows AI crawlers. This is a refusal: the agent does not fetch eMuseum, in any browser it drives. Use only items the operator opens by hand or supplies.

## Artvee

- **Best for:** discovery of public-domain-era paintings, illustration, and posters, through pages the operator opens.
- **Routes for the operator:** categories `https://artvee.com/c/<category>/` (for example `posters`, `illustration`, `drawings`, `abstract`), `/topics/`, `/collections/`, `/artist/<slug>/`, and item pages `/dl/<slug>/`.
- **Agent access:** none. `artvee.com/robots.txt` disallows the whole site for user agents including `Claude`, `Anthropic`, `Browser MCP Agent`, and `AI Agent`. That is a refusal under SKILL.md: do not fetch Artvee with any tool or identity, including a browser you drive, whatever status code a request would return.
- **Evidence:** title, artist, and date from pages the operator opens. These are an aggregator's records, not the holding museum's.
- **Inspection and rights:** find the same work in the holding museum's own record, inspect the museum's image, and take the rights class from that record. Without a museum record, the item is link only.

## Are.na (bridge)

- **Best for:** reading the curated channels that CARI and others link, with block descriptions that often name the designer and date.
- **Route:** public channel pages on `www.are.na`, such as `https://www.are.na/<owner>/<channel-slug>`, read with the fetch or browser tools the environment exposes, or channels the operator opens by hand. The API host `api.are.na` is a refusal (see Access below); no helper uses it.
- **Evidence:** block titles, descriptions, and images as the channel and block pages show them.
- **Inspection:** read the block image as the channel or block page shows it, or have the operator open the channel. Images come from a separate CloudFront host, whose robots.txt was empty on the check date.
- **Rights:** link only, unless the block names an original source whose own record gives a CC0 or public-domain class. Link to the original source when the block gives one; otherwise link the block.
- **Access:** on the check date, `api.are.na/robots.txt` ended with a group for all agents, `User-Agent: *`, `Disallow: /`, `Allow: /graphql`. That is a refusal under SKILL.md: do not query `api.are.na`. The `/graphql` allowance is not a documented public route, so do not use it either. `www.are.na/robots.txt` allows all agents (`User-agent: *`, `Allow: /`) and sends `Content-Signal: search=yes,ai-train=no,use=reference`, while disallowing named crawlers, including ClaudeBot, anthropic-ai, and Claude-Web. This is the training-crawler case in SKILL.md: record it with the retrieval results, and state it to the operator when you first present Are.na candidates, in whichever round that happens, and before relying on any of them. Claude-Web is a retired Anthropic agent name; the current Anthropic agents are ClaudeBot, Claude-User, and Claude-SearchBot ([support.claude.com article 8896518](https://support.claude.com/en/articles/8896518)).

## The Met Collection API (bridge)

- **Best for:** item-level public-domain status and inspectable high-resolution images, especially prints, posters, and drawings before about 1930.
- **Route:** keyless. Search with `https://collectionapi.metmuseum.org/public/collection/v1.1/search?q=<terms>&hasImages=true&offset=<n>&limit=<n>` (the older `/v1/search` was retired on 2026-10-01 and now returns 410). Read each object at `/public/collection/v1/objects/<objectID>`; some search results point to objects that return 404. Search does not filter by rights. Helper: [Met Collection search with rights](helpers.md#met-collection-search-with-rights).
- **Evidence:** `isPublicDomain`, `primaryImage` and `primaryImageSmall` (empty when not public domain), title, artist, date, medium, dimensions, and `objectURL`.
- **Inspection:** download `primaryImageSmall` for inspection and read it.
- **Rights:** `isPublicDomain: true` is class `public domain` under The Met's Open Access programme. Anything else is link only.
- **When refused or changed:** read the documentation at `https://metmuseum.github.io/` for endpoint changes.

## Rijksmuseum Search API (bridge)

- **Best for:** Dutch posters, prints, and applied design with item-level rights and IIIF images.
- **Route:** keyless search at `https://data.rijksmuseum.nl/search/collection?type=<type>&creator=<name>&creationDate=<195?>&title=<text>&imageAvailable=true` (Dutch or English terms; URL-encode values; `?` and `*` wildcards in `creationDate`; 100 results per page, next page in `next.id`). Search returns identifiers only; resolve each with `https://id.rijksmuseum.nl/<id>?_profile=edm-framed`. Helper: [Rijksmuseum search with rights and IIIF image](helpers.md#rijksmuseum-search-with-rights-and-iiif-image).
- **Evidence:** in the `edm-framed` record: `edmRights` (a rights URI), `isShownBy.id` (a IIIF image URL), `isShownAt.id` (the collection web page), and title, creator, date, and dimensions under `aggregatedCHO`.
- **Inspection:** the IIIF images come from a separate host, `iiif.micr.io`. On 2026-12-09 its robots.txt, after a Cloudflare-managed block, ended with `User-agent: *` and `Disallow: /`. That is a refusal: do not download IIIF images. For image purposes the item stays metadata only unless the operator opens it by hand. Recheck the host's robots.txt at use time, because these notes are dated. Cite the IIIF URL as a link only. The search and record hosts are unaffected: `data.rijksmuseum.nl/robots.txt` returned 404 and `id.rijksmuseum.nl/robots.txt` returned 400 on the check date.
- **Rights:** `edmRights` of `http://creativecommons.org/publicdomain/mark/1.0/` is class `public domain`, and a CC0 URI is class `CC0`. Anything else is link only.
- **When refused or changed:** read `https://data.rijksmuseum.nl/docs/search` and `https://data.rijksmuseum.nl/docs/http/` for current parameters and profiles.
