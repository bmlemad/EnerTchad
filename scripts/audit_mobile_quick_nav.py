"""Verify delivered quick-navigation labels and shared responsive rules boundaries."""
import re
import hashlib
from pathlib import Path
root=Path('out');count=0
import json
VERSIONS=json.loads(Path('.generated/fingerprints.json').read_text())
def quick_nav_rules(name):
 css=(root/'assets/chrome'/name).read_bytes()
 assert hashlib.sha256(css).hexdigest()[:12]==VERSIONS[name],name+': wrong content fingerprint'
 start=b'et-mobile-quick-nav:start';end=b'et-mobile-quick-nav:end'
 assert css.count(start)==css.count(end)==1,name+': missing or duplicate responsive rules'
 i=css.index(start);j=css.index(end)
 assert i<j,name+': invalid responsive rules boundary'
 return css[i:j+len(end)]
SHARED=quick_nav_rules('premium-chrome.css')
for page in root.rglob('*.html'):
 text=page.read_text()
 for bar in re.findall(r'<nav\b[^>]*\bid="nezBar"[^>]*>.*?</nav>',text,re.S):
  links=re.findall(r'<a\b[^>]*>.*?</a>',bar,re.S)
  modern = 'data-et-modern="industrial"' in text
  # 13 décembre 2026 (#624) : barre autonome posée au build (lib/mobile-bar.js) sur les pages hors gabarit commun
  # (Calculateur, Configurateur, maquette Rig-Rig…) : trois liens et sa propre feuille, pas premium-chrome.css.
  if 'class="nez-auto"' in bar:
   assert len(links)==3,str(page)+': wrong quick navigation count (barre autonome)'
   assert f'nezbar-autonome.css?v={VERSIONS["nezbar-autonome.css"]}' in text,str(page)+': feuille de la barre autonome absente'
   count+=1
   continue
  assert len(links)==(3 if modern else 5),str(page)+': wrong quick navigation count'
  # Only the two Signature home routes may use the grouped, fingerprinted
  # route stylesheet. The responsive quick-nav block must be byte-identical.
  grouped='home-route-blocking.css'
  if 'data-et-home-route-css="bundle_head_b2.css,bundle_core_a1.css,reglage-luminosite.css,nav_a.css,premium-chrome.css,clarity-20261005.css"' in text:
   assert page.relative_to(root).as_posix() in ('index.html','index-en.html'),str(page)+': unexpected home CSS outside FR/EN home'
   assert f'data-et-home-route-css="bundle_head_b2.css,bundle_core_a1.css,reglage-luminosite.css,nav_a.css,premium-chrome.css,clarity-20261005.css" href="/assets/chrome/{grouped}?v={VERSIONS[grouped]}"' in text,str(page)+': grouped quick navigation stylesheet missing'
   assert quick_nav_rules(grouped)==SHARED,str(page)+': responsive quick navigation rules differ'
  else:
   assert f'premium-chrome.css?v={VERSIONS["premium-chrome.css"]}' in text,str(page)+': shared stylesheet version missing'
  assert 'id="et-mobile-quick-nav"' not in text,str(page)+': inline rules remain'
  assert '/assets/chrome/mobile-quick-nav.css' not in text,str(page)+': extra stylesheet request'
  for anchor in links:
   assert re.search(r'aria-label="[^\"]+"',anchor),str(page)+': missing full accessible name'
   assert 'et-mobile-label-long' in anchor,str(page)+': unreviewed label'
  count+=1
assert count>0,'No quick navigation found'
print(f'Mobile quick navigation verified: {count} delivered bars with reviewed named targets and shared responsive rules')
