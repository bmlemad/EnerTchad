#!/usr/bin/env python3
"""Suppression, sur le serveur OVH, des fichiers d'un manifeste relu (12 décembre 2026, demande du DG).

Le manifeste (taille<TAB>blob git<TAB>chemin) liste des fichiers autrefois publiés par l'export puis retirés du site,
restés sur le serveur parce que la mise en ligne n'efface rien. Chaque ligne a été vérifiée à l'inventaire : même
taille que la dernière version exportée, dont le contenu reste dans l'historique de la branche ovh-static
(« git cat-file -p <blob> » le restitue).

Au moment de supprimer, chaque fichier est revérifié sur une liste fraîche du serveur (« lftp find -l ») :
  - encore présent, et de la taille notée au manifeste — sinon il est laissé en place ;
  - absent de l'export en cours — s'il est revenu dans le site, il est laissé en place ;
  - chemin relatif simple, hors du dossier .git d'OVH et des fichiers d'attente .deploy-*.
Les dossiers vidés sont retirés (rmdir échoue sur un dossier non vide : rien d'autre ne peut partir).
Aucun fichier hors manifeste n'est touché.
"""
import argparse
import os
import shlex
import subprocess
import sys
import tempfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from inventory_sftp import parse  # noqa: E402
from publish_sftp import q  # noqa: E402


def safe(path):
    parts = path.split('/')
    return bool(path) and not path.startswith('/') and all(p not in ('', '.', '..') for p in parts) \
        and parts[0] != '.git' and not parts[0].startswith('.deploy') and '\n' not in path and '\r' not in path


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--site', required=True)
    ap.add_argument('--listing', required=True)
    ap.add_argument('--manifest', required=True)
    ap.add_argument('--remote-dir', default='www-git')
    ap.add_argument('--sftp', required=True)
    ap.add_argument('--dest', default='')
    ap.add_argument('--sftp-cwd', default=None)
    a = ap.parse_args()

    files, _, _ = parse(open(a.listing, encoding='utf-8', errors='replace').read(), a.remote_dir)
    if len(files) < 100:
        print(f'Liste du serveur illisible ({len(files)} fichiers) : rien n\'est supprimé.')
        return 1
    export = {n for n in subprocess.run(['git', '-C', a.site, 'ls-files', '-z'], check=True, capture_output=True)
              .stdout.decode().split('\0') if n}
    todo, gone, changed, back, refused = [], 0, [], [], []
    for raw in open(a.manifest, encoding='utf-8'):
        if not raw.strip() or raw.startswith('#'):
            continue
        size, _blob, path = raw.rstrip('\n').split('\t', 2)
        if not safe(path):
            refused.append(path)
        elif path in export:
            back.append(path)
        elif path not in files:
            gone += 1
        elif files[path][0] != int(size):
            changed.append(path)
        else:
            todo.append(path)
    print(f'Manifeste : {len(todo)} à supprimer, {gone} déjà absents, {len(changed)} modifiés depuis l\'inventaire (laissés), '
          f'{len(back)} revenus dans le site (laissés), {len(refused)} chemins refusés.')
    for label, lst in (('modifié', changed), ('revenu', back), ('refusé', refused)):
        for n in lst[:20]:
            print(f'  {label} : {n}')
    if not todo:
        return 0
    dirs = set()
    for n in todo:
        parts = n.split('/')[:-1]
        for k in range(1, len(parts) + 1):
            dirs.add('/'.join(parts[:k]))
    lines = [f'cd {q(a.remote_dir)}'] + [f'rm {q(n)}' for n in todo]
    lines += [f'-rmdir {q(d)}' for d in sorted(dirs, key=lambda d: (-d.count('/'), d))]
    with tempfile.NamedTemporaryFile('w', suffix='.sftp', delete=False) as f:
        f.write('\n'.join(lines) + '\n')
    try:
        p = subprocess.run([*shlex.split(a.sftp), '-b', f.name, *([a.dest] if a.dest else [])], cwd=a.sftp_cwd,
                           capture_output=True, text=True)
    finally:
        os.unlink(f.name)
    done = sum(1 for line in p.stdout.splitlines() if line.startswith('Removing '))
    if p.returncode != 0:
        print(f'sftp a répondu {p.returncode} après {done} suppression(s) :',
              *(p.stdout + p.stderr).strip().splitlines()[-6:], sep='\n  ')
        return 1
    print(f'{len(todo)} fichier(s) supprimé(s) ; dossiers vidés retirés.')
    return 0


if __name__ == '__main__':
    sys.exit(main())
