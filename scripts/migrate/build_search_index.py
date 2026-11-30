#!/usr/bin/env python3
"""Add WordPress-equivalent searchable text to content/search-index.json.

WordPress searches post_title/post_excerpt/post_content. For pages built with the
Divi theme-builder body template, post_content is what the "post content" module
renders; the template around it (sidebar menus, the form) is not searchable.
Contact Form 7 forms are a shortcode in post_content, so their markup is excluded.
Usage: python3 -I build_search_index.py <repo_root>
"""
import glob, json, os, sys
from bs4 import BeautifulSoup

repo = sys.argv[1]
idx_path = os.path.join(repo, "content/search-index.json")
idx = json.load(open(idx_path))
texts = {}
for f in glob.glob(os.path.join(repo, "content/pages/*.json")):
    d = json.load(open(f))
    s = BeautifulSoup(d["html"], "html5lib")
    region = s.select_one(".et_pb_post_content, .et_pb_fullwidth_post_content") or s.body
    # menus, sidebars and widgets are stored as shortcodes (no text) in post_content
    for form in region.select(".wpcf7, .et_pb_menu, .et_pb_sidebar, .et_pb_widget, nav"):
        form.decompose()
    texts[str(d["pageId"])] = str(region)
idx["text"] = texts
json.dump(idx, open(idx_path, "w"))
print(len(texts), "pages indexed")
