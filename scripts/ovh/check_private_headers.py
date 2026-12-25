#!/usr/bin/env python3
"""Loopback Apache test with inert files named as PHP handlers; no PHP source or real data."""
import grp
import http.client
import json
import os
from pathlib import Path
import pwd
import shutil
import socket
import subprocess
import tempfile
import time
from importlib.util import spec_from_file_location, module_from_spec

spec=spec_from_file_location("ovh_package",Path(__file__).with_name("package.py"))
package=module_from_spec(spec);spec.loader.exec_module(package)
apache=shutil.which("apache2") or shutil.which("httpd")
assert apache,"Apache 2.4 required"
modules=next(p for p in (Path("/usr/lib/apache2/modules"),Path("/usr/libexec/apache2")) if p.is_dir())
with socket.socket() as sock:
    sock.bind(("127.0.0.1",0));port=sock.getsockname()[1]
with tempfile.TemporaryDirectory(prefix="et-private-") as directory:
    root=Path(directory); doc=root/"www";doc.mkdir()
    config,log=root/"httpd.conf",root/"error.log"
    for name in ("index.html","404.html","dataroom.php","contact-handler.php"):
        (doc/name).write_text("SYNTHETIC FIXTURE ONLY")
    (doc/".htaccess").write_text(package.apache_config()[0])
    mods=("mpm_event","authz_core","dir","mime","rewrite","headers","setenvif","expires","env","filter","deflate")
    if (modules/"mod_unixd.so").is_file():mods+=("unixd",)
    load="\n".join(f'LoadModule {n}_module "{modules}/mod_{n}.so"' for n in mods)
    (root/"mime.types").write_text("text/html html\ntext/plain php\n")
    config.write_text(f'''ServerRoot "{root}"
ServerName localhost
Listen 127.0.0.1:{port}
PidFile "{root/'httpd.pid'}"
ErrorLog "{log}"
LogLevel warn
{load}
User {pwd.getpwuid(os.getuid()).pw_name}
Group {grp.getgrgid(os.getgid()).gr_name}
TypesConfig "{root/'mime.types'}"
SetEnvIf X-OVH-Test-HTTPS ^on$ HTTPS=on
DocumentRoot "{doc}"
<Directory "{doc}">
  Options FollowSymLinks
  AllowOverride All
  Require all granted
</Directory>
''')
    subprocess.run([apache,"-f",str(config),"-t"],check=True)
    process=subprocess.Popen([apache,"-f",str(config),"-DFOREGROUND"],stdout=subprocess.DEVNULL,stderr=subprocess.PIPE)
    def request(path,secure=True):
        conn=http.client.HTTPConnection("127.0.0.1",port,timeout=5)
        headers={"Host":"enertchad.com"}
        if secure:headers["X-OVH-Test-HTTPS"]="on"
        conn.request("GET",path,headers=headers)
        response=conn.getresponse()
        status,h=response.status,response.headers
        response.read();conn.close()
        return status,h
    try:
        for _ in range(50):
            if process.poll() is not None: raise RuntimeError(process.stderr.read().decode())
            try: request("/");break
            except (ConnectionRefusedError,ConnectionResetError):time.sleep(.1)
        else:raise RuntimeError("Apache did not start")
        checks=0
        for path in ("/salle-de-donnees","/salle-de-donnees/","/salle-de-donnees?action=synthetic","/dataroom.php","/dataroom.php?token=synthetic","/contact-handler.php"):
            status,h=request(path)
            assert status==200,(path,status)
            assert h.get_all("Cache-Control")==["no-store, private"],(path,h.get_all("Cache-Control"))
            assert h.get_all("X-Frame-Options")==["DENY"],path
            assert h.get_all("Referrer-Policy")==["no-referrer"],path
            assert h.get_all("X-Robots-Tag")==["noindex, nofollow"],path
            csp=h.get_all("Content-Security-Policy")
            assert len(csp)==1 and "default-src 'none'" in csp[0] and "frame-ancestors 'none'" in csp[0],(path,csp)
            assert not h.get("Expires"),path
            checks+=1
        status,h=request("/")
        assert status==200 and h.get_all("Cache-Control")==["public, max-age=0, must-revalidate"]
        assert h.get("X-Frame-Options")=="SAMEORIGIN"
        checks+=1
        print(json.dumps({"status":"passed","http_checks":checks,"fixtures":"synthetic, no PHP execution"}))
    except Exception:
        if log.exists(): print(log.read_text())
        raise
    finally:
        process.terminate()
        try:process.wait(timeout=5)
        except subprocess.TimeoutExpired:process.kill();process.wait()
