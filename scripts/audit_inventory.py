#!/usr/bin/env python3
"""Shared source -> exported route inventory. No publication, no network."""
from pathlib import Path
from urllib.parse import urlsplit
import re
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
EXCLUDE_DIRS = {".git", "reports", "node_modules", "public", "out", ".next", ".generated"}
TECHNICAL = {"404.html", "google9146d41010c5e702.html"}
GENERATED_ROUTES = {
    "aval/boutique.html": "/boutique/", "aval/boutique-en.html": "/boutique/en/",
    "clients.html": "/boutique/clients", "clients-en.html": "/boutique/en/clients",
    "enerconseils/index.html": "/stim/ingenierie",
    "Calculateur_Baril_Additionnel.html": "/amont/calculateur-baril-additionnel",
    "Configurateur_Service_Integre_v2.html": "/configurateur-service-integre",
}

def pages(root=ROOT):
    return sorted(p for p in root.rglob("*.html") if not EXCLUDE_DIRS.intersection(p.relative_to(root).parts))

def sitemap_routes(root=ROOT):
    return {urlsplit(e.text).path for e in ET.parse(root / "sitemap.xml").getroot().iter("{http://www.sitemaps.org/schemas/sitemap/0.9}loc")}

def route_for(source):
    if source in GENERATED_ROUTES:
        return GENERATED_ROUTES[source]
    if source == "index.html":
        return "/"
    if source.endswith("/index.html"):
        return "/" + source[:-len("index.html")]
    return "/" + source[:-len(".html")]

def scope(source, routes):
    if source.startswith(("docs-sources/", "docs/")):
        return "documentation interne"
    if source.startswith(("scripts/", "qa/", "lib/", "app/")):
        return "prototype / QA interne"
    if source in TECHNICAL:
        return "technique"
    if route_for(source) in routes:
        return "public canonique"
    return "public hors sitemap (vérifier noindex / alias)"

def key(path):
    path = re.sub(r"/index(?:\.html)?$", "/", path)
    path = re.sub(r"\.html$", "", path)
    return path.rstrip("/") or "/"
