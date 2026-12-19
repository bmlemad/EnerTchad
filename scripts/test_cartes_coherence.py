#!/usr/bin/env python3
"""Cohérence des cartes du site — audit des cartes du 19 décembre 2026 (recommandation 9).

Vérifie dans les sources :
  1. la carte énergétique (FR/EN) et la carte des cibles (FR/EN) placent les cinq dépôts décidés
     le 22 novembre 2026 : hubs de N'Djamena, Moundou et Abéché, relais de Sarh et Faya-Largeau ;
  2. leurs descriptions alternatives nomment les cinq dépôts ;
  3. la carte Distribution & Commercialisation du Groupe commence par l'approvisionnement
     professionnel (décision du 14 décembre 2026 : distribution d'abord).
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

if errors:
    print('Cohérence des cartes : ÉCHEC')
    for e in errors:
        print('  -', e)
    sys.exit(1)
print(f'Cohérence des cartes : {len(MAPS)} cartes, 5 dépôts (3 hubs, 2 relais), ordre Distribution conforme')
