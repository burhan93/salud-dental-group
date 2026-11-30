#!/usr/bin/env python3
"""Pixel comparison of two screenshot folders (same file names).

Usage: python3 -I visual_diff.py <orig_dir> <clone_dir> <out.csv> [--diffs <dir>]
Per screenshot: page heights, % of differing pixels over the common height
(channel sum > 48), first differing row, and a side-by-side PNG of the first
differing band when --diffs is given. Differences in dynamic third-party content
(Google Maps tiles, review widgets) appear here and are classified manually.
"""
import csv, os, sys
import numpy as np
from PIL import Image

Image.MAX_IMAGE_PIXELS = None
orig, clone, out = sys.argv[1:4]
diffs = sys.argv[5] if len(sys.argv) > 5 and sys.argv[4] == "--diffs" else None
if diffs:
    os.makedirs(diffs, exist_ok=True)
rows = []
for name in sorted(os.listdir(orig)):
    if not name.endswith(".png"):
        continue
    cp = os.path.join(clone, name)
    if not os.path.exists(cp):
        rows.append([name, "", "", "", "", "MISSING"])
        continue
    a = np.asarray(Image.open(os.path.join(orig, name)).convert("RGB")).astype(np.int16)
    b = np.asarray(Image.open(cp).convert("RGB")).astype(np.int16)
    h = min(a.shape[0], b.shape[0])
    w = min(a.shape[1], b.shape[1])
    d = np.abs(a[:h, :w] - b[:h, :w]).sum(axis=2) > 48
    pct = round(100.0 * d.mean(), 3)
    bad_rows = np.where(d.any(axis=1))[0]
    first = int(bad_rows[0]) if len(bad_rows) else ""
    status = "IDENTICAL" if pct == 0 and a.shape == b.shape else ("NEAR" if pct < 0.5 and abs(a.shape[0] - b.shape[0]) <= 2 else "DIFF")
    rows.append([name, a.shape[0], b.shape[0], pct, first, status])
    if diffs and first != "":
        y0 = max(0, first - 40)
        y1 = min(h, y0 + 700)
        c = Image.new("RGB", (w, (y1 - y0) * 2 + 8), (255, 0, 0))
        c.paste(Image.fromarray(a[y0:y1, :w].astype(np.uint8)), (0, 0))
        c.paste(Image.fromarray(b[y0:y1, :w].astype(np.uint8)), (0, y1 - y0 + 8))
        c.save(os.path.join(diffs, name))
with open(out, "w", newline="") as f:
    wr = csv.writer(f)
    wr.writerow(["screenshot", "orig_height", "clone_height", "diff_pixels_pct", "first_diff_row", "status"])
    wr.writerows(rows)
from collections import Counter
print(Counter(r[-1] for r in rows))
