"""Checks for misleading subscription actions and language-specific routing."""
import unittest
from align_investor_journeys import transform


class InvestorJourneyTests(unittest.TestCase):
    def test_french_menu_and_header_routes(self):
        text = '<html lang="fr"><a href="/investisseurs#souscrire">Investir</a><a href="/investisseurs#souscrire"><span>Passer à l’acte</span><b>Souscrire au capital</b><small>De 100 M à 10 Md FCFA, par paliers</small></a></html>'
        output = transform(text)
        self.assertEqual(output.count('/contact?profil=invest'), 2)
        self.assertNotIn('#souscrire', output)
        self.assertIn('Statut, conditions et prochaines étapes', output)
        self.assertEqual(output.count('>Manifester son intérêt<'), 2)
        self.assertEqual(output, transform(output))

    def test_same_page_subscription_action(self):
        text = '<html lang="en"><a href="#souscrire">Subscribe</a></html>'
        self.assertIn('/contact-en?profil=invest', transform(text))

    def test_english_absolute_destination_keeps_its_host(self):
        text = '<html lang="en"><a href="https://enertchad.com/investisseurs-en#souscrire">Subscribe to the capital</a></html>'
        output = transform(text)
        self.assertIn('https://enertchad.com/contact-en?profil=invest', output)
        self.assertIn('Register interest', output)

    def test_informational_links_and_other_languages_are_preserved(self):
        for text in ['<html lang="ar"><a href="/investisseurs#souscrire">Invest</a></html>', '<html lang="fr"><a href="/investisseurs#souscrire">Participation au capital</a><a href="/projets">Projets</a></html>']:
            self.assertEqual(transform(text), text)


    def test_status_said_once_with_badges(self):
        # 7 décembre 2026 (décision du DG, validée par le juriste) : statut dit une fois dans le héros, mention formelle
        # conservée dans l'encadré « Montants et échéances », pastilles « Visé » à la place des parenthèses répétées.
        for f, status, formal, word in (
            ('investisseurs.html', 'Société nouvellement constituée</strong> · aucun actif pétrolier en exploitation',
             'objectifs visés · société de droit OHADA nouvellement constituée — non des résultats acquis', 'nouvellement constituée'),
            ('investisseurs-en.html', 'Newly incorporated company</strong> · no oil asset in operation',
             'targeted objectives · an OHADA-law newly incorporated company — not achieved results', 'newly incorporated')):
            html = open(f, encoding='utf-8').read()
            body = html[html.index('<main'):html.index('</main>')]
            self.assertIn(status, body)
            self.assertIn(formal, body)
            self.assertGreaterEqual(body.count('im-status-vise'), 7)
            self.assertLessEqual(body.count(word), 6)

if __name__ == '__main__':
    unittest.main()
