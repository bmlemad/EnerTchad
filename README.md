# EnerTchad — site officiel

Site institutionnel d'**EnerTchad S.A.**, société pétrolière intégrée du Tchad — *de la roche-mère à la pompe*. Site statique multipage, sans dépendance externe (polices, icônes et illustrations embarquées).

## Pages

`/` · `/entreprise/` · `/activites/` · `/atlas/` · `/technologies/` · `/engagements/` · `/investisseurs/` · `/carnets/` · `/contact/`

## Déploiement

Dépôt = site (fichiers statiques à la racine). Aucune étape de build côté hôte.

- **OVH (hébergement principal)** : export `out/` publié sur la branche `ovh-static` par le workflow *corporate-readiness-ovh*, puis mis en ligne par le workflow *ovh-sftp-deploy* (depuis le 28 novembre 2026 ; sans coupure depuis le 12 décembre 2026 : `scripts/ovh/publish_sftp.py` n'envoie que les fichiers modifiés, dans un dossier d'attente, puis les met en place par renommage atomique ; essais : `python3 scripts/test_ovh_publish.py`). `redirects.json` est la source unique des redirections, réécritures et en-têtes (ancien `vercel.json`, lot 84) ; `python3 scripts/gen_netlify_redirects.py` en régénère `_redirects`, dont `scripts/ovh/package.py` dérive le `.htaccess`.
- **Netlify** : ne sert plus que la redirection 301 de l'ancienne adresse `enertchad.netlify.app`.

Domaine : `enertchad.com`.

## Régénérer le site

Le site est généré depuis un canon unique par `build.py` (non inclus dans ce dépôt de production). Contact interne pour la source.

---
*Unité · Innovation · Durabilité*

## Harmoniser la structure corporate

Historique : la migration d’octobre 2026 (`scripts/align_corporate_structure.py`) a harmonisé les pages sur l’organisation de l’époque. **Ne plus la relancer** : elle réécrirait l’ancienne organisation. L’organisation en vigueur depuis les 24 et 25 novembre 2026 compte, depuis la décision du DG du 13 décembre 2026, quatre segments (Exploration & Production, Transport & Logistique, Raffinage & Pétrochimie, Distribution & Commercialisation), plus Ingénierie & Services « au service des quatre », et l’Académie EnerTchad ; les technologies et la transition énergétique sont portées avec le partenaire STIM SA (sous-marques retirées le 14 décembre 2026) ; `scripts/test_cinq_segments.py` la vérifie à chaque construction. Après toute régénération des pages FR/EN, exécuter `python3 scripts/check_integrity.py`.
