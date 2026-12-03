# -*- coding: utf-8 -*-
"""Libellés des capacités intégrées : format « Métier · Marque » (lot 70) partout, y compris sur les
pages stratégiques Next.js (lot 77). Échoue si une carte reprend un nom court (GreenTech seul, etc.)."""
import re, subprocess, sys
SHORT = re.compile(r'<b><i aria-hidden="true"></i>(GreenTech|EnerTech|Tchaditude|Ingénierie &amp; Services|Engineering &amp; Services)</b>')
gaps = []
# 3 décembre 2026 : /essentiel est fondue dans /en-bref (redirection permanente) ; le contrôle de ses cartes est retiré,
# le contrôle global des noms courts reste.
for f in subprocess.run(['git', 'ls-files', '*.html'], capture_output=True, text=True).stdout.split():
    s = open(f, encoding='utf-8').read()
    if '<b><i aria-hidden="true"></i>' in s:
        for m in SHORT.finditer(s): gaps.append(f'{f}: nom court « {m.group(1)} »')
print('\n'.join(gaps) or 'Libellés des capacités : OK')
sys.exit(1 if gaps else 0)
