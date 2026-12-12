#!/usr/bin/env python3
"""Inventaire en lecture seule du dossier servi par OVH, comparé à l'export en cours (12 décembre 2026).

Entrée : la sortie de « lftp find -l <dossier> » (droits, propriétaire, taille, date, chemin). Rien n'est écrit ni
supprimé sur le serveur. Sortie, dans le journal du flux : un résumé, puis une ligne « INV<TAB>taille<TAB>date<TAB>chemin »
par fichier présent sur le serveur et absent de l'export. Le dossier .git d'OVH est compté à part, sans détail.
"""
import argparse
import collections
import re
import subprocess
import sys

LINE = re.compile(r'^(?P<perm>[-dlbcps][-rwxsStT]{9})\s+(?:\S+\s+)?(?P<size>\d+)\s+'
                  r'(?P<date>\d{4}-\d\d-\d\d \d\d:\d\d(?::\d\d)?)\s(?P<path>.*)$')


def parse(listing, root):
    files = {}
    others = []
    unread = 0
    prefix = root.rstrip('/') + '/'
    for raw in listing.splitlines():
        m = LINE.match(raw)
        if not m:
            if raw.strip():
                unread += 1
            continue
        path = m['path']
        if not path.startswith(prefix):
            continue
        rel = path[len(prefix):]
        if not rel:
            continue
        if m['perm'][0] == '-':
            files[rel] = (int(m['size']), m['date'])
        elif m['perm'][0] != 'd':
            others.append(rel)
    return files, others, unread


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--site', required=True)
    ap.add_argument('--listing', required=True)
    ap.add_argument('--root', default='www-git')
    a = ap.parse_args()
    listing = open(a.listing, encoding='utf-8', errors='replace').read()
    files, others, unread = parse(listing, a.root)
    export = {n for n in subprocess.run(['git', '-C', a.site, 'ls-files', '-z'], check=True, capture_output=True)
              .stdout.decode().split('\0') if n}
    if len(files) < 100:
        print(f'Inventaire illisible ou incomplet ({len(files)} fichiers lus, {unread} lignes non lues) : abandon.')
        return 1
    ovh_git = {n: v for n, v in files.items() if n.startswith('.git/')}
    extra = {n: v for n, v in files.items() if n not in export and n not in ovh_git}
    missing = sorted(export - set(files))
    print(f'Serveur : {len(files)} fichiers, dont {len(ovh_git)} dans .git ({sum(s for s, _ in ovh_git.values())} octets).')
    print(f'Export : {len(export)} fichiers ; absents du serveur : {len(missing)}.')
    for n in missing[:20]:
        print(f'  absent du serveur : {n}')
    print(f"Sur le serveur et absents de l'export : {len(extra)} fichiers, {sum(s for s, _ in extra.values())} octets.")
    if others:
        print(f'Entrées qui ne sont ni fichier ni dossier : {len(others)} (ex. {others[:5]})')
    if unread:
        print(f'Lignes non lues dans la liste : {unread}')
    groups = collections.Counter()
    sizes = collections.Counter()
    for n, (s, _) in extra.items():
        parts = n.split('/')
        g = '/'.join(parts[:2]) + '/…' if len(parts) > 2 else (parts[0] + '/…' if len(parts) > 1 else '(racine)')
        groups[g] += 1
        sizes[g] += s
    for g, c in sorted(groups.items(), key=lambda kv: -kv[1]):
        print(f'  {c:5d} fichier(s) {sizes[g]:11d} octets  {g}')
    for n in sorted(extra):
        s, d = extra[n]
        print(f'INV\t{s}\t{d}\t{n}')
    return 0


if __name__ == '__main__':
    sys.exit(main())
