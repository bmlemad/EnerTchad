#!/usr/bin/env python3
"""Exhaustive canonical export graph, route and private boundary QA (offline)."""
import collections
import json
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit,urljoin
import xml.etree.ElementTree as ET

ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/"out"
NS="{http://www.sitemaps.org/schemas/sitemap/0.9}"
ORIGIN="https://enertchad.com"
def sitemap(path):
    return {urlsplit(e.text).path for e in ET.parse(path).getroot().iter(NS+"loc")}
routes=sitemap(OUT/"sitemap.xml")
assert routes==sitemap(ROOT/"sitemap.xml"), "canonical sitemap changed"
def filename(route):
    if route=="/amont/calculateur-baril-additionnel": return "Calculateur_Baril_Additionnel.html"
    if route=="/configurateur-service-integre": return "Configurateur_Service_Integre_v2.html"
    return route.lstrip("/") + ("index.html" if route.endswith("/") else ".html")
class Page(HTMLParser):
    def __init__(self):
        super().__init__(); self.links=[]; self.canonical=[]; self.h1=0; self.lang=""; self.dir=""; self.noindex=False
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=="a" and a.get("href"): self.links.append(a["href"])
        if tag=="link" and a.get("rel")=="canonical": self.canonical.append(a.get("href"))
        if tag=="h1": self.h1+=1
        if tag=="html": self.lang=a.get("lang"); self.dir=a.get("dir")
        if tag=="meta" and a.get("name")=="robots" and "noindex" in a.get("content","").lower(): self.noindex=True
canonical_alias={}
for line in (ROOT/"_redirects").read_text().splitlines():
    p=line.split()
    if len(p)==3 and p[0].startswith("/") and p[1] in routes and p[0] not in routes and p[2] in ("301","301!","308","308!") and not any(c in p[0] for c in "*:#?"):
        canonical_alias[p[0]]=p[1]
graph, errors, alias_refs, count = {}, [], [], collections.Counter()
for route in sorted(routes):
    file=OUT/filename(route)
    if not file.is_file():
        errors.append([route,"missing file"]); continue
    p=Page();p.feed(file.read_text(encoding="utf-8"))
    if p.canonical!=[ORIGIN+route] or p.h1!=1 or p.lang not in ("fr","en","ar") or (p.lang=="ar" and p.dir!="rtl") or p.noindex:
        errors.append([route,"canonical/h1/lang/rtl/index contract",p.canonical,p.h1,p.lang,p.dir,p.noindex])
    count[p.lang]+=1
    graph[route]=set()
    for link in p.links:
        u=urlsplit(urljoin(ORIGIN+route,link))
        if u.netloc!="enertchad.com" or u.scheme not in ("http","https"):continue
        if u.path in canonical_alias:
            alias_refs.append([route,u.path,canonical_alias[u.path]])
        if u.path in routes:graph[route].add(u.path)
seen=set();todo=collections.deque(["/","/index-en","/ar"])
while todo:
    route=todo.popleft()
    if route in seen:continue
    seen.add(route);todo.extend(graph.get(route,set())-seen)
unreachable=sorted(routes-seen)
if unreachable:errors.append(["unreachable",unreachable])
if alias_refs:errors.append(["canonical alias refs",alias_refs])
assert not any((OUT/d).exists() for d in ("docs-sources","scripts","qa","dataroom-private"))
assert "const CONTACT_DELIVERY_ENABLED = false;" in (ROOT/"scripts/ovh/contact.php").read_text()
assert "const DATAROOM_ENABLED = false;" in (ROOT/"scripts/ovh/dataroom.php").read_text()
# Test the real output allowlist, not only the unit fixture.
sw=(OUT/"sw.js").read_text()
marker=sw.split("/* PUBLIC_SITEMAP */ ",1)[1].split(");",1)[0]
assert set(json.loads(marker))==routes
report={"canonical_urls":len(routes),"language_counts":dict(count),"reachable":len(seen),"unreachable":unreachable,"alias_refs":alias_refs,"errors":errors,"private_and_mail_disabled":True}
dest=ROOT/"reports/architecture-export-qa.json";dest.parent.mkdir(exist_ok=True);dest.write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n")
print(json.dumps({**report,"errors":errors[:5],"alias_refs":alias_refs[:5]},ensure_ascii=False))
if errors:raise SystemExit(1)
