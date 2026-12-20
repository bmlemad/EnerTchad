#!/usr/bin/env python3
"""Cohérence des cartes du site — audit des cartes du 19 décembre 2026 (recommandation 9).

Vérifie dans les sources :
  1. la carte énergétique (FR/EN) et la carte des cibles (FR/EN) placent les cinq dépôts décidés
     le 22 novembre 2026 : hubs de N'Djamena, Moundou et Abéché, relais de Sarh et Faya-Largeau ;
  2. leurs descriptions alternatives nomment les cinq dépôts ;
  3. la carte Distribution & Commercialisation du Groupe commence par l'approvisionnement
     professionnel (décision du 14 décembre 2026 : distribution d'abord) ;
  4. l'offre est la carte carburant EnerTchad, la gestion de flotte est confiée à GALYAM ;
  5. Transport & Logistique n'affiche aucun référentiel de pipeline ;
  6. hors de l'Atlas, l'oléoduc d'export est attribué à TOTCO–COTCO ;
  7. l'Atlas ne présente pas Sédigui comme concession et place Rig-Rig.
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
errors = []


def read(path):
    return (ROOT / path).read_text(encoding='utf-8')


MAPS = [
    ('assets/img/tchad/carte-energetique.svg', 'relais', r'<desc>(.*?)</desc>'),
    ('assets/img/tchad/carte-energetique-en.svg', 'relay', r'<desc>(.*?)</desc>'),
    ('cibles-2030.html', 'relais', r'<desc id="copsD">(.*?)</desc>'),
    ('cibles-2030-en.html', 'relay', r'<desc id="copsD">(.*?)</desc>'),
]
DEPOTS = ['N’Djamena', 'Moundou', 'Abéché', 'Sarh', 'Faya-Largeau']

for path, relay, desc_re in MAPS:
    s = read(path)
    labels = [re.sub(r'<[^>]+>', '', t) for t in re.findall(r'<text[^>]*>(.*?)</text>', s, re.S)]
    for town in DEPOTS:
        if not any(town in label for label in labels):
            errors.append(f'{path} : dépôt absent de la carte — {town}')
    for town in ('Sarh', 'Faya-Largeau'):
        if f'{town} · {relay}' not in labels:
            errors.append(f'{path} : {town} doit être marqué « {relay} »')
    m = re.search(desc_re, s, re.S)
    if not m:
        errors.append(f'{path} : description alternative introuvable')
    else:
        for town in DEPOTS:
            if town not in m.group(1):
                errors.append(f'{path} : description sans {town}')

for path, first in (('groupe.html', 'Approvisionnement professionnel, réseau de stations'),
                    ('groupe-en.html', 'Professional supply, station network')):
    if first not in read(path):
        errors.append(f'{path} : la carte Distribution & Commercialisation doit commencer par l’approvisionnement professionnel')

# 4. Carte carburant EnerTchad ; la gestion de flotte (plafonds, suivi par véhicule) revient à GALYAM (19 décembre 2026).
CARD_PAGES = ['aval/distribution.html', 'aval/distribution-en.html', 'aval/reseau.html', 'aval/reseau-en.html',
              'clients.html', 'clients-en.html', 'nos-activites.html', 'nos-activites-en.html',
              'aval/boutique.html', 'aval/boutique-en.html', 'glossaire-petrolier.html', 'glossaire-petrolier-en.html']
for path in CARD_PAGES:
    s = read(path)
    for old in ('<b>Carte flotte</b>', '<b>Fleet card</b>', '<p>Carte flotte</p>', '<p>Fleet card</p>',
                'Carte flotte — en préparation', 'Fleet card — in preparation', 'Cartes flottes à plafonds',
                'Capped fleet cards', 'pilotage de flotte', 'Pilotage flotte'):
        if old in s:
            errors.append(f'{path} : « {old} » — l’offre est la carte carburant EnerTchad, la gestion de flotte est confiée à GALYAM')
    if 'GALYAM' not in s:
        errors.append(f'{path} : la gestion de flotte doit être rattachée à GALYAM PROCUREMENT')

# 5. Transport & Logistique : route et dépôts, aucun référentiel de pipeline (8 décembre 2026).
for path in ('intermediaire/services.html', 'intermediaire/services-en.html'):
    s = read(path)
    for std in ('API 1160', 'ASME B31.4'):
        if std in s:
            errors.append(f'{path} : référentiel de pipeline {std} hors périmètre (route et dépôts)')

# 6. Oléoduc d'export : propriété de TOTCO–COTCO hors de l'Atlas (19 décembre 2026).
for path in ('index.html', 'index-en.html', 'tchad.html', 'tchad-en.html'):
    s = read(path)
    if 'TOTCO–COTCO' not in s or 'exploité par des tiers, et le corridor' in s or 'operated by third parties, and the' in s:
        errors.append(f'{path} : l’oléoduc d’export doit être attribué à TOTCO–COTCO')

# 7. Atlas : Sédigui sans le mot « concession », Rig-Rig placé (19 décembre 2026).
for path in ('atlas/carte.html', 'atlas/carte-en.html'):
    s = read(path)
    if re.search(r'Sédigui[^<]{0,30}(?:concession|active concession)', s):
        errors.append(f'{path} : Sédigui ne doit pas être présenté comme concession')
    if 'data-k="f_Rig-Rig"' not in s or '"f_Rig-Rig"' not in s:
        errors.append(f'{path} : Rig-Rig doit figurer comme champ')

# 8. Repère « Projets régionaux » de l'accueil : les cinq dépôts (20 décembre 2026).
for path, phrase in (('index.html', 'N’Djamena, Moundou et Abéché, relais de Sarh et Faya-Largeau'),
                     ('index-en.html', 'N’Djamena, Moundou and Abéché, relay depots in Sarh and Faya-Largeau')):
    if phrase not in read(path):
        errors.append(f'{path} : le repère « Projets régionaux » doit citer les trois hubs et les deux relais')

if errors:
    print('Cohérence des cartes : ÉCHEC')
    for e in errors:
        print('  -', e)
    sys.exit(1)
print(f'Cohérence des cartes : {len(MAPS)} cartes, 5 dépôts (3 hubs, 2 relais), ordre Distribution, carte carburant ({len(CARD_PAGES)} pages), normes T&L, oléoduc TOTCO–COTCO, Atlas conformes')
