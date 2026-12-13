"""Verify delivered quick-navigation labels and shared responsive rules boundaries."""
import re
from pathlib import Path
root=Path('out');count=0
import json
VERSIONS=json.loads(Path('.generated/fingerprints.json').read_text())
assert 'et-mobile-quick-nav:start' in (root/'assets/chrome/premium-chrome.css').read_text(), 'Responsive rules missing from shared stylesheet'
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
  # Lot 26 : version de cache = empreinte du contenu publie (scripts/next/fingerprint.mjs).
  # 13 décembre 2026 : une barre posée au build sur une page sans gabarit commun (lib/mobile-bar.js, classe nez-auto)
  # est mise en forme par sa feuille autonome, et non par premium-chrome.css.
  if 'class="nez-auto"' in bar:
   assert f'nezbar-autonome.css?v={VERSIONS["nezbar-autonome.css"]}' in text,str(page)+': autonomous bar stylesheet missing'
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
