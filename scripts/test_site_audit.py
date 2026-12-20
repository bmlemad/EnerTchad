"""Regression checks for the audited user journeys."""
import re
import unittest
from apply_site_audit import ROOT, transform


class SiteAuditTests(unittest.TestCase):
    def test_bilingual_strategy_has_execution_gates_and_six_measures(self):
        for suffix in ('', '-en'):
            source = (ROOT / f'strategie{suffix}.html').read_text()
            for anchor in ('priorites', 'decisions', 'mesure', 'structure'):
                self.assertIn(f'href="#{anchor}"', source)
                self.assertEqual(source.count(f'id="{anchor}"'), 1)
                if anchor in ('priorites', 'decisions'):
                    self.assertIn(f'aria-labelledby="{anchor}-title"', source)
            measures = re.search(r'<section id="mesure"[\s\S]*?</section>', source)[0]
            self.assertEqual(measures.count('class="pp-cell"'), 6)
            for link in (f'/projets{suffix}', f'/investisseurs{suffix}', f'/aval/reseau{suffix}', f'/cibles-2030{suffix}'):
                self.assertIn(f'href="{link}"', source)
            self.assertIn('aucun export tant que le pays importe' if not suffix else 'no export as long as the country imports', source)

    def test_investor_copy_does_not_guarantee_self_funding_or_zero_currency_risk(self):
        for suffix in ('', '-en'):
            source = (ROOT / f'investisseurs{suffix}.html').read_text()
            self.assertNotIn('financements en euros n’exposeraient pas', source)
            self.assertNotIn('euro financing would not expose', source)
            self.assertNotIn('Un capital qui se finance lui-même', source)
            self.assertNotIn('Capital that funds itself', source)
            self.assertIn(f'/strategie{suffix}#decisions', source)
            self.assertIn('besoin en fonds de roulement' if not suffix else 'working capital', source)

    def test_tchadium_scope_excludes_refining_in_pages_and_build_source(self):
        for path in ('lib/tchadium-positioning.js',):
            source = (ROOT / path).read_text()
            self.assertNotIn('Commercialisation couvre le raffinage', source, path)
            self.assertNotIn('Marketing segment covers refining', source, path)
            # 20 décembre 2026 (audit de la distribution, « Valider » du DG) : les stations relèvent d'EnerTchad,
            # trois formules d'exploitation sous une seule norme, plus de filiale dédiée.
            self.assertIn('Trois formules, une seule norme', source)
            self.assertIn('Three formulas, one standard', source)
            self.assertNotIn('filiale dédiée', source)

    def test_tool_presets_and_existing_disclosures_survive(self):
        source = '<a href="/configurateur-service-integre#p=operateur&amp;d=geo" aria-label="Configure"><strong>Configure</strong></a><a href="/amont/calculateur-baril-additionnel">Calculator (in French)</a><script>const x="/atlas/";</script>'
        result = transform(source, 'example-en.html')
        self.assertIn('#p=operateur&amp;d=geo', result)
        self.assertIn('aria-label="Configure (in French)"', result)
        self.assertEqual(result.count('(in French)'), 3)
        self.assertIn('<script>const x="/atlas/";</script>', result)
        self.assertEqual(transform(result, 'example-en.html'), result)
        self.assertEqual(transform(source, 'example.html'), source)

    def test_prepared_english_atlas_and_tools(self):
        for path in ('index-en.html', 'projets-en.html', 'amont/services-ep-en.html', 'intermediaire/collecte-en.html', 'intermediaire/services-en.html', 'pole-aval-en.html'):
            source = (ROOT / path).read_text()
            self.assertNotRegex(source, r'href="/atlas/?"', path)
            for opening, body in re.findall(r'(<a\b[^>]*>)(.*?)</a>', source, re.S):
                if re.search(r'href="/(?:configurateur-service-integre|amont/calculateur-baril-additionnel)(?:["#?])', opening):
                    self.assertRegex(body, r'in French|\(FR\)', path)

    def test_prepared_catalogue_has_no_blanket_tariff_claim(self):
        for path in ('aval/boutique.html', 'aval/boutique-en.html'):
            source = (ROOT / path).read_text()
            hero = re.search(r'<p class="pp-sublead">(.*?)</p>', source, re.S)[1]
            self.assertNotIn('ARSAT', hero)
            self.assertNotIn('quote at the ARSAT price', source)
            self.assertNotRegex(source, r'(?:ARSAT price|Prix ARSAT) · transparent')
            self.assertIn('ARSAT', source)  # Product-specific reference information remains.

    def test_journal_eiti_destination(self):
        source = (ROOT / 'journal-gouvernance-avant-actifs-en.html').read_text()
        self.assertIn('/glossaire-petrolier-en#t-eiti', source)
        self.assertNotIn('/glossaire-petrolier-en#t-itie', source)


if __name__ == '__main__':
    unittest.main()
