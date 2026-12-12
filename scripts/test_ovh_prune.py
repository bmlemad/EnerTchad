#!/usr/bin/env python3
"""Essais de scripts/ovh/prune_sftp.py contre un serveur SFTP local : seuls les fichiers du manifeste, présents,
de la taille notée et absents de l'export sont supprimés ; rien d'autre ne bouge. Sans sftp local : essai sauté."""
import os
import shutil
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
SERVER = next((p for p in ('/usr/lib/openssh/sftp-server', '/usr/libexec/openssh/sftp-server', '/usr/lib/ssh/sftp-server',
                           '/usr/libexec/sftp-server') if os.path.exists(p)), None)
if not shutil.which('sftp') or not SERVER:
    print('SAUTÉ : client sftp ou sftp-server absent de cette machine')
    sys.exit(0)

root = tempfile.mkdtemp(prefix='ovh-prune-test-')
site, srv = os.path.join(root, 'site'), os.path.join(root, 'srv')
www = os.path.join(srv, 'www-git')


def put(base, rel, text):
    p = os.path.join(base, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'w').write(text)


for i in range(120):
    put(site, f'p/page{i}.html', 'x')
    put(www, f'p/page{i}.html', 'x')
put(site, 'revenu.html', 'ab')
subprocess.run(['git', '-C', site, 'init', '-q'], check=True)
subprocess.run(['git', '-C', site, 'add', '-A'], check=True)
subprocess.run(['git', '-C', site, '-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-q', '-m', 'x'], check=True)
server = {'vieux/a.html': 'abc', 'vieux/sous/[b] *.js': 'abcd', 'garde/modifie.html': 'autre taille', 'garde/hors-manifeste.html': 'z',
          'revenu.html': 'ab', '.git/objects/o': 'g', 'mixte/part.css': 'pp', 'mixte/reste.css': 'r'}
for rel, text in server.items():
    put(www, rel, text)
manifest = os.path.join(root, 'm.tsv')
open(manifest, 'w').write('# essai\n' + ''.join(f'{s}\t{"0" * 40}\t{p}\n' for s, p in [
    (3, 'vieux/a.html'), (4, 'vieux/sous/[b] *.js'), (3, 'garde/modifie.html'), (2, 'revenu.html'), (1, '.git/objects/o'),
    (5, 'deja/absent.html'), (2, 'mixte/part.css'), (1, '../hors.txt'), (1, 'p/../garde/hors-manifeste.html')]))
listing = os.path.join(root, 'find.txt')
lines = []
for d, _, fs in os.walk(www):
    for f in fs:
        p = os.path.join(d, f)
        lines.append(f'-rw-r--r--  u/g {os.path.getsize(p):>10} 2026-12-12 10:00:00 www-git/{os.path.relpath(p, www)}')
open(listing, 'w').write('\n'.join(lines) + '\n')
r = subprocess.run([sys.executable, os.path.join(HERE, 'ovh', 'prune_sftp.py'), '--site', site, '--listing', listing,
                    '--manifest', manifest, '--sftp', f'sftp -D "{SERVER}"', '--sftp-cwd', srv], capture_output=True, text=True)
out = r.stdout + r.stderr
left = {os.path.relpath(os.path.join(d, f), www) for d, _, fs in os.walk(www) for f in fs}
fails = []


def check(cond, label):
    print(('ok   ' if cond else 'KO   ') + label)
    if not cond:
        fails.append(label)


check(r.returncode == 0 and '3 à supprimer' in out, 'trois fichiers à supprimer, pas un de plus')
check(not {'vieux/a.html', 'vieux/sous/[b] *.js', 'mixte/part.css'} & left, 'fichiers du manifeste supprimés')
check({'garde/modifie.html', 'garde/hors-manifeste.html', 'revenu.html', '.git/objects/o', 'mixte/reste.css'} <= left,
      'modifié, hors manifeste, revenu dans le site, .git et voisin : laissés en place')
check(len([n for n in left if n.startswith('p/')]) == 120, "fichiers de l'export intacts")
check(not os.path.exists(os.path.join(www, 'vieux')) and os.path.isdir(os.path.join(www, 'mixte')),
      'dossier vidé retiré, dossier non vide conservé')
check('3 chemins refusés' in out, 'chemins .git et chemins avec .. refusés')
if fails:
    print(out)
shutil.rmtree(root, ignore_errors=True)
print(f'{len(fails)} défaut(s)')
if fails:
    sys.exit(1)

# Mode --from-history : un fichier retiré de l'export part ; un fichier jamais exporté ou modifié sur le serveur reste.
root = tempfile.mkdtemp(prefix='ovh-prune-test-')
site, srv = os.path.join(root, 'site'), os.path.join(root, 'srv')
www = os.path.join(srv, 'www-git')
G = ['git', '-C', site, '-c', 'user.name=t', '-c', 'user.email=t@t']
for i in range(120):
    put(site, f'p/page{i}.html', 'x')
    put(www, f'p/page{i}.html', 'x')
put(site, 'retire/a.html', 'abc')
put(site, 'retire/b.html', 'abcd')
subprocess.run(['git', '-C', site, 'init', '-q'], check=True)
subprocess.run([*G, 'add', '-A'], check=True)
subprocess.run([*G, 'commit', '-q', '-m', '1'], check=True)
subprocess.run([*G, 'rm', '-q', '-r', 'retire'], check=True)
subprocess.run([*G, 'commit', '-q', '-m', '2'], check=True)
for rel, text in {'retire/a.html': 'abc', 'retire/b.html': 'modifié sur le serveur', 'inconnu.txt': 'u', '.git/x': 'g'}.items():
    put(www, rel, text)
lines = []
for d, _, fs in os.walk(www):
    for f in fs:
        p = os.path.join(d, f)
        lines.append(f'-rw-r--r--  u/g {os.path.getsize(p):>10} 2026-12-12 10:00:00 www-git/{os.path.relpath(p, www)}')
open(listing := os.path.join(root, 'find.txt'), 'w').write('\n'.join(lines) + '\n')
r = subprocess.run([sys.executable, os.path.join(HERE, 'ovh', 'prune_sftp.py'), '--site', site, '--listing', listing,
                    '--from-history', '--sftp', f'sftp -D "{SERVER}"', '--sftp-cwd', srv], capture_output=True, text=True)
out = r.stdout + r.stderr
left = {os.path.relpath(os.path.join(d, f), www) for d, _, fs in os.walk(www) for f in fs}
ok = r.returncode == 0 and 'retire/a.html' not in left and {'retire/b.html', 'inconnu.txt', '.git/x'} <= left \
    and len(left) == 123 and '1 à supprimer' in out
print(('ok   ' if ok else 'KO   ') + 'historique : seul le fichier retiré du site et inchangé est supprimé')
if not ok:
    print(out)
shutil.rmtree(root, ignore_errors=True)
sys.exit(0 if ok else 1)
