#!/usr/bin/env python3
"""One-time migration extractor: WordPress/Divi HTML snapshot -> Next.js content data.

Usage:
  python3 -I extract_pages.py <snapshot_dir> <repo_root>

<snapshot_dir> must contain html/*.html (one file per URL, named like
extract_seo.py expects) and raw/urls_all.txt.

For every page it writes:
  content/pages/<key>.json   head metadata, JSON-LD, body classes, main HTML
  public/assets/css/p/<key>.css  every stylesheet of the page, concatenated in
                             the original cascade order (links + inline styles),
                             with url() references rewritten to local copies.
and it downloads every referenced asset:
  /wp-content/uploads/**  -> public/wp-content/uploads/** (same public URLs)
  theme/plugin/font files -> public/assets/vendor/**
WordPress runtime scripts are not copied; behaviour is re-implemented in
src/scripts/*.js with native JavaScript.
"""
import hashlib, time, json, os, re, sys, urllib.parse, urllib.request
from bs4 import BeautifulSoup, Comment

HOST = "https://www.saluddentalgroupnm.com"
UA = ("Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) "
      "Chrome/130.0 Safari/537.36")
snap, repo = sys.argv[1], sys.argv[2]
CACHE = os.path.join(snap, "fetch-cache")
os.makedirs(CACHE, exist_ok=True)


def fetch(url):
    key = hashlib.sha1(url.encode()).hexdigest()
    p = os.path.join(CACHE, key)
    if os.path.exists(p):
        return open(p, "rb").read()
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=60) as r:
        data = r.read()
    open(p, "wb").write(data)
    return data


def local_asset(url):
    """Map an absolute asset URL to (public path, url path served by Next)."""
    u = urllib.parse.urlsplit(url)
    path = urllib.parse.unquote(u.path)
    if u.netloc.endswith("saluddentalgroupnm.com"):
        if path.startswith("/wp-content/uploads/"):
            return path  # keep original public URL
        return "/assets/vendor" + re.sub(r"^/wp-content", "", path)
    if u.netloc == "fonts.gstatic.com":
        return "/assets/fonts" + path
    if u.netloc == "cdnjs.cloudflare.com":
        return "/assets/vendor/cdnjs" + path.replace("/ajax/libs", "")
    return None


downloaded = {}
MISSING_CSS = []


def save_asset(url):
    if url in downloaded:
        return downloaded[url]
    lp = local_asset(url)
    if lp is None:
        downloaded[url] = None
        return None
    dest = os.path.join(repo, "public", lp.lstrip("/"))
    if not os.path.exists(dest):
        try:
            data = fetch(url)
        except Exception as e:  # recorded later as a blocker
            print("ASSET FAIL", url, e)
            downloaded[url] = None
            return None
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        open(dest, "wb").write(data)
    downloaded[url] = lp
    return lp


def rewrite_css(css, base):
    def rep(m):
        raw = m.group(2).strip()
        if raw.startswith("data:") or raw.startswith("#"):
            return m.group(0)
        absu = urllib.parse.urljoin(base, raw.replace("\\/", "/"))
        frag = ""
        if "#" in absu:
            absu, frag = absu.split("#", 1)
            frag = "#" + frag
        lp = save_asset(absu)
        if lp is None:
            return m.group(0)
        return f"url({m.group(1)}{lp}{frag}{m.group(1)})"
    css = re.sub(r"url\(\s*(['\"]?)([^'\")]+)\1\s*\)", rep, css)
    # @import is not used by these stylesheets; fail loudly if it ever appears
    if "@import" in css:
        print("WARNING @import in", base)
    return css


def css_text(url):
    if url.startswith("//"):
        url = "https:" + url
    try:
        data = fetch(url).decode("utf-8", "replace")
    except Exception as e:
        # The original site also fails to serve this file (browsers get the
        # same error), so the page renders without it. Recorded in BLOCKERS.
        print("CSS FAIL", url, e)
        MISSING_CSS.append(url)
        return ""
    if "fonts.googleapis.com" in url:
        # Self-host the identical font files; @font-face rules unchanged otherwise.
        return rewrite_css(data, url)
    return rewrite_css(data, url)


def key_for(url):
    p = re.sub(r"^https?://[^/]+", "", url).strip("/").replace("/", "__")
    return p or "index"


def collect_css(soup, html):
    parts = []
    late = re.search(r'var file\s*=\s*\["([^"]+)"\]', html)
    late_url = late.group(1).replace("\\/", "/") if late else None
    for el in soup.find_all(["link", "style"]):
        if el.name == "link":
            rel = " ".join(el.get("rel", []))
            if "stylesheet" in rel or (rel == "preload" and el.get("as") == "style"):
                href = el["href"].replace("&#038;", "&")
                parts.append(("link", href, css_text(href)))
        else:
            parts.append(("inline", el.get("id") or "", rewrite_css(el.string or "", HOST + "/")))
            if el.get("id") == "divi-style-parent-inline-inline-css" and late_url:
                parts.append(("link", late_url, css_text(late_url)))
    return parts


def strip_host(s):
    return s.replace(HOST + "/", "/").replace(HOST, "/").replace(HOST.replace("/", "\\/") + "\\/", "\\/")


URL_ATTRS = ("href", "src", "srcset", "action", "data-src", "data-link", "data-href", "poster", "style")


def relativize_attrs(root):
    """Make same-site URLs host-relative in URL-bearing attributes only.
    Visible text (e.g. a URL written out in the Privacy Policy) is left untouched."""
    for el in root.find_all(True):
        for a in URL_ATTRS:
            v = el.get(a)
            if isinstance(v, str) and HOST in v:
                el[a] = strip_host(v)


def clean_main(main):
    for c in main.find_all(string=lambda t: isinstance(t, Comment)):
        c.extract()
    scripts = []
    for sc in main.find_all("script"):
        t = sc.get("type", "")
        if t == "application/ld+json":
            scripts.append(sc.string or "")
        sc.decompose()
    for st in main.find_all("style"):
        st.decompose()  # already captured in page CSS, in order
    for el in main.find_all(src=True):
        if el["src"].startswith(HOST):
            save_asset(el["src"])
    for el in main.find_all(attrs={"data-src": True}):
        save_asset(el["data-src"]) if el["data-src"].startswith(HOST) else None
    for el in main.find_all(srcset=True):
        for part in el["srcset"].split(","):
            u = part.strip().split(" ")[0]
            if u.startswith(HOST):
                save_asset(u)
    for el in main.find_all(style=True):
        for u in re.findall(r"url\(['\"]?([^'\")]+)", el["style"]):
            if u.startswith(HOST):
                save_asset(u)
    for a in main.find_all("a", href=True):
        h = a["href"]
        if h.startswith(HOST + "/wp-content/uploads/"):
            save_asset(h)  # downloadable files (PDFs etc.)
    return scripts


def main_run():
    urls = [u.strip() for u in open(os.path.join(snap, "raw/urls_all.txt")) if u.strip()]
    api = {p["link"]: p for p in json.load(open(os.path.join(snap, "raw/api_pages.json")))}
    os.makedirs(os.path.join(repo, "content/pages"), exist_ok=True)
    os.makedirs(os.path.join(repo, "public/assets/css/p"), exist_ok=True)
    manifest = []
    for url in urls:
        k = key_for(url)
        # Divi regenerates /wp-content/et-cache/* on render; if the snapshot's
        # cache files were purged, re-snapshot the page and fetch again.
        for attempt in range(4):
            html = open(os.path.join(snap, "html", k + ".html"), encoding="utf-8").read()
            soup = BeautifulSoup(html, "html5lib")
            before = len(MISSING_CSS)
            parts = collect_css(soup, html)
            if len(MISSING_CSS) == before:
                break
            if attempt < 3:
                del MISSING_CSS[before:]
                req = urllib.request.Request(url, headers={"User-Agent": UA})
                with urllib.request.urlopen(req, timeout=60) as r:
                    open(os.path.join(snap, "html", k + ".html"), "wb").write(r.read())
                time.sleep(4)  # Divi writes the "late" cache file after the response
        css = "\n".join(f"/* {kind}: {strip_host(ref)} */\n{txt}" for kind, ref, txt in parts)
        open(os.path.join(repo, "public/assets/css/p", k + ".css"), "w").write(css)
        # ---- head metadata ----
        head = soup.head
        meta = []
        for m in head.find_all("meta"):
            a = dict(m.attrs)
            if a.get("name") in ("generator", "viewport") or "charset" in a or a.get("http-equiv"):
                continue
            meta.append(a)
        links = []
        for l in head.find_all("link"):
            rel = " ".join(l.get("rel", []))
            if rel in ("canonical", "icon", "apple-touch-icon"):
                links.append({"rel": rel, "href": l["href"], **({"sizes": l["sizes"]} if l.get("sizes") else {})})
        jsonld = [sc.string or "" for sc in head.find_all("script", type="application/ld+json")]
        body = soup.body
        main = soup.find(id="main-content")
        jsonld_main = clean_main(main)
        # Header/footer are rendered by JSX components; record their icons/assets too
        for sel in ("header.et-l--header", "footer.et-l--footer"):
            part = soup.select_one(sel)
            if part:
                clean_main(part)
        relativize_attrs(main)
        inner = main.decode_contents()
        p = api.get(url, {})
        rec = {
            "url": url,
            "path": re.sub(r"^https?://[^/]+", "", url),
            "key": k,
            "pageId": p.get("id"),
            "title": soup.title.get_text() if soup.title else "",
            "meta": meta,
            "links": links,
            "jsonld": jsonld,
            "jsonldInMain": jsonld_main,
            "htmlClass": "",
            "bodyClass": " ".join(body.get("class", [])),
            "datePublished": p.get("date"),
            "dateModified": p.get("modified"),
            "linkOptions": json.loads(m.group(1)) if (m := re.search(r"var et_link_options_data = (\[.*?\]);", html)) else [],
            "html": inner,
        }
        json.dump(rec, open(os.path.join(repo, "content/pages", k + ".json"), "w"), ensure_ascii=False, indent=0)
        manifest.append({"key": k, "path": rec["path"]})
        print("ok", k, len(css) // 1024, "KB css", len(inner) // 1024, "KB html")
    json.dump(manifest, open(os.path.join(repo, "content/manifest.json"), "w"), indent=1)
    json.dump(MISSING_CSS, open(os.path.join(snap, "missing-css.json"), "w"), indent=1)
    json.dump({k: v for k, v in downloaded.items()}, open(os.path.join(snap, "asset-map.json"), "w"), indent=1)


if __name__ == "__main__":
    main_run()
