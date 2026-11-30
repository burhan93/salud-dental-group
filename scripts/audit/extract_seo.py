#!/usr/bin/env python3
"""Extract per-URL SEO signals from a directory of saved HTML pages.

Usage: python3 -I extract_seo.py <html_dir> <url_list.txt> <out.json> [--strip-host HOST]
The html files are named by path (index.html, about-us.html, services__x.html).
Produces a JSON list with one record per URL; used for both the WordPress
baseline and the Next.js clone so the two can be diffed field by field.
"""
import json, re, sys, hashlib
from bs4 import BeautifulSoup

PROD = "https://www.saluddentalgroupnm.com"


def fname(url):
    p = re.sub(r"^https?://[^/]+", "", url).strip("/").replace("/", "__")
    return (p or "index") + ".html"


def norm_url(u, host):
    if host and u.startswith(host):
        u = PROD + u[len(host):]
    if u.startswith("/") and not u.startswith("//"):
        u = PROD + u  # host-relative links resolve to the same production URL
    return u


def text_of(el):
    return re.sub(r"\s+", " ", el.get_text(" ", strip=True)).strip()


def extract(html, url, host=None):
    s = BeautifulSoup(html, "lxml")
    meta = lambda **kw: (s.find("meta", attrs=kw) or {}).get("content")
    rec = {"url": url}
    rec["title"] = s.title.get_text() if s.title else None
    rec["description"] = meta(name="description")
    can = s.find("link", rel="canonical")
    rec["canonical"] = norm_url(can["href"], host) if can else None
    rec["robots"] = meta(name="robots")
    rec["lang"] = (s.html or {}).get("lang")
    rec["og"] = {m["property"]: norm_url(m.get("content", ""), host) for m in s.find_all("meta", property=re.compile("^og:"))}
    rec["twitter_card"] = meta(name="twitter:card")
    rec["gsc_verification"] = meta(name="google-site-verification")
    schema = []
    for sc in s.find_all("script", type="application/ld+json"):
        try:
            d = json.loads(sc.string or "")
        except Exception as e:
            d = {"_parse_error": str(e)}
        txt = json.dumps(d, sort_keys=True)
        if host:
            txt = txt.replace(host, PROD)
        schema.append(json.loads(txt))
    rec["schema"] = schema
    rec["schema_types"] = sorted({t for blk in schema for t in _types(blk)})
    # main content region (exclude header/footer/widgets so content diffs are meaningful)
    main = s.find(id="main-content") or s.find("main") or s.body
    for bad in main.find_all(["script", "style", "noscript"]):
        bad.decompose()
    rec["headings"] = [[h.name, text_of(h)] for h in s.find_all(re.compile("^h[1-6]$"))]
    rec["main_headings"] = [[h.name, text_of(h)] for h in main.find_all(re.compile("^h[1-6]$"))]
    mtext = text_of(main)
    rec["main_text_words"] = len(mtext.split())
    rec["main_text_sha1"] = hashlib.sha1(mtext.encode()).hexdigest()
    links = []
    for a in s.find_all("a", href=True):
        h = norm_url(a["href"].strip(), host)
        links.append(h)
    rec["links"] = links
    rec["internal_links"] = sorted({l for l in links if l.startswith(PROD) or l.startswith("/")})
    imgs = []
    for i in s.find_all("img"):
        src = norm_url(i.get("src", ""), host)
        imgs.append({"src": src, "alt": i.get("alt")})
    rec["images"] = imgs
    rec["images_missing_alt"] = sum(1 for i in imgs if i["alt"] is None)
    rec["iframes"] = [norm_url(f.get("src", ""), host) for f in s.find_all("iframe")]
    rec["forms"] = len(s.find_all("form"))
    return rec


def _types(o):
    if isinstance(o, dict):
        t = o.get("@type")
        if isinstance(t, str):
            yield t
        elif isinstance(t, list):
            yield from t
        for v in o.values():
            yield from _types(v)
    elif isinstance(o, list):
        for v in o:
            yield from _types(v)


if __name__ == "__main__":
    d, lst, out = sys.argv[1:4]
    host = sys.argv[5] if len(sys.argv) > 5 and sys.argv[4] == "--strip-host" else None
    urls = [u.strip() for u in open(lst) if u.strip()]
    res = []
    for u in urls:
        try:
            html = open(f"{d}/{fname(u)}", encoding="utf-8", errors="replace").read()
        except FileNotFoundError:
            res.append({"url": u, "error": "missing"})
            continue
        res.append(extract(html, u, host))
    json.dump(res, open(out, "w"), indent=1, ensure_ascii=False)
    print(f"{len(res)} records -> {out}")
