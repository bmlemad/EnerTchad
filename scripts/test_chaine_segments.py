# -*- coding: utf-8 -*-
"""Intégration de la chaîne : les quatre segments se tiennent (audit du 17 décembre 2026, « Valider » du DG).

Échoue si, dans les sources :
  1. une page d'entrée de segment (FR et EN) ne s'ouvre pas sur son rang dans la chaîne, « Segment 0N · <nom> » ;
  2. une page d'entrée ne renvoie pas vers ses voisins de chaîne (01 ↔ 03 ↔ 02 ↔ 04 : le brut va de la production
     à la mini-raffinerie au champ, les produits partent ensuite vers les dépôts, puis vers la distribution) ;
  3. la page du projet Rig-Rig n'est pas rangée sous /petrochimie/ (raffinage), ou une page publiée renvoie encore
     vers son ancienne adresse /aval/rig-rig (communiqués exceptés : jamais réécrits, la redirection les sert) ;
  3 bis. la page Mini-raffinerie modulaire n'est pas rangée sous /petrochimie/raffinage (audit de la distribution du
     20 décembre 2026), ou une page courante renvoie encore vers /aval/raffinage (communiqués, carnets datés et
     sources des PDF exceptés : la redirection permanente les sert) ;
  4. Ingénierie & Services ne se présente plus « au service des quatre segments » ;
  5. le bloc « Place dans la chaîne » manque sur un segment (FR, EN, AR) ou le schéma des flux sur Le Groupe.
"""
import re
import subprocess
import sys

HUBS = {
    'amont': ('amont/index.html', 'pole-amont-en.html', 'Segment 01 · Exploration &amp; Production', 'Segment 01 · Exploration &amp; Production'),
    'inter': ('intermediaire/index.html', 'pole-intermediaire-en.html', 'Segment 02 · Transport &amp; Logistique', 'Segment 02 · Transport &amp; Logistics'),
    'petro': ('petrochimie/index.html', 'pole-enerchimie-en.html', 'Segment 03 · Raffinage &amp; Pétrochimie', 'Segment 03 · Refining &amp; Petrochemicals'),
    'aval': ('aval/index.html', 'pole-aval-en.html', 'Segment 04 · Distribution &amp; Commercialisation', 'Segment 04 · Distribution &amp; Marketing'),
}
HREF = {
    'amont': ('/amont/', '/pole-amont-en'), 'inter': ('/intermediaire/', '/pole-intermediaire-en'),
    'petro': ('/petrochimie/', '/pole-enerchimie-en'), 'aval': ('/aval/', '/pole-aval-en'),
}
NEIGHBOURS = {'amont': ['petro'], 'petro': ['amont', 'inter'], 'inter': ['petro', 'aval'], 'aval': ['inter']}

gaps = []


def read(path):
    with open(path, encoding='utf-8') as f:
        return f.read()


def main_of(html):
    m = re.search(r'<main\b[\s\S]*?</main>', html)
    return m.group(0) if m else html


for seg, (fr, en, kfr, ken) in HUBS.items():
    for path, kicker, lang in ((fr, kfr, 0), (en, ken, 1)):
        html = read(path)
        if f'<p class="pp-k">{kicker}</p>' not in html:
            gaps.append(f'{path} : accroche « {kicker} » absente')
        links = set(re.findall(r'href="([^"#?]+)', main_of(html)))
        for other in NEIGHBOURS[seg]:
            target = HREF[other][lang]
            if not ({target, target.rstrip('/')} & links):
                gaps.append(f'{path} : aucun lien vers son voisin de chaîne {target}')

# 5. Bloc « Place dans la chaîne » (texte validé par le DG le 17 déc. 2026) et schéma des flux sur Le Groupe.
for seg, (fr, en, _, _) in HUBS.items():
    for path in (fr, en):
        html = read(path)
        if 'id="chaine"' not in html or 'data-et-chaine' not in html:
            gaps.append(f'{path} : bloc « Place dans la chaîne » absent')
for path in ('ar-amont.html', 'ar-intermediaire.html', 'ar-aval.html'):
    if 'data-et-chaine-ar' not in read(path):
        gaps.append(f'{path} : tableau de la place dans la chaîne absent')
for path in ('groupe.html', 'groupe-en.html'):
    if 'data-et-flux' not in read(path):
        gaps.append(f'{path} : schéma des flux entre segments absent')

for path in ('petrochimie/rig-rig.html', 'petrochimie/rig-rig-en.html'):
    try:
        html = read(path)
    except FileNotFoundError:
        gaps.append(f'{path} absent : la page Rig-Rig doit être rangée sous /petrochimie/')
        continue
    if '/petrochimie/rig-rig' not in html.split('</head>')[0]:
        gaps.append(f'{path} : adresse canonique hors de /petrochimie/')

EXEMPT = re.compile(r'^(communique/|communiques(-en)?\.html$|presse(-en)?\.html$|out/|reports/|node_modules/)')
files = subprocess.run(['git', 'ls-files', '*.html', '*.js', '*.json', '*.xml'], capture_output=True, text=True,
                       check=True).stdout.split()
for f in files:
    if EXEMPT.search(f) or f in ('redirects.json', 'scripts/test_chaine_segments.py'):
        continue
    try:
        if '/aval/rig-rig' in read(f):
            gaps.append(f'{f} : lien vers l’ancienne adresse /aval/rig-rig')
    except (UnicodeDecodeError, FileNotFoundError):
        pass

for path in ('petrochimie/raffinage.html', 'petrochimie/raffinage-en.html'):
    try:
        html = read(path)
    except FileNotFoundError:
        gaps.append(f'{path} absent : la mini-raffinerie doit être rangée sous /petrochimie/')
        continue
    if '/petrochimie/raffinage' not in html.split('</head>')[0]:
        gaps.append(f'{path} : adresse canonique hors de /petrochimie/')
EXEMPT_DATES = re.compile(r'^(journal-|docs-sources/|docs/)')
for f in files:
    if EXEMPT.search(f) or EXEMPT_DATES.search(f) or f in ('redirects.json', 'scripts/test_chaine_segments.py'):
        continue
    try:
        if '/aval/raffinage' in read(f):
            gaps.append(f'{f} : lien vers l’ancienne adresse /aval/raffinage')
    except (UnicodeDecodeError, FileNotFoundError):
        pass
for path in ('aval/distribution.html', 'aval/commercialisation.html', 'aval/produits.html', 'aval/reseau.html'):
    html = read(path)
    i = html.find('aria-label="Continuer dans la Distribution"')
    if i >= 0 and '/petrochimie/' in html[i:html.find('</nav>', i)]:
        gaps.append(f'{path} : « Continuer dans la Distribution » propose une page du segment Raffinage & Pétrochimie')

for path, words in (('enerconseils/index.html', 'Au service des quatre segments'),
                    ('engineering-services-en.html', 'Serving the Group’s four segments')):
    if words not in read(path):
        gaps.append(f'{path} : « {words} » absent')

if gaps:
    print('Chaîne des segments : écarts')
    for g in gaps:
        print(' -', g)
    sys.exit(1)
print('Chaîne des segments : 4 segments numérotés, voisins liés, Rig-Rig et mini-raffinerie sous /petrochimie/, I&S au service des quatre')
