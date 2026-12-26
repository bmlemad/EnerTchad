#!/usr/bin/env python3
"""Recherche des pages arabes : assets/data/recherche-ar.json.

Décision du DG du 5 décembre 2026 : les pages arabes ont leur propre recherche (bouton « بحث » de l'en-tête,
lib/ar-nav.js et assets/chrome/ar-search.js). L'index français (recherche-fr.json) ne contient aucune page arabe ;
celui-ci décrit les pages arabes : une entrée par page (titre, description) et une par section titrée
(<section id="…"> qui porte un <h2>), avec la première phrase qui la suit.

    python3 scripts/gen_ar_search_index.py           écrit l'index
    python3 scripts/gen_ar_search_index.py --check   dit si l'index n'est plus à jour (code 1)
"""
import html, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'assets/data/recherche-ar.json'
PAGES = ['ar', 'ar-societe', 'ar-poles', 'ar-amont', 'ar-intermediaire', 'ar-aval', 'ar-leadership',
         'ar-investisseurs', 'ar-presse', 'ar-contact', 'ar-cookies', 'ar-projets', 'ar-rig-rig', 'ar-cibles-2030']


def text(fragment):
    fragment = re.sub(r'<(script|style|svg)\b[^>]*>.*?</\1>', ' ', fragment, flags=re.S | re.I)
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', fragment))).strip()


def clip(s, n=170):
    s = s.strip()
    if len(s) <= n:
        return s
    cut = s[:n].rsplit(' ', 1)[0]
    return cut + '…'


def entries(name):
    src = (ROOT / (name + '.html')).read_text(encoding='utf-8')
    route = '/' + name
    title = text(re.search(r'<title>(.*?)</title>', src, re.S).group(1))
    title = re.split(r'\s+[—|-]\s+إينيرتشاد', title)[0].strip() or title
    h1 = re.search(r'<h1\b[^>]*>(.*?)</h1>', src, re.S)
    desc = re.search(r'<meta name="description" content="([^"]*)"', src)
    page = {'u': route, 't': title, 'd': clip(html.unescape(desc.group(1)) if desc else ''), 's': 'صفحة'}
    if h1:
        page['k'] = clip(text(h1.group(1)), 120)
    # Index salient terms verified in existing visible source, not invented translations.
    visible = text(src)
    if 'الوقود' in visible:
        page['k'] = (page.get('k', '') + ' الوقود المحروقات').strip()
    out = [page]
    seen = set()
    for m in re.finditer(r'<section\b[^>]*\bid="([^"]+)"[^>]*>(.*?)</section>', src, re.S):
        sid, body = m.group(1), m.group(2)
        h2 = re.search(r'<h2\b[^>]*>(.*?)</h2>', body, re.S)
        if not h2 or sid in seen:
            continue
        seen.add(sid)
        head = text(h2.group(1))
        after = body[h2.end():]
        p = re.search(r'<p\b[^>]*>(.*?)</p>', after, re.S)
        kicker = re.search(r'<p class="pp-k"[^>]*>(.*?)</p>', body, re.S)
        e = {'u': route + '#' + sid, 't': head, 'd': clip(text(p.group(1))) if p else '', 's': title}
        if name == 'ar-cookies' and sid == 'ittisal':
            e['d'] = 'راسل فريق إينيرتشاد للاستفسار عن ملفات تعريف الارتباط والخصوصية.'
        if kicker:
            e['k'] = text(kicker.group(1))
        out.append(e)
    return out


def build():
    data = []
    for name in PAGES:
        data.extend(entries(name))
        if name == 'ar-societe':
            local = json.loads((ROOT / 'assets/data/local-content.json').read_text(encoding='utf-8'))['ar']
            data.append({'u': '/ar-societe#contenu-local', 't': local['title'], 'd': clip(local['intro']), 's': 'الشركة'})
            for key, metric in local['metrics'].items():
                data.append({'u': '/ar-societe#contenu-local-' + key, 't': metric['title'],
                             'd': clip(metric['target']), 's': local['title']})
            hse = json.loads((ROOT / 'assets/data/hse-indicators.json').read_text(encoding='utf-8'))['ar']
            data.append({'u': '/ar-societe#indicateurs-hse-eau', 't': hse['title'], 'd': clip(hse['intro']), 's': 'الشركة'})
            for key, metric in hse['metrics'].items():
                data.append({'u': '/ar-societe#indicateurs-hse-eau-' + key, 't': metric['title'],
                             'd': clip(metric['target']), 's': hse['title']})
        if name == 'ar-projets':
            rows = json.loads((ROOT / 'assets/data/project-factsheets.json').read_text(encoding='utf-8'))['projects']
            data.append({'u': '/ar-projets#fiches-projets', 't': 'ملخّصات المشاريع الستة الأخرى',
                         'd': 'الموقع والحالة المؤرّخة والمرحلة الموثّقة والقرار التالي والمصدر.', 's': 'المشاريع والمواقع'})
            for key, project in rows.items():
                ar = project['ar']
                data.append({'u': '/ar-projets#projet-' + key, 't': ar['title'],
                             'd': clip(ar['location']), 's': 'المشاريع والمواقع'})
    data.append({'u': '/ar-societe#galyam', 't': 'Galyam Procurement — إدارة الفائض',
                 'd': 'برنامج قيد الإعداد تتولى Galyam كامل مسؤوليته التشغيلية لتقاسم الموارد وتحسين استخدامها في قطاع النفط في تشاد.',
                 's': 'صفحة', 'k': 'التصريح التأهيل المطابقة التثمين المتابعة المعدات المخزون'})
    data.append({"u": "/ar-societe#stim","t": "STIM SA — الخدمات النفطية المتكاملة","d": "شركة إينيرتشاد التابعة للهندسة والخدمات النفطية المتكاملة، بما فيها التنفيذ الفني المستهدف للاستخلاص المعزز للنفط (EOR)، بعد التأهيل والتراخيص.","s": "الشركة","k": "ستيم خدمات حقول النفط الحفر الإكمال التدخل في الآبار المكامن الصيانة الأتمتة تحسين الإنتاج"})
    return json.dumps(data, ensure_ascii=False, indent=1) + '\n'


if __name__ == '__main__':
    fresh = build()
    if '--check' in sys.argv:
        ok = OUT.is_file() and OUT.read_text(encoding='utf-8') == fresh
        print('Recherche arabe : index à jour' if ok else 'Recherche arabe : index périmé — lancer scripts/gen_ar_search_index.py')
        sys.exit(0 if ok else 1)
    OUT.write_text(fresh, encoding='utf-8')
    print(f'{OUT.relative_to(ROOT)} : {len(json.loads(fresh))} entrées')
