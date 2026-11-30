#!/usr/bin/env python3
"""Generate JSX components + menu data from the frozen WordPress snapshot.

Usage: python3 -I build_components.py <snapshot_dir> <repo_root>
Writes src/components/generated/{Header,Footer,A11yToolbar,AppointmentFormMarkup}.jsx
and src/data/menus.json. Generated files are committed; re-run only to re-sync
with the original markup (they are not edited by hand).
"""
import json, os, re, sys
from bs4 import BeautifulSoup
sys.path.insert(0, os.path.dirname(__file__))
from html2jsx import conv  # noqa: E402

HOST = "https://www.saluddentalgroupnm.com"
snap, repo = sys.argv[1], sys.argv[2]
out_dir = os.path.join(repo, "src/components/generated")
os.makedirs(out_dir, exist_ok=True)
os.makedirs(os.path.join(repo, "src/data"), exist_ok=True)

CURRENT = re.compile(r"^(current-menu-item|current_page_item|current-menu-ancestor|current-menu-parent|current_page_parent|current_page_ancestor|page_item|page-item-\d+)$")


def strip_host(s):
    return s.replace(HOST + "/", "/")


def menu_items(ul):
    items = []
    for li in ul.find_all("li", recursive=False):
        a = li.find("a", recursive=False)
        base = [c for c in li.get("class", []) if not CURRENT.match(c)]
        sub = li.find("ul", recursive=False)
        m = re.search(r"menu-item-(\d+)$", " ".join(base))
        items.append({
            "id": li.get("id"),
            "classes": base,
            "href": strip_host(a.get("href", "")),
            "rel": a.get("rel")[0] if a.get("rel") else None,
            "label": a.get_text(),
            "children": menu_items(sub) if sub else [],
        })
    return items


def jsx_of(el, ind):
    return "".join(conv(c, ind) for c in [el])


def slot(soup, el, name):
    marker = soup.new_tag("jsxslot")
    marker["data-slot"] = name
    el.replace_with(marker)


NAV_LABELS = {"menu_main_menu": "Main menu", "menu_footer_menu": "About Salud Dental menu", "menu_footer_menu_services": "Dental services menu"}


def label_navs(jsx):
    # Phase C: unique accessible names for each navigation landmark (axe "landmark-unique")
    for slot_name, label in NAV_LABELS.items():
        jsx = jsx.replace('<nav className="et-menu-nav">\n' + " " * 0, '<nav className="et-menu-nav">\n', 0)
        jsx = re.sub(r'<nav className="et-menu-nav">(\s*)\{slots\.' + slot_name + r'\}',
                     '<nav className="et-menu-nav" aria-label="' + label + r'">\1{slots.' + slot_name + '}', jsx)
    return jsx


EXTRA_TOOLS = [
    # Phase C: two tools required by the brief, same markup/classes as the existing ones
    ("reduced-motion", "Reduce Motion", "M224 32C100 32 0 132 0 256s100 224 224 224 224-100 224-224S348 32 224 32zm0 400c-97 0-176-79-176-176S127 80 224 80s176 79 176 176-79 176-176 176zm-48-264h32v176h-32zm64 0h32v176h-32z"),
    ("text-spacing", "Text Spacing", "M32 96h384v32H32zm0 96h384v32H32zm0 96h384v32H32zm0 96h256v32H32z"),
]


def add_toolbar_tools(soup, toolbar):
    items = toolbar.select("ul.pojo-a11y-tools > li.pojo-a11y-toolbar-item")
    template = next(li for li in items if li.select_one("[data-action=links-underline]"))
    reset = next(li for li in items if li.select_one("[data-action=reset]"))
    import copy
    for action, title, path in EXTRA_TOOLS:
        li = copy.copy(template)
        a = li.select_one("a")
        a["class"] = ["pojo-a11y-toolbar-link", f"pojo-a11y-btn-{action}"]
        a["data-action"] = action
        a["data-action-group"] = "toggle"
        li.select_one("svg title").string = title
        li.select_one("svg path")["d"] = path
        li.select_one(".pojo-a11y-toolbar-text").string = title
        reset.insert_before(li)
        reset.insert_before("\n")


def finalize(jsx):
    # <jsxslot data-slot="X"></jsxslot>  ->  {slots.X}
    jsx = re.sub(r'<jsxslot data-slot="([A-Za-z0-9_]+)"></jsxslot>', r"{slots.\1}", jsx)
    return label_navs(strip_host(jsx))


def header_template(html):
    m = re.search(r"et-divi-dynamic-tb-(\d+)-", html)
    return m.group(1) if m else "307"


def build_header_variants(banner):
    """One component per Divi Theme Builder header template used by any page."""
    reps = {}
    for f in sorted(os.listdir(os.path.join(snap, "html"))):
        html = open(os.path.join(snap, "html", f), encoding="utf-8").read()
        tb = header_template(html)
        reps.setdefault(tb, f)
        key = f[:-5]
        jp = os.path.join(repo, "content/pages", key + ".json")
        if os.path.exists(jp):
            d = json.load(open(jp))
            d["headerTb"] = tb
            json.dump(d, open(jp, "w"), ensure_ascii=False, indent=0)
    for tb, f in reps.items():
        soup = BeautifulSoup(open(os.path.join(snap, "html", f), encoding="utf-8").read(), "html5lib")
        header = soup.select_one("header.et-l--header")
        ul = header.select_one("ul.et-menu")
        slot(soup, ul, ul["id"].replace("-", "_"))
        jsx = finalize(jsx_of(header, 2))
        open(os.path.join(out_dir, f"HeaderMarkup{tb}.jsx"), "w").write(
            banner + f"export default function HeaderMarkup{tb}({{ slots }}) {{\n  return (\n" + jsx + "  );\n}\n")
    return sorted(reps)


def main():
    soup = BeautifulSoup(open(os.path.join(snap, "html/index.html"), encoding="utf-8").read(), "html5lib")
    header = soup.select_one("header.et-l--header")
    footer = soup.select_one("footer.et-l--footer")
    menus = {}
    for el in header.select("ul.et-menu") + footer.select("ul.et-menu"):
        mid = el["id"]
        menus[mid] = menu_items(el)
        slot(soup, el, mid.replace("-", "_"))
    # Phase C: the copyright line becomes a slot (disclaimer, qualified copyright, credit, policy links)
    copy_inner = footer.select_one(".et_pb_text_3_tb_footer .et_pb_text_inner")
    copy_inner.clear()
    copy_inner.append(soup.new_tag("jsxslot", attrs={"data-slot": "compliance"}))
    form = footer.select_one("div.wpcf7")
    form_html = str(form)
    slot(soup, form, "appointmentForm")
    # nav toolbar + skip link
    toolbar = soup.find(id="pojo-a11y-toolbar")
    for a in toolbar.find_all("a", href="javascript:void(0);"):
        a["href"] = "#"  # React blocks javascript: URLs; behaviour kept by preventDefault in JS
    skip = soup.find(id="pojo-a11y-skip-content")
    add_toolbar_tools(soup, toolbar)

    footer_jsx = finalize(jsx_of(footer, 2))
    toolbar_jsx = finalize(jsx_of(toolbar, 2))
    # Phase C: positive tabindex removed from the skip link (WCAG 2.4.3 / axe "tabindex")
    del skip["tabindex"]
    skip_jsx = finalize(jsx_of(skip, 2))

    banner = "// GENERATED by scripts/migrate/build_components.py from the frozen WordPress markup.\n// Do not edit by hand; edit the generator or wrap the component instead.\n"
    variants = build_header_variants(banner)
    imports = "".join(f"import HeaderMarkup{tb} from './HeaderMarkup{tb}';\n" for tb in variants)
    table = ", ".join(f"'{tb}': HeaderMarkup{tb}" for tb in variants)
    open(os.path.join(out_dir, "headers.js"), "w").write(banner + imports + f"\nconst HEADERS = {{ {table} }};\nexport default HEADERS;\n")
    open(os.path.join(out_dir, "FooterMarkup.jsx"), "w").write(
        banner + "export default function FooterMarkup({ slots }) {\n  return (\n" + footer_jsx + "  );\n}\n")
    open(os.path.join(out_dir, "A11yToolbarMarkup.jsx"), "w").write(
        banner + "export default function A11yToolbarMarkup() {\n  return (\n" + toolbar_jsx + "  );\n}\n\n"
        "export function SkipLinkMarkup() {\n  return (\n" + skip_jsx + "  );\n}\n")

    # Appointment form (CF7 #3206): parameterise instance number, action path and duplicate-id behaviour
    fsoup = BeautifulSoup(form_html, "html5lib")
    # Owner request: remove the SMS text-message consent checkbox and its text
    sms = fsoup.select_one('[data-name="consent"]')
    if sms:
        sms.find_parent("p").decompose()
    fjsx = "".join(conv(c, 2) for c in fsoup.body.children)
    fjsx = strip_host(fjsx)
    fjsx = fjsx.replace('id="wpcf7-f3206-o1"', "id={`wpcf7-f3206-o${instance}`}")
    fjsx = fjsx.replace('action="/#wpcf7-f3206-o1"', "action={`${path}#wpcf7-f3206-o${instance}`}")
    fjsx = fjsx.replace('defaultValue="wpcf7-f3206-o1"', "defaultValue={`wpcf7-f3206-o${instance}`}")
    for fid in ("name", "emailadd", "phonenumber", "aptdate", "apttime", "location", "reason", "hearabout", "comments"):
        fjsx = fjsx.replace(f'id="{fid}"', f'id={{omitIds.includes("{fid}") ? undefined : "{fid}"}}')
    # Owner request: required privacy consent rendered just above the submit row
    fjsx = re.sub(r'(\n\s*)<div className="kbs-submit-row">', r'\1{consent}\1<div className="kbs-submit-row">', fjsx, count=1)
    open(os.path.join(out_dir, "AppointmentFormMarkup.jsx"), "w").write(
        banner + "export default function AppointmentFormMarkup({ instance = 1, path = '/', omitIds = [], consent = null }) {\n  return (\n" + fjsx + "  );\n}\n")
    json.dump(menus, open(os.path.join(repo, "src/data/menus.json"), "w"), indent=1, ensure_ascii=False)
    print("menus:", {k: len(v) for k, v in menus.items()})


if __name__ == "__main__":
    main()
