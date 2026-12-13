# -*- coding: utf-8 -*-
"""Organisation en cinq segments. Décision du DG du 2 décembre 2026, qui remplace celle du 25 novembre (#300, #306) :
EnerTchad compte cinq segments — Exploration & Production, Transport & Logistique, Raffinage & Pétrochimie
(accueil /petrochimie/), Distribution & Commercialisation (accueil /aval/), Ingénierie & Services — et trois
fonctions techniques. Le raffinage quitte la distribution pour rejoindre la pétrochimie ; les adresses ne changent pas.

13 décembre 2026 (décision du DG, « Détache ingénierie et services des segments cœur du métier pétrolier ») : la chaîne
compte quatre segments numérotés 01 à 04 ; Ingénierie & Services reste, hors numérotation, « au service des quatre ».
La règle 2 est inversée : « 5 / cinq / five segments » est refusé sur les pages et les données publiées. Les documents
(PDF, Data Book : docs/, docs-sources/) restent à aligner dans un lot séparé et ne sont pas lus ici.

Échoue si une page, une donnée ou un index de recherche publié :
  1. nomme encore le segment « Raffinage & Distribution » / « Refining & Distribution » ;
  2. annonce « 5 / cinq / five » segments (inversée le 13 décembre 2026, voir ci-dessus) ;
  3. porte un compteur data-count dont la valeur diffère du nombre affiché.
Exceptions : communiqués et articles datés (jamais réécrits), listes Communiqués et Presse qui reprennent leur texte,
étiquettes de catégorie d'articles datés reprises dans les listes, notes « formulation corrigée le 23 octobre 2026 »,
pages arabes (en attente de relecture native).
"""
import json
import html, re, subprocess, sys

EXEMPT = re.compile(r'^(communique/|communiques(-en)?\.html$|presse(-en)?\.html$|docs/|docs-sources/|carnets/|_subsites/|out/|node_modules/|scripts/|lib/|qa/|ar[-.])|journal-')
OLD_NAME = re.compile(r'(?i)Raffinage[\s\u00a0]*(?:&amp;|&)[\s\u00a0]*Distribution|Refining[\s\u00a0]*(?:&amp;|&)[\s\u00a0]*Distribution')
# étiquette « date · catégorie » ou « rubrique · catégorie » d'un article daté, reprise telle quelle dans une liste
DATED_TAG = re.compile(r'(?:\d{4}|Industrie|Industry)[\s ]*·[\s ]*$|class="jn-kick">$')
FOUR = re.compile(r'(?i)(?<![\d.,])(?:4|quatre|four)(?:\s|&nbsp;|&#160;| |<[^>]+>)*(?:industrial\s+)?segments?\b')
FIVE = re.compile(r'(?i)(?<![\d.,])(?:5|cinq|five)(?:\s|&nbsp;|&#160;|\u00a0|<[^>]+>)*(?:industrial\s+|business\s+)?segments?\b')
# commentaires de mise en page et note de navigation datés, mots-clés de recherche (non affichés)
FIVE_OK = re.compile(r'grille-sans-orpheline|/\* Les cinq segments de la chaîne de valeur en 3 \+ 2|Adresses existantes conservées\.|"k": ?"|\bk:\'')
FOUR_OK = re.compile(r'formulation corrigée le 23 octobre|wording corrected on 23 October|Cette doctrine oriente les quatre segments|This doctrine guides the four segments')

gaps, n = [], 0
files = subprocess.run(['git', 'ls-files', '*.html', '*.json', '*.js', '*.txt', '*.md'],
                       capture_output=True, text=True, check=True).stdout.split()
for f in files:
    if EXEMPT.search(f):
        continue
    s = open(f, encoding='utf-8', errors='ignore').read()
    if re.match(r'assets/data/recherche-(fr|en)\.json$', f):
        # index de la page Recherche : les entrées des communiqués reprennent leur titre publié, tel quel
        s = json.dumps([e for e in json.loads(s) if not e['u'].startswith('/communique/')], ensure_ascii=False)
    n += 1
    for m in OLD_NAME.finditer(s):
        if DATED_TAG.search(s[max(0, m.start() - 30):m.start()]) or re.match(r'[\s\u00a0]*·[\s\u00a0]*(?:Économie|Economy)', s[m.end():m.end() + 16]):
            continue
        gaps.append(f'{f}: « {m.group(0)} » — le segment s’appelle Raffinage & Pétrochimie (/petrochimie/) ou Distribution & Commercialisation (/aval/)')
    for m in FIVE.finditer(s):
        if FIVE_OK.search(s[max(0, m.start() - 200):m.end() + 60]):
            continue
        gaps.append(f'{f}: « {re.sub(r"<[^>]+>", " ", m.group(0))} » — quatre segments, plus Ingénierie & Services (décision du 13 décembre 2026)')
    for m in re.finditer(r'<(\w+)[^>]*\bdata-count="([^"]+)"[^>]*>(.*?)</\1>', s, re.S):
        txt = html.unescape(re.sub(r'<[^>]+>', '', m.group(3))).replace(' ', ' ').replace(' ', ' ')
        num = re.search(r'\d[\d ]*(?:[.,]\d+)?', txt)
        try:
            ok = num is not None and abs(float(num.group(0).replace(' ', '').replace(',', '.')) - float(m.group(2))) < 1e-9
        except ValueError:
            ok = False
        if not ok:
            gaps.append(f'{f}: compteur data-count="{m.group(2)}" mais texte « {txt.strip()[:40]} »')

print('\n'.join(gaps) or f'Segments : OK ({n} fichiers lus)')
sys.exit(1 if gaps else 0)
