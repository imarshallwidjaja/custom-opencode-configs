# Retrieval helpers

Checked 2026-12-09. Each snippet uses only the Python standard library and prints one candidate per line, ready to paste into the shortlist. They query published endpoints; they do not crawl, download in bulk, or bypass access controls. Run them with `python3 -I`. The access and rights rules in [SKILL.md](../SKILL.md#rights-and-access) apply to every snippet; check the source entry in [sources.md](sources.md) before running one.

Each snippet identifies as itself through its `UA` constant, a descriptive, non-browser client name; your runtime's own fetch and browser tools keep their own agent strings (see Access in [SKILL.md](../SKILL.md#rights-and-access)). Do not change `UA` to imitate a browser or to avoid a rule that names a client, and do not add a contact URL or address. Do not remove it either: Python's default `Python-urllib` User-Agent is refused by some Cloudflare-fronted hosts with a 1010 error and 403.

The rights column uses the classes from SKILL.md: `CC0` or `public domain` only when the item record says so, and `link only` for everything else, including a false or blank flag.

## Gurafiku tag query (Tumblr v1 API)

Prints post URL, caption, tags, rights class, and the largest listed variant URL for one tag. That URL fills the API's `max-width="1280"` slot but can name a smaller file, such as `_640`; check the downloaded file's real dimensions. Tags are listed in [sources.md](sources.md#gurafiku), along with the access case and when to state it to the operator.

```python
import html, re, sys, urllib.parse, urllib.request
import xml.etree.ElementTree as ET

UA = "design-precedents-helper/1.0"
tag, num = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 20
url = "https://gurafiku.tumblr.com/api/read?" + urllib.parse.urlencode({"num": num, "tagged": tag})
req = urllib.request.Request(url, headers={"User-Agent": UA})
posts = ET.fromstring(urllib.request.urlopen(req, timeout=30).read()).find("posts")
print(f"# tag={tag!r} total={posts.get('total')}")
for post in posts.findall("post"):
    caption = post.findtext("photo-caption") or ""
    caption = html.unescape(re.sub(r"<[^>]+>", " ", caption)).split()
    tags = ", ".join(t.text for t in post.findall("tag"))
    # Photosets nest their photo-url elements, so search the whole post.
    image = next((p.text for p in post.iter("photo-url") if p.get("max-width") == "1280"), "")
    print(f"{post.get('url')} | {' '.join(caption)} | {tags} | link only | {image}")
```

## Met Collection search with rights

Searches `/v1.1/search`, then reads each object record. The search filters do not include rights, so the snippet reads `isPublicDomain` from each record. Only public-domain objects get an image URL; the rest print their record link only. Search can return identifiers whose object record no longer exists (404); the snippet skips them. Any other HTTP error, such as 403, is treated as a refusal: the snippet prints the status, requests no further objects, and exits nonzero.

```python
import json, sys, urllib.error, urllib.parse, urllib.request

UA = "design-precedents-helper/1.0"
API = "https://collectionapi.metmuseum.org/public/collection"

def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    return json.loads(urllib.request.urlopen(req, timeout=30).read())

query, limit = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 10
found = get(f"{API}/v1.1/search?" + urllib.parse.urlencode({"q": query, "hasImages": "true", "limit": limit}))
print(f"# q={query!r} total={found['total']}")
for object_id in found["objectIDs"] or []:
    try:
        o = get(f"{API}/v1/objects/{object_id}")
    except urllib.error.HTTPError as error:
        if error.code != 404:
            sys.exit(f"# refused or failed at object {object_id}: HTTP {error.code}; stopping")
        print(f"# skipped object {object_id}: HTTP 404")
        continue
    public = o.get("isPublicDomain") is True
    rights = "public domain" if public else "link only"
    image = o.get("primaryImageSmall", "") if public else ""
    print(f"{o['objectURL']} | {o['title']} | {o['artistDisplayName'] or 'unknown'} | {o['objectDate']} | {rights} | {image}")
```

## Rijksmuseum search with rights and IIIF image

Searches the collection, then resolves each identifier in the `edm-framed` profile to read its rights statement and IIIF image. Pass search parameters as `name=value` arguments; the snippet URL-encodes the values, so multiword names work. Parameters such as `type`, `creator`, `creationDate`, and `title` accept Dutch or English terms.

```python
import json, sys, urllib.parse, urllib.request

UA = "design-precedents-helper/1.0"
RIGHTS = {
    "http://creativecommons.org/publicdomain/mark/1.0/": "public domain",
    "http://creativecommons.org/publicdomain/zero/1.0/": "CC0",
    "https://creativecommons.org/publicdomain/zero/1.0/": "CC0",
}

def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    return json.loads(urllib.request.urlopen(req, timeout=30).read())

def label(value):
    if isinstance(value, dict):
        return value.get("@value") or value.get("en") or value.get("nl") or next(iter(value.values()), "")
    if isinstance(value, list):
        english = [v for v in value if isinstance(v, dict) and v.get("@language") == "en"]
        return label((english or value)[0]) if value else ""
    return value or ""

# Example: python3 -I rijks.py "creator=Rembrandt van Rijn" "type=print" 5
*pairs, limit = sys.argv[1:] if sys.argv[-1].isdigit() else (*sys.argv[1:], "10")
params = dict(pair.split("=", 1) for pair in pairs) | {"imageAvailable": "true"}
page = get("https://data.rijksmuseum.nl/search/collection?" + urllib.parse.urlencode(params))
print(f"# {params} total={page['partOf']['totalItems']}")
for item in page["orderedItems"][:int(limit)]:
    record = get(item["id"] + "?_profile=edm-framed")
    cho = record["aggregatedCHO"]
    creator = label(cho.get("creator", [{}])[0].get("http://www.w3.org/2004/02/skos/core#prefLabel"))
    image = record.get("isShownBy", {}).get("id", "")
    rights = RIGHTS.get(record.get("edmRights", ""), "link only")
    print(f"{record['isShownAt']['id']} | {label(cho.get('title'))} | {creator} | {label(cho.get('created'))} | {rights} | {image}")
```

The printed IIIF URL is a link only. On 2026-12-09 the IIIF host, `iiif.micr.io`, refused all agents in its robots.txt, so do not download the image; recheck that host at use time. See [sources.md](sources.md#rijksmuseum-search-api-bridge).
