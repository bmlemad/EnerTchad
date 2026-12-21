"""Vocabulaire public unique « prix officiel » / « official price » (DG, 20 décembre 2026).

Les pages courantes n'emploient plus « prix homologué » ni « approved price ». Les communiqués et carnets
datés gardent leur texte. Vérifie aussi que la légende des statuts de Projets ne présente plus la société
comme « en constitution » (société constituée depuis décembre 2026).
"""
import pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'out'
DATE = re.compile(r'^(communique/|journal-|communiques|carnets|journal)')
BAD = re.compile(r'prix homologu|\bapproved prices?\b|السعر المعتمد', re.I)


def texte(html):
    html = re.sub(r'<(script|style)\b.*?</\1>', ' ', html, flags=re.S)
    return re.sub(r'<[^>]+>', ' ', html)


def main():
    fautes = []
    for p in sorted(OUT.rglob('*.html')):
        rel = p.relative_to(OUT).as_posix()
        if DATE.match(rel):
            continue
        for m in BAD.finditer(texte(p.read_text(encoding='utf-8', errors='replace'))):
            fautes.append(f'{rel}: « {m.group(0)} »')
    for nom, mot in (('projets.html', 'En constitution'), ('projets-en.html', 'In formation')):
        p = OUT / nom
        if p.exists() and re.search(r'et-proj-legend[^>]*>(?:(?!</div>).)*' + mot, p.read_text(encoding='utf-8'), re.S):
            fautes.append(f'{nom}: légende « {mot} »')
    if fautes:
        print('ECHEC :', len(fautes)); print('\n'.join(fautes[:40])); sys.exit(1)
    print('prix officiel : 0 ancienne formulation sur les pages courantes')


if __name__ == '__main__':
    main()
