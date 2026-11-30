#!/usr/bin/env python3
"""Issue-level accessibility comparison of two a11y.cjs outputs.

Usage: python3 -I compare_a11y.py <baseline.json> <candidate.json> <out.csv>
Per page and rule: a violation is "new" if the rule did not fail on the baseline
page or fails on more nodes. Also flags lost accessibility features: rules that
passed on the baseline but no longer pass, lang, skip links, toolbar, landmarks,
reduced-motion CSS and unlabelled inputs.
"""
import csv, json, sys

b = json.load(open(sys.argv[1]))["results"]
c = json.load(open(sys.argv[2]))["results"]
rows = []
new_total = 0
lost_total = 0
for page in sorted(b):
    bo, co = b[page], c.get(page)
    if not co or "error" in co or "error" in bo:
        rows.append([page, "UNTESTED", "", "", "", (co or {}).get("error", bo.get("error", "missing"))])
        continue
    bv = {v["id"]: v for v in bo["violations"]}
    cv = {v["id"]: v for v in co["violations"]}
    new = []
    for rid, v in cv.items():
        if rid not in bv:
            new.append(f"{rid}({v['impact']}):{v['nodes']} new")
        elif v["nodes"] > bv[rid]["nodes"]:
            new.append(f"{rid}({v['impact']}):{bv[rid]['nodes']}->{v['nodes']}")
    lost = [f"passing rule lost: {r}" for r in set(bo.get("passes", [])) - set(co.get("passes", [])) if r not in cv and r in bv]
    lost += [f"passing rule now fails: {r}" for r in set(bo.get("passes", [])) if r in cv and r not in bv]
    bf, cf = bo["facts"], co["facts"]
    for k in ("lang", "a11yToolbar", "reducedMotionCss"):
        if bf.get(k) and bf.get(k) != cf.get(k):
            lost.append(f"{k}: {bf.get(k)} -> {cf.get(k)}")
    if set(bf.get("skipLinks", [])) - set(cf.get("skipLinks", [])):
        lost.append("skip link lost")
    if sorted(bf.get("landmarks", [])) != sorted(cf.get("landmarks", [])) and len(cf.get("landmarks", [])) < len(bf.get("landmarks", [])):
        lost.append(f"landmarks {bf.get('landmarks')} -> {cf.get('landmarks')}")
    unl_b = sum(1 for i in bf.get("inputs", []) if not i["labelled"])
    unl_c = sum(1 for i in cf.get("inputs", []) if not i["labelled"])
    if unl_c > unl_b:
        lost.append(f"unlabelled inputs {unl_b}->{unl_c}")
    new_total += len(new)
    lost_total += len(lost)
    rows.append([page, sum(v["nodes"] for v in bv.values()), sum(v["nodes"] for v in cv.values()),
                 " | ".join(new), " | ".join(lost), "PASS" if not new and not lost else "REGRESSION"])
with open(sys.argv[3], "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(["page", "baseline_violation_nodes", "candidate_violation_nodes", "new_or_increased_violations", "lost_features", "result"])
    w.writerows(rows)
print(f"pages={len(rows)} new/increased violation entries={new_total} lost features={lost_total} "
      f"baseline nodes={sum(r[1] for r in rows if isinstance(r[1], int))} candidate nodes={sum(r[2] for r in rows if isinstance(r[2], int))}")
for r in rows:
    if r[-1] != "PASS":
        print(r[0], r[3][:200], r[4][:200], r[-1])
