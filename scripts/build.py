#!/usr/bin/env python3
"""Generate the site's search, sharing and AI-crawler files, and the managed <head> blocks.

Sources of truth: site.config.json (public URL, author details) and the HTML pages
themselves (titles, descriptions, article headlines and dates, project cards, links).

    python3 scripts/build.py          # write everything
    python3 scripts/build.py --check  # CI: exit 1 if a generated file is out of date

Generated files: sitemap.xml, feed.xml, robots.txt, llms.txt, 404.html.
Managed blocks in every page (do not edit by hand, they are rewritten on each run):
  <!-- build:security --> ... <!-- /build:security -->  right after <meta charset>: CSP and referrer policy
  <!-- build:seo --> ... <!-- /build:seo -->            before </head>: canonical, Open Graph, Twitter card, JSON-LD

To move the site to its own domain: change "site_url" in site.config.json, run this script, commit.
Python standard library only.
"""
from __future__ import annotations

import json
import re
import sys
from datetime import datetime, timezone
from email.utils import format_datetime
from html import escape
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse
from xml.sax.saxutils import escape as xml_escape

ROOT = Path(__file__).resolve().parents[1]
CONFIG = json.loads((ROOT / "site.config.json").read_text(encoding="utf-8"))
SITE = CONFIG["site_url"].rstrip("/")
BASE_PATH = (urlparse(SITE).path.rstrip("/") or "") + "/"  # "/alex-noli-site/" on GitHub Pages, "/" on a custom domain
SITE_NAME = CONFIG["site_name"]
AUTHOR = CONFIG["author"]
IMAGE = CONFIG["share_image"]
PERSON_ID = f"{SITE}/#person"
WEBSITE_ID = f"{SITE}/#website"

# Everything the site loads comes from its own origin: no CDN, no analytics, no third-party fonts.
CSP = "; ".join([
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self'",
    "img-src 'self'",
    "font-src 'self'",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
])

SECURITY_RE = re.compile(r"<!-- build:security -->.*?<!-- /build:security -->", re.S)
SEO_RE = re.compile(r"<!-- build:seo -->.*?<!-- /build:seo -->", re.S)


# --------------------------------------------------------------------------- tiny DOM
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"}


class Node:
    __slots__ = ("tag", "attrs", "children", "parent")

    def __init__(self, tag: str, attrs, parent):
        self.tag, self.attrs, self.children, self.parent = tag, dict(attrs), [], parent

    def text(self) -> str:
        parts = [c if isinstance(c, str) else c.text() for c in self.children]
        return re.sub(r"\s+", " ", "".join(parts)).strip()

    def iter(self):
        for child in self.children:
            if isinstance(child, Node):
                yield child
                yield from child.iter()

    def find_all(self, tag=None, cls=None, attr=None):
        for n in self.iter():
            if tag and n.tag != tag:
                continue
            if cls and cls not in (n.attrs.get("class") or "").split():
                continue
            if attr and attr not in n.attrs:
                continue
            yield n

    def find(self, tag=None, cls=None, attr=None):
        return next(self.find_all(tag, cls, attr), None)


class _Builder(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = self.cur = Node("#root", {}, None)

    def handle_starttag(self, tag, attrs):
        node = Node(tag, attrs, self.cur)
        self.cur.children.append(node)
        if tag not in VOID:
            self.cur = node

    def handle_startendtag(self, tag, attrs):
        self.cur.children.append(Node(tag, attrs, self.cur))

    def handle_endtag(self, tag):
        node = self.cur
        while node is not self.root and node.tag != tag:
            node = node.parent
        if node is not self.root:
            self.cur = node.parent

    def handle_data(self, data):
        self.cur.children.append(data)


def parse(html: str) -> Node:
    builder = _Builder()
    builder.feed(html)
    return builder.root


def meta(dom: Node, key: str) -> str | None:
    for m in dom.find_all("meta"):
        if m.attrs.get("name") == key or m.attrs.get("property") == key:
            return m.attrs.get("content")
    return None


def strip_managed(html: str) -> str:
    return SEO_RE.sub("", SECURITY_RE.sub("", html))


# --------------------------------------------------------------------------- site model
def url_for(rel: str) -> str:
    """Public URL of a repository-relative page path."""
    if rel == "index.html":
        return f"{SITE}/"
    if rel.endswith("/index.html"):
        return f"{SITE}/{rel[: -len('index.html')]}"
    return f"{SITE}/{rel}"


def read(rel: str) -> str:
    return (ROOT / rel).read_text(encoding="utf-8")


def page_info(rel: str) -> dict:
    html = read(rel)
    dom = parse(strip_managed(html))
    title = dom.find("title")
    info = {
        "rel": rel,
        "url": url_for(rel),
        "title": title.text() if title else None,
        "description": meta(dom, "description"),
        "og_title": meta(dom, "og:title"),
        "dom": dom,
    }
    if not info["title"] or not info["description"]:
        raise SystemExit(f"{rel}: <title> and <meta name=description> are required")
    return info


def article_info(rel: str) -> dict:
    info = page_info(rel)
    dom = info["dom"]
    en = dom.find("section", attr="data-en")
    fr = dom.find("section", attr="data-fr")
    if not en:
        raise SystemExit(f"{rel}: expected an English <section data-en>")
    headline = en.find("h1").text()
    post_meta = en.find("div", cls="post-meta").text()
    found = re.search(r"([A-Z][a-z]+ \d{1,2}, \d{4})", post_meta)
    if not found:
        raise SystemExit(f"{rel}: no 'Month D, YYYY' date in the English .post-meta")
    published = datetime.strptime(found.group(1), "%B %d, %Y").replace(tzinfo=timezone.utc)
    info.update(
        headline=headline,
        headline_fr=fr.find("h1").text() if fr and fr.find("h1") else None,
        category=post_meta.split("·")[0].strip(),
        published=published,
    )
    return info


def blog_order() -> list[str]:
    dom = parse(read("blog/index.html"))
    seen: list[str] = []
    for a in dom.find_all("a", cls="blog-card"):
        rel = "blog/" + a.attrs["href"]
        if rel not in seen:
            seen.append(rel)
    return seen


def home_facts() -> dict:
    dom = parse(strip_managed(read("index.html")))
    bio = next(p for p in dom.find_all("p", cls="bio") if "data-en" in p.attrs).text()
    projects = []
    for card in dom.find_all(cls="project-card"):
        desc = " ".join(p.text() for p in card.find_all("p") if "data-en" in p.attrs)
        pill = next((s.text() for s in card.find_all("span", cls="pill") if "data-en" in s.attrs), None)
        projects.append({"name": card.find("h3").text(), "url": card.attrs.get("href"), "description": desc, "status": pill})
    skills: list[str] = []
    for card in dom.find_all(cls="practice-card"):
        for h3 in card.find_all("h3"):
            if "data-en" in h3.attrs:
                skills.append(h3.text())
        for ul in card.find_all("ul", cls="tags"):
            if "data-en" in ul.attrs:
                skills += [li.text() for li in ul.find_all("li")]
    profiles = [a.attrs["href"] for a in dom.find_all("a") if a.parent and "socials" in (a.parent.attrs.get("class") or "") and a.attrs.get("href", "").startswith("https://")]
    summary = meta(dom, "description")  # third-person summary, clearer than the first-person bio for crawlers
    return {"bio": bio, "summary": summary, "projects": projects, "skills": list(dict.fromkeys(skills)), "profiles": profiles}


# --------------------------------------------------------------------------- JSON-LD
def person(facts: dict) -> dict:
    return {
        "@type": "Person",
        "@id": PERSON_ID,
        "name": AUTHOR["name"],
        "alternateName": AUTHOR["alternate_name"],
        "jobTitle": AUTHOR["job_title"],
        "description": facts["summary"],
        "url": f"{SITE}/",
        "image": f"{SITE}/{AUTHOR['portrait']}",
        "address": {"@type": "PostalAddress", "addressLocality": AUTHOR["locality"], "addressCountry": AUTHOR["country"]},
        "knowsAbout": facts["skills"],
        "knowsLanguage": ["fr", "en"],
        "sameAs": facts["profiles"],
    }


def person_ref() -> dict:
    return {"@type": "Person", "@id": PERSON_ID, "name": AUTHOR["name"], "url": f"{SITE}/"}


def jsonld(data: dict) -> str:
    text = json.dumps({"@context": "https://schema.org", **data}, ensure_ascii=False, separators=(",", ":"))
    return '<script type="application/ld+json">' + text.replace("</", "<\\/") + "</script>"


# --------------------------------------------------------------------------- head blocks
def security_block() -> str:
    return (
        "<!-- build:security -->"
        f'<meta http-equiv="Content-Security-Policy" content="{CSP}">'
        '<meta name="referrer" content="strict-origin-when-cross-origin">'
        "<!-- /build:security -->"
    )


def seo_block(info: dict, prefix: str, ld: dict | None, extra: list[str] | None = None) -> str:
    dom = info["dom"]
    tags = [
        f'<link rel="canonical" href="{info["url"]}">',
        f'<link rel="apple-touch-icon" href="{prefix}assets/apple-touch-icon.png">',
    ]
    if not meta(dom, "og:title"):
        tags.append(f'<meta property="og:title" content="{escape(info["title"])}">')
    if not meta(dom, "og:description"):
        tags.append(f'<meta property="og:description" content="{escape(info["description"])}">')
    if not meta(dom, "og:type"):
        tags.append('<meta property="og:type" content="website">')
    tags += [
        f'<meta property="og:url" content="{info["url"]}">',
        f'<meta property="og:site_name" content="{escape(SITE_NAME)}">',
        '<meta property="og:locale" content="en_US">',
        '<meta property="og:locale:alternate" content="fr_FR">',
        f'<meta property="og:image" content="{SITE}/{IMAGE["path"]}">',
        f'<meta property="og:image:width" content="{IMAGE["width"]}">',
        f'<meta property="og:image:height" content="{IMAGE["height"]}">',
        f'<meta property="og:image:alt" content="{escape(IMAGE["alt"])}">',
        '<meta name="twitter:card" content="summary_large_image">',
    ]
    tags += extra or []
    if ld:
        tags.append(jsonld(ld))
    return "<!-- build:seo -->" + "".join(tags) + "<!-- /build:seo -->"


def apply_blocks(html: str, security: str, seo: str) -> str:
    if SECURITY_RE.search(html):
        html = SECURITY_RE.sub(lambda _: security, html, count=1)
    else:
        m = re.search(r'<meta charset="utf-8"\s*/?>(\n\s*)?', html, re.I)
        if not m:
            raise SystemExit("page without <meta charset=utf-8>")
        indent = m.group(1) or ""
        html = html[: m.end()] + security + indent + html[m.end():]
    if SEO_RE.search(html):
        html = SEO_RE.sub(lambda _: seo, html, count=1)
    elif "\n</head>" in html:
        html = html.replace("\n</head>", "\n  " + seo + "\n</head>", 1)
    else:
        html = html.replace("</head>", seo + "</head>", 1)
    return html


# --------------------------------------------------------------------------- generated files
def sitemap(entries: list[tuple[str, datetime | None]]) -> str:
    lines = ['<?xml version="1.0" encoding="utf-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for url, lastmod in entries:
        lines.append("  <url>")
        lines.append(f"    <loc>{xml_escape(url)}</loc>")
        if lastmod:
            lines.append(f"    <lastmod>{lastmod.date().isoformat()}</lastmod>")
        lines.append("  </url>")
    lines.append("</urlset>")
    return "\n".join(lines) + "\n"


def feed(blog: dict, articles: list[dict]) -> str:
    newest = max((a["published"] for a in articles), default=None)
    out = [
        '<?xml version="1.0" encoding="utf-8"?>',
        '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
        "  <channel>",
        f"    <title>{xml_escape(SITE_NAME + ' · ' + blog['heading'])}</title>",
        f"    <link>{blog['url']}</link>",
        f'    <atom:link href="{SITE}/feed.xml" rel="self" type="application/rss+xml"/>',
        f"    <description>{xml_escape(blog['description'])}</description>",
        "    <language>en</language>",
    ]
    if newest:  # an empty feed (no article yet) stays valid without a build date
        out.append(f"    <lastBuildDate>{format_datetime(newest)}</lastBuildDate>")
    for a in articles:
        out += [
            "    <item>",
            f"      <title>{xml_escape(a['headline'])}</title>",
            f"      <link>{a['url']}</link>",
            f"      <description>{xml_escape(a['description'])}</description>",
            f"      <category>{xml_escape(a['category'])}</category>",
            f'      <guid isPermaLink="true">{a["url"]}</guid>',
            f"      <pubDate>{format_datetime(a['published'])}</pubDate>",
            "    </item>",
        ]
    out += ["  </channel>", "</rss>"]
    return "\n".join(out) + "\n"


def robots() -> str:
    return (
        "# On a GitHub Pages project site, crawlers only read robots.txt at the domain root,\n"
        "# so this file takes effect once the site has its own domain (site_url in site.config.json).\n"
        "User-agent: *\n"
        "Allow: /\n"
        "\n"
        f"Sitemap: {SITE}/sitemap.xml\n"
    )


def llms(home: dict, facts: dict, blog: dict, articles: list[dict], privacy: dict) -> str:
    """Plain-text summary for AI assistants and answer engines (llmstxt.org convention)."""
    lines = [
        f"# {SITE_NAME}",
        "",
        f"> {facts['summary']} Based in {AUTHOR['locality']}, France. The site is in English and French.",
        "",
        "## Main pages",
        f"- [Home]({home['url']}): projects, {'articles, ' if articles else ''}design approach and engineering & industrial design work",
    ]
    if articles:
        lines.append(f"- [{blog['heading']}]({blog['url']}): {blog['description']}")
    lines.append(f"- [Privacy]({privacy['url']}): {privacy['description']}")
    if articles:
        lines += ["", "## Articles"] + [f"- [{a['headline']}]({a['url']}): {a['description']}" for a in articles]
    lines += ["", "## Projects"]
    for p in facts["projects"]:
        status = f" ({p['status'].lower()})" if p["status"] else ""
        name = f"[{p['name']}]({p['url']})" if p["url"] else p["name"]
        lines.append(f"- {name}{status}: {p['description']}")
    lines += ["", "## Skills", "- " + ", ".join(facts["skills"]), "", "## Profiles"]
    lines += [f"- {u}" for u in facts["profiles"]]
    return "\n".join(lines) + "\n"


def not_found_page(has_articles: bool) -> str:
    p = BASE_PATH
    en_more = f' or read the <a href="{p}blog/index.html">articles</a>' if has_articles else ""
    fr_more = f' ou lire les <a href="{p}blog/index.html">articles</a>' if has_articles else ""
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">{security_block()}
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<meta name="color-scheme" content="light">
<meta name="theme-color" content="#FAF6F0">
<title>Page not found · Page introuvable — {escape(SITE_NAME)}</title>
<link rel="icon" type="image/svg+xml" href="{p}assets/favicon.svg">
<link rel="stylesheet" href="{p}assets/style.css">
</head>
<body class="privacy-page">
<main class="shell" id="main">
<p class="eyebrow">404</p>
<h1>Page not found<span class="point">.</span></h1>
<p>This address does not exist or has moved. You can go back to the <a href="{p}">home page</a>{en_more}.</p>
<h2 lang="fr">Page introuvable</h2>
<p lang="fr">Cette adresse n'existe pas ou a changé. Vous pouvez revenir à l'<a href="{p}">accueil</a>{fr_more}.</p>
</main>
</body>
</html>
"""


# --------------------------------------------------------------------------- main
def build() -> dict[str, str]:
    facts = home_facts()
    home = page_info("index.html")
    blog = page_info("blog/index.html")
    blog_h1 = next(h for h in blog["dom"].find_all("h1") if (h.parent and "data-en" in h.parent.attrs))
    blog["heading"] = blog_h1.text().rstrip(".")
    privacy = page_info("privacy.html")
    articles = [article_info(rel) for rel in blog_order()]

    out: dict[str, str] = {}

    website = {"@type": "WebSite", "@id": WEBSITE_ID, "url": f"{SITE}/", "name": SITE_NAME, "inLanguage": ["en", "fr"], "publisher": {"@id": PERSON_ID}}
    home_ld = {"@graph": [
        website,
        person(facts),
        {"@type": "ProfilePage", "@id": f"{SITE}/#profile", "url": f"{SITE}/", "name": home["title"], "inLanguage": ["en", "fr"],
         "isPartOf": {"@id": WEBSITE_ID}, "mainEntity": {"@id": PERSON_ID}},
    ]}
    blog_ld = {"@type": "Blog", "@id": f"{blog['url']}#blog", "url": blog["url"], "name": blog["heading"], "description": blog["description"],
               "inLanguage": ["en", "fr"], "author": person_ref(), "publisher": person_ref()}
    if articles:
        blog_ld["blogPost"] = [{"@type": "BlogPosting", "headline": a["headline"], "url": a["url"], "datePublished": a["published"].date().isoformat()} for a in articles]
    privacy_ld = {"@type": "WebPage", "url": privacy["url"], "name": privacy["title"], "description": privacy["description"], "inLanguage": ["en", "fr"],
                  "isPartOf": {"@type": "WebSite", "@id": WEBSITE_ID, "url": f"{SITE}/", "name": SITE_NAME}}

    def render(info: dict, prefix: str, ld: dict | None, extra=None):
        html = read(info["rel"])
        out[info["rel"]] = apply_blocks(html, security_block(), seo_block(info, prefix, ld, extra))

    render(home, "", home_ld)
    # no article yet: the blog page stays reachable but out of search results and of the sitemap
    render(blog, "../", blog_ld, None if articles else ['<meta name="robots" content="noindex">'])
    render(privacy, "", privacy_ld)
    for a in articles:
        date = a["published"].date().isoformat()
        ld = {"@type": "BlogPosting", "@id": f"{a['url']}#article", "headline": a["headline"], "description": a["description"],
              "datePublished": date, "dateModified": date, "inLanguage": ["en", "fr"], "articleSection": a["category"],
              "url": a["url"], "mainEntityOfPage": a["url"], "image": f"{SITE}/{IMAGE['path']}",
              "author": person_ref(), "publisher": person_ref(), "isPartOf": {"@type": "Blog", "@id": f"{blog['url']}#blog", "url": blog["url"]}}
        if a["headline_fr"]:
            ld["alternativeHeadline"] = a["headline_fr"]
        render(a, "../", ld, [f'<meta property="article:published_time" content="{date}">', f'<meta property="article:section" content="{escape(a["category"])}">'])

    blog_entry = [(blog["url"], max(a["published"] for a in articles))] if articles else []
    out["sitemap.xml"] = sitemap([(home["url"], None)] + blog_entry
                                 + [(a["url"], a["published"]) for a in articles] + [(privacy["url"], None)])
    out["feed.xml"] = feed(blog, articles)
    out["robots.txt"] = robots()
    out["llms.txt"] = llms(home, facts, blog, articles, privacy)
    out["404.html"] = not_found_page(bool(articles))
    return out


def main() -> int:
    check = "--check" in sys.argv[1:]
    stale = []
    for rel, content in build().items():
        path = ROOT / rel
        current = path.read_text(encoding="utf-8") if path.exists() else None
        if current == content:
            continue
        stale.append(rel)
        if not check:
            path.write_text(content, encoding="utf-8")
    if check:
        if stale:
            print("Out of date (run: python3 scripts/build.py):\n  " + "\n  ".join(stale))
            return 1
        print("Generated files and head blocks are up to date.")
        return 0
    print("Updated:\n  " + "\n  ".join(stale) if stale else "Nothing to update.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
