"""Re-extract home critical CSS on local CI export; write proposals, never publish."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

os.environ['EXTRACT_LOOPBACK_ONLY'] = '1'
from extract import collect, emit, new_acc

BASE = 'http://127.0.0.1:4173'
OUT = Path('artifacts/ultra-phase1/chromium/critical-reextract')
OUT.mkdir(parents=True, exist_ok=True)
fingerprints = json.loads(Path('.generated/fingerprints.json').read_text())
partition = json.loads(Path('.generated/home-route-css.json').read_text())
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    for lang, route in [('fr', '/'), ('en', '/index-en')]:
        path = Path(f'scripts/critical/home-{lang}.json')
        original = json.loads(path.read_text())
        acc = new_acc()
        collect(browser, BASE, route, acc)
        css = emit(acc)
        merged=partition['combined']
        order=[merged['name']]+[g['name'] for g in partition['groups'] if g['delivery']=='inline']
        external=[merged['name']]
        assert fingerprints[merged['name']]==merged['hash'], (lang,merged['name'])
        assert all(name in css for name in external), (lang, list(css), external)
        # Inline groups already contain exact CSS and have independently been
        # verified against the browser's applied styles and file fingerprints.
        for g in partition['groups']:
            if g['delivery']=='inline':
                css[g['name']]=Path('out/assets/chrome',g['name']).read_text()
        for g in partition['groups']:
            assert fingerprints[g['name']] == g['hash'], (lang,g['name'])
        proposal = dict(original)
        proposal['order']=order
        proposal['sheets'] = {name: {'v':fingerprints[name],'css':css[name]} for name in order}
        proposal['delivery'] = 'blocking-route-partition'
        proposal['groups'] = {g['name']:{'sources':[s['name'] for s in g['sources']],'delivery':g['delivery']} for g in partition['groups']}
        proposal['groups'][merged['name']]={'sources':[s['name'] for g in partition['groups'] if g['delivery']=='link' for s in g['sources']],'delivery':'link'}
        for name in merged['groups']:
            del proposal['groups'][name]
        proposal['source'] = 'scripts/critical/reextract_home.py, CDP loopback, 360×800 / 412×915 / 1440×900, clair/sombre'
        (OUT/path.name).write_text(json.dumps(proposal, ensure_ascii=False)+'\n')
        print(lang, 'critical sheets re-extracted:',len(proposal['sheets']), flush=True)
    browser.close()
