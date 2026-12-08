"""Affiche le format et le poids des documents liés dans le texte courant.

Revue mobile du 8 décembre 2026 : un lecteur sur réseau contraint doit savoir ce
qu'il va télécharger. Les cartes de la page Publications l'indiquent déjà
(scripts/refresh_document_metadata.py). Ce script couvre les liens dans le texte :
il ajoute « (PDF, 57 Ko) » à la fin du lien quand ni le lien ni sa suite immédiate
ne donnent le poids, et remet à jour un poids déjà affiché dans le lien. Le poids est lu sur le fichier du dépôt. Le contrôle
`--check`, lancé par `make test`, échoue dès qu'un poids affiché ne correspond plus
au fichier : après avoir régénéré un PDF, relancer ce script sans option.

Usage : python3 scripts/label_document_links.py [--check]
"""
import argparse
import html
import re
from pathlib import Path

KINDS = {'.pdf': 'PDF', '.xlsx': 'XLSX', '.ics': 'ICS'}
LINK = re.compile(r'<a\b([^>]*?)href="(/[^"#?]*\.(?:pdf|xlsx|ics))(?:\?[^"]*)?"([^>]*)>(.*?)</a>', re.S)
HAS_SIZE = re.compile(r'\b\d+(?:[.,]\d+)?\s?(?:Ko|Mo|KB|MB|kB|octets|B)\b')


def size_label(size, en):
    if size >= 1024 * 1024:
        value = f'{size / 1048576:.1f}'
        return f'{value} MB' if en else f'{value.replace(".", ",")} Mo'
    unit = 'KB' if en else 'Ko'
    return f'{max(1, round(size / 1024))}\u00a0{unit}'


def label_page(text, out_dir):
    lang = re.search(r'<html[^>]*\blang="([a-z]+)', text)
    if not lang or lang.group(1) not in ('fr', 'en'):
        return text, 0
    en = lang.group(1) == 'en'
    start = text.find('<body')
    if start < 0:
        return text, 0
    head, body = text[:start], text[start:]
    added = 0

    def repl(match):
        nonlocal added
        href, inner = match.group(2), match.group(4)
        target = out_dir / href.lstrip('/')
        if not target.is_file() or '<img' in inner:
            return match.group(0)
        plain = html.unescape(re.sub(r'<[^>]+>', ' ', inner))
        after = html.unescape(re.sub(r'<[^>]+>', ' ', body[match.end():match.end() + 120]))
        size = size_label(target.stat().st_size, en)
        if HAS_SIZE.search(plain):
            # Le lien annonce déjà un poids : il est remis à la valeur du fichier publié.
            fixed = HAS_SIZE.sub(size, inner, count=1)
            if fixed != inner:
                added += 1
            return match.group(0)[:match.start(4) - match.start()] + fixed + '</a>'
        if HAS_SIZE.search(after[:60]):
            return match.group(0)
        kind = KINDS[target.suffix.lower()]
        names = {'PDF': r'PDF', 'XLSX': r'XLSX|Excel|classeur|workbook', 'ICS': r'ICS|\.ics'}[kind]
        label = size if re.search(names, plain, re.I) else f'{kind}, {size}'
        added += 1
        return match.group(0)[:-4] + f' ({label})</a>'

    body = LINK.sub(repl, body)
    return head + body, added


def tracked_pages(root):
    """Pages suivies par git, hors communiqués publiés (jamais réécrits), page presse (générée) et sources d’impression."""
    import subprocess
    names = subprocess.run(['git', 'ls-files', '*.html'], cwd=root, capture_output=True, text=True, check=True).stdout.split()
    return [root / n for n in names if not n.startswith(('communique/', 'communiques', 'presse', 'docs-sources/', 'out/'))]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--check', action='store_true', help='ne rien écrire ; échouer si un lien est à compléter ou à corriger')
    args = parser.parse_args()
    root = Path(__file__).resolve().parents[1]
    pages = links = 0
    stale = []
    for page in tracked_pages(root):
        text = page.read_text(encoding='utf-8', errors='replace')
        labelled, added = label_page(text, root)
        if added:
            pages += 1
            links += added
            stale.append(f'{page.relative_to(root)} ({added})')
            if not args.check:
                page.write_text(labelled, encoding='utf-8')
    if args.check:
        if stale:
            raise SystemExit('Poids ou format de document à mettre à jour (python3 scripts/label_document_links.py) : ' + ', '.join(stale[:12]))
        print('Documents liés : format et poids à jour sur toutes les pages')
        return
    print(f'Documents liés : {links} lien(s) complété(s) ou corrigé(s), sur {pages} page(s)')


if __name__ == '__main__':
    main()
