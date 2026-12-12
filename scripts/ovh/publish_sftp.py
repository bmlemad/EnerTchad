#!/usr/bin/env python3
"""Mise en ligne sans coupure de l'export OVH par SFTP (12 décembre 2026).

Avant : lftp renvoyait les 764 fichiers à chaque fusion (dates de fichier toujours « plus récentes » après un
checkout neuf) et réécrivait chacun sur place pendant environ une minute : un visiteur pouvait recevoir un fichier
vide ou à moitié écrit.

Maintenant, en trois temps, avec le client sftp d'OpenSSH :
  1. préparation : un dossier d'attente .deploy-stage/ (interdit à la lecture web par son .htaccess) et un essai de
     renommage par-dessus un fichier existant. Si l'essai échoue, rien n'a été touché : code de sortie 3, le flux
     repasse à l'ancien envoi lftp ;
  2. envoi : seuls les fichiers qui diffèrent de l'export en ligne (git diff entre les deux exports) partent dans le
     dossier d'attente, sous des noms neutres. Le site servi ne change pas pendant ce temps ;
  3. bascule : chaque fichier est mis en place par un renommage (posix-rename, atomique : l'ancien fichier est servi
     jusqu'à l'instant où le nouveau le remplace, jamais un fichier partiel). Ordre : ressources, puis pages et PHP,
     puis deploy-version.txt en dernier.

Envoi complet (tous les fichiers) au lieu du différentiel quand : l'export en ligne est inconnu de l'historique,
c'est le même export qu'on renvoie, --full est demandé, ou la bascule précédente ne s'est pas terminée (témoin
.deploy-pending encore présent sur le serveur).

Comme avant, rien n'est supprimé côté serveur hors des fichiers d'attente de ce script.

Codes de sortie : 0 en ligne ; 3 rien n'a été modifié, utiliser l'ancien envoi ; autre : échec (voir le journal).
"""
import argparse
import os
import re
import shlex
import subprocess
import sys
import tempfile
import time

STAGE = '.deploy-stage'
PENDING = '.deploy-pending'
MARKER = 'deploy-version.txt'
PAGE_RE = re.compile(r'(\.html|\.php)$|(^|/)\.htaccess$')


def q(path):
    """Chemin pour un fichier de commandes sftp. Entre guillemets doubles, sftp prend * ? [ au pied de la lettre :
    seuls la barre oblique inverse et le guillemet sont à protéger (vérifié par scripts/test_ovh_publish.py)."""
    if '\n' in path or '\r' in path:
        raise ValueError(f'nom de fichier refusé : {path!r}')
    out = []
    for ch in path:
        if ch in '\\"':
            out.append('\\')
        out.append(ch)
    return '"' + ''.join(out) + '"'


def git(site, *args):
    return subprocess.run(['git', '-C', site, *args], check=True, capture_output=True).stdout


def find_base(site, live_rev, depth):
    """Commit de l'export actuellement en ligne : celui dont deploy-version.txt vaut live_rev."""
    if not re.fullmatch(r'[0-9a-f]{40}', live_rev or ''):
        return None
    for c in git(site, 'log', f'-n{depth}', '--format=%H').decode().split():
        try:
            v = git(site, 'show', f'{c}:{MARKER}').decode().strip()
        except subprocess.CalledProcessError:
            continue
        if v == live_rev:
            return c
    return None


class Sftp:
    def __init__(self, base_cmd, dest, cwd=None):
        self.base_cmd = base_cmd
        self.dest = [dest] if dest else []  # sftp veut ses options avant la destination
        self.cwd = cwd

    def run(self, lines, label, quiet=False):
        with tempfile.NamedTemporaryFile('w', suffix='.sftp', delete=False) as f:
            f.write('\n'.join(lines) + '\n')
            name = f.name
        try:
            p = subprocess.run([*self.base_cmd, '-b', name, *self.dest], cwd=self.cwd, capture_output=True, text=True)
        finally:
            os.unlink(name)
        if p.returncode != 0 and not quiet:
            tail = (p.stdout + p.stderr).strip().splitlines()[-12:]
            print(f'[{label}] sftp a répondu {p.returncode} :', *tail, sep='\n  ', file=sys.stderr)
        return p.returncode

    def run_parallel(self, chunks, label):
        procs = []
        for lines in chunks:
            f = tempfile.NamedTemporaryFile('w', suffix='.sftp', delete=False)
            f.write('\n'.join(lines) + '\n')
            f.close()
            procs.append((f.name, subprocess.Popen([*self.base_cmd, '-b', f.name, *self.dest], cwd=self.cwd,
                                                   stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)))
        rc = 0
        for name, p in procs:
            out, _ = p.communicate()
            os.unlink(name)
            if p.returncode != 0:
                rc = p.returncode
                print(f'[{label}] sftp a répondu {p.returncode} :', *out.strip().splitlines()[-12:], sep='\n  ',
                      file=sys.stderr)
        return rc


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--site', required=True, help="checkout de la branche ovh-static, avec son historique")
    ap.add_argument('--remote-dir', default='www-git')
    ap.add_argument('--live-rev', default='', help='contenu de deploy-version.txt servi par le site')
    ap.add_argument('--full', action='store_true')
    ap.add_argument('--depth', type=int, default=200)
    ap.add_argument('--parallel', type=int, default=6)
    ap.add_argument('--sftp', required=True, help="commande sftp et ses options, sans -b ni destination (ex. « sshpass -e sftp -o… »)")
    ap.add_argument('--dest', default='', help='destination sftp (utilisateur@hôte) ; vide pour un serveur local (-D)')
    ap.add_argument('--sftp-cwd', default=None, help='répertoire de travail du client sftp (essais locaux)')
    a = ap.parse_args()

    site = os.path.abspath(a.site)
    rev = open(os.path.join(site, MARKER)).read().strip()
    if not re.fullmatch(r'[0-9a-f]{40}', rev):
        print('deploy-version.txt invalide', file=sys.stderr)
        return 1
    if git(site, 'status', '--porcelain').strip():
        print("l'export local diffère de son commit : arrêt", file=sys.stderr)
        return 3
    sftp = Sftp(shlex.split(a.sftp), a.dest, a.sftp_cwd)
    rd = a.remote_dir

    work = tempfile.mkdtemp(prefix='ovh-publish-')
    probe = os.path.join(work, 'probe')
    open(probe, 'w').write(rev + '\n')
    deny = os.path.join(work, 'deny')
    open(deny, 'w').write('Require all denied\n')

    # 1. Préparation et essai de renommage par-dessus un fichier existant. Rien du site servi n'est touché.
    t0 = time.time()
    rc = sftp.run([f'cd {q(rd)}', f'-mkdir {STAGE}', f'-rm {STAGE}/*',
                   f'put {q(deny)} {STAGE}/.htaccess',
                   f'put {q(probe)} {STAGE}/probe-a', f'put {q(probe)} {STAGE}/probe-b',
                   f'rename {STAGE}/probe-a {STAGE}/probe-b', f'rm {STAGE}/probe-b'], 'préparation')
    if rc != 0:
        sftp.run([f'cd {q(rd)}', f'-rm {STAGE}/probe-a', f'-rm {STAGE}/probe-b', f'-rm {STAGE}/.htaccess',
                  f'-rmdir {STAGE}'], 'nettoyage', quiet=True)
        print("Préparation impossible (connexion, droits ou renommage atomique refusé) : rien n'a été modifié.",
              file=sys.stderr)
        return 3

    # Bascule précédente inachevée ? (le témoin est posé avant le premier renommage et retiré après le dernier)
    pending = sftp.run([f'cd {q(rd)}', f'ls {PENDING}'], 'témoin', quiet=True) == 0

    base = None
    reason = ''
    if a.full:
        reason = 'demandé'
    elif pending:
        reason = 'bascule précédente inachevée'
    elif a.live_rev.strip() == rev:
        reason = 'même export renvoyé'
    else:
        base = find_base(site, a.live_rev.strip(), a.depth)
        if base is None:
            reason = "export en ligne absent de l'historique"

    if base:
        names = git(site, 'diff', '--no-renames', '--name-only', '-z', '--diff-filter=ACMT', base, 'HEAD')
    else:
        names = git(site, 'ls-files', '-z')
    files = sorted(n for n in names.decode().split('\0') if n and n != MARKER)
    for n in files:
        if not os.path.isfile(os.path.join(site, n)) or os.path.islink(os.path.join(site, n)):
            print(f'fichier inattendu dans l\'export : {n}', file=sys.stderr)
            return 3
    print(f"Export {rev} : {'envoi complet (' + reason + ')' if not base else 'différentiel depuis ' + a.live_rev.strip()}"
          f' — {len(files)} fichier(s) à mettre en place')

    # 2. Envoi dans le dossier d'attente, en parallèle. Le site servi ne change pas.
    staged = []  # (nom d'attente, chemin final)
    for i, n in enumerate(files):
        ext = os.path.splitext(n)[1] if re.fullmatch(r'\.[A-Za-z0-9]{1,8}', os.path.splitext(n)[1] or '') else ''
        staged.append((f'{STAGE}/{i:05d}{ext}', n))
    marker_stage = f'{STAGE}/marker.txt'
    dirs = sorted({os.path.dirname(n) for n in files} - {''})
    alld = set()
    for d in dirs:
        parts = d.split('/')
        for k in range(1, len(parts) + 1):
            alld.add('/'.join(parts[:k]))
    k = max(1, min(a.parallel, len(staged) or 1))
    chunks = [[f'cd {q(rd)}'] for _ in range(k)]
    for i, (s, n) in enumerate(staged):
        chunks[i % k].append(f'put {q(os.path.join(site, n))} {q(s)}')
    chunks[0].append(f'put {q(os.path.join(site, MARKER))} {marker_stage}')
    t1 = time.time()
    if sftp.run_parallel(chunks, 'envoi') != 0:
        print("Envoi interrompu : le site servi n'a pas changé. Relancer le flux.", file=sys.stderr)
        return 1
    t2 = time.time()

    # 3. Bascule : témoin, dossiers, renommages (ressources, puis pages et PHP), version en dernier.
    pend = os.path.join(work, 'pending')
    open(pend, 'w').write(rev + '\n')
    lines = [f'cd {q(rd)}', f'put {q(pend)} {PENDING}']
    lines += [f'-mkdir {q(d)}' for d in sorted(alld, key=lambda d: (d.count('/'), d))]
    assets = [(s, n) for s, n in staged if not PAGE_RE.search(n)]
    pages = [(s, n) for s, n in staged if PAGE_RE.search(n)]
    fail = 'Bascule interrompue : le prochain passage renverra tous les fichiers.'
    if sftp.run(lines, 'bascule (témoin, dossiers)') != 0:
        print(fail, file=sys.stderr)
        return 1
    # Renommages en parallèle (le serveur répond lentement à chaque opération) : toutes les ressources, puis toutes
    # les pages. Chaque renommage reste atomique ; l'ordre ressources → pages → version est conservé.
    for label, group in (('ressources', assets), ('pages', pages)):
        if not group:
            continue
        kk = max(1, min(a.parallel, len(group)))
        parts = [[f'cd {q(rd)}'] for _ in range(kk)]
        for i, (s, n) in enumerate(group):
            parts[i % kk].append(f'rename {q(s)} {q(n)}')
        if sftp.run_parallel(parts, f'bascule ({label})') != 0:
            print(fail, file=sys.stderr)
            return 1
    if sftp.run([f'cd {q(rd)}', f'rename {marker_stage} {MARKER}', f'rm {PENDING}', f'-rm {STAGE}/.htaccess',
                 f'-rmdir {STAGE}'], 'bascule (version)') != 0:
        print(fail, file=sys.stderr)
        return 1
    t3 = time.time()
    print(f'Préparation {t1 - t0:.1f} s ; envoi {t2 - t1:.1f} s ({len(assets)} ressource(s), {len(pages)} page(s)) ; '
          f'bascule {t3 - t2:.1f} s')
    return 0


if __name__ == '__main__':
    sys.exit(main())
