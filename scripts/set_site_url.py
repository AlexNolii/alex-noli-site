#!/usr/bin/env python3
"""Finalize RSS, sitemap, robots, and canonical URLs once the public domain is known.
Usage: python scripts/set_site_url.py https://your-actual-domain.tld
"""
from pathlib import Path
import sys
from urllib.parse import urlparse
root=Path(__file__).resolve().parents[1]
if len(sys.argv)!=2:
    raise SystemExit('Usage: python scripts/set_site_url.py https://your-actual-domain.tld')
base=sys.argv[1].rstrip('/')
parsed=urlparse(base)
if parsed.scheme!='https' or not parsed.netloc or parsed.netloc.endswith(('.invalid','.example')):
    raise SystemExit('Please provide a real HTTPS domain you control')
for name in ['feed.xml','sitemap.xml','robots.txt']:
    file=root/name
    file.write_text(file.read_text(encoding='utf-8').replace('https://your-domain.example',base),encoding='utf-8')
for file in (root/'blog').glob('*.html'):
    html=file.read_text(encoding='utf-8')
    if '<link rel="canonical"' in html: continue
    suffix='/blog/' if file.name=='index.html' else '/blog/'+file.name
    html=html.replace('</head>',f'<link rel="canonical" href="{base}{suffix}"></head>')
    file.write_text(html,encoding='utf-8')
print('Updated RSS / sitemap / canonicals for',base)
