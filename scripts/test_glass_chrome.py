# -*- coding: utf-8 -*-
"""Lot 90, étape 1 : le verre unique du chrome est en ligne, en tête, sur chaque page exportée qui porte
une des surfaces concernées (en-tête #nav, en-tête arabe .arh, en-tête Espace clients, barre mobile #nezBar,
sous-navigation .pp-sub). Contrôle après « npm run build » :
 - assets/chrome/verre-2026.css commence par la déclaration de couche « @layer et-verre; » (l'ordre des
   couches fait l'effet, pas la spécificité) et ne contient qu'une couche ;
 - chaque page concernée de out/ a <style data-et-verre> comme PREMIER enfant de <head>, une seule fois,
   avec les huit sélecteurs de chrome et les trois jetons ; pour les deux Home Signature FR/EN seulement,
   seuls le charset, le viewport, le preload responsive du héros et le preload
   exact de la feuille consolidée peuvent précéder le verre ; pour les deux aperçus des
   segments FR/EN, uniquement charset, viewport et le preload AVIF responsive exact.
   Aucune feuille appliquée, aucun style ni script ne peut précéder le verre ;
 - aucune page sans surface ne le porte.
Les styles calculés (teinte 80 %, flou 16/10 px, replis) sont vérifiés dans le navigateur par
qa/glass-chrome-contract.spec.js. Exit 1 au premier défaut."""
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# Verre clair (23 novembre 2026) : les bornes de contraste du fond de lumières et du verre de contenu sont vérifiées
# dans le même flux (scripts/test_verre_clair_contrast.py, calcul sans navigateur).
import subprocess
if subprocess.run([sys.executable, os.path.join(ROOT, 'scripts', 'test_verre_clair_contrast.py')]).returncode:
    sys.exit(1)
src = open(os.path.join(ROOT, 'assets/chrome/verre-2026.css'), encoding='utf-8').read()
body = re.sub(r'/\*[\s\S]*?\*/', '', src).strip()
errors = []
if not body.startswith('@layer et-verre;'):
    errors.append('verre-2026.css : doit commencer par « @layer et-verre; »')
if body.count('@layer') != 2:
    errors.append('verre-2026.css : une déclaration et un bloc @layer attendus')
SURFACE = re.compile(r'<nav\b[^>]*\bid="nav"|<header class="arh|<nav\b[^>]*\bet-space-header\b|id="nezBar"|<nav\b[^>]*\bpp-sub\b')
NEEDED = ['#nav.nx', '#nav.nx .nx-util', '#nav.nx.scrolled', '#nav.nx .pn-mega', 'nav.pp-sub', 'header.arh', 'nav.et-space-header', '#nezBar',
          '--et-verre:', '--et-verre-plein:', '--et-verre-menu:', '--et-verre-filet:', 'prefers-reduced-transparency', '@supports not', 'max-width:760px']
with_glass, without = 0, 0
for dirpath, dirs, files in os.walk(os.path.join(ROOT, 'out')):
    dirs[:] = [d for d in dirs if d != '_next']
    for name in files:
        if not name.endswith('.html'):
            continue
        rel = os.path.relpath(os.path.join(dirpath, name), ROOT)
        html = open(os.path.join(dirpath, name), encoding='utf-8').read()
        n = html.count('data-et-verre')
        if SURFACE.search(html):
            if n != 1:
                errors.append(f'{rel} : <style data-et-verre> présent {n} fois (1 attendu)')
                continue
            m = re.search(r'(?:<head>|<html\b[^>]*>)\s*<style data-et-verre>(?P<glass>.*?)</style>', html, re.S)
            # Signature 2027 : les hints ne participent pas à la cascade. Tolérer
            # uniquement cette séquence fermée sur les deux pages concernées.
            # Toute autre balise, y compris un <style> ou stylesheet, échoue.
            if not m and rel in ('out/index.html', 'out/index-en.html') and 'data-et-signature="2027"' in html:
                prefix = (r'\A\s*<!doctype html>\s*<html\b[^>]*>\s*<head><meta charset="utf-8">\s*'
                          r'<meta name="viewport"[^>]*>\s*'
                          r'<link id="et-bg-hero-preload" rel="preload" as="image"[^>]*>\s*'
                          r'<link rel="preload" as="style" data-et-home-css-preload="combined" href="/assets/chrome/home-route-blocking\.css\?v=[a-f0-9]{12}">\s*')
                m = re.search(prefix + r'<style data-et-verre>(?P<glass>.*?)</style>', html, re.S)
            # PR #846 : les deux aperçus émettaient leur hint après ~176 Ko de HTML.
            # Accepter exclusivement les métadonnées et l'unique hint responsive
            # AVIF, jamais une autre feuille appliquée, un style ou un script.
            if not m and rel in ('out/nos-activites.html', 'out/nos-activites-en.html') and 'id="interfaces-segments"' in html:
                prefix = (r'\A\s*(?i:<!doctype html>)\s*<html\b[^>]*>\s*<head><meta charset="(?i:utf-8)">\s*'
                          r'<meta name="viewport"[^>]*>\s*'
                          r'<link id="et-bg-hero-preload" rel="preload" as="image" type="image/avif" '
                          r'href="(?P<root>/assets/img/collection-\d{8}/[a-z-]+)-1400\.avif" '
                          r'imagesrcset="(?P=root)-800\.avif 800w, (?P=root)-1400\.avif 1400w" '
                          r'imagesizes="\(max-width:600px\) 60vw, 100vw" fetchpriority="high">\s*')
                if html.count('id="et-bg-hero-preload"') == 1:
                    m = re.search(prefix + r'<style data-et-verre>(?P<glass>.*?)</style>', html, re.S)
            if not m:
                errors.append(f'{rel} : le style du verre n’est pas la première feuille appliquée (préfixe strict)')
                continue
            css = m.group("glass")
            missing = [k for k in NEEDED if k not in css]
            if missing or not css.removeprefix('@layer et-liens;').startswith('@layer et-verre;'):  # et-liens : lot 2 du 24 décembre 2026
                errors.append(f'{rel} : style du verre incomplet ({", ".join(missing) or "couche absente"})')
            with_glass += 1
        else:
            if n:
                errors.append(f'{rel} : style du verre sur une page sans surface de chrome')
            without += 1
if with_glass < 200:
    errors.append(f'{with_glass} pages avec le verre, au moins 200 attendues (export incomplet ?)')
for e in errors:
    print('KO', e)
print(f'{with_glass} pages avec le verre en tête, {without} pages sans surface de chrome, {len(errors)} défaut(s)')
sys.exit(1 if errors else 0)
