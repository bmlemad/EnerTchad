#!/usr/bin/env python3
"""Essais de scripts/ovh/publish_sftp.py contre un serveur SFTP local (sftp -D sftp-server, sans réseau ni mot de passe).

Vérifie : envoi différentiel (seuls les fichiers modifiés sont remplacés, rien n'est supprimé, aucun fichier d'attente
ne reste), envoi complet dans les quatre cas prévus, repli (code 3, site intact) quand le serveur refuse le renommage
atomique, et témoin laissé en place quand la bascule échoue. Sans client ou serveur sftp sur la machine : essai sauté.
"""
import os
import shutil
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
SCRIPT = os.path.join(HERE, 'ovh', 'publish_sftp.py')
SERVER = next((p for p in ('/usr/lib/openssh/sftp-server', '/usr/libexec/openssh/sftp-server', '/usr/lib/ssh/sftp-server',
                           '/usr/libexec/sftp-server') if os.path.exists(p)), None)
if not shutil.which('sftp') or not SERVER:
    print('SAUTÉ : client sftp ou sftp-server absent de cette machine')
    sys.exit(0)

root = tempfile.mkdtemp(prefix='ovh-publish-test-')
site = os.path.join(root, 'site')
srv = os.path.join(root, 'srv')
www = os.path.join(srv, 'www-git')
os.makedirs(site)
os.makedirs(www)


def git(*a):
    subprocess.run(['git', '-C', site, '-c', 'user.name=t', '-c', 'user.email=t@t', *a], check=True, capture_output=True)


def write(rel, text):
    p = os.path.join(site, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'w').write(text)


def export(rev, files, remove=()):
    for rel, text in files.items():
        write(rel, text)
    for rel in remove:
        os.unlink(os.path.join(site, rel))
    write('deploy-version.txt', rev + '\n')
    git('add', '-A')
    git('commit', '-q', '-m', f'export from {rev}')


def publish(live, *extra, server=SERVER):
    p = subprocess.run([sys.executable, SCRIPT, '--site', site, '--live-rev', live, '--sftp', f'sftp -D "{server}"',
                        '--sftp-cwd', srv, *extra], capture_output=True, text=True)
    return p.returncode, p.stdout + p.stderr


def inodes():
    out = {}
    for d, _, fs in os.walk(www):
        for f in fs:
            p = os.path.join(d, f)
            out[os.path.relpath(p, www)] = os.stat(p).st_ino
    return out


def same_as_export():
    files = subprocess.run(['git', '-C', site, 'ls-files', '-z'], capture_output=True, check=True).stdout.decode().split('\0')
    return all(os.path.isfile(os.path.join(www, f)) and open(os.path.join(site, f), 'rb').read() == open(os.path.join(www, f), 'rb').read()
               for f in files if f)


def leftovers():
    return [n for n in inodes() if '.deploy-' in n]


fails = []


def check(cond, label):
    print(('ok   ' if cond else 'KO   ') + label)
    if not cond:
        fails.append(label)
        print(out)


R1, R2, R3 = 'a' * 40, 'b' * 40, 'c' * 40
git('init', '-q')
export(R1, {'index.html': 'v1', 'page.html': 'p1', 'contact.php': '<?php 1', '.htaccess': 'h1', 'assets/a.css': 'c1',
            'assets/keep.js': 'k', 'old/gone.html': 'g'})
shutil.copytree(site, www, dirs_exist_ok=True, ignore=shutil.ignore_patterns('.git'))
export(R2, {'index.html': 'v2', 'assets/a.css': 'c2', '_next/app/[...slug]/route *.js': 'r', 'nouveau/x.html': 'x'},
       remove=['old/gone.html'])

# A. différentiel
before = inodes()
rc, out = publish(R1)
after = inodes()
check(rc == 0 and 'différentiel' in out, 'différentiel : en ligne')
check(same_as_export(), "différentiel : le serveur porte l'export")
changed = {n for n in after if before.get(n) != after[n]}
check(changed == {'index.html', 'assets/a.css', '_next/app/[...slug]/route *.js', 'nouveau/x.html', 'deploy-version.txt'},
      f'différentiel : seuls les fichiers modifiés sont remplacés ({sorted(changed)})')
check(os.path.exists(os.path.join(www, 'old/gone.html')), "différentiel : rien n'est supprimé côté serveur")
check(not leftovers(), "différentiel : aucun fichier d'attente ne reste")

# B. même export renvoyé → complet
before = inodes()
rc, out = publish(R2)
after = inodes()
tracked = {n for n in after if n != 'old/gone.html'}
check(rc == 0 and 'envoi complet (même export renvoyé)' in out and all(before[n] != after[n] for n in tracked),
      'même export : envoi complet')

# C. témoin de bascule inachevée → complet
export(R3, {'page.html': 'p3'})
open(os.path.join(www, '.deploy-pending'), 'w').write('x')
open(os.path.join(www, 'assets/keep.js'), 'w').write('abîmé')
rc, out = publish(R2)
check(rc == 0 and 'bascule précédente inachevée' in out and same_as_export() and not leftovers(),
      'témoin présent : envoi complet, serveur réparé, témoin retiré')

# D. export en ligne inconnu → complet ; --full → complet
rc, out = publish('f' * 40)
check(rc == 0 and "absent de l'historique" in out, 'export en ligne inconnu : envoi complet')
rc, out = publish(R2, '--full')
check(rc == 0 and 'envoi complet (demandé)' in out, '--full : envoi complet')

# E. renommage atomique refusé par le serveur → code 3, site intact
deny = os.path.join(root, 'deny.sh')
open(deny, 'w').write(f'#!/bin/sh\nexec "{SERVER}" -P posix-rename\n')
os.chmod(deny, 0o755)
export('d' * 40, {'index.html': 'v4'})
before = inodes()
rc, out = publish(R3, server=deny)
check(rc == 3 and inodes() == before and open(os.path.join(www, 'index.html')).read() == 'v2',
      'renommage atomique refusé : code 3, site intact')

# F. bascule qui échoue → témoin laissé, puis passage suivant complet
os.unlink(os.path.join(www, 'index.html'))
os.makedirs(os.path.join(www, 'index.html', 'bloque'))
rc, out = publish(R3)
check(rc not in (0, 3) and os.path.exists(os.path.join(www, '.deploy-pending')), 'bascule interrompue : échec signalé, témoin en place')
shutil.rmtree(os.path.join(www, 'index.html'))
rc, out = publish(R3)
check(rc == 0 and 'bascule précédente inachevée' in out and same_as_export() and not leftovers(),
      'passage suivant : envoi complet, serveur à jour')

shutil.rmtree(root, ignore_errors=True)
print(f'{len(fails)} défaut(s)')
sys.exit(1 if fails else 0)
