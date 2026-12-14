# -*- coding: utf-8 -*-
"""Audit de cohérence du 27 novembre 2026 (#327, #330) : les décisions du DG restent appliquées partout.

Contrôle sur les sources (pas besoin de out/) : pages HTML publiées, sources des PDF (docs-sources), index de
recherche (assets/chrome/*.js) et textes ajoutés à la construction (lib/*.js). Sont exclus les textes figés : communiqués publiés (communique/*, listes Communiqués
et Presse qui en reprennent les extraits) et carnets datés (journal-*, Carnets). Chaque règle rappelle la décision.
Exit 1 si un écart réapparaît, avec le fichier et l'extrait."""
import html
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

FROZEN = re.compile(r'^(communique/|journal-|carnets(-en)?\.html$|communiques(-en)?\.html$|presse(-en)?\.html$|ar-presse\.html$)')

RULES = [
    ('positionnement « groupe énergétique intégré en construction » (24/11, #297, #327)', re.compile(
        r'EnerTchad(?: S\.A\.)? (?:est une soci[ée]t[ée] p[ée]troli[èe]re int[ée]gr[ée]e|is an integrated oil company)'
        r'|Chadian-owned oil company|oil company (?:in formation|under construction|born)'
        r'|soci[ée]t[ée] p[ée]troli[èe]re en constitution|compagnie p[ée]troli[èe]re int[ée]gr[ée]e'
        r'|p[ée]troli[èe]re n[ée]e autrement|p[ée]trolier tchadien en construction'
        r'|Int[ée]gr[ée]e\. \| Soci[ée]t[ée] p[ée]troli[èe]re|Integrated\. \| Oil company'
        r'|شركة نفط متكاملة')),
    ('premier site de raffinage : Rig-Rig (2/12, CP-2026-020), ni Djermaya (22/11) ni Moussoro', re.compile(
        r'انجمينا–جرمايا|في موسورو'
        r'|(?:premier site|premi[èe]re mini-raffinerie|premi[èe]re implantation|first mini-refinery|first site)[^.<]{0,60}(?:Djermaya|Moussoro)'
        r'|mini-raffinerie (?:vis[ée]e |cible )?(?:[àa]|de) Moussoro|Moussoro mini-refinery|mini-refinery at Moussoro'
        r'|(?:par|via) Moussoro|raffin[ée] [àa] Moussoro|refined at Moussoro')),
    ('Douala–N’Djamena : 1 842 km, Banque mondiale (22/11)', re.compile(
        r'(?:environ|about|≈|plus de|more than) 1[ ,]?800 km'
        r'|1[ ,]?(?!842)\d{3} km</b><span>(?:Route |Corridor )?Douala'
        r'|Douala–N’Djamena[^.<]{0,40}?\b1[ ,]?(?!842)\d{3} km')),
    ('deux cibles nommées : 80 % d’achats locaux, 80 % de personnel tchadien (20/11)', re.compile(
        r'80 ?% (?:de contenu local|local content)(?! by)|80 ?%</span><span>(?:de contenu local|Chadian local content)'
        r'|<b>80 ?%</b><span>De contenu local')),
    ('libellés des segments : Raffinage & Pétrochimie, Distribution & Commercialisation (2/12), Ingénierie & Services (24-26/11)', re.compile(
        r'P[ôo]le Distribution|EnerConseils — ing[ée]nierie & conseil|EnerConseils — engineering & advisory'
        r'|[Ll]e segment Aval\b|[Tt]he Downstream segment'
        # 28/11 (inspection visuelle) : fil d’Ariane et surtitres des pages du segment
        r'|<p class="pp-k">(?:Aval|Downstream|Amont|Upstream|Intermédiaire|Midstream) · |href="/aval/">Distribution</a>|href="/pole-aval-en">Distribution</a>')),
    ('7 chantiers phares : le corridor est retiré (22/11)', re.compile(
        r'\b8 (?:chantiers phares|dated flagship projects|flagship projects)|>8</b><span>(?:chantiers phares|dated flagship|flagship projects)')),
    ('corridor Doba–Kribi : pas un débouché d’EnerTchad (22/11)', re.compile(
        r'option (?:pour|for) (?:un |a |an )?surplus')),
    # 1er décembre 2026 : TchadiTech devient EnerTech (marque de STIM SA) ; l’ancien nom ne survit que dans les textes figés
    # et dans le rappel « la marque TchadiTech … sous le nom EnerTech » du bandeau de lib/stim-brands.js.
    ('TchadiTech devient EnerTech, marque de STIM SA (01/12)', re.compile(r"(?<!')TchadiTech")),
    # 14 décembre 2026 (décision du DG) : plus de sous-marques sur le site. Les segments et activités portent leur nom
    # (Académie EnerTchad, Technologies, Durabilité, Ingénierie & Services) ; les anciens noms ne survivent que dans les
    # communiqués publiés, les adresses et les mots-clés de recherche en minuscules.
    ('plus de sous-marques de segment (14/12)', re.compile(
        r"(?<![A-Za-z/._\-#'])(?:EnerTech|GreenTech|Tchaditude|TchadiTude|EnerConseils)(?![A-Za-z])")),
    # Marques de produits et de plateformes : même décision. NRJ+ est conservée ; EnerGS est une société partenaire.
    # Les titres de communiqués publiés, repris tels quels dans les listes, restent intacts.
    ('plus de sous-marques de produits ni de plateformes (14/12)', re.compile(
        r"(?<![A-Za-z/._\-#'])(?<!présente )(?<!presents )(?<!carburants, )(?<!fuels, )(?<!NRJ\+, )(?<!lubrifiants )(?<!services )(?<!and )(?<!Unclosed )(?<!فالور )"
        r"(?:Tchadium|EnerClub|EnerPro|EnerLub|TchadiValeur|EnerVision|EnerField|EnerScope|EnerBuild|EnerRun|EnerRevive|EnerClose"
        r"|EnerCamp|EnerSupply|EnerSkills)(?![A-Za-z])")),
]


def normalise(raw):
    t = raw.replace('&nbsp;', ' ').replace('&#8239;', ' ')
    t = html.unescape(t)
    return re.sub(r'[   ]', ' ', t)


def sources():
    # lib/*.js : textes ajoutés à la construction (ex. bloc Tchadium, 28 novembre 2026).
    out = subprocess.check_output(['git', 'ls-files', '*.html', 'assets/chrome/*.js', 'lib/*.js'], cwd=ROOT, text=True).split()
    return [p for p in out if not FROZEN.match(p) and not p.startswith(('out/', 'node_modules/', 'qa/', 'reports/'))]


def main():
    errors = []
    files = sources()
    for rel in files:
        text = normalise(open(os.path.join(ROOT, rel), encoding='utf-8', errors='replace').read())
        if rel.endswith('.js'):
            # Index de recherche : les entrées des carnets datés reprennent des textes figés.
            text = re.sub(r'\{[^{}]*— (?:Journal|Carnet)[^{}]*\}', '', text)
            # Commentaires de code (historique des décisions) : non publiés.
            text = re.sub(r'(?m)^\s*//.*$', '', text)
        # Commentaires CSS et HTML : non publiés.
        text = re.sub(r'/\*.*?\*/|<!--.*?-->', '', text, flags=re.S)
        for name, rx in RULES:
            # Sources des PDF : alignées dans un lot à part (les PDF doivent être régénérés).
            if '14/12' in name and rel.startswith('docs-sources/'):
                continue
            for m in rx.finditer(text):
                extrait = text[max(0, m.start() - 50):m.end() + 30].replace('\n', ' ')
                errors.append(f'{rel} — {name} : « …{extrait}… »')
    if errors:
        print('Cohérence : écarts revenus')
        for e in errors[:60]:
            print(' -', e)
        sys.exit(1)
    print(f'Cohérence : {len(files)} fichiers contrôlés, {len(RULES)} règles respectées')


if __name__ == '__main__':
    main()
