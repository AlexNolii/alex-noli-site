#!/usr/bin/env python3
"""Static checks run in CI on every change (standard library only).

Covers: internal links and anchors, images, page metadata (SEO / sharing), security rules
that keep the Content-Security-Policy strict, EN/FR parity, generated XML, privacy of image files.
Exit code 1 lists every problem found.
"""
from __future__ import annotations

import json
import re
import sys
import xml.dom.minidom
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlparse

ROOT = Path(__file__).resolve().parents[1]
CONFIG = json.loads((ROOT / "site.config.json").read_text(encoding="utf-8"))
SITE = CONFIG["site_url"].rstrip("/")
BASE_PATH = (urlparse(SITE).path.rstrip("/") or "") + "/"
PAGES = ["index.html", "privacy.html", "404.html", *sorted(str(p.relative_to(ROOT)) for p in (ROOT / "blog").glob("*.html"))]
BILINGUAL = [p for p in PAGES if p not in ("privacy.html", "404.html")]
problems: list[str] = []


def problem(msg: str) -> None:
    problems.append(msg)


class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.ids, self.links, self.imgs, self.metas, self.rels = set(), [], [], {}, {}
        self.scripts, self.inline_styles, self.style_attrs, self.handlers = [], 0, 0, []
        self.head_order: list[str] = []
        self.in_head = False
        self.title, self._in_title, self._script_type, self._script_buf = "", False, None, []
        self.en = self.fr = 0

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if "id" in a:
            self.ids.add(a["id"])
        if tag == "head":
            self.in_head = True
        if self.in_head:
            self.head_order.append(tag if tag != "meta" else "meta:" + (a.get("http-equiv") or a.get("name") or a.get("property") or a.get("charset") and "charset" or ""))
        if tag in ("a", "link") and a.get("href"):
            self.links.append((tag, a["href"], a.get("rel") or "", a.get("target")))
            if tag == "link" and a.get("rel"):
                self.rels.setdefault(a["rel"], []).append(a["href"])
        if tag in ("img", "script", "source") and a.get("src"):
            self.links.append((tag, a["src"], "", None))
        if tag == "img":
            self.imgs.append(a)
        if tag == "meta":
            key = a.get("name") or a.get("property") or a.get("http-equiv")
            if key:
                self.metas[key] = a.get("content") or ""
        if tag == "title":
            self._in_title = True
        if tag == "script":
            self._script_type, self._script_buf = (a.get("type") or "text/javascript", [])
            if not a.get("src"):
                self.scripts.append(self._script_type)
        if tag == "style":
            self.inline_styles += 1
        if "style" in a:
            self.style_attrs += 1
        self.handlers += [k for k in a if k.startswith("on")]
        if "data-en" in a:
            self.en += 1
        if "data-fr" in a:
            self.fr += 1

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)

    def handle_endtag(self, tag):
        if tag == "head":
            self.in_head = False
        if tag == "title":
            self._in_title = False
        if tag == "script" and self._script_type == "application/ld+json":
            try:
                json.loads("".join(self._script_buf))
            except ValueError as err:
                problem(f"invalid JSON-LD ({err})")
            self._script_type = None

    def handle_data(self, data):
        if self._in_title:
            self.title += data
        if self._script_type:
            self._script_buf.append(data)


def local_target(page: str, url: str) -> Path | None:
    """Repository file a site-relative or BASE_PATH-absolute URL points to."""
    u = urlparse(url)
    if u.scheme or url.startswith("//"):
        return None
    path = unquote(u.path)
    if path.startswith("/"):
        if not path.startswith(BASE_PATH):
            problem(f"{page}: absolute link outside the site path: {url}")
            return None
        target = ROOT / path[len(BASE_PATH):]
    elif path:
        target = (ROOT / page).parent / path
    else:
        target = ROOT / page
    if path.endswith("/") or target.is_dir():
        target = target / "index.html"
    return target.resolve()


parsed: dict[str, Page] = {}
for rel in PAGES:
    p = Page()
    p.feed((ROOT / rel).read_text(encoding="utf-8"))
    parsed[rel] = p

for rel, p in parsed.items():
    is404 = rel == "404.html"
    # links, anchors, external link hygiene
    for tag, href, relattr, target in p.links:
        if href.startswith(("mailto:", "tel:")):
            continue
        if href.startswith("http://"):
            problem(f"{rel}: insecure http:// URL {href}")
        if href.startswith("https://") or href.startswith("//"):
            if target == "_blank" and "noopener" not in relattr:
                problem(f"{rel}: target=_blank without rel=noopener: {href}")
            continue
        t = local_target(rel, href)
        if t is None:
            continue
        if not t.exists():
            problem(f"{rel}: broken link {href}")
            continue
        frag = urlparse(href).fragment
        if frag:
            other = parsed.get(str(t.relative_to(ROOT)))
            if other and frag not in other.ids:
                problem(f"{rel}: missing anchor #{frag} in {href}")
    for img in p.imgs:
        if "alt" not in img:
            problem(f"{rel}: <img> without alt: {img.get('src')}")
        if not (img.get("width") and img.get("height")):
            problem(f"{rel}: <img> without width/height (layout shift): {img.get('src')}")
    # metadata
    title = p.title.strip()
    if not title:
        problem(f"{rel}: missing <title>")
    elif len(title) > 65:
        problem(f"{rel}: <title> is {len(title)} characters (search engines cut around 60): {title}")
    if not is404:
        desc = p.metas.get("description", "")
        if not 50 <= len(desc) <= 170:
            problem(f"{rel}: meta description should be 50–170 characters (now {len(desc)})")
        for key in ("og:title", "og:description", "og:image", "og:url", "twitter:card"):
            if not p.metas.get(key):
                problem(f"{rel}: missing {key}")
        if not p.rels.get("canonical"):
            problem(f"{rel}: missing canonical URL")
        elif not p.rels["canonical"][0].startswith(SITE + "/"):
            problem(f"{rel}: canonical not on {SITE}")
    # security: CSP first, nothing inline that a strict CSP would block
    csp = p.metas.get("Content-Security-Policy", "")
    if "default-src 'self'" not in csp or "'unsafe-inline'" in csp or "'unsafe-eval'" in csp:
        problem(f"{rel}: missing or weakened Content-Security-Policy")
    order = p.head_order
    if "meta:Content-Security-Policy" in order:
        before = order[: order.index("meta:Content-Security-Policy")]
        if any(t in ("link", "script", "style") for t in before):
            problem(f"{rel}: CSP must come before any <link>, <script> or <style>")
    if p.metas.get("referrer") != "strict-origin-when-cross-origin":
        problem(f"{rel}: missing referrer policy")
    if p.inline_styles or p.style_attrs:
        problem(f"{rel}: inline styles are blocked by the CSP (move them to assets/style.css)")
    if p.handlers:
        problem(f"{rel}: inline event handlers {sorted(set(p.handlers))} are blocked by the CSP")
    if any(t != "application/ld+json" for t in p.scripts):
        problem(f"{rel}: inline <script> is blocked by the CSP")
    # bilingual pages: every English element needs its French counterpart
    if rel in BILINGUAL and p.en != p.fr:
        problem(f"{rel}: {p.en} English elements vs {p.fr} French elements")

# generated XML
for name in ("feed.xml", "sitemap.xml"):
    try:
        doc = xml.dom.minidom.parse(str(ROOT / name))
    except Exception as err:  # noqa: BLE001
        problem(f"{name}: not well-formed XML ({err})")
        continue
    if name == "sitemap.xml":
        for loc in doc.getElementsByTagName("loc"):
            url = loc.firstChild.data.strip()
            if not url.startswith(SITE + "/"):
                problem(f"sitemap.xml: {url} is not on {SITE}")
            elif not local_target("sitemap.xml", BASE_PATH + url[len(SITE) + 1:]).exists():
                problem(f"sitemap.xml: {url} has no matching file")

# placeholders and leftovers anywhere in what gets published
for path in [*(ROOT / r for r in PAGES), ROOT / "feed.xml", ROOT / "sitemap.xml", ROOT / "robots.txt", ROOT / "llms.txt"]:
    text = path.read_text(encoding="utf-8")
    for bad in ("your-domain.example", "localhost", "127.0.0.1", "TODO", "lorem ipsum"):
        if bad.lower() in text.lower():
            problem(f"{path.relative_to(ROOT)}: contains '{bad}'")

# images must not carry EXIF/XMP metadata (camera, GPS, software…)
for img in [*ROOT.glob("assets/**/*.webp"), *ROOT.glob("assets/**/*.png"), *ROOT.glob("assets/**/*.jpg")]:
    head = img.read_bytes()
    if b"EXIF" in head[:4096] or b"Exif\x00\x00" in head or b"<x:xmpmeta" in head:
        problem(f"{img.relative_to(ROOT)}: contains EXIF/XMP metadata")
    if img.stat().st_size > 200_000:
        problem(f"{img.relative_to(ROOT)}: {img.stat().st_size // 1024} KB, larger than the 200 KB budget")

if problems:
    print(f"{len(problems)} problem(s):\n  " + "\n  ".join(problems))
    sys.exit(1)
print(f"OK: {len(PAGES)} pages — links, anchors, images, metadata, CSP rules, EN/FR parity, XML, image metadata.")
