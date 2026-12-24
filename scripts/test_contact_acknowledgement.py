"""Test the PHP-to-browser acknowledgement protocol with a fake local mail transport.
The server listens only on loopback; no real message is sent."""
import contextlib, http.client, json, os, pathlib, socket, subprocess, tempfile, time
from urllib.parse import urlencode

SOURCE=pathlib.Path('scripts/ovh/contact.php').read_text(encoding='utf-8')
ACK={'status':'accepted','deliveryConfirmed':False}

@contextlib.contextmanager
def server(exit_code, enabled=False):
    with tempfile.TemporaryDirectory() as name:
        tmp=pathlib.Path(name)
        source=SOURCE.replace('{{RECIPIENT}}','qa@example.invalid')
        if enabled:
            assert source.count('const CONTACT_DELIVERY_ENABLED = false;') == 1
            source=source.replace('const CONTACT_DELIVERY_ENABLED = false;', 'const CONTACT_DELIVERY_ENABLED = true;')
        (tmp/'contact.php').write_text(source,encoding='utf-8')
        count=tmp/'fake-count'
        transport=tmp/'fake-sendmail'
        transport.write_text(f'#!/bin/sh\ncat >/dev/null\nprintf x >> "{count}"\nexit {exit_code}\n')
        transport.chmod(0o700)
        with socket.socket() as reserve:
            reserve.bind(('127.0.0.1',0))
            port=reserve.getsockname()[1]
        log=tmp/'server.log'
        with log.open('w') as lf:
            proc=subprocess.Popen(['php','-d',f'sys_temp_dir={tmp}','-d',f'sendmail_path={transport}','-S',f'127.0.0.1:{port}','-t',str(tmp)],stdout=lf,stderr=lf)
            try:
                for _ in range(60):
                    try:
                        with socket.create_connection(('127.0.0.1',port),timeout=.5): break
                    except OSError:
                        if proc.poll() is not None: raise RuntimeError(log.read_text())
                        time.sleep(.1)
                else: raise RuntimeError('PHP server not ready')
                yield port,count
            finally:
                proc.terminate()
                try: proc.wait(timeout=5)
                except subprocess.TimeoutExpired: proc.kill();proc.wait()

def request(port,method='POST',accept='application/json',lang='fr',**overrides):
    fields={'form-name':'enertchad-contact-'+lang,'name':'Synthetic QA','email':'qa@example.invalid','message':'Synthetic QA; locally intercepted','website':''}
    fields.update(overrides)
    conn=http.client.HTTPConnection('127.0.0.1',port,timeout=10)
    try:
        conn.request(method,'/contact.php',body=urlencode(fields) if method=='POST' else None,headers={'Accept':accept,'Content-Type':'application/x-www-form-urlencoded'})
        r=conn.getresponse()
        return r.status,{k.lower():v for k,v in r.getheaders()},r.read()
    finally: conn.close()

for lang in ('fr','en','ar'):
    with server(0) as (port,count):
        status,headers,data=request(port,lang=lang)
        assert status==503 and json.loads(data)=={'status':'unavailable','deliveryConfirmed':False},(status,data)
        assert 'no-store' in headers['cache-control']
        assert not count.exists(), 'inactive policy touched fake transport'
        assert not list(count.parent.glob('enertchad-contact-*.json')), 'inactive policy wrote rate data'
        status,headers,data=request(port,lang=lang,accept='text/html')
        assert status==503 and 'location' not in headers
        assert not count.exists()
    with server(0, enabled=True) as (port,count):
        status,headers,data=request(port,lang=lang)
        assert status==202,(status,data)
        assert headers['content-type'].startswith('application/json')
        assert json.loads(data)==ACK
        assert 'no-store' in headers['cache-control']
        assert count.read_text()=='x'
        status,headers,_=request(port,lang=lang,accept='text/html')
        assert status==303
        assert headers['location']==('/contact-received' if lang=='fr' else '/contact-received-'+lang)
        assert count.read_text()=='xx'
        status,_,data=request(port,lang=lang,website='bot')
        assert status==202 and json.loads(data)==ACK
        assert count.read_text()=='xx', 'honeypot contacted mail transport'
        status,_,_=request(port,lang=lang,email='invalid')
        assert status==422 and count.read_text()=='xx'
        status,_,_=request(port,method='GET')
        assert status==405 and count.read_text()=='xx'
with server(1, enabled=True) as (port,count):
    status,headers,data=request(port)
    assert status==502 and b'accepted' not in data,(status,data)
    assert count.read_text()=='x'
print('Inactive rejection and isolated enabled HTTP acknowledgement contract passed (FR/EN/AR; JSON, legacy redirect, honeypot, invalid input, method and fake-mail failure).')
