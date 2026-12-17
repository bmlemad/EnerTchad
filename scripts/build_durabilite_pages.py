#!/usr/bin/env python3
"""Génère durabilite.html et durabilite-en.html (portail Durabilité, 1er décembre 2026).

Décision du DG : « Impact » devient « Durabilité » dans le menu ; le portail réunit cinq piliers
(émissions, sécurité, biodiversité, contenu local, gouvernance) et la page Impact reste en ligne
comme pilier « contenu local ». Biodiversité : uniquement ce qui est déjà publié sur le site.
Aucun chiffre ni engagement nouveau : chaque phrase reprend une page existante, qui est liée.

Gabarit : la page elle-même (tête, en-tête, pied de page) ; seul <main> et les métadonnées changent.
3 décembre 2026 : /impact est fondue dans /communautes ; le gabarit était impact.html, il devient
durabilite.html (vérifié : sortie identique avant ce changement). Relancer ce script régénère les deux pages à l'identique.
"""
from pathlib import Path
import html
import re

ROOT = Path(__file__).resolve().parent.parent

HERO_IMG = ('<picture><source type="image/avif" media="(max-width:440px) and (orientation:portrait)" '
            'srcset="/assets/img/p/solaire-champ-m720.avif" width="720" height="927"><source '
            'media="(max-width:440px) and (orientation:portrait)" srcset="/assets/img/p/solaire-champ-m720.webp" '
            'width="720" height="927"><img class="pp-hero-img" src="/assets/img/p/solaire-champ-1400.webp" '
            'srcset="/assets/img/p/solaire-champ-800.webp 800w, /assets/img/p/solaire-champ-1400.webp 1400w" '
            'sizes="100vw" alt="{alt}" width="1400" height="934" fetchpriority="high"></picture>')

FR = {
    'src': 'durabilite.html', 'out': 'durabilite.html', 'path': '/durabilite', 'alt_path': '/durabilite-en',
    'old_path': '/impact', 'home': '/',
    'title': 'Durabilité — Émissions, sécurité, contenu local | EnerTchad',
    'og_title': 'Durabilité | EnerTchad',
    'desc': 'Cinq piliers de durabilité : émissions, sécurité, biodiversité, contenu local et gouvernance. '
            'Ce qui est visé, comment ce sera mesuré, où ce sera publié. Société nouvellement constituée : aucun indicateur à ce jour.',
    'crumb_label': 'Fil d’Ariane', 'home_label': 'Accueil', 'page_label': 'Durabilité',
    'alt': 'Illustration : champ de panneaux solaires',
    'kicker': 'Durabilité · cinq piliers',
    'h1': 'Durabilité, <em>par conception</em>.',
    'sublead': 'Émissions, sécurité, biodiversité, contenu local, gouvernance : ce que nous visons, comment nous le '
               'mesurerons et où nous le publierons. <strong>Société nouvellement constituée</strong> : aucune opération, '
               'donc aucun indicateur à publier à ce jour.',
    'sub_label': 'Dans cette page',
    'box': '<strong>Des engagements, pas des résultats.</strong> EnerTchad S.A. vient d’être constituée : aucune licence, '
           'aucun actif, aucune opération. Cette page rassemble ce qui est déjà publié sur le site ; chaque pilier '
           'renvoie à la page qui le détaille.',
    'sections': [
        ('emissions', 'Émissions', '01 · Émissions',
         'Le torchage de routine, à supprimer. Le méthane, à mesurer.',
         'Aucune opération, donc ni torchage ni émission d’exploitation à déclarer à ce jour. Les cadres visés sont '
         'fixés dès maintenant.',
         [('Cadre visé', 'Zero Routine Flaring by 2030',
           'EnerTchad vise à adhérer à l’initiative de la Banque mondiale : développer les champs opérés sans '
           'torchage de routine, en valorisant ou en conservant le gaz associé.'),
          ('Cadre visé', 'OGMP 2.0, Gold Standard',
           'Une déclaration du méthane fondée sur la mesure, engagée avec les premières opérations. Aucune adhésion '
           'n’est revendiquée.'),
          ('Publication', 'Gaz torché et intensité méthane',
           'Publiés chaque année dès les premières opérations. Aucune valeur cible n’est fixée avant les données de '
           'terrain.')],
         [('/amont/methane-torchage', 'Méthane & torchage'), ('/cibles-2030', 'Cibles 2030')]),
        ('securite', 'Sécurité', '02 · Sécurité',
         'La production ne prime jamais sur les personnes.',
         'Aucun chantier ouvert, aucune heure travaillée sur un site d’EnerTchad : aucun taux ne peut encore être '
         'calculé.',
         [('Indicateurs', 'TRIR, LTIF, FAR, incidents de niveaux 1 et 2',
           'Définitions IOGP et API RP 754, salariés et sous-traitants compris, publiés dès le premier chantier.'),
          ('Règles', 'Droit d’arrêt, permis de travail, consignation',
           'Posées avant le premier chantier, avec une analyse des risques avant chaque tâche ; les neuf règles '
           'vitales de l’IOGP sont visées.'),
          ('Systèmes visés', 'ISO 45001 et ISO 14001', 'Des certifications visées, non acquises.')],
         [('/cadre-hse', 'Cadre HSE')]),
        ('biodiversite', 'Biodiversité', '03 · Biodiversité',
         'Éviter d’abord, dès le choix des sites.',
         'Aucun ouvrage n’est engagé. Pour chacun, EnerTchad suivrait la séquence que fixe le droit tchadien et '
         'qu’attendent les bailleurs : une méthode visée, pas un dispositif en place. La biodiversité du bassin du '
         'lac Tchad figure parmi les effets dont la société entend rendre compte.',
         [('Étudier', 'Une étude d’impact par ouvrage',
           'Menée selon le décret n° 630/PR/PM/MEERH/2010 avant toute décision de construire, avec un état initial '
           'de la biodiversité et des usages locaux.'),
          ('Éviter', 'Les zones sensibles écartées',
           'Zones humides, aires protégées et terres agricoles évitées dès le choix des tracés et des sites.'),
          ('Gérer', 'Éviter, réduire, puis compenser',
           'Un plan de gestion environnementale et sociale par ouvrage, et un plan de réhabilitation établi dès la '
           'conception (visé).')],
         [('/engagements#plan-environnemental', 'Le plan environnemental')]),
        ('contenu-local', 'Contenu local', '04 · Contenu local',
         'Acheter d’abord au Tchad. Recruter d’abord des Tchadiens.',
         'Deux cibles à 80 %, nommées séparément, chacune visée et non mesurée.',
         [('Cible', '80 % d’achats sourcés au Tchad',
           'À l’horizon 2030 : un objectif interne, pas un résultat mesuré.'),
          ('Cible', '80 % de personnel tchadien', 'Une cible visée, pas un résultat mesuré.'),
          ('Méthode', 'Clauses de contenu local et de transfert',
           'Une clause de contenu local visée dans les achats, des clauses de formation et de transfert visées dans '
           'les partenariats techniques.')],
         [('/communautes', 'Impact & communautés')]),
        ('gouvernance', 'Gouvernance', '05 · Gouvernance',
         'Les règles publiées avant les chiffres.',
         'Une société anonyme de droit OHADA, nouvellement constituée : les organes se mettent en place au rythme de la '
         'constitution, et chaque pièce porte son statut.',
         [('Contrôle', 'Commissaire aux comptes engagé',
           'Le Cabinet N Consulting est engagé ; conseil et comités seront nommés publiquement à mesure de leur '
           'formalisation.'),
          ('Comité visé', 'Comité HSE & durabilité',
           'Il suivrait la sécurité, l’environnement, le tableau des indicateurs et la trajectoire bas-carbone, et '
           'serait saisi de tout incident majeur.'),
          ('Transparence', 'ITIE visée, liens d’intérêts déclarés',
           'Un alignement recherché sur la norme ITIE ; le lien du Directeur général désigné avec STIM SA est déclaré.')],
         [('/gouvernance', 'Gouvernance'), ('/ethique', 'Éthique'), ('/conformite', 'Signaler un manquement')]),
    ],
    'pub': ('publication', 'Publication', 'Rendre des comptes',
            'Un rapport de durabilité, après le premier exercice complet.',
            'Première édition visée à l’issue du premier exercice social complet, publiée dans les six mois suivant sa '
            'clôture. Son sommaire suit les cinq piliers ; référentiels visés : GRI, IPIECA, ODD, avec une assurance '
            'limitée de type ISAE 3000 visée sur les indicateurs clés.',
            [('/rapports#sommaire', 'Le sommaire annoncé'), ('/rapports', 'Tous les rapports'),
             ('/engagements', 'Engagements & indicateurs')]),
}

EN = {
    'src': 'durabilite-en.html', 'out': 'durabilite-en.html', 'path': '/durabilite-en', 'alt_path': '/durabilite',
    'old_path': '/impact-en', 'home': '/index-en',
    'title': 'Sustainability — Emissions, safety, local content | EnerTchad',
    'og_title': 'Sustainability | EnerTchad',
    'desc': 'Five sustainability pillars: emissions, safety, biodiversity, local content and governance. What is '
            'targeted, how it will be measured, where it will be published. Newly incorporated company: no indicator to date.',
    'crumb_label': 'Breadcrumb', 'home_label': 'Home', 'page_label': 'Sustainability',
    'alt': 'Illustration: field of solar panels',
    'kicker': 'Sustainability · five pillars',
    'h1': 'Sustainability, <em>by design</em>.',
    'sublead': 'Emissions, safety, biodiversity, local content, governance: what we target, how we will measure it '
               'and where we will publish it. <strong>Newly incorporated company</strong>: no operations, so no indicator '
               'to publish to date.',
    'sub_label': 'On this page',
    'box': '<strong>Commitments, not results.</strong> EnerTchad S.A. is newly incorporated: no licence, no asset, no '
           'operations. This page brings together what is already published on the site; each pillar links to the '
           'page that details it.',
    'sections': [
        ('emissions', 'Emissions', '01 · Emissions',
         'Routine flaring, to be eliminated. Methane, to be measured.',
         'No operations, so no flaring and no operating emissions to report to date. The target frameworks are set '
         'now.',
         [('Target framework', 'Zero Routine Flaring by 2030',
           'EnerTchad aims to join the World Bank initiative: develop operated fields without routine flaring, by '
           'using or conserving associated gas.'),
          ('Target framework', 'OGMP 2.0, Gold Standard',
           'Measurement-based methane reporting, started with the first operations. No membership is claimed.'),
          ('Publication', 'Flared gas and methane intensity',
           'Published every year from the first operations. No target value is set before field data exist.')],
         [('/amont/methane-torchage-en', 'Methane & flaring'), ('/cibles-2030-en', '2030 targets')]),
        ('securite', 'Safety', '02 · Safety',
         'Production never comes before people.',
         'No site open and no hours worked on an EnerTchad site: no rate can be calculated yet.',
         [('Indicators', 'TRIR, LTIF, FAR, Tier 1 and 2 incidents',
           'IOGP and API RP 754 definitions, employees and contractors included, published from the first site.'),
          ('Rules', 'Stop-work authority, permit to work, lockout',
           'Set before the first site, with a risk analysis before each task; the nine IOGP Life-Saving Rules are '
           'targeted.'),
          ('Target systems', 'ISO 45001 and ISO 14001', 'Certifications targeted, not obtained.')],
         [('/cadre-hse-en', 'HSE framework')]),
        ('biodiversite', 'Biodiversity', '03 · Biodiversity',
         'Avoid first, from the choice of sites.',
         'No facility is committed. For each one, EnerTchad would follow the sequence set by Chadian law and expected '
         'by lenders: a targeted method, not a system in place. Biodiversity in the Lake Chad basin is among the '
         'effects the company intends to report on.',
         [('Study', 'One impact assessment per facility',
           'Carried out under Decree No. 630/PR/PM/MEERH/2010 before any decision to build, with a baseline of '
           'biodiversity and local uses.'),
          ('Avoid', 'Sensitive areas kept out',
           'Wetlands, protected areas and farmland avoided from the choice of routes and sites.'),
          ('Manage', 'Avoid, reduce, then offset',
           'An environmental and social management plan per facility, and a rehabilitation plan drawn up at the '
           'design stage (targeted).')],
         [('/engagements-en#plan-environnemental', 'The environmental plan')]),
        ('contenu-local', 'Local content', '04 · Local content',
         'Buy in Chad first. Hire Chadians first.',
         'Two 80% targets, named separately, each targeted and not measured.',
         [('Target', '80% of purchases sourced in Chad', 'By 2030: an internal objective, not a measured result.'),
          ('Target', '80% Chadian staff', 'A targeted figure, not a measured result.'),
          ('Method', 'Local-content and transfer clauses',
           'A local-content clause targeted in purchasing, training and transfer clauses targeted in technical '
           'partnerships.')],
         [('/communautes-en', 'Impact & communities')]),
        ('gouvernance', 'Governance', '05 · Governance',
         'Rules published before figures.',
         'A public limited company under OHADA law, newly incorporated: governing bodies are set up as incorporation '
         'proceeds, and each document states its status.',
         [('Control', 'Statutory auditor engaged',
           'Cabinet N Consulting is engaged; the board and committees will be named publicly as they are formalised.'),
          ('Targeted committee', 'HSE & sustainability committee',
           'It would oversee safety, the environment, the indicator dashboard and the low-carbon trajectory, and '
           'would be referred any major incident.'),
          ('Transparency', 'EITI targeted, interests declared',
           'Alignment with the EITI Standard is sought; the link between the designated Chief Executive Officer and '
           'STIM SA is declared.')],
         [('/gouvernance-en', 'Governance'), ('/ethique-en', 'Ethics'), ('/conformite-en', 'Report a breach')]),
    ],
    'pub': ('publication', 'Reporting', 'Accountability',
            'A sustainability report, after the first full financial year.',
            'First edition targeted at the end of the first full financial year, published within six months of its '
            'close. Its contents follow the five pillars; target frameworks: GRI, IPIECA, SDGs, with limited '
            'assurance of the ISAE 3000 type targeted on key indicators.',
            [('/rapports-en#sommaire', 'The announced contents'), ('/rapports-en', 'All reports'),
             ('/engagements-en', 'Commitments & indicators')]),
}


def links(items):
    return ' · '.join(f'<a href="{h}">{html.escape(t, quote=False)} →</a>' for h, t in items)


def main_html(c):
    sub = ''.join(f'<a href="#{s[0]}">{s[1]}</a>' for s in c['sections']) + f'<a href="#{c["pub"][0]}">{c["pub"][1]}</a>'
    parts = [
        '<main id="main-content" tabindex="-1" class="ppl">',
        f'<header class="pp-hero pp-hero-s" id="top-pole">{HERO_IMG.format(alt=c["alt"])}<div class="pp-wrap">'
        f'<nav class="pp-crumb" aria-label="{c["crumb_label"]}"><a href="{c["home"]}">{c["home_label"]}</a>'
        f'<span aria-hidden="true">›</span><span aria-current="page">{c["page_label"]}</span></nav>'
        f'<p class="pp-k">{c["kicker"]}</p><h1>{c["h1"]}</h1><p class="pp-sublead">{c["sublead"]}</p></div></header>',
        f'<nav class="pp-sub" aria-label="{c["sub_label"]}"><div class="pp-wrap">{sub}</div></nav>',
        f'<section class="pp-compact"><div class="pp-wrap"><div class="pp-prose pp-prose-w"><div class="pp-box">'
        f'{c["box"]}</div></div></div></section>',
    ]
    for i, (sid, _, k, h2, lead, cells, lk) in enumerate(c['sections'], 1):
        mist = ' class="pp-mist"' if i % 2 == 0 else ''
        grid = ''.join(f'<div class="pp-cell"><p>{a}</p><h3>{b}</h3><p>{d}</p></div>' for a, b, d in cells)
        parts.append(
            f'<section id="{sid}"{mist} aria-labelledby="dur-h{i}"><div class="pp-wrap"><div class="pp-head">'
            f'<p class="pp-k">{k}</p><h2 id="dur-h{i}">{h2}</h2><p class="pp-lead">{lead}</p></div>'
            f'<div class="pp-prose pp-prose-w"><div class="pp-grid">{grid}</div><p>{links(lk)}</p></div></div></section>')
    sid, _, k, h2, lead, lk = c['pub']
    parts.append(
        f'<section id="{sid}" class="pp-mist" aria-labelledby="dur-h6"><div class="pp-wrap"><div class="pp-head">'
        f'<p class="pp-k">{k}</p><h2 id="dur-h6">{h2}</h2><p class="pp-lead">{lead}</p></div>'
        f'<div class="pp-prose pp-prose-w"><p>{links(lk)}</p></div></div></section>')
    parts.append('</main>')
    return '\n'.join(parts)


def build(c):
    t = (ROOT / c['src']).read_text(encoding='utf-8')
    head_end = t.index('<body')
    head, body = t[:head_end], t[head_end:]
    old_title = re.search(r'<title>(.*?)</title>', head).group(1)
    old_desc = re.search(r'<meta name="description" content="([^"]*)"', head).group(1)
    old_og = re.search(r'<meta property="og:title" content="([^"]*)"', head).group(1)
    old_name = re.search(r'"@type":"WebPage"[^}]*?"name":"([^"]*)"', head).group(1)
    old_crumb = re.search(r'"position":2,"name":"([^"]*)"', head).group(1)
    base = 'https://enertchad.com'
    head = head.replace(f'<title>{old_title}</title>', f'<title>{c["title"]}</title>')
    head = head.replace(old_desc, html.escape(c['desc'], quote=True))
    head = head.replace(old_og, c['og_title'])
    head = head.replace(f'"name":"{old_name}"', f'"name":"{c["page_label"]} — EnerTchad S.A."')
    head = head.replace(f'"position":2,"name":"{old_crumb}"', f'"position":2,"name":"{c["page_label"]}"')
    # Adresses : la page FR et la page EN se remplacent mutuellement dans les hreflang.
    head = head.replace(f'{base}/impact-en"', f'{base}/durabilite-en"').replace(f'{base}/impact-en#', f'{base}/durabilite-en#')
    head = head.replace(f'{base}/impact"', f'{base}/durabilite"').replace(f'{base}/impact#', f'{base}/durabilite#')
    assert '/impact' not in head, 'adresse /impact restée dans la tête'
    m0, m1 = body.index('<main'), body.index('</main>') + len('</main>')
    body = body[:m0] + main_html(c) + body[m1:]
    (ROOT / c['out']).write_text(head + body, encoding='utf-8')


if __name__ == '__main__':
    for cfg in (FR, EN):
        build(cfg)
        print('écrit', cfg['out'])
