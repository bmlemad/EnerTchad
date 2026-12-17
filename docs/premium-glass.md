# EnerTchad Premium Glass
Branche de conception isolée, basée sur le dernier commit de la PR #704
(`428a5fc20dc6d46f1f095e96d669c2673a471074`). Pas de déploiement.

## Palette et matériaux
- Pétrole `#102A2A` : chrome sombre, bandeaux, surfaces teintées.
- Émeraude `#007F73` : actions sur fond clair. Liens de lecture : `#00665C` en clair, `#74DDC7` en sombre.
- Or sahélien `#D4A64A` : accents et actions sur fond sombre (texte pétrole).
- Sable `#F5F1E8`, blanc `#FFFFFF` et encre `#1E293B` : lecture claire.
- Fond sombre profond `#081918` ; verre architectural teinté.

La source unique de la matière demeure `assets/chrome/verre-2026.css` (couche
`et-verre`, injectée avant les autres couches et avant le calcul CSP).
Les composants éditoriaux continuent à utiliser `design-system.css`.
Le chrome conserve son voile 95 % et son flou 12 px (10 px mobile), afin que
le texte passant derrière reste illisible. Les cartes sont translucides
(65 % clair, 70 % sombre) avec un reflet intérieur, sans flou coûteux.
Les contrôles capsules empruntent au Liquid Glass, sans moteur de réfraction,
sans canvas animé, sans JavaScript ou dépendance front supplémentaire.
Les menus denses, les champs et les statuts gardent leurs surfaces sûres.
La réduction de transparence et le mode contrastes forcés sont prévus.

Les mécanismes de thème existants, les fontes FR/EN/AR, le logo, les données,
les cartes et codes de catégories, les liens et les parcours commerciaux
sont préservés. Atlas/Boutique/Clients restent bilingues comme dans les
sources, avec accès à la version corporate arabe ; aucun nouveau portail
transactionnel ou catalogue arabe n'est annoncé.

## QA reproductible
`npm ci && npm run build && npm run check:migration`
puis `python scripts/test_glass_chrome.py`.
Servir `out/` sur 127.0.0.1:8765 et lancer :
```sh
python scripts/qa/premium-glass.py --axe /path/to/axe.min.js --mobile-perf
```
Le script requiert Playwright Python et Chromium. Il enregistre les captures
des 16 routes × 2 thèmes × 3 tailles, les contrôles de débordement et de thème,
les erreurs JS et les constats axe (WCAG 2.1 AA automatisés). Le workflow
utilise aussi `--axe-all-viewports --strict-a11y`.
La mesure réseau locale bridée (150 ms, 1,6 Mbit/s, CPU ×4) est indicative :
elle ne remplace pas les mesures réelles de production ou sur iPhone.
Le workflow de QA ne possède aucun droit d'écriture ni étape de publication.

## Contrôles complémentaires (17 décembre 2026)

La recette « réduire la transparence » est désormais opaque pour le chrome,
la barre utilitaire, les contrôles et les bandeaux de chiffres. Un test
Chromium évalue les valeurs calculées via le média
`prefers-reduced-transparency: reduce`, et vérifie l'absence de flou sur les
surfaces visées. Le workflow audite axe aux trois dimensions et ne considère
plus comme réussi un cas présentant des violations automatisées.

`scripts/qa/premium-glass-preferences.py` contrôle le menu au clavier,
le retour de focus lorsqu'il s'agit d'un tiroir, le thème après
rechargement, le RTL et le débordement en simulation iPhone. Il est exécuté
en Chromium et en WebKit. WebKit sous Linux ne constitue pas une validation
sur un iPhone réel, et axe ne constitue pas une certification WCAG.


## Parcours et contraste photographique

Les 18 parcours locaux (Flottes FR/EN/AR, Galyam, panier Boutique et carte
Atlas FR/EN) testent les liens qualifiés, les champs préremplis, le brouillon,
la préparation d'un devis, sa fermeture clavier et les contrôles cartographiques.
Aucune requête externe ni soumission n'est autorisée. Rejouer :
`python scripts/qa/premium-glass-journeys.py --serve out`.

La vérification sur image rendue (échantillonnage des pixels derrière les
glyphes) a identifié un contraste ponctuel de 2,65:1 sur le H1 photographique
du catalogue Boutique. Le voile desktop est renforcé localement, sans modifier
la composition mobile où l'image est séparée du texte. Ce contrôle ciblé ne
remplace pas le contrôle manuel de tous les textes, états et images.


## États interactifs et non-régression photographique

La matrice métier couvre 66 scénarios, en FR/EN et avec les parcours Flottes
AR existants, sur 390/768/1440 px et dans les deux thèmes. Elle vérifie aussi
le focus initial, la boucle clavier et la restitution du focus du devis,
l'inertie de l'arrière-plan, et le comportement de la recherche à zéro résultat.
Axe est exécuté avec les fenêtres de devis et de recherche ouvertes.
Les styles du bouton de fermeture du devis et de la suggestion « Services
parapétroliers » sont ajustés en clair, sans toucher à leurs actions.

Le test `premium-glass-photo-contrast.py` échantillonne les arrière-plans
effectivement affichés derrière les glyphes de 54 titres photographiques.
Il conserve les deux captures (texte visible et masqué) pour revue manuelle,
et échoue si le seuil de contraste applicable n'est pas atteint. Il dépend
de NumPy et Pillow. Ce test ciblé ne constitue pas une certification WCAG.
