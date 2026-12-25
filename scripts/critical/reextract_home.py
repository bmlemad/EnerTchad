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
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    for lang, route in [('fr', '/'), ('en', '/index-en')]:
        path = Path(f'scripts/critical/home-{lang}.json')
        original = json.loads(path.read_text())
        acc = new_acc()
        collect(browser, BASE, route, acc)
        css = emit(acc)
        assert all(name in css for name in original['order']), (lang, list(css), original['order'])
        for name in original['order']:
            assert fingerprints[name] == original['sheets'][name]['v'], (lang,name)
        proposal = dict(original)
        proposal['sheets'] = {name: {'v':fingerprints[name],'css':css[name]} for name in original['order']}
        proposal['source'] = 'scripts/critical/reextract_home.py, CDP loopback, 360×800 / 412×915 / 1440×900, clair/sombre'
        (OUT/path.name).write_text(json.dumps(proposal, ensure_ascii=False)+'\n')
        print(lang, 'critical sheets re-extracted:',len(proposal['sheets']), flush=True)
    browser.close()
