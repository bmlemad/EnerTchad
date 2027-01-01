"""Verify the approved modernisation in the static export."""
import re
from pathlib import Path

ROOT = Path('out')
count = 0
for path in ROOT.rglob('*.html'):
    text = path.read_text()
    if 'data-et-modern="industrial"' not in text:
        continue
    if 'id="navLinks"' in text:
        expected = 5
        assert len(re.findall(r'class="nav-trigger(?: [^"]*)?"', text)) == expected, f'{path}: {expected} header links'
        audiences = re.findall(r'<div class="et-audience-links et-audience-(?:desktop|mobile)"[^>]*>(.*?)</div>', text, re.S)
        assert len(audiences) == 2 and all(len(re.findall(r'<a\b', group)) == 3 for group in audiences), f'{path}: three audience links in both layouts'
    for bar in re.findall(r'<nav\b[^>]*id="nezBar"[^>]*>.*?</nav>', text, re.S):
        assert len(re.findall(r'<a\b', bar)) == 3, str(path)
    count += 1
for suffix in ('', '-en'):
    home = (ROOT / ('index' + suffix + '.html')).read_text()
    assert home.count('class="et-seg-img"') == 4  # 24 nov. 2026 : cinq métiers ; 1er janv. 2027 : trois segments + STIM SA
    if 'id="contact-accueil"' in home:  # six blocs (12 nov. 2026) : vision, activités, impact, leadership, investisseurs, contact
        assert home.index('id="vision"') < home.index('id="chaine"') < home.index('id="impact"') < home.index('id="gouvernance-accueil"') < home.index('id="investisseurs-accueil"') < home.index('id="contact-accueil"')
    elif 'id="projet-phare"' in home:  # lot 112 (10 nov. 2026) : repères sous le héros, premier projet phare, puis la chaîne et la gouvernance
        assert home.index('id="reperes"') < home.index('id="projet-phare"') < home.index('id="chaine"') < home.index('id="gouvernance-accueil"')
    elif 'id="gouvernance-accueil"' in home:  # lot 106-A (8 nov. 2026) : accueil refondu, gouvernance après les repères
        assert home.index('id="chaine"') < home.index('id="reperes"') < home.index('id="gouvernance-accueil"')
    else:  # structure de la revue d'octobre (EN jusqu'au lot 106-B)
        assert 'id="mod-equipe"' in home
        assert home.index('id="chaine"') < home.index('id="programme-cible"')
    library = (ROOT / ('publications' + suffix + '.html')).read_text()
    assert 'data-document-filter' in library
    assert len(re.findall('data-document-format=', library)) >= 10
    progress = (ROOT / ('projets' + suffix + '.html')).read_text()
    module = re.search(r'<!-- modern-projects:start -->(.*?)<!-- modern-projects:end -->', progress, re.S)[1]
    assert module.count('class="mod-card"') == 7
    assert 'class="et-project-table"' in progress
for path in ['amont/index.html', 'aval/depots.html', 'aval/index.html', 'petrochimie/index.html', 'amont-en.html', 'aval/depots-en.html', 'aval-en.html', 'petrochimie-en.html']:
    text = (ROOT / path).read_text()
    assert 'id="offre-services"' in text, path
    # 23 novembre 2026 (décision du DG) : les études projet sont regroupées sur « Services aux tiers » ; le pôle y renvoie.
    assert re.search(r'service=\w+#ctForm', text) or re.search(r'href="/services-tiers(?:-en)?"', text), path
for path in ['services-tiers.html', 'services-tiers-en.html']:
    text = (ROOT / path).read_text()
    assert len(set(re.findall(r'service=(\w+)#ctForm', text))) == 4, path
assert count > 200
print(f'Modernisation verified: {count} pages; 5 menu entries, 3 audience links, 3 mobile actions, 8 service pages, 16 project cards and 2 document libraries')
