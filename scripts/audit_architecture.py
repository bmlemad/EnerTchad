#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Audit cartographique de l'architecture EnerTchad.

Produit reports/site-architecture-2026.md sans modifier les pages.
"""
import html, os, re
from pathlib import Path
from collections import Counter, defaultdict

from audit_inventory import ROOT, pages, sitemap_routes, route_for, scope, TECHNICAL
import json

PAGES = [p.relative_to(ROOT).as_posix() for p in pages()]
EXCLUDED = TECHNICAL
ROUTES = sitemap_routes()

def read(path):
    return open(path, encoding="utf-8", errors="replace").read()

def one(pattern, text):
    m = re.search(pattern, text, re.I | re.S)
    return html.unescape(m.group(1).strip()) if m else ""

def classify(path):
    p=path.lower().replace("\\","/")
    if p in {"index.html","index-en.html","ar.html"}: return "Accueil"
    if p.startswith("docs-sources/"): return "Interne · Sources documentaires"
    if p.startswith(("scripts/", "qa/")): return "Interne · Prototype / QA"
    if p.startswith(("communique/", "journal-")): return "Archives éditoriales · Communiqués" if p.startswith("communique/") else "Archives éditoriales · Carnets"
    if p.startswith(("atlas/", "atlas-en.")): return "Connaissances · Atlas"
    if p in {"aval/boutique.html","aval/boutique-en.html","clients.html","clients-en.html"}: return "Publics · Boutique & Clients"
    if p.startswith(("stim/", "stim-en.", "enerconseils/")): return "Filiale · STIM / Ingénierie & Services"
    if p.startswith(("amont/","amont-en.","pole-amont")): return "01 · Exploration & Production"
    if p.startswith(("intermediaire/","intermediaire-en.","pole-intermediaire")): return "02 · Transport & Logistique"
    if p.startswith(("petrochimie/","petrochimie-en.","pole-petrochimie","pole-enerchimie","enerchimie")): return "03 · Raffinage & Pétrochimie"
    if p.startswith(("aval/","aval-en.","pole-aval")): return "04 · Distribution & Commercialisation"
    if p.startswith("transition-energetique"): return "Engagements · Durabilité"
    if p.startswith("technologies"): return "Fonction technique · Technologies"
    if p.startswith("academie"): return "Fonction technique · Académie"
    if p.startswith(("calculateur", "configurateur", "maquette-rig-rig")): return "Outils / démonstrateurs"
    # Arabic is a language, not a business domain.
    stem=re.sub(r"^ar-|-en$", "", p.rsplit(".",1)[0])
    categories = {
        "01 · Exploration & Production": {"amont"},
        "02 · Transport & Logistique": {"intermediaire"},
        "03 · Raffinage & Pétrochimie": {"petrochimie","rig-rig"},
        "04 · Distribution & Commercialisation": {"aval"},
        "Activités · Chaîne intégrée": {"nos-activites","poles","gaz","services-tiers"},
        "Entreprise · Groupe": {"groupe","societe","strategie","en-bref","gouvernance","leadership","brochure","tchad","recit","charte","innovation"},
        "Projets & implantations": {"projets"},
        "Engagements · Durabilité / conformité": {"cibles-2030","engagements","durabilite","communautes","cadre-hse","paiements-etats","ethique","conformite"},
        "Publics · Investisseurs": {"investisseurs","marche"},
        "Publics · Achats / Galyam": {"achats"},
        "Publics · Carrières": {"carrieres"},
        "Connaissances · Ressources": {"savoirs","glossaire-petrolier","presse","communiques","carnets","publications","rapports","sources","newsletter","faq"},
        "Information · Utilitaires": {"contact","contact-received","accessibilite","confidentialite","cookies","avertissements","mentions-legales","plan-du-site","recherche","credits-photos"},
    }
    for category, names in categories.items():
        if stem in names or p.startswith("contact-received"): return category
    return "À classer"

rows=[]
canon=defaultdict(list)
for p in PAGES:
    if p in EXCLUDED: continue
    h=read(p)
    c=one(r'<link[^>]+rel=["\'][^"\']*canonical[^"\']*["\'][^>]+href=["\']([^"\']+)',h)
    lang=one(r'<html[^>]+lang=["\']([^"\']+)',h)
    title=one(r'<title[^>]*>(.*?)</title>',h)
    h1=len(re.findall(r'<h1\b',h,re.I))
    rows.append((p,classify(p),lang,c,title,h1))
    if c: canon[c].append(p)

out=["# EnerTchad — cartographie automatique des pages","",
     f"Pages HTML analysées : **{len(rows)}**","",
     "| Page source | Domaine | Langue | Route cible | Périmètre | Canonical source | H1 | Titre |","|---|---|---|---|---|---|---:|---|"]
for p,cat,lang,c,title,h1 in rows:
    out.append(f"| `/{p}` | {cat} | {lang or '—'} | {route_for(p) if not scope(p,ROUTES).startswith(('documentation','prototype')) else '—'} | {scope(p,ROUTES)} | {c or '—'} | {h1} | {title.replace('|','/')} |")

dups=[(c,ps) for c,ps in canon.items() if len(ps)>1]
out += ["","## Canonical partagées",""]
if dups:
    for c,ps in dups: out.append(f"- **{c}** ← "+", ".join(f"`/{p}`" for p in ps))
else: out.append("Aucune canonical partagée détectée.")

out += ["","## Pages à classer",""]
unc=[p for p,cat,*_ in rows if cat=="À classer"]
out.append("Aucune." if not unc else "\n".join(f"- `/{p}`" for p in unc))

os.makedirs("reports",exist_ok=True)
open("reports/site-architecture-2026.md","w",encoding="utf-8").write("\n".join(out)+"\n")
records = [{"source":p, "domain":cat, "language":lang, "route":route_for(p) if scope(p,ROUTES).startswith("public") else None,
            "scope":scope(p,ROUTES), "source_canonical":c} for p,cat,lang,c,*_ in rows]
covered = {r["route"] for r in records if r["scope"] == "public canonique"}
missing = sorted(ROUTES-covered)
Path("reports/site-architecture-2026.json").write_text(json.dumps({"pages":records,"unclassified":unc,"unmapped_sitemap":missing},ensure_ascii=False,indent=2)+"\n")
print(f"Architecture audit: {len(rows)} pages; {len(dups)} canonical partagées; {len(unc)} pages à classer")

if unc or missing:
    raise SystemExit(f"Unclassified sources: {unc}; unmapped sitemap routes: {missing}")
