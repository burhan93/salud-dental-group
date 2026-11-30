#!/usr/bin/env python3
"""Issue-level W3C comparison (per page, per normalised message).

Usage: python3 -I compare_w3c.py <baseline.json> <candidate.json> <out.csv>
A candidate error is "new" when the same normalised message occurs more often on
that page than in the baseline. Prints totals and every new error type.
"""
import collections, csv, json, re, sys

base = json.load(open(sys.argv[1]))["pages"]
cand = json.load(open(sys.argv[2]))["pages"]
sig = lambda e: re.sub(r"\d+", "#", e["message"])
rows = []
new_total = 0
fixed_total = 0
new_types = collections.Counter()
for page in sorted(cand):
    b = collections.Counter(sig(e) for e in base.get(page, {}).get("errors", []))
    c = collections.Counter(sig(e) for e in cand[page]["errors"])
    new = c - b
    fixed = b - c
    new_total += sum(new.values())
    fixed_total += sum(fixed.values())
    new_types.update(new)
    rows.append([page, sum(b.values()), sum(c.values()), sum(new.values()), sum(fixed.values()),
                 " || ".join(f"{v}x {k[:120]}" for k, v in new.items())])
with open(sys.argv[3], "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(["page", "baseline_errors", "candidate_errors", "new_errors", "removed_errors", "new_error_types"])
    w.writerows(rows)
print(f"pages={len(cand)} baseline={sum(r[1] for r in rows)} candidate={sum(r[2] for r in rows)} "
      f"new={new_total} removed={fixed_total} pages_zero_errors={sum(1 for r in rows if r[2] == 0)}")
for k, v in new_types.most_common():
    print("NEW", v, k[:160])
