#!/usr/bin/env python3
"""Test closed PHP gates on loopback, even with a synthetic private folder. No mail."""
import http.client
import json
from pathlib import Path
import shutil
import socket
import subprocess
import tempfile
import time

ROOT=Path(__file__).resolve().parent
php=shutil.which("php")
assert php, "PHP CLI required"
with socket.socket() as sock:
    sock.bind(("127.0.0.1",0));port=sock.getsockname()[1]
with tempfile.TemporaryDirectory(prefix="et-php-closed-") as directory:
    root=Path(directory);www=root/"www";www.mkdir()
    (root/"dataroom-private").mkdir();sessions=root/"sessions";sessions.mkdir()
    shutil.copyfile(ROOT/"dataroom.php",www/"dataroom.php")
    shutil.copyfile(ROOT/"contact.php",www/"contact-handler.php")
    server=subprocess.Popen([php,"-d","sendmail_path=/usr/bin/false","-d","session.save_path="+str(sessions),
         "-d","sys_temp_dir="+directory,"-S",f"127.0.0.1:{port}","-t",str(www)],
         stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    def request(method,path,body=None):
        conn=http.client.HTTPConnection("127.0.0.1",port,timeout=5)
        conn.request(method,path,body=body,headers={"Accept":"application/json","Content-Type":"application/x-www-form-urlencoded"})
        r=conn.getresponse(); data=r.read();result=r.status,r.headers,data;conn.close();return result
    try:
        for _ in range(50):
            try:request("GET","/dataroom.php");break
            except ConnectionRefusedError:time.sleep(.1)
        else:raise RuntimeError("PHP server not ready")
        tests=[("GET","/dataroom.php",None),("GET","/dataroom.php?action=download&id=synthetic",None),
               ("POST","/dataroom.php","action=login&code=synthetic"),
               ("POST","/contact-handler.php","form-name=enertchad-contact-fr&website=synthetic")]
        for method,path,body in tests:
            status,headers,data=request(method,path,body)
            assert status==503,(method,path,status)
            assert "no-store" in headers.get("Cache-Control",""),(path,headers)
            assert not headers.get("Set-Cookie"),path
            if path=="/contact-handler.php":assert json.loads(data)=={"status":"unavailable","deliveryConfirmed":False}
            else:
                assert headers.get("X-Frame-Options")=="DENY"
                assert "default-src 'none'" in headers.get("Content-Security-Policy","")
        assert not list(sessions.iterdir()),"private session created"
        assert not list((root/"dataroom-private").iterdir()),"private data written"
        assert not list(root.glob("enertchad-contact-*.json")),"rate file written with mail closed"
        print(json.dumps({"status":"passed","checks":len(tests),"private_session_created":False,"mail_attempted":False}))
    finally:
        server.terminate()
        try:server.wait(timeout=5)
        except subprocess.TimeoutExpired:server.kill();server.wait()
