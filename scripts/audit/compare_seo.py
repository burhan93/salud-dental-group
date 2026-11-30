#!/usr/bin/env python3
"""Field-by-field SEO comparison of two extract_seo.py outputs.

Usage: python3 -I compare_seo.py <orig.json> <clone.json> <out.csv>
Compares title, description, canonical, robots, lang, Open Graph, twitter card,
GSC verification, all headings (order + text), main-content text hash/word count,
internal links (set), image src+alt (ordered list), JSON-LD (parsed, exact),
iframes and form count. Any difference is listed per URL.
"""
import csv, json, sys

orig = {r["url"]: r for r in json.load(open(sys.argv[1]))}
clone = {r["url"]: r for r in json.load(open(sys.argv[2]))}
FIELDS = ["title", "description", "canonical", "robots", "lang", "og", "twitter_card", "gsc_verification",
          "headings", "main_text_sha1", "main_text_words", "internal_links", "images", "schema", "iframes", "forms"]


GTM_NOSCRIPT = "https://www.googletagmanager.com/ns.html?id=GTM-NVLNWGR"
BARE = "https://www.saluddentalgroupnm.com"


def norm_links(links):
    # "https://host" and "https://host/" are the same URL (root)
    return sorted({BARE + "/" if l == BARE else l for l in links})


def norm_iframes(frames):
    # The GTM <noscript> iframe is emitted only by production builds (preview safeguard);
    # verified separately on a production build.
    return [f for f in frames if f != GTM_NOSCRIPT]


def norm_schema(blocks):
    return sorted(json.dumps(b, sort_keys=True) for b in blocks)


rows = []
total_diff = 0
for url, o in orig.items():
    c = clone.get(url)
    if not c or c.get("error"):
        rows.append([url, "MISSING", "", ""])
        total_diff += 1
        continue
    diffs = []
    for f in FIELDS:
        a, b = o.get(f), c.get(f)
        if f == "schema":
            a, b = norm_schema(a), norm_schema(b)
        if f == "internal_links":
            a, b = norm_links(a), norm_links(b)
        if f == "iframes":
            a, b = norm_iframes(a), norm_iframes(b)
        if a != b:
            diffs.append(f)
    total_diff += bool(diffs)
    detail = ""
    if diffs:
        f = diffs[0]
        detail = f"{f}: orig={json.dumps(o.get(f))[:160]} clone={json.dumps(c.get(f))[:160]}"
    rows.append([url, "MATCH" if not diffs else "DIFF", "|".join(diffs), detail])
with open(sys.argv[3], "w", newline="") as fh:
    w = csv.writer(fh)
    w.writerow(["url", "result", "fields_different", "first_difference"])
    w.writerows(rows)
print(f"{len(orig)} URLs, {len(orig) - total_diff} identical, {total_diff} with differences")
for r in rows:
    if r[1] != "MATCH":
        print(r[0], r[2], r[3][:300])
