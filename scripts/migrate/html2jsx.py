#!/usr/bin/env python3
"""Convert an HTML fragment to a JSX expression, preserving every text node.

Whitespace-only text nodes become {" "} (HTML collapses them to one space in
normal flow, so the rendering is identical); other text becomes a JS string
literal so entities, braces and spacing are reproduced exactly.
Usage: python3 -I html2jsx.py <in.html> > out.jsx-fragment
"""
import json, re, sys
from bs4 import BeautifulSoup, NavigableString, Comment, Tag

ATTR = {
    "class": "className", "for": "htmlFor", "tabindex": "tabIndex", "accesskey": "accessKey",
    "srcset": "srcSet", "fetchpriority": "fetchPriority", "maxlength": "maxLength",
    "minlength": "minLength", "readonly": "readOnly", "colspan": "colSpan", "rowspan": "rowSpan",
    "allowfullscreen": "allowFullScreen", "frameborder": "frameBorder", "referrerpolicy": "referrerPolicy",
    "crossorigin": "crossOrigin", "autocomplete": "autoComplete", "novalidate": "noValidate",
    "enctype": "encType", "viewbox": "viewBox", "xlink:href": "xlinkHref", "xmlns:xlink": "xmlnsXlink",
    "fill-rule": "fillRule", "clip-rule": "clipRule", "stroke-width": "strokeWidth",
    "stroke-linecap": "strokeLinecap", "stroke-linejoin": "strokeLinejoin", "stroke-miterlimit": "strokeMiterlimit",
    "fill-opacity": "fillOpacity", "stop-color": "stopColor", "clip-path": "clipPath",
    "http-equiv": "httpEquiv", "datetime": "dateTime", "usemap": "useMap", "itemprop": "itemProp",
    "contenteditable": "contentEditable", "spellcheck": "spellCheck", "playsinline": "playsInline",
    "autoplay": "autoPlay", "inputmode": "inputMode", "enterkeyhint": "enterKeyHint",
    "value": "defaultValue", "checked": "defaultChecked",
}
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"}
BOOL = {"allowfullscreen", "novalidate", "readonly", "disabled", "required", "multiple", "hidden", "autoplay", "muted", "playsinline", "checked", "selected", "defer", "async"}


def style_obj(s):
    out = {}
    for decl in s.split(";"):
        if ":" not in decl:
            continue
        k, v = decl.split(":", 1)
        k = k.strip()
        if not k:
            continue
        if not k.startswith("--"):
            k = re.sub(r"-([a-z])", lambda m: m.group(1).upper(), k)
            if k.startswith("Ms"):
                k = "ms" + k[2:]
        out[k] = v.strip()
    return "{" + json.dumps(out, ensure_ascii=False) + "}"


def attrs(tag):
    parts = []
    for k, v in tag.attrs.items():
        if isinstance(v, list):
            v = " ".join(v)
        name = ATTR.get(k, k)
        if tag.name in ("option",) and k == "value":
            name = "value"
        if k == "selected":
            continue  # handled by select defaultValue (none used in snapshot)
        if k == "style":
            parts.append(f"style={style_obj(v)}")
        elif k in BOOL and v in ("", k):
            parts.append(name)
        else:
            parts.append(f"{name}={json.dumps(v, ensure_ascii=False)}")
    return (" " + " ".join(parts)) if parts else ""


def conv(node, ind=0):
    pad = "  " * ind
    if isinstance(node, Comment):
        return ""
    if isinstance(node, NavigableString):
        t = str(node)
        if not t.strip():
            return pad + '{" "}\n'
        return pad + "{" + json.dumps(t, ensure_ascii=False) + "}\n"
    if not isinstance(node, Tag):
        return ""
    a = attrs(node)
    if node.name in VOID:
        return f"{pad}<{node.name}{a} />\n"
    kids = "".join(conv(c, ind + 1) for c in node.children)
    if not kids:
        return f"{pad}<{node.name}{a}></{node.name}>\n"
    return f"{pad}<{node.name}{a}>\n{kids}{pad}</{node.name}>\n"


if __name__ == "__main__":
    html = open(sys.argv[1], encoding="utf-8").read()
    soup = BeautifulSoup(html, "html5lib")
    root = soup.body
    out = "".join(conv(c) for c in root.children)
    sys.stdout.write(out)
