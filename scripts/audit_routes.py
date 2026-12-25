#!/usr/bin/env python3
"""Audit public HTML routes; distinguish source aliases, internal fixtures and generated links."""
from collections import defaultdict
from pathlib import Path
from urllib.parse import urlsplit, urljoin
import json
import re
from audit_inventory import ROOT, pages, sitemap_routes, route_for, scope, key, TECHNICAL

ROUTES=sitemap_routes()
PAGES=[p.relative_to(ROOT).as_posix() for p in pages()]
PUBLIC=[p for p in PAGES if scope(p,ROUTES).startswith("public") or p in TECHNICAL]
CANONICAL={key(route):route for route in ROUTES}
TARGETS={key(route_for(p)):route_for(p) for p in PUBLIC}
# Source aliases for generated tools, commercial pages and historical directory indexes.
SOURCE_ALIASES={key("/"+p[:-5]):key(route_for(p)) for p in PUBLIC}
TARGETS.update({alias:TARGETS.get(target, target) for alias,target in SOURCE_ALIASES.items()})
REDIRECTS={}
for line in (ROOT/"_redirects").read_text().splitlines():
    parts=line.split()
    if len(parts)!=3 or not parts[0].startswith("/") or "*" in parts[0] or not parts[1].startswith("/") or ":splat" in parts[1]:
        continue
    src,dst,_=parts
    REDIRECTS[key(src)]=key(urlsplit(dst).path)
for rule in json.loads((ROOT/"redirects.json").read_text()).get("redirects",[]):
    src, dst = rule.get("source",""), rule.get("destination","")
    if src.startswith("/") and dst.startswith("/") and not any(s in src for s in ("*",":","(")):
        REDIRECTS.setdefault(key(src),key(urlsplit(dst).path))

def normalize(href, source):
    u=urlsplit(href.strip())
    if u.scheme and u.scheme not in ("https","http"): return None
    if u.netloc and u.netloc not in ("enertchad.com","www.enertchad.com"): return None
    if not u.path: return None
    return key(urlsplit(urljoin("https://enertchad.com/"+source,href)).path)

def resolve(path):
    seen=set()
    while path not in seen:
        seen.add(path)
        if path in CANONICAL: return path
        if path in REDIRECTS and REDIRECTS[path]!=path:
            path=REDIRECTS[path]; continue
        if path in SOURCE_ALIASES: return SOURCE_ALIASES[path]
        if path in TARGETS: return key(TARGETS[path])
        return None
    return None

ASSETS=(".pdf",".doc",".docx",".xls",".xlsx",".ppt",".pptx",".zip",".csv",".json",".xml",".txt",".md",".ics",".ical",".jpg",".jpeg",".png",".webp",".avif",".svg",".ico",".mp4",".webm")
incoming=defaultdict(list); broken=[]; aliases=defaultdict(int)
for source in PUBLIC:
    text=(ROOT/source).read_text(encoding="utf-8",errors="ignore")
    for m in re.finditer(r'<a\b[^>]*\bhref\s*=\s*["\']([^"\']+)["\']',text,re.I):
        raw=m.group(1)
        target=normalize(raw,source)
        if target is None or target.lower().endswith(ASSETS): continue
        if target in ("/salle-de-donnees","/dataroom.php"): continue  # explicit Apache/PHP route, not an indexable page
        actual=resolve(target)
        if actual is None: broken.append((source,target))
        else:
            incoming[actual].append(source)
            if actual!=target: aliases[target]+=1

orphans=[p for p in PUBLIC if p not in TECHNICAL and scope(p, ROUTES)=="public canonique" and key(route_for(p)) not in incoming and route_for(p) not in ("/","/index-en","/ar")]
nonpublic=[p for p in PAGES if p not in PUBLIC]
out=["# EnerTchad — audit routes internes 2026", "",f"Pages HTML sources : **{len(PAGES)}** ; publiques/techniques : **{len(PUBLIC)}** ; internes exclues : **{len(nonpublic)}**.",
     "",f"Liens internes cassés : **{len(broken)}**", "", "## Liens cassés", ""]
out += [f"- `/{src}` → `{dst}`" for src,dst in broken[:200]] or ["Aucun."]
out += ["","## Candidats canoniques sans lien entrant dans la source", "",
        "Les menus et composants générés au build ne sont pas présents dans ce graphe source. Le graphe de l’export doit confirmer les candidats ; les pages noindex et les fixtures internes ne sont pas des orphelins canoniques.",""]
out += [f"- `/{p}` → `{route_for(p)}`" for p in orphans[:200]] or ["Aucun."]
out += ["","## Liens passant par des alias (source)",""] + [f"- `{p}` : {n}" for p,n in sorted(aliases.items())]
(ROOT/"reports").mkdir(exist_ok=True)
(ROOT/"reports"/"routes-audit-2026.md").write_text("\n".join(out)+"\n",encoding="utf-8")
print(f"Routes audit: {len(broken)} broken internal links; {len(orphans)} canonical source orphan candidates; {sum(aliases.values())} alias references.")
for source,dst in broken[:200]: print(f"BROKEN: /{source} -> {dst}")
if broken: raise SystemExit(1)
