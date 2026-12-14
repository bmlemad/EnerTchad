#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Repli de la police Inter (14 décembre 2026).

Tant qu'Inter n'est pas arrivée, le texte s'affiche dans la police du téléphone, plus étroite : à l'arrivée
d'Inter les lignes se recoupaient et la page bougeait. « InterRepli » est Roboto mise à la largeur d'Inter
(size-adjust mesuré sur le texte du site : 107,4 % en 400-500, 108,4 % en 600-700). Ce contrôle refuse :
  1. une pile de polices qui nomme Inter sans InterRepli juste après, dans une feuille ou un style de page ;
  2. une feuille qui déclare Inter sans déclarer InterRepli ;
  3. une hauteur de barre déclarée (--nav-h) différente de la barre réelle (64 px, 146 px au-delà de 1240 px)
     dans journal.css et clarity-20261005.css — sinon le script la corrige après coup et l'en-tête bouge.
Sans navigateur. Code de sortie 1 au premier défaut."""
import glob
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STK = re.compile(r"(?<![\w-])(?:'Inter'|\"Inter\"|Inter)\s*,(?!\s*InterRepli)")
FACE = re.compile(r"@font-face\s*\{\s*font-family:\s*['\"]?Inter['\"]?\s*;")
bad = []
for f in sorted(glob.glob(os.path.join(ROOT, 'assets', 'chrome', '*.css'))):
    t = open(f, encoding='utf-8').read()
    n = len(STK.findall(t))
    if n:
        bad.append('%s : %d pile(s) Inter sans InterRepli' % (os.path.basename(f), n))
    if FACE.search(t) and 'font-family:InterRepli;' not in t:
        bad.append('%s : déclare Inter sans InterRepli' % os.path.basename(f))
pages = 0
for f in sorted(glob.glob(os.path.join(ROOT, '*.html')) + glob.glob(os.path.join(ROOT, '*', '*.html'))):
    if os.sep + 'out' + os.sep in f or os.sep + 'node_modules' + os.sep in f or os.sep + 'docs-sources' + os.sep in f:
        continue
    t = open(f, encoding='utf-8').read()
    pages += 1
    css = ' '.join(re.findall(r'<style\b[^>]*>(.*?)</style>', t, flags=re.S)) + ' ' + ' '.join(re.findall(r'\sstyle="([^"]*)"', t))
    n = len(STK.findall(css))
    if n:
        bad.append('%s : %d pile(s) Inter sans InterRepli' % (os.path.relpath(f, ROOT), n))
for name, want in (('journal.css', ':root{--nav-h:64px}@media(min-width:1241px){:root{--nav-h:146px}}'),
                   ('clarity-20261005.css', ':root:has(main.et-home){--nav-h:64px}\n@media(min-width:1241px){:root:has(main.et-home){--nav-h:146px}}')):
    if want not in open(os.path.join(ROOT, 'assets', 'chrome', name), encoding='utf-8').read():
        bad.append('%s : hauteur de barre déclarée différente de 64 px / 146 px' % name)
for b in bad[:40]:
    print('KO', b)
print('Repli Inter : %d page(s) et les feuilles de assets/chrome lues, %d défaut(s)' % (pages, len(bad)))
sys.exit(1 if bad else 0)
