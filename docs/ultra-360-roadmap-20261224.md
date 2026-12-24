# Ultra Revue 360 — exécution progressive (24 décembre 2026)

Audit de référence : commit 0c0400c4687da1a2bf1c8400a96cacd937237db6. L'audit du 24/12 relève 322 URL du sitemap, 694 tests navigateur PR #798 et une messagerie volontairement inactive.

| Phase | Périmètre | État / verrou |
|---|---|---|
| 1 | Contact, fournisseur, Boutique, lisibilité des ancres et accueil | Candidat — QA requise, aucune fusion ni publication |
| 2 | Couleurs, harmonisation #750, WCAG et clavier | Après validation phase 1 ; réconcilier la branche avec main |
| 3 | Performance, CSS critique, LCP/TBT/CLS et Lighthouse mobile ≥ 90 | Après phase 2 ; mesurer médiane de trois essais, exact SHA |
| 4 | FR, EN, AR, RTL, priorités éditoriales et métadonnées | Préserver les contenus métiers validés |
| 5 | Atlas, Boutique, Clients, STIM, Galyam | Tests de navigation et scénarios fictifs uniquement, sans commandes, authentification client ni mise en service |
| 6 | Sécurité, TLS/DNS (lecture seule), règles GitHub, sauvegarde OVH, monitoring | Vérifier sauvegarde réutilisable et rollback, approbation avant chaque mise en production |

Phase 1 : les formulaires restent des aperçus locaux pour préserver le routage par profil et les exigences structurées ; aucune donnée personnelle/confidentielle ne doit être saisie. Bouton désactivé, garde JavaScript fermé par défaut, destinataire serveur refusant POST avant tout accès aux données, au rate-limit ou à mail(). L'ancienne logique de transport n'est exercée que dans fixtures isolées (faux courriel ou requêtes entièrement interceptées). Réouverture exige une nouvelle révision approuvée et une activation explicite ; aucune configuration DNS ou SMTP modifiée.

Catalogues : notification e-mail retirée de l'action principale, e-mail du devis désactivé ; copie locale conservée, aucun clic de transmission externe pendant la QA. Les liens de coordonnées institutionnels généraux demeurent visibles ; aucune disponibilité des canaux tiers n'est garantie.
Les sections data-et-reveal sont lisibles immédiatement, sans disparition initiale. Contrôle d'opacité des ancêtres ajouté aux tests d'accueil.

QA : 3 moteurs × 96 cas accueil (3 langues × 8 largeurs × 2 thèmes × 2 préférences de mouvement), plus 28 cas contact/fournisseur/catalogue par moteur. Tests unitaires et PHP locaux à transport simulé. Aucun accès de production ni requête externe pendant cette recette. Ne pas déclarer de résultats avant collecte de rapports; les checks existants restent obligatoires.
