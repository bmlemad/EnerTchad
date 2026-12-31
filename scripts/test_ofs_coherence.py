#!/usr/bin/env python3
"""Cohérence des services parapétroliers (OFS) — audit OFS du 18 décembre 2026 (R4).

Vérifie dans les pages sources (communiqués exclus, jamais réécrits) :
  1. les chiffres de l'offre : 8 services, 12 lignes d'intervention, 4 fonctions avancées ;
  2. toute liste « huit services … : a, b, … » compte bien huit éléments ;
  3. STIM SA est nommée comme porteur des OFS sur le hub E&P, la page OFS et les pages institutionnelles ;
  4. la Durabilité n'est plus attribuée à STIM SA dans les sources imprimables (décision AfrikSafe du 17 décembre) ;
  5. après construction (dossier out/ présent) : STIM SA déclarée en subOrganization, service OFS fourni par STIM SA.
"""
import html
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
errors = []


def text(path):
    s = (ROOT / path).read_text(encoding='utf-8')
    s = re.sub(r'<(script|style)\b.*?</\1>', ' ', s, flags=re.S)
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', s)))


files = [f for f in subprocess.run(['git', 'ls-files', '*.html'], cwd=ROOT, capture_output=True, text=True).stdout.split()
         if not f.startswith('communique/') and not f.startswith('communiques') and not f.startswith('presse')]

# 1. Chiffres contradictoires
WRONG = [
    (r'\bten (well )?intervention lines\b', '12 lignes d’intervention, pas 10'),
    (r'\bdix lignes d.intervention\b', '12 lignes d’intervention, pas 10'),
    (r'\btrois fonctions techniques avancées\b', '4 fonctions avancées, pas 3'),
    (r'\bthree advanced capabilities\b', '4 advanced capabilities, not 3'),
]
# 2. Listes des huit services
LIST = re.compile(r'(?i)\b(?:huit|eight)(?: \w+){0,3} services[^:—.,]{0,30}(?::|—) ([^.—]+)')

STRIP = re.compile(r', (portés par STIM SA, société de services pétroliers du groupe|carried by STIM SA, the Group’s oilfield services company)')

for f in files:
    t = STRIP.sub('', text(f))
    for pat, msg in WRONG:
        if re.search(pat, t, re.I):
            errors.append(f'{f} : {msg}')
    for m in LIST.finditer(t):
        items = [x.strip() for x in m.group(1).split(',') if x.strip()]
        if len(items) >= 4 and len(items) != 8:
            errors.append(f'{f} : liste de « huit services » à {len(items)} éléments — {m.group(1)[:120]}')

# 3. STIM SA nommée comme porteur
CARRIER = {
    'amont/index.html': r'services (?:para)?pétroliers[^.]{0,60}portés par STIM SA',
    'amont-en.html': r'oilfield services[^.]{0,60}carried by STIM SA',
    'stim/services.html': r'data-et-ofs-stim',
    'stim/services-en.html': r'data-et-ofs-stim',
    'societe.html': r'STIM SA[^.]{0,160}services parapétroliers',
    'societe-en.html': r'STIM SA[^.]{0,160}oilfield services',
    'gouvernance.html': r'STIM SA[^.]{0,200}services parapétroliers',
    'gouvernance-en.html': r'STIM SA[^.]{0,200}oilfield services',
    'groupe.html': r'services pétroliers',
    'groupe-en.html': r'oilfield services',
    # 18 décembre 2026 (textes validés par le DG) : pages qui vendent l'offre
    'stim/parc.html': r'parc serait celui de STIM SA',
    'stim/parc-en.html': r'fleet would be that of STIM SA',
    'services-tiers.html': r'portés par STIM SA, société de services pétroliers du groupe',
    'services-tiers-en.html': r'carried by STIM SA, the Group’s oilfield services company',
    'brochure.html': r'portés par STIM SA, société de services pétroliers du groupe',
    'brochure-en.html': r'carried by STIM SA, the Group’s oilfield services company',
    'atlas/cadre-sectoriel.html': r'avec notre filiale STIM SA',
    'atlas/cadre-sectoriel-en.html': r'with our subsidiary STIM SA',
    'investisseurs.html': r'facturés par la filiale STIM SA',
    'investisseurs-en.html': r'billed by the subsidiary STIM SA',
}
# NGSC : partenaire d'EnerTchad (décision du DG du 18 décembre 2026), pas de STIM SA
NGSC = {
    'stim/services.html': 'partenaire d’EnerTchad et spécialiste du levage artificiel',
    'stim/services-en.html': 'EnerTchad’s partner and artificial lift specialist',
    'amont/index.html': 'partenaire d’EnerTchad et spécialiste du levage artificiel',
    'amont-en.html': 'EnerTchad’s partner and artificial lift specialist',
    'groupe.html': 'partenaire d’EnerTchad et spécialiste du levage artificiel',
    'groupe-en.html': 'EnerTchad’s partner and artificial lift specialist',
}
for f, phrase in NGSC.items():
    t = text(f)
    if phrase not in t:
        errors.append(f'{f} : NGSC n’est pas présentée comme partenaire d’EnerTchad spécialiste du levage artificiel')
    if re.search(r'NGSC[^.]{0,80}partenaire de STIM|NGSC[^.]{0,80}STIM SA’s partner', t):
        errors.append(f'{f} : NGSC présentée comme partenaire de STIM SA')
for f, pat in CARRIER.items():
    raw = (ROOT / f).read_text(encoding='utf-8')
    hay = raw if pat.startswith('data-') else text(f)
    if not re.search(pat, hay):
        errors.append(f'{f} : STIM SA n’est pas nommée comme porteur des services parapétroliers')
if 'STIM' not in (ROOT / 'ar-amont.html').read_text(encoding='utf-8'):
    errors.append('ar-amont.html : STIM SA absente')

# 4. Durabilité : plus de STIM SA dans les sources imprimables
for f in (ROOT / 'docs-sources').glob('*.html'):
    s = f.read_text(encoding='utf-8')
    if re.search(r'(Durabilité|Sustainability) · STIM SA', s):
        errors.append(f'docs-sources/{f.name} : Durabilité encore attribuée à STIM SA')

# 5. Données structurées (après construction)
OUT = ROOT / 'out'
if (OUT / 'index.html').exists():
    idx = (OUT / 'index.html').read_text(encoding='utf-8')
    if '"subOrganization":{"@type":"Organization","@id":"https://enertchad.com/stim#organization"' not in idx:
        errors.append('out/index.html : STIM SA absente de subOrganization')
    for name in ('services-ep.html', 'services-ep-en.html'):
        p = OUT / 'amont' / name
        if not p.exists():
            continue
        m = re.search(r'<script type="application/ld\+json" data-et-ofs-service>(.*?)</script>', p.read_text(encoding='utf-8'))
        if not m:
            errors.append(f'out/amont/{name} : service OFS absent des données structurées')
            continue
        data = json.loads(m.group(1))
        if data.get('provider', {}).get('@id') != 'https://enertchad.com/stim#organization':
            errors.append(f'out/amont/{name} : le prestataire du service OFS n’est pas STIM SA')

# 6. Positionnement intégré STIM et répartition EOR (20 décembre 2026).
for f, phrase in {
    'stim/index.html': 'Trois divisions sur un socle commun.',
    'stim-en.html': 'Three divisions on a common foundation.',
    'groupe.html': 'filiale de services pétroliers intégrés',
    'groupe-en.html': 'integrated oilfield services subsidiary',
    'ar-societe.html': 'شركة الخدمات النفطية المتكاملة التابعة للمجموعة',
    'ar-amont.html': 'التنفيذ الفني المستهدف للاستخلاص المعزز للنفط',
}.items():
    if phrase not in text(f):
        errors.append(f'{f} : positionnement STIM intégré absent')
for f in ('stim/index.html', 'stim-en.html'):
    raw = (ROOT / f).read_text(encoding='utf-8')
    for anchor in ('activites', 'groupe', 'mobilisation', 'identite', 'contact'):
        if raw.count(f'id="{anchor}"') != 1:
            errors.append(f'{f} : ancre STIM {anchor} absente ou dupliquée')
    if not all(x in text(f) for x in ('Galyam Procurement', 'NGSC', 'AfrikSafe', 'EOR')):
        errors.append(f'{f} : interfaces partenaires/EOR incomplètes')
# 7. STIM SA en trois divisions sur un socle (décision du DG du 27 décembre 2026) ; « parapétrolier » retiré des pages STIM.
DIV = {'stim/index.html': ('Construction du puits', 'Production & intégrité', 'Ingénierie & installations', 'Un socle commun.'),
       'stim-en.html': ('Well construction', 'Production & integrity', 'Engineering & facilities', 'A common foundation.')}
for f, names in DIV.items():
    t = text(f).replace('&amp;', '&')
    for n in names:
        if n not in t:
            errors.append(f'{f} : division STIM « {n} » absente')
    if re.search(r'(?i)six pôles|six (integrated service |target service )?areas', t):
        errors.append(f'{f} : ancien découpage en six pôles')
for f in sorted((ROOT / 'stim').glob('*.html')):
    if re.search(r'(?i)parapétrol', f.read_text(encoding='utf-8')):
        errors.append(f'stim/{f.name} : « parapétrolier » au lieu de « services pétroliers »')
for f in ('amont/eor.html', 'amont/eor-en.html'):
    raw = (ROOT / f).read_text(encoding='utf-8')
    if raw.count('id="eor-stim"') != 1 or 'STIM SA' not in text(f):
        errors.append(f'{f} : répartition EOR STIM absente ou dupliquée')


if errors:
    print('Cohérence OFS : ' + str(len(errors)) + ' défaut(s)')
    for e in errors:
        print('  - ' + e)
    sys.exit(1)
print('Cohérence OFS : chiffres 8 / 12 / 4 alignés, STIM SA porteur nommée (dont parc, tiers, brochure, Atlas, investisseurs), NGSC partenaire d’EnerTchad, Durabilité avec AfrikSafe, données structurées en place')
