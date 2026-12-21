# -*- coding: utf-8 -*-
"""Genere assets/chrome/pole-premium.css depuis scripts/pole-premium.src.css (pages de pole).

Les feuilles historiques imposent en theme clair des couleurs et des fonds avec
!important sur tout le contenu. Chaque regle des pages de pole premium est donc prefixee
d une chaine de :not(#id) et chaque declaration recoit !important (hors variables).
Usage : python3 scripts/pole_premium_css.py
"""
import re
NOTS = ''.join(f':not(#q{i})' for i in range(24))
M = f'html{NOTS} body main.ppl'
MD = f'html:not(.et-plight){NOTS} body main.ppl'


def imp(block):
    out = []
    for decl in re.split(r';(?![^()]*\))', block):
        d = decl.strip()
        if not d:
            continue
        if d.startswith('--') or d.endswith('!important'):
            out.append(d)
        else:
            out.append(d + '!important')
    return ';'.join(out)


def main():
    src = open('scripts/pole-premium.src.css', encoding='utf-8').read()
    src = src.replace('@MD', MD).replace('@M', M)
    # !important sur les declarations des regles (pas dans @font-face)
    def rule(m):
        sel, body = m.group(1), m.group(2)
        if '@font-face' in sel:
            return m.group(0)
        return sel + '{' + imp(body) + '}'
    out = re.sub(r'([^{}]+)\{([^{}]*)\}', rule, src)
    # 21 decembre 2026 (QA du design) : la feuille publiee n est plus la sortie de ce script. Elle a ete retouchee
    # directement depuis (polices de secours, regles ajoutees en fin de fichier, corrections par lot) : relancer ce
    # script effacait ces corrections en ligne (542 lignes d ecart mesurees sur main). Il refuse donc d ecraser une
    # feuille differente de sa sortie, sauf avec --force ; avec --diff, il ecrit sa sortie a cote pour comparaison.
    # Pour changer la feuille publiee : la modifier elle-meme (et ses copies des jeux de CSS critique), puis reporter
    # le changement ici si la meme regle existe dans la source.
    import sys
    dest = 'assets/chrome/pole-premium.css'
    try:
        cur = open(dest, encoding='utf-8').read()
    except FileNotFoundError:
        cur = None
    if '--diff' in sys.argv:
        open('/tmp/pole-premium.generated.css', 'w', encoding='utf-8').write(out)
        print('sortie ecrite dans /tmp/pole-premium.generated.css ; feuille publiee inchangee')
        return
    if cur is not None and cur != out and '--force' not in sys.argv:
        print('REFUS : ' + dest + ' differe de la sortie de ce script (retouches directes depuis).\n'
              'Rien n est ecrit. Modifier la feuille publiee elle-meme, ou --diff pour comparer, ou --force.')
        sys.exit(1)
    open(dest, 'w', encoding='utf-8').write(out)
    print(len(out), 'octets')


if __name__ == '__main__':
    main()
