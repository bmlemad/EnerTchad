# Phase 6 — EnerTchad Digital Control Center : cadrage préparatoire

**Périmètre : démonstration locale sur données synthétiques, pas de mise en service.** Le programme de référence est l'issue #714 et le registre des preuves GitHub. Les tests, audits et exports existants restent les sources de vérité ; un tableau de bord ne déclenche ni fusion ni publication. La phase 5 et sa QA publique doivent être clôturées avant la validation du lot 6. Le rapport généré ne fait pas partie du site public.

## Indicateurs et preuves à collecter ultérieurement

| Indicateur | Source de vérité proposée | Règle initiale à valider |
| --- | --- | --- |
| Alignement des versions | SHA main attendu, export OVH, deploy-version.txt public | concordance exacte, sinon incident |
| Disponibilité | sondes GET/HEAD autorisées ; page, statut, horodatage | toutes les routes critiques disponibles ; preuve de moins d'une heure |
| Build/export | actions build/migration et export OVH | succès sur même révision, preuve < 24 h |
| Intégrité et SEO | audit complet d'intégrité, canonicals/hreflang/routes | succès sur même révision ; ne pas confondre source et export |
| Sécurité | checks de sécurité et revue dédiée | succès sur même révision ; pas d'attestation globale |
| QA publique | scénario par langue, appareil et thème sur la révision exacte | tous les cas réussis et verrou de SHA avant/après |
| Performance | Lighthouse mobile de laboratoire, méthode comparable et répétée | seuil indicatif 90/100, < 72 h ; aucune donnée terrain implicite |
| TLS | certificat public, dates de validité, hôte et vérification | échéance < 30 jours : avertissement, expiration : incident |
| DNS / messagerie | relevés autorisés, SPF/DKIM/DMARC/MX et confirmation fournisseur | preuve < 72 h ; la présence des enregistrements ne prouve pas la réception |
| Réception réelle | preuve de boîte de test et accord de test, pas de contenu personnel | preuve séparée, < 7 jours ; absence = non vérifié |

Le seuil de fraîcheur de la QA, disponibilité et performance est provisoire, non SLA. Les preuves hors révision et périmées ne deviennent jamais vertes. Les alertes sont calculées localement et affichées dans le rapport, sans transmission, aucun service payant et aucun déclenchement automatique.

## Prototype

- Générateur Python standard, rapport HTML autonome, aucune requête externe, aucun script navigateur, aucune base de données.
- Dix indicateurs, seuils, validations strictes des champs et format de SHA, échéances et quantités ; uniquement le mode synthétique accepté. Les valeurs de démonstration sont fictives, dont les SHA, et ne reflètent pas l'état actuel.
- Responsive et compatible thème système clair/sombre ; rapport examiné via artefact CI. Aucun fichier HTML de prototype n'est versionné ; le rapport est produit dans artifacts/control-center et vérifié hors export.
- Exécuter depuis la racine : `python scripts/qa/control-center/control_center.py scripts/qa/control-center/sample.json --out artifacts/control-center`. Aucun connecteur opérationnel, aucune authentification réelle, aucun mécanisme de diffusion.

## Préconditions pour un service réel (décisions distinctes)

1. Autoriser les sources et le périmètre des sondes, déterminer les propriétaires et les droits lecture seule ; distinguer DNS, OVH, GitHub et boîtes de test. Aucune mutation de comptes, DNS, SFTP, workflow ou identité sans accord.
2. Définir le périmètre privé, le fournisseur d'identité, les rôles, la revue des habilitations et un stockage non public ; interdire l'exposition des adresses, journaux bruts, données clients, secrets, tokens, corps de mail et détails Galyam.
3. Connecteurs serveur à privilèges minimaux, journal d'audit fiable, validation des données, sauvegarde, rétention, revue sécurité et tests d'isolation. Évidence de collecte et source horodatées ; pas d'état favorable si incomplet.
4. Définir SLA et traitement des alertes, responsables, escalade, fréquence et limites de coût. Aucun envoi ou canal d'alerte sans approbation. Tests synthétiques avant monitorage réel.
5. Préserver le circuit de validation : PR, preuves, validation explicite, QA publique sur la révision déployée. Les opérations Galyam demeurent exclusivement sous responsabilité du partenaire ; pas de contrôle opérationnel Galyam dans le DCC. Délivrabilité réelle de la Phase 2 à confirmer séparément.

Le prototype ne conclut ni à la conformité réglementaire ni à la sécurité réelle du SI. Référence d'exploitation : `docs/operations-audit-20261210.md`.
