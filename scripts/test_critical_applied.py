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


def home_contract(html, expected, sheetset):
    parser = HeadStylesheets()
    parser.feed(html)
    actual = [a.get('href') or a.get('data-h') for a in parser.links]
    selective = sheetset.get('delivery') == 'selective'
    defer = ['bundle_head_b2.css','bundle_core_a1.css','premium-chrome.css'] if selective else []
    if selective and sheetset.get('defer') != defer:
        return False, actual
    active = True
    for a, href in zip(parser.links, actual):
        name = (href or '').split('?')[0].rsplit('/',1)[-1]
        if name in defer:
            active &= a.get('media')=='not all' and 'data-et-defer' in a and a.get('data-h')==href and 'href' not in a and 'disabled' not in a
        else:
            active &= (a.get('media') or 'all').strip().lower()=='all' and not any(k in a for k in ('disabled','data-et-defer','data-h'))
    head = html.split('</head>',1)[0]
    inline = re.findall(r'<style id="et-home-signature" data-et-home-css-inline="([a-f0-9]{12})">([\s\S]*?)</style>',head)
    inline_ok = len(inline)==1 and inline[0][0]==fp['home-signature-2027.css'] and inline[0][1]==open(os.path.join(ROOT,'out/assets/chrome/home-signature-2027.css'),encoding='utf-8').read()
    ordered = inline_ok and head.index('id="et-bg-hero-preload"') < head.index('<style') and head.index('data-et-home-css-inline') > head.rindex('rel="stylesheet"')
    critical = re.findall(r'<style data-et-crit="([^"]+)">([\s\S]*?)</style>',head)
    fallback = re.findall(r'<noscript>((?:<link[^>]+rel="stylesheet"[^>]*>)+)</noscript>',html)
    valid_defer = [name for name,_ in critical]==defer
    if selective:
        valid_defer &= html.count('id="et-defer-css"')==1 and len(fallback)==1
        valid_defer &= [a.get('href') for a in parser.links if a.get('data-h')] == [None]*len(defer)
        # Every extracted declaration is still in the critical style and in the
        # original full sheet, at the adjacent original stylesheet position.
        for name, css in critical:
            fullurl = next((url for url in expected if '/'+name+'?' in url),'')
            tag = re.search(r'<style data-et-crit="'+re.escape(name)+r'">[\s\S]*?</style><link[^>]*data-et-defer[^>]*data-h="'+re.escape(fullurl)+r'"[^>]*>', head)
            valid_defer &= bool(tag) and all(body.strip() in css for body in BLOCK.findall(sheetset['sheets'][name]['css']) if body.strip())
        urls = re.findall(r'href="([^"]+)"',fallback[0]) if len(fallback)==1 else []
        valid_defer &= urls==[u for u in expected if u.split('?')[0].rsplit('/',1)[-1] in defer]
    else:
        valid_defer &= not any(x in html for x in ('data-et-crit','data-et-defer','id="et-defer-css"'))
    return actual==expected and active and valid_defer and not parser.preloads and inline_ok and ordered, actual


ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(ROOT, 'scripts/next/critical.mjs'), encoding='utf-8').read()
files = re.findall(r"'(scripts/critical/[^']+\.json)'", src.split('CRITICAL_FILES')[1].split(';')[0])
fp = json.load(open(os.path.join(ROOT, '.generated/fingerprints.json'), encoding='utf-8'))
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
        if s.get('delivery') in ('blocking', 'selective'):
            # Exception explicite, réservée aux deux accueils FR/EN.
            # Ne jamais transformer une régression d'empreinte en succès silencieux.
            blocking_pages += 1
            if f not in ('scripts/critical/home-fr.json', 'scripts/critical/home-en.json') or page not in ('index.html', 'index-en.html'):
                errors.append(f'{f} : {page} variante bloquante non autorisée')
            expected = [f'/assets/chrome/{name}?v={s["sheets"][name]["v"]}' for name in s['order']]
            # Signature 2027 : la nouvelle feuille propre à l'accueil doit être
            # bloquante, unique, versionnée, et appliquée en dernier (intégrée exactement).
            signature = 'home-signature-2027.css'
            if 'data-et-signature="2027"' in html:
                if not fp.get(signature) or not os.path.isfile(os.path.join(ROOT, 'out/assets/chrome', signature)):
                    errors.append(f'{f} : {page} feuille Signature absente du registre ou export')

            valid, actual = home_contract(html, expected, s)
            if not valid:
                errors.append(f'{f} : {page} contrat CSS des accueils non conforme (feuilles, empreintes, ordre, différé et repli) : attendu {expected}, constaté {actual}')
        elif s.get('delivery') not in (None, 'deferred'):
            errors.append(f'{f} : stratégie CSS inconnue')
        elif 'data-et-crit' not in html:
            errors.append(f'{f} : {page} sans CSS critique en ligne')
for e in errors:
    print('KO', e)
print(f'{len(files)} jeux, {pages} pages ({blocking_pages} variantes Home explicites), {rules} règles comparées, {len(errors)} défaut(s)')
sys.exit(1 if errors or pages < 100 or rules < 5000 else 0)
