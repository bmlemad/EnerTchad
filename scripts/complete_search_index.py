#!/usr/bin/env python3
"""Page Recherche (/recherche, /recherche-en) : ajoute à l'index les pages du sitemap qui n'y sont pas.

assets/data/recherche-fr.json et recherche-en.json sont tenus à la main : chaque entrée a un titre, une
description, une rubrique et des mots-clés choisis. Au 3 décembre 2026, 38 pages françaises du sitemap n'y
figuraient pas, dont les 21 communiqués et les pages de l'Atlas. Ce script ne touche pas aux entrées
existantes ; il ajoute les pages manquantes, décrites par leur titre, leur description et leurs intertitres.

    python3 scripts/complete_search_index.py            complète les deux index suivis par git
    python3 scripts/complete_search_index.py --out out  écrit les index complétés dans l'export (fin de construction)
    python3 scripts/complete_search_index.py --check    dit si des pages du sitemap manquent
"""
import html, json, re, sys
from pathlib import Path
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parent.parent
NS = '{http://www.sitemaps.org/schemas/sitemap/0.9}loc'
IDX = {'fr': ROOT / 'assets/data/recherche-fr.json', 'en': ROOT / 'assets/data/recherche-en.json'}
SECTIONS = (
    ('/communique/', ('Communiqués', 'Press releases')), ('/atlas/', ('Atlas', 'Atlas')), ('/amont/', ('Exploration & Production', 'Exploration & Production')),
    ('/intermediaire/', ('Transport & Logistique', 'Transport & Logistics')), ('/petrochimie/raffinage', ('Raffinage & Pétrochimie', 'Refining & Petrochemicals')), ('/petrochimie/rig-rig', ('Raffinage & Pétrochimie', 'Refining & Petrochemicals')),
    ('/aval/', ('Distribution & Commercialisation', 'Distribution & Marketing')),
    ('/petrochimie/', ('Raffinage & Pétrochimie', 'Refining & Petrochemicals')), ('/transition-energetique/', ('Durabilité', 'Sustainability')),
    ('/technologies/', ('Technologies', 'Technology')), ('/ingenierie-services', ('Ingénierie & Services', 'Engineering & Services')),
    ('/academie/', ('Académie EnerTchad', 'EnerTchad Academy')), ('/boutique/', ('Solutions clients', 'Client solutions')),
    ('/journal-', ('Carnets', 'Notebooks')),
)


def source(route):
    if route == '/ingenierie-services':
        return ROOT / 'enerconseils/index.html'
    if route == '/':
        return ROOT / 'index.html'
    p = route.strip('/')
    for c in ((p + '/index.html') if route.endswith('/') else (p + '.html'), p + '/index.html', p + '.html'):
        if (ROOT / c).is_file():
            return ROOT / c
    return None


def text(fragment):
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', fragment))).strip()


def entry(route, s, lang):
    title = text((re.search(r'<title>([\s\S]*?)</title>', s) or [None, ''])[1])
    title = re.sub(r'\s*[|]\s*EnerTchad\s*$', '', title).strip() or title
    desc = html.unescape((re.search(r'<meta\s+name="description"\s+content="([^"]*)"', s) or [None, ''])[1]).strip()
    m = re.search(r'<main[\s\S]*?</main>', s)
    body = re.sub(r'<(script|style|svg|template|noscript)\b[\s\S]*?</\1>', ' ', m.group(0) if m else '')
    heads = [text(h) for h in re.findall(r'<h[12][^>]*>([\s\S]*?)</h[12]>', body)]
    if route.startswith('/communique/'):
        # un communiqué n'a pas d'intertitres : son numéro et ses accroches en gras servent de mots-clés
        num = re.search(r'cp-(\d{4})-(\d{3})', route)
        heads = ([f'CP-{num.group(1)}-{num.group(2)}'] if num else []) + heads[:1] + [text(b) for b in re.findall(r'<strong>([\s\S]*?)</strong>', body)][:6]
    seen, keep = set(), []
    for h in heads:
        if h and h not in seen:
            seen.add(h)
            keep.append(h)
    section = next((names[lang == 'en'] for prefix, names in SECTIONS if route.startswith(prefix)), 'Site')
    return {'u': route, 't': title, 'd': desc, 's': section, 'k': ' '.join(keep)[:400]}


def complete():
    routes = [(e.text or '').replace('https://enertchad.com', '') or '/' for e in ET.parse(ROOT / 'sitemap.xml').getroot().iter(NS)]
    out, added = {}, {}
    for lang, path in IDX.items():
        entries = json.loads(path.read_text(encoding='utf-8'))
        have = {e['u'].split('#')[0].rstrip('/') or '/' for e in entries}
        added[lang] = []
        for r in dict.fromkeys(routes):
            if (r.rstrip('/') or '/') in have:
                continue
            src = source(r)
            if src is None:
                continue
            s = src.read_text(encoding='utf-8')
            page_lang = (re.search(r'<html[^>]*\blang="([a-zA-Z-]+)"', s) or [None, ''])[1][:2].lower()
            if page_lang != lang:
                continue
            entries.append(entry(r, s, lang))
            added[lang].append(r)
        out[lang] = entries
    return out, added


def main():
    out, added = complete()
    total = sum(len(v) for v in added.values())
    if '--check' in sys.argv:
        if total:
            print('Page Recherche : %d page(s) du sitemap absente(s) de l’index (%s) : python3 scripts/complete_search_index.py'
                  % (total, ', '.join(added['fr'][:4] + added['en'][:2])))
            return 1
        print('Page Recherche : toutes les pages du sitemap sont dans l’index')
        return 0
    base = (ROOT / sys.argv[sys.argv.index('--out') + 1]).resolve() if '--out' in sys.argv else ROOT
    for lang, path in IDX.items():
        target = base / path.relative_to(ROOT)
        if base != ROOT and not added[lang]:
            continue
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(json.dumps(out[lang], ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
        print(target.relative_to(ROOT), len(out[lang]), 'entrées,', len(added[lang]), 'ajoutée(s)')
    if not total:
        print('Page Recherche : rien à ajouter')
    return 0


if __name__ == '__main__':
    sys.exit(main())
