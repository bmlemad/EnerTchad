"""Signature 2027 — offline assertions on the actual Next export."""
from pathlib import Path
from html.parser import HTMLParser
import re
import unittest

ROOT = Path(__file__).resolve().parents[1] / "out"
ORDER = ["signature-coeur", "vision", "chaine", "tchad", "signature-hub", "signature-projects",
         "impact", "gouvernance-accueil", "investisseurs-accueil", "contact-accueil"]
CASES = [
    ("index.html", "fr", "L’énergie du Tchad. Intégrée.", "/aval/", "/achats#galyam"),
    ("index-en.html", "en", "Chad’s energy. Integrated.", "/aval-en", "/achats-en#galyam"),
    ("ar.html", "ar", "طاقة تشاد. برؤية متكاملة.", "/ar-aval", "/ar-societe#galyam"),
]

class Home(HTMLParser):
    def __init__(self, text):
        super().__init__()
        self.in_main = False
        self.ids, self.sections, self.cards, self.images, self.poles = [], [], [], [], []
        self.h1 = 0
        self.signature_markers = []
        self.preloads, self.avif_sources = [], []
        self.css_preloads, self.stylesheets = [], []
        self.in_head = False
        self.feed(text)
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if "data-et-signature" in a: self.signature_markers.append((tag,a["data-et-signature"]))
        if tag == "head": self.in_head = True
        if self.in_head and tag == "link":
            if a.get("rel") == "stylesheet": self.stylesheets.append(a)
            if a.get("rel") == "preload" and a.get("as") == "style": self.css_preloads.append(a)
        if tag == "link" and a.get("id") == "et-bg-hero-preload":
            self.preloads.append(a)
        if tag == "main":
            self.in_main = True
        if not self.in_main:
            return
        if "id" in a: self.ids.append(a["id"])
        if tag == "section" and "id" in a: self.sections.append(a["id"])
        if tag == "h1": self.h1 += 1
        if tag == "a" and "sig-card" in a.get("class", "").split(): self.cards.append(a)
        if tag == "img" and "et-hero-bg" in a.get("class", "").split(): self.images.append(a)
        if tag == "source" and a.get("type") == "image/avif" and "refining-" in a.get("srcset", ""):
            self.avif_sources.append(a)
        if tag == "article" and "data-pole-card" in a: self.poles.append(a["data-pole-card"])
    def handle_endtag(self, tag):
        if tag == "main": self.in_main = False
        if tag == "head": self.in_head = False

class SignatureTest(unittest.TestCase):
    def test_pages(self):
        for filename, lang, title, primary, galyam in CASES:
            with self.subTest(lang=lang):
                text = (ROOT / filename).read_text()
                home = Home(text)
                self.assertEqual(home.signature_markers, [('main','2027')])
                self.assertEqual(home.h1, 1)
                self.assertIn(title + "</h1>", text)
                self.assertEqual(home.sections, ORDER)
                self.assertEqual(len(home.ids), len(set(home.ids)))
                self.assertEqual(text.count('id="top"'), 1)
                if lang == "ar": self.assertIn('id="signature-hero"', text)
                self.assertEqual(home.poles, ["produire","transporter","raffiner","distribuer","developper"] if lang == "ar" else ["produire","raffiner","distribuer","developper"])  # 1er janv. 2027 : trois segments + STIM SA en FR et EN ; l'arabe attend sa relecture
                self.assertIn('href="' + primary + '"', text)
                self.assertIn('data-et-featured-pole', text)
                self.assertEqual(len(home.images), 1)
                self.assertEqual(home.images[0]["alt"], "")
                self.assertEqual(home.images[0]["aria-hidden"], "true")
                self.assertTrue((ROOT / home.images[0]["src"].lstrip("/")).is_file())
                # LCP must be discoverable and eager on mobile as well as desktop.
                self.assertEqual(home.images[0]["loading"], "eager")
                self.assertEqual(home.images[0]["fetchpriority"], "high")
                self.assertEqual(len(home.preloads), 1)
                self.assertEqual(len(home.avif_sources), 1)
                preload, source = home.preloads[0], home.avif_sources[0]
                self.assertEqual((preload["rel"], preload["as"], preload["type"], preload["fetchpriority"]),
                                 ("preload", "image", "image/avif", "high"))
                self.assertNotIn("media", preload)
                self.assertNotIn("href", preload)  # no incorrect-size legacy fallback
                self.assertEqual(preload["imagesrcset"], source["srcset"])
                self.assertEqual(preload["imagesizes"], source["sizes"])
                hint_at = text.index('id="et-bg-hero-preload"')
                self.assertEqual(len(re.findall(r'<meta\b[^>]*\bname="viewport"[^>]*>', text, re.I)), 1)
                self.assertLess(text.index('name="viewport"'), hint_at)
                self.assertLess(hint_at, text.index('</head>'))
                self.assertLess(hint_at, text.index('rel="stylesheet"'))
                signature = ROOT / "assets/chrome/home-signature-2027.css"
                if lang == "ar":
                    self.assertFalse(home.css_preloads)
                    self.assertNotIn("data-et-home-css-preload", text)
                    self.assertNotIn("data-et-home-css-inline", text)
                    self.assertRegex(text, r'home-signature-2027\.css\?v=[a-f0-9]{12}')
                else:
                    import hashlib
                    css=signature.read_text()
                    digest=hashlib.sha256(signature.read_bytes()).hexdigest()[:12]
                    inline=re.findall(r'<style id="et-home-signature" data-et-home-css-inline="([a-f0-9]{12})">([\s\S]*?)</style>',text)
                    self.assertEqual(inline, [(digest, css)])
                    hrefs=[a["href"] for a in home.stylesheets]
                    groups=['bundle_head_b2.css,bundle_core_a1.css,reglage-luminosite.css,nav_a.css,premium-chrome.css,clarity-20261005.css']
                    self.assertEqual([a.get('data-et-home-route-css') for a in home.stylesheets],groups)
                    self.assertEqual(len(hrefs), 1)
                    self.assertEqual(len(set(hrefs)), 1)
                    self.assertEqual([a.get('id') for a in home.stylesheets], ['lum-css'])
                    self.assertRegex(text, r'<link rel="stylesheet" id="lum-css"[^>]+href="/assets/chrome/home-route-blocking\.css\?v=[a-f0-9]{12}">')
                    a=(ROOT/'assets/chrome/home-route-bundle_head_b2.css').read_bytes()
                    b=(ROOT/'assets/chrome/home-route-premium-chrome.css').read_bytes()
                    combined=a+b
                    self.assertEqual((ROOT/'assets/chrome/home-route-blocking.css').read_bytes(), combined)
                    self.assertEqual(hrefs,[f'/assets/chrome/home-route-blocking.css?v={hashlib.sha256(combined).hexdigest()[:12]}'])
                    self.assertEqual(home.css_preloads,[{'rel':'preload','as':'style','data-et-home-css-preload':'combined','href':hrefs[0]}])
                    self.assertLess(hint_at,text.index('data-et-home-css-preload="combined"'))
                    self.assertLess(text.index('data-et-home-css-preload="combined"'),text.index('rel="stylesheet"'))
                    self.assertNotIn('home-route-bundle_head_b2.css?v=',text)
                    self.assertNotIn('home-route-premium-chrome.css?v=',text)
                    self.assertEqual(text.count('/*et-nav-once*/'), 1)
                    font_hints=re.findall(r'<link[^>]*rel="preload"[^>]*as="font"[^>]*>',text)
                    self.assertEqual(len(font_hints),2)
                    self.assertTrue(all('fetchpriority="low"' in h and 'crossorigin' in h and text.index(h)>text.rindex('rel="stylesheet"') for h in font_hints))

                    self.assertTrue(all(h.startswith('/assets/chrome/home-route-') for h in hrefs))
                    for name in ('home-2026.css','immersif-2026.css'):
                        content=(ROOT/'assets/chrome'/('home-route-'+name)).read_text()
                        h=hashlib.sha256(content.encode()).hexdigest()[:12]
                        tag=f'<style id="{name[:-4]}" data-et-home-route-css="{name}" data-et-home-route-inline="{h}">{content}</style>'
                        self.assertEqual(text.count(tag),1)
                        self.assertNotIn('home-route-'+name+'?v=',text)
                        self.assertLess(text.rindex('rel="stylesheet"'), text.index(tag))
                        self.assertLess(text.index(tag),text.index('data-et-home-css-inline'))
                    self.assertNotIn("home-signature-2027.css?v=", text)
                    self.assertLess(text.index('<meta charset="utf-8"'),1024)
                    self.assertLess(text.index("<head>"),text.index("<style"))
                    self.assertLess(hint_at,text.index("<style"))
                    self.assertLess(text.rindex('rel="stylesheet"'),text.index('data-et-home-css-inline'))
                for srcset in (source["srcset"], home.images[0]["srcset"]):
                    for candidate in srcset.split(","):
                        self.assertTrue((ROOT / candidate.strip().split()[0].lstrip("/")).is_file(), candidate)
                self.assertIn("sig-photo-credit", text)
                self.assertEqual(len(home.cards), 14 if lang == "ar" else 13)  # + 6 cartes du cœur de métier (31 déc. 2026)
                self.assertIn(galyam, [c["href"] for c in home.cards])
                if lang == "ar":
                    self.assertRegex(text, r'<html\b[^>]*dir="rtl"')
                    self.assertIn("STIM SA · شركتنا التابعة", text)
                    self.assertIn("لا توجد أصول نفطية قيد التشغيل", text)
                    self.assertIn('class="hm-note hm-statut"', text)
                    self.assertIn('href="/avertissements" hreflang="fr"', text)
                for card in home.cards:
                    route, _, fragment = card["href"].partition("#")
                    self.assertTrue(route.startswith("/") and not route.startswith("//"))
                    target = ROOT / (route.lstrip("/") + ("index.html" if route.endswith("/") else ".html"))
                    self.assertTrue(target.is_file(), route)
                    page = target.read_text()
                    dest = re.search(r'<html\b[^>]*lang="([^"]+)"', page)[1]
                    self.assertEqual(dest, card.get("hreflang",lang), route)
                    if fragment: self.assertIn(f'id="{fragment}"', page, route)
        self.assertTrue((ROOT / "assets/chrome/home-signature-2027.css").is_file())

    def test_other_pages_untouched(self):
        for file in ROOT.rglob("*.html"):
            if file.parent == ROOT and file.name in [x[0] for x in CASES]: continue
            text = file.read_text()
            self.assertNotIn('data-et-signature="2027"', text, str(file))
            self.assertNotIn('data-et-home-css-preload', text, str(file))
            self.assertNotIn('data-et-home-css-inline', text, str(file))

if __name__ == "__main__":
    unittest.main()
