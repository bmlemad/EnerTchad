# -*- coding: utf-8 -*-
"""Four public industrial segments, paired Arabic overviews, truthful status and common management structure."""
from pathlib import Path
import re
import sys
from xml.etree import ElementTree as ET
base=Path('out' if '--export' in sys.argv else '.')
origin='https://enertchad.com'
langs=('fr','en','ar')
segments=('amont','intermediaire','petrochimie','aval')
groups=[('nos-activites.html','nos-activites-en.html','ar-poles.html')]+[(f'{s}/index.html',f'{s}-en.html',f'ar-{s}.html') for s in segments]
paths=[('/nos-activites','/nos-activites-en','/ar-poles')]+[(f'/{s}/',f'/{s}-en',f'/ar-{s}') for s in segments]
for group,(files,urls) in enumerate(zip(groups,paths)):
    for lang, file,url in zip(langs,files,urls):
        html=(base/file).read_text(encoding='utf-8')
        head=html.split('</head>')[0]
        assert re.search(r'<html[^>]*lang="'+lang+'"',head),file
        if lang=='ar': assert re.search(r'<html[^>]*dir="rtl"',head),file
        for alt,target in zip(langs,urls):
            assert f'hreflang="{alt}" href="{origin}{target}"' in head,(file,alt)
        if lang=='en': assert 'href="#main-content">Skip to main content</a>' in html,file
        if '--export' in sys.argv and file=='ar-poles.html':
            assert re.search(r'<img\b[^>]*class="pp-hero-img"[^>]*alt="صورة توضيحية مولّدة بالذكاء الاصطناعي · وحدة تكرير معيارية"',html),file
            assert re.search(r'<a href="/credits-photos#collection-\d+" hreflang="fr">صورة توضيحية مولّدة بالذكاء الاصطناعي · لا تمثّل أي منشأة فعلية لإينيرتشاد\. \(بالفرنسية\)</a>',html),file
        main=re.search(r'<main\b[^>]*>.*?</main>',html,re.S).group()
        assert len(re.findall(r'<h1\b',main))==1,file
        if group:
            assert main.count('id="pilotage-segment"')==1,file
            pilotage=re.search(r'<section id="pilotage-segment".*?</section>',main,re.S).group()
            assert len(re.findall(r'<dt>',pilotage))==5,file
            assert 'data-et-chaine' in main,file
        else:
            assert main.count('id="interfaces-segments"')==1,file
            assert 'Galyam Procurement' in main and 'STIM SA' in main,file
            marker='id="chaine"' if lang=='ar' else 'aria-labelledby="pp-h1"'
            section=re.search(r'<section[^>]*'+marker+r'[^>]*>.*?</section>',main,re.S).group()
            assert section.count('class="pp-cell"')==4,(file,'four cards expected')
        if lang=='ar': assert not any(v in main for v in ('خمس حلقات','الحلقة الخامسة','>5 + 1<')),file
tree=ET.parse(base/'sitemap.xml')
ns={'s':'http://www.sitemaps.org/schemas/sitemap/0.9','x':'http://www.w3.org/1999/xhtml'}
for file,url in zip(groups[3],paths[3]):
    entry=next(u for u in tree.findall('s:url',ns) if u.findtext('s:loc',namespaces=ns)==origin+url)
    assert {e.get('hreflang'):e.get('href') for e in entry.findall('x:link',ns)}.get('ar')==origin+'/ar-petrochimie',file
print('Harmonisation : 15 pages, quatre cartes par vue, 12 blocs de pilotage et hreflang réciproques.')
