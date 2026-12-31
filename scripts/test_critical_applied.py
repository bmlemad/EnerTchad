# -*- coding: utf-8 -*-
"""Lot 85 : chaque jeu de CSS critique (scripts/critical/*.json listé dans CRITICAL_FILES) doit rester
appliqué à ses pages exportées. La garde de scripts/next/critical.mjs laisse une page intacte dès qu'une
feuille change d'empreinte (?v=) sans ré-extraction : la page redevient bloquante sans qu'aucun contrôle
ne le signale (constaté sur /boutique/clients après le lot 81, mesure du 1er novembre 2026).
Contrôle après « npm run build » : pour chaque jeu, chaque page listée porte un <style data-et-crit>,
chaque feuille du jeu a l'empreinte publiée (.generated/fingerprints.json), et la page existe dans out/.
7 décembre 2026 (dérive) : l'empreinte ne suffit pas. Recaler ?v= à la main sans recopier la règle modifiée laisse
une règle périmée peinte avant la feuille (pole.json gardait .72rem quand pole-premium.css était passée à .75rem ;
les jeux arabes portaient un !important absent de premium-chrome.css). Chaque bloc de déclarations du jeu doit
donc figurer tel quel dans la feuille publiée (out/assets/chrome/) ; le sélecteur n'est pas comparé, Chrome le
renvoie normalisé à l'extraction."""
from html.parser import HTMLParser
import json
import os
import re
import sys

class HeadStylesheets(HTMLParser):
    """Collect actual stylesheet elements in the head, excluding only the
    documented independent mobile-bar stylesheet."""
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.in_head = False
        self.links = []
        self.preloads = []

    def handle_starttag(self, tag, attrs):
        if tag == 'head':
            self.in_head = True
        if self.in_head and tag == 'link':
            a = dict(attrs)
            if 'stylesheet' in (a.get('rel') or '').lower().split() and a.get('id') != 'nezbar-autonome':
                self.links.append(a)
            if a.get('rel') == 'preload' and a.get('as') == 'style':
                self.preloads.append(a)

    def handle_endtag(self, tag):
        if tag == 'head':
            self.in_head = False


def blocking_contract(html, expected, groups):
    parser = HeadStylesheets()
    parser.feed(html)
    actual = [a.get('href') for a in parser.links]
    active = all((a.get('media') or 'all').strip().lower() == 'all'
                 and 'disabled' not in a and 'data-et-defer' not in a
                 and 'data-h' not in a for a in parser.links)
    residual = any(x in html for x in ('data-et-crit', 'data-et-defer', 'id="et-defer-css"'))
    inline = re.findall(r'<style id="et-home-signature" data-et-home-css-inline="([a-f0-9]{12})">([\s\S]*?)</style>',html)
    inline_ok = len(inline)==1 and inline[0][0]==fp['home-signature-2027.css'] and inline[0][1]==open(os.path.join(ROOT,'out/assets/chrome/home-signature-2027.css'),encoding='utf-8').read()
    ordered = inline_ok and html.index('id="et-bg-hero-preload"') < html.index('<style') and html.index('data-et-home-css-inline') > html.rindex('rel="stylesheet"')
    partition = [a.get('data-et-home-route-css') for a in parser.links]
    grouped = [','.join(s['name'] for g in groups if g['delivery']=='link' for s in g['sources'])]
    inline_groups = [g for g in groups if g['delivery']=='inline']
    bodies = re.findall(r'<style id="([\w-]+)" data-et-home-route-css="([^"]+)" data-et-home-route-inline="([a-f0-9]{12})">([\s\S]*?)</style>',html)
    expected_bodies=[(g['sources'][0]['name'][:-4],g['sources'][0]['name'],g['hash'],open(os.path.join(ROOT,'out/assets/chrome',g['name']),encoding='utf-8').read()) for g in inline_groups]
    route_inline_ok=bodies==expected_bodies and len(bodies)==2 and all(html.rindex('rel="stylesheet"')<html.index('data-et-home-route-inline="'+g['hash']+'"')<html.index('data-et-home-css-inline') for g in inline_groups)
    # The single FR/EN fingerprinted blocking bundle may be discovered before
    # the inline layers. It must be a pure preload of the identical URL,
    # immediately after the high-priority hero hint, not another stylesheet.
    # No extra requests or weakening of the critical CSS rules are allowed.
    preload = {'rel': 'preload', 'as': 'style', 'data-et-home-css-preload': 'combined', 'href': expected[0]}
    pure_hint = f'<link rel="preload" as="style" data-et-home-css-preload="combined" href="{expected[0]}">'
    hero = re.search(r'<link\b[^>]*\bid="et-bg-hero-preload"[^>]*>', html)
    preload_ok = (len(expected) == 1 and parser.preloads == [preload] and hero is not None
                  and html[hero.end():].startswith(pure_hint) and html.count(pure_hint) == 1
                  and html.index(pure_hint) < html.index('rel="stylesheet"'))
    return route_inline_ok and actual == expected and partition == grouped and active and not residual and preload_ok and inline_ok and ordered, actual


ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(ROOT, 'scripts/next/critical.mjs'), encoding='utf-8').read()
files = re.findall(r"'(scripts/critical/[^']+\.json)'", src.split('CRITICAL_FILES')[1].split(';')[0])
fp = json.load(open(os.path.join(ROOT, '.generated/fingerprints.json'), encoding='utf-8'))
home_partition = json.load(open(os.path.join(ROOT,'.generated/home-route-css.json'),encoding='utf-8'))
assert len(home_partition['groups']) == 4
assert [s['name'] for g in home_partition['groups'] for s in g['sources']] == ['bundle_head_b2.css','bundle_core_a1.css','reglage-luminosite.css','nav_a.css','premium-chrome.css','clarity-20261005.css','home-2026.css','immersif-2026.css']
BLOCK = re.compile(r'\{([^{}]*)\}')
published, rules = {}, 0
errors, pages, blocking_pages = [], 0, 0
for f in files:
    path = os.path.join(ROOT, f)
    if not os.path.exists(path):
        errors.append(f'{f} : fichier absent')
        continue
    s = json.load(open(path, encoding='utf-8'))
    for name, sheet in s['sheets'].items():
        if fp.get(name) != sheet['v']:
            errors.append(f'{f} : {name} extrait avec ?v={sheet["v"]}, feuille publiée ?v={fp.get(name)} — ré-extraire le jeu')
        pub = os.path.join(ROOT, 'out/assets/chrome', name)
        if name not in published:
            published[name] = open(pub, encoding='utf-8').read() if os.path.exists(pub) else None
        text = published[name]
        if text is None:
            errors.append(f'{f} : {name} absente de out/assets/chrome')
            continue
        for body in BLOCK.findall(sheet['css']):
            body = body.strip()
            if not body:
                continue
            rules += 1
            if body not in text:
                errors.append(f'{f} : {name} — règle périmée, absente de la feuille publiée : {body[:90]}')
    for page in s['pages']:
        exported = 'stim/ingenierie.html' if page == 'enerconseils/index.html' else page
        out = os.path.join(ROOT, 'out', exported)
        if not os.path.exists(out):
            errors.append(f'{f} : page {page} absente de out/')
            continue
        pages += 1
        html = open(out, encoding='utf-8').read()
        if s.get('delivery') == 'blocking':
            # Exception explicite, réservée aux deux accueils FR/EN.
            # Ne jamais transformer une régression d'empreinte en succès silencieux.
            blocking_pages += 1
            if f not in ('scripts/critical/home-fr.json', 'scripts/critical/home-en.json') or page not in ('index.html', 'index-en.html'):
                errors.append(f'{f} : {page} variante bloquante non autorisée')
            assert [source['name'] for g in home_partition['groups'] for source in g['sources']]==s['order']
            merged = home_partition['combined']
            expected = [f'/assets/chrome/{merged["name"]}?v={merged["hash"]}']
            # Signature 2027 : la nouvelle feuille propre à l'accueil doit être
            # bloquante, unique, versionnée, et appliquée en dernier (intégrée exactement).
            signature = 'home-signature-2027.css'
            if 'data-et-signature="2027"' in html:
                if not fp.get(signature) or not os.path.isfile(os.path.join(ROOT, 'out/assets/chrome', signature)):
                    errors.append(f'{f} : {page} feuille Signature absente du registre ou export')

            valid, actual = blocking_contract(html, expected, home_partition['groups'])
            if not valid:
                errors.append(f'{f} : {page} feuilles bloquantes/préchargements absents, dupliqués, désactivés, hors ordre ou chargeur résiduel : attendu {expected}, constaté {actual}')
        elif s.get('delivery') not in (None, 'deferred'):
            errors.append(f'{f} : stratégie CSS inconnue')
        elif 'data-et-crit' not in html:
            errors.append(f'{f} : {page} sans CSS critique en ligne')
for e in errors:
    print('KO', e)
print(f'{len(files)} jeux, {pages} pages ({blocking_pages} variantes bloquantes explicites), {rules} règles comparées, {len(errors)} défaut(s)')
sys.exit(1 if errors or pages < 100 or rules < 5000 else 0)
