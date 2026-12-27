# -*- coding: utf-8 -*-
"""Modèle de distribution (audit du 20 décembre 2026, textes T1 à T6 validés par le DG).

Échoue si, dans les sources :
  1. « Modèle de distribution » (FR, EN) ne nomme plus ses sources (Djermaya, l'import), ses hubs et relais,
     l'ordre « professionnels d'abord, puis les stations » et le prix officiel de chaque province ;
  2. une page du segment présente encore « trois offres B2B », ou la gestion des flottes et l'ingénierie
     comme des offres propres d'EnerTchad (elles sont confiées à GALYAM PROCUREMENT et à STIM SA) ;
  3. les formules de franchise, dépositaire et co-investissement reviennent au lieu des trois formules
     d'exploitation (stations de référence, location-gérance, stations partenaires) ;
  4. une « filiale dédiée » aux stations réapparaît (les stations relèvent du cœur de métier d'EnerTchad) ;
  5. l'ancien vocabulaire revient sur les pages du segment : prix ARSAT, juste prix, prix homologué,
     stations-hubs, hubs-dépôts (et leurs équivalents anglais).
"""
import re
import sys

def read(p):
    with open(p, encoding='utf-8') as f:
        return f.read()

def text(p):
    s = re.sub(r'<script\b.*?</script>|<style\b.*?</style>|<!--.*?-->', ' ', read(p), flags=re.S)
    return re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', s)).replace('\u00a0', ' ').replace('\u202f', ' ')

gaps = []
MODEL = {
    'aval/distribution.html': ['raffinerie de Djermaya', 'l’import', 'trois hubs', 'deux relais', 'les professionnels d’abord', 'puis les stations',
                               'prix officiel de chaque province', 'transporteurs sous contrat', 'GALYAM PROCUREMENT', 'STIM SA',
                               'Trois façons d’exploiter une station EnerTchad, une seule norme.'],
    'aval/distribution-en.html': ['Djermaya refinery', 'imports', 'three hubs', 'two relay depots', 'professional customers first', 'then stations',
                                  'official price', 'contracted carriers', 'GALYAM PROCUREMENT', 'STIM SA',
                                  'Three ways to run an EnerTchad station, one standard.'],
}
for path, words in MODEL.items():
    t = text(path)
    for w in words:
        if w not in t:
            gaps.append(f'{path} : « {w} » absent')

OFFER = {'aval/commercialisation.html': 'Une offre EnerTchad, deux services de partenaires', 'clients.html': 'Une offre EnerTchad, deux services de partenaires',
         'aval/commercialisation-en.html': 'One EnerTchad offer, two partner services', 'clients-en.html': 'One EnerTchad offer, two partner services'}
for path, title in OFFER.items():
    if title not in text(path):
        gaps.append(f'{path} : titre « {title} » absent')

FR = ['aval/index.html', 'aval/distribution.html', 'aval/commercialisation.html', 'aval/reseau.html', 'aval/produits.html', 'aval/boutique.html', 'clients.html']
EN = ['aval-en.html', 'aval/distribution-en.html', 'aval/commercialisation-en.html', 'aval/reseau-en.html', 'aval/produits-en.html', 'aval/boutique-en.html', 'clients-en.html']
OLD_FR = re.compile(r'(?i)trois offres B2B|prix ARSAT|tarif ARSAT|juste prix|prix justes?\b|prix homologu|stations?-hubs?|hubs-dépôts|filiale dédiée|franchise, dépositaire|co-investissement')
OLD_EN = re.compile(r'(?i)three B2B offers|ARSAT price|ARSAT tariff|fair prices?\b|approved prices?\b|hub[- ]stations?|hub-depots?|dedicated subsidiary|franchising, depositaries|co-investment')
for files, pat in ((FR, OLD_FR), (EN, OLD_EN)):
    for path in files:
        for m in sorted(set(pat.findall(text(path)))):
            gaps.append(f'{path} : ancien vocabulaire « {m} »')

lib = read('lib/tchadium-positioning.js')
if re.search(r'filiale dédiée|filiale à part entière|dedicated subsidiary|subsidiary in its own right', lib):
    gaps.append('lib/tchadium-positioning.js : « filiale dédiée » aux stations')

# Stratégie et index de recherche : pas de filiale dédiée aux stations (décision du DG du 27 décembre 2026).
for path in ('strategie.html', 'strategie-en.html', 'assets/data/recherche-fr.json', 'assets/data/recherche-en.json'):
    if re.search(r'filiale dédiée|dedicated subsidiary', read(path)):
        gaps.append(f'{path} : « filiale dédiée » aux stations')

if gaps:
    print('Modèle de distribution : écarts')
    for g in gaps:
        print(' -', g)
    sys.exit(1)
print('Modèle de distribution : sources, hubs et relais, professionnels d’abord, prix officiel, offre EnerTchad et partenaires, '
      'trois formules de stations, vocabulaire unique (FR, EN)')
