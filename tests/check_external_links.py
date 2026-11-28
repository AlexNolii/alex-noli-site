#!/usr/bin/env python3
"""Weekly check of every external link on the site (run by the scheduled CI job).

A failure means a visitor would hit a dead link: DNS error, timeout, 404/410 or a 5xx error.
Sites that refuse automated visitors (LinkedIn's 999, Cloudflare challenges, 403/429 for bots)
cannot be checked from a robot: they are reported as "not verifiable" and do not fail the job.
"""
from __future__ import annotations

import re
import sys
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PAGES = ["index.html", "privacy.html", *sorted(str(p.relative_to(ROOT)) for p in (ROOT / "blog").glob("*.html"))]
UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36"

links: dict[str, set[str]] = {}
for rel in PAGES:
    for url in re.findall(r'href="(https?://[^"]+)"', (ROOT / rel).read_text(encoding="utf-8")):
        links.setdefault(url, set()).add(rel)

failed = 0
for url, where in sorted(links.items()):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "text/html,*/*;q=0.8", "Accept-Language": "fr,en;q=0.8"})
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            status, note = resp.status, "ok"
    except urllib.error.HTTPError as err:
        status = err.code
        challenged = err.headers.get("cf-mitigated") == "challenge"
        if status in (999, 429) or challenged or status in (401, 403):
            note = "not verifiable (the site blocks robots)" + (" — Cloudflare challenge" if challenged else "")
        else:
            note, failed = "BROKEN", failed + 1
    except Exception as err:  # noqa: BLE001 - DNS, TLS, timeout…
        status, note, failed = "-", f"BROKEN ({type(err).__name__}: {err})", failed + 1
    print(f"{str(status):>4}  {note:<55} {url}  ({', '.join(sorted(where))})")

if failed:
    print(f"\n{failed} broken external link(s).")
    sys.exit(1)
print(f"\n{len(links)} external links checked, none broken.")
