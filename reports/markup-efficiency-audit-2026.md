# Audit markup / espaces / void — 2026

- Pages HTML analysées : 345
- Audit statique : les candidats sont signalés, pas supprimés automatiquement.
- Un élément vide peut être intentionnel (icône, ancre, composant JS) : suppression uniquement après vérification.

## Synthèse

| Signal | Occurrences |
|---|---:|
| Éléments vides potentiels | 8578 |
| Void elements avec syntaxe XHTML /&gt; | 205 |
| Espaces avant &gt; | 2395 |
| Lignes avec tabulations | 0 |
| Runs de 3+ lignes vides | 552 |
| Octets de whitespace en fin de ligne / indentation | 310509 |

## Priorité de nettoyage
1. Corriger la syntaxe XHTML sur les éléments void si elle est inutile, sans toucher au rendu.
2. Examiner les éléments réellement vides avant suppression.
3. Réduire les runs de lignes vides et espaces de fin, faible gain réseau mais meilleure maintenabilité.
4. Ne pas minifier agressivement le HTML sans mesure : les espaces textuels peuvent être visuels.

## Pages avec le plus de signaux

| Page | Total | Empty | Void | Space | Tabs | Blank runs | Whitespace bytes |
|---|---:|---:|---:|---:|---:|---:|---:|
| aval/reseau.html | 517 | 505 | 0 | 10 | 0 | 2 | 1120 |
| aval/reseau-en.html | 517 | 504 | 1 | 10 | 0 | 2 | 1047 |
| nos-activites-en.html | 150 | 144 | 0 | 5 | 0 | 1 | 566 |
| nos-activites.html | 149 | 143 | 0 | 5 | 0 | 1 | 566 |
| amont/eor.html | 138 | 127 | 1 | 8 | 0 | 2 | 956 |
| amont/eor-en.html | 138 | 126 | 2 | 8 | 0 | 2 | 883 |
| amont/services-ep-en.html | 122 | 110 | 0 | 10 | 0 | 2 | 1128 |
| amont/services-ep.html | 121 | 109 | 0 | 10 | 0 | 2 | 1128 |
| atlas/carte-en.html | 120 | 109 | 0 | 8 | 0 | 3 | 1073 |
| atlas/carte.html | 118 | 108 | 0 | 8 | 0 | 2 | 1073 |
| projets-en.html | 108 | 18 | 1 | 8 | 0 | 81 | 757 |
| projets.html | 107 | 17 | 1 | 8 | 0 | 81 | 757 |
| technologies/outils-en.html | 74 | 56 | 7 | 9 | 0 | 2 | 1122 |
| technologies/outils.html | 72 | 54 | 7 | 9 | 0 | 2 | 1122 |
| atlas/infrastructures-en.html | 72 | 61 | 0 | 8 | 0 | 3 | 1003 |
| atlas/infrastructures.html | 70 | 60 | 0 | 8 | 0 | 2 | 1003 |
| achats-en.html | 65 | 56 | 0 | 7 | 0 | 2 | 943 |
| achats.html | 64 | 55 | 0 | 7 | 0 | 2 | 943 |
| amont/parc-en.html | 63 | 55 | 0 | 6 | 0 | 2 | 699 |
| aval/boutique-en.html | 61 | 48 | 1 | 10 | 0 | 2 | 1115 |
| amont/parc.html | 61 | 53 | 0 | 6 | 0 | 2 | 699 |
| petrochimie/chimie-eor-en.html | 60 | 41 | 8 | 9 | 0 | 2 | 1120 |
| aval/boutique.html | 60 | 47 | 1 | 10 | 0 | 2 | 1115 |
| petrochimie/produits-en.html | 58 | 46 | 0 | 10 | 0 | 2 | 1120 |
| petrochimie/chimie-eor.html | 58 | 39 | 8 | 9 | 0 | 2 | 1120 |
| investisseurs-en.html | 57 | 44 | 1 | 9 | 0 | 3 | 1252 |
| intermediaire/logistique-en.html | 57 | 47 | 0 | 8 | 0 | 2 | 956 |
| petrochimie/produits.html | 56 | 44 | 0 | 10 | 0 | 2 | 1120 |
| investisseurs.html | 55 | 42 | 1 | 9 | 0 | 3 | 1252 |
| intermediaire/logistique.html | 55 | 45 | 0 | 8 | 0 | 2 | 956 |
| carnets-en.html | 53 | 34 | 9 | 7 | 0 | 3 | 801 |
| contact.html | 52 | 41 | 1 | 8 | 0 | 2 | 751 |
| contact-en.html | 52 | 42 | 1 | 8 | 0 | 1 | 727 |
| carnets.html | 52 | 33 | 9 | 7 | 0 | 3 | 801 |
| aval/produits-en.html | 50 | 38 | 1 | 9 | 0 | 2 | 1047 |
| aval/produits.html | 47 | 36 | 0 | 9 | 0 | 2 | 1120 |
| engagements-en.html | 45 | 34 | 1 | 8 | 0 | 2 | 1019 |
| clients-en.html | 45 | 32 | 1 | 8 | 0 | 4 | 1539 |
| engagements.html | 44 | 33 | 1 | 8 | 0 | 2 | 1019 |
| clients.html | 44 | 31 | 1 | 8 | 0 | 4 | 1539 |
| cibles-2030-en.html | 44 | 37 | 0 | 6 | 0 | 1 | 771 |
| charte.html | 44 | 35 | 1 | 7 | 0 | 1 | 643 |
| atlas/bassins-champs-en.html | 42 | 26 | 5 | 8 | 0 | 3 | 1003 |
| charte-en.html | 40 | 34 | 0 | 5 | 0 | 1 | 509 |
| atlas/bassins-champs.html | 40 | 25 | 5 | 8 | 0 | 2 | 1003 |
| intermediaire/sites-en.html | 39 | 28 | 0 | 9 | 0 | 2 | 956 |
| cibles-2030.html | 39 | 30 | 0 | 8 | 0 | 1 | 1093 |
| atlas/cadre-sectoriel-en.html | 39 | 28 | 0 | 8 | 0 | 3 | 1003 |
| academie-en.html | 39 | 26 | 0 | 9 | 0 | 4 | 1245 |
| technologies-en.html | 38 | 27 | 0 | 9 | 0 | 2 | 1341 |
| energy-transition-en.html | 38 | 27 | 0 | 9 | 0 | 2 | 1353 |
| academie/index.html | 38 | 26 | 0 | 9 | 0 | 3 | 1245 |
| intermediaire/sites.html | 37 | 26 | 0 | 9 | 0 | 2 | 956 |
| engineering-services-en.html | 37 | 26 | 0 | 9 | 0 | 2 | 1245 |
| communiques.html | 37 | 25 | 2 | 8 | 0 | 2 | 1019 |
| communiques-en.html | 37 | 26 | 2 | 8 | 0 | 1 | 972 |
| atlas/cadre-sectoriel.html | 37 | 27 | 0 | 8 | 0 | 2 | 1003 |
| presse.html | 36 | 24 | 2 | 8 | 0 | 2 | 1019 |
| presse-en.html | 36 | 25 | 2 | 8 | 0 | 1 | 972 |
| pole-intermediaire-en.html | 35 | 23 | 0 | 9 | 0 | 3 | 1299 |
| pole-enerchimie-en.html | 35 | 24 | 0 | 9 | 0 | 2 | 1289 |
| pole-aval-en.html | 35 | 23 | 0 | 9 | 0 | 3 | 1299 |
| pole-amont-en.html | 34 | 22 | 0 | 9 | 0 | 3 | 1299 |
| atlas-en.html | 34 | 23 | 0 | 8 | 0 | 3 | 1003 |
| transition-energetique/index.html | 33 | 26 | 0 | 5 | 0 | 2 | 714 |
| technologies/index.html | 33 | 26 | 0 | 5 | 0 | 2 | 702 |
| atlas/sources-en.html | 33 | 22 | 0 | 8 | 0 | 3 | 1003 |
| publications-en.html | 32 | 20 | 1 | 8 | 0 | 3 | 969 |
| petrochimie/rig-rig-en.html | 32 | 19 | 1 | 10 | 0 | 2 | 1047 |
| petrochimie/raffinage-en.html | 32 | 19 | 1 | 10 | 0 | 2 | 1047 |
| leadership-en.html | 32 | 22 | 1 | 8 | 0 | 1 | 969 |
| intermediaire/services-en.html | 32 | 21 | 0 | 9 | 0 | 2 | 1016 |
| intermediaire/collecte-en.html | 32 | 21 | 0 | 9 | 0 | 2 | 960 |
| enerconseils/index.html | 32 | 22 | 0 | 8 | 0 | 2 | 1027 |
| communautes.html | 32 | 22 | 1 | 8 | 0 | 1 | 1019 |
| savoirs-en.html | 31 | 21 | 1 | 8 | 0 | 1 | 971 |
| publications.html | 31 | 19 | 1 | 8 | 0 | 3 | 969 |
| leadership.html | 31 | 21 | 1 | 8 | 0 | 1 | 969 |
| atlas/sources.html | 31 | 21 | 0 | 8 | 0 | 2 | 1003 |
| atlas/index.html | 31 | 21 | 0 | 8 | 0 | 2 | 1003 |
| strategie-en.html | 30 | 20 | 1 | 8 | 0 | 1 | 969 |
| stim-en.html | 30 | 20 | 1 | 8 | 0 | 1 | 969 |
| sources-en.html | 30 | 20 | 1 | 8 | 0 | 1 | 969 |
| services-tiers-en.html | 30 | 20 | 1 | 8 | 0 | 1 | 969 |
| savoirs.html | 30 | 20 | 1 | 8 | 0 | 1 | 971 |
| recherche.html | 30 | 20 | 2 | 7 | 0 | 1 | 779 |
| rapports-en.html | 30 | 20 | 1 | 8 | 0 | 1 | 969 |
| marche-en.html | 30 | 20 | 1 | 8 | 0 | 1 | 969 |
| intermediaire/services.html | 30 | 19 | 0 | 9 | 0 | 2 | 1016 |
| intermediaire/collecte.html | 30 | 19 | 0 | 9 | 0 | 2 | 960 |
| groupe.html | 30 | 17 | 1 | 11 | 0 | 1 | 1019 |
| gaz-en.html | 30 | 20 | 1 | 8 | 0 | 1 | 969 |
| en-bref-en.html | 30 | 20 | 1 | 8 | 0 | 1 | 969 |
| conformite-en.html | 30 | 20 | 1 | 8 | 0 | 1 | 969 |
| communautes-en.html | 30 | 23 | 0 | 6 | 0 | 1 | 835 |
| strategie.html | 29 | 19 | 1 | 8 | 0 | 1 | 969 |
| stim/index.html | 29 | 19 | 1 | 8 | 0 | 1 | 969 |
| sources.html | 29 | 19 | 1 | 8 | 0 | 1 | 969 |
| services-tiers.html | 29 | 19 | 1 | 8 | 0 | 1 | 969 |
| rapports.html | 29 | 19 | 1 | 8 | 0 | 1 | 969 |
