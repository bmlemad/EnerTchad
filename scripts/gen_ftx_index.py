#!/usr/bin/env python3
"""Index plein texte de la recherche du menu (Ctrl+K) : assets/chrome/ftx_fr.json et ftx_en.json.

La palette de recherche complète sa liste de rubriques par une recherche dans le texte des pages.
Son index était tenu à la main : au 3 décembre 2026, 58 des 148 pages françaises du sitemap en étaient
absentes (Groupe, Stratégie, Rig-Rig, tous les communiqués…). Ce script le reconstruit à partir du
sitemap et du texte de chaque page.

    python3 scripts/gen_ftx_index.py            écrit les deux index suivis par git
    python3 scripts/gen_ftx_index.py --out out  écrit les deux index dans l'export (appelé en fin de construction)
    python3 scripts/gen_ftx_index.py --check    dit si les index suivis sont à jour

Format attendu par assets/chrome/c_abd9013c3955.js : [{"u": route, "t": titre, "b": mots}], où « b » est
la liste triée des mots de la page, en minuscules et sans accents, séparés par « | » ; la palette y cherche chaque mot de la
requête par sous-chaîne. Les mots composés (rig-rig, cp-2026-021) sont gardés entiers en plus de leurs parties.
"""
import html, json, re, sys, unicodedata
from pathlib import Path
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parent.parent
NS = '{http://www.sitemaps.org/schemas/sitemap/0.9}loc'
OUT = {'fr': ROOT / 'assets/chrome/ftx_fr.json', 'en': ROOT / 'assets/chrome/ftx_en.json'}
MAX_WORDS = 1100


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


def norm(s):
    s = unicodedata.normalize('NFD', s.lower())
    return ''.join(ch for ch in s if unicodedata.category(ch) != 'Mn')


def words(text):
    text = norm(text).replace('’', "'")
    out = set()
    for w in re.findall(r"[a-z0-9]+(?:-[a-z0-9]+)*", text):
        if len(w) >= 3:
            out.add(w)
        for part in w.split('-'):
            if len(part) >= 3:
                out.add(part)
    return out


def entry(route, src):
    s = src.read_text(encoding='utf-8')
    lang = (re.search(r'<html[^>]*\blang="([a-zA-Z-]+)"', s) or [None, ''])[1][:2].lower()
    if lang not in OUT:
        return None, None
    title = html.unescape((re.search(r'<title>([\s\S]*?)</title>', s) or [None, ''])[1]).strip()
    title = re.sub(r'\s*[|·—–-]\s*EnerTchad\s*$', '', title).strip() or title
    desc = html.unescape((re.search(r'<meta\s+name="description"\s+content="([^"]*)"', s) or [None, ''])[1])
    m = re.search(r'<main[\s\S]*?</main>', s)
    body = m.group(0) if m else s
    body = re.sub(r'<(script|style|svg|template|noscript)\b[\s\S]*?</\1>', ' ', body)
    body = html.unescape(re.sub(r'<[^>]+>', ' ', body))
    ws = sorted(words(title + ' ' + desc + ' ' + body))[:MAX_WORDS]
    # Séparateur « | » et non l'espace : triés par ordre alphabétique, deux mots voisins formeraient des expressions
    # que la page ne contient pas, prises pour du texte par les contrôles de doctrine.
    return lang, {'u': route, 't': title, 'b': '|'.join(ws)}


def build():
    routes = [(e.text or '').replace('https://enertchad.com', '') or '/' for e in ET.parse(ROOT / 'sitemap.xml').getroot().iter(NS)]
    idx = {'fr': [], 'en': []}
    seen = set()
    kept = {l: {x['u']: x for x in json.loads(OUT[l].read_text(encoding='utf-8'))} if OUT[l].is_file() else {} for l in OUT}
    for r in routes:
        if r in seen:
            continue
        seen.add(r)
        src = source(r)
        if src is None:
            # page servie hors du dépôt statique (module applicatif) : on garde l'entrée existante, s'il y en a une
            for l in OUT:
                for u in (r, '/' + r.rsplit('/', 1)[-1]):
                    if u in kept[l] and kept[l][u] not in idx[l]:
                        idx[l].append(kept[l][u])
            continue
        lang, e = entry(r, src)
        if e:
            idx[lang].append(e)
    return {l: json.dumps(sorted(v, key=lambda x: x['u']), ensure_ascii=False, separators=(',', ':')) + '\n' for l, v in idx.items()}


def main():
    data = build()
    if '--check' in sys.argv:
        stale = [str(OUT[l].relative_to(ROOT)) for l in OUT if not OUT[l].is_file() or OUT[l].read_text(encoding='utf-8') != data[l]]
        if stale:
            print('Index de recherche du menu à régénérer (' + ', '.join(stale) + ') : python3 scripts/gen_ftx_index.py')
            return 1
        print('Index de recherche du menu : à jour (%d pages FR, %d pages EN)' % tuple(len(json.loads(data[l])) for l in ('fr', 'en')))
        return 0
    base = ROOT
    if '--out' in sys.argv:
        # construction : l'index part dans l'export, calculé sur les pages du jour, sans toucher aux fichiers suivis
        base = (ROOT / sys.argv[sys.argv.index('--out') + 1]).resolve()
    for l in OUT:
        target = base / OUT[l].relative_to(ROOT)
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(data[l], encoding='utf-8')
        print(target.relative_to(ROOT), len(json.loads(data[l])), 'pages', len(data[l]) // 1024, 'Ko')
    return 0


if __name__ == '__main__':
    sys.exit(main())
