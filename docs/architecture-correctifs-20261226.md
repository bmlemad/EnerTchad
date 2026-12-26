# Architecture : correctifs 01–04 (branche isolée)
Base publique auditée : 751f1d6a5c350ca33701414ee02e755a712fd8a4 ; export
ovh-static d276208bafcff69914c9e7c41c805f466fdb4924. Pas de fusion ni publication.

Synchronisation de la branche de PR #816 sur main `b69fe75224477c61c74d0fea733a38ecd99be8d5`
(#817 et #818). Le nouveau sitemap, les deux communiqués FR/EN et les nouveaux
libellés Konguil Technologies sont conservés. Le commit de synchronisation
n’intègre main que dans la branche corrective et ne publie rien. Les chiffres
de réception sont recalculés pour cette nouvelle base.

## 01 — Frontière privée
Le SW ne met en cache que des documents canoniques publics du sitemap et des
ressources statiques autorisées, avec réponse explicitement publique. Les
requêtes inconnues, sensibles, avec paramètres de navigation ou authentification
HTTP passent hors SW. Les caches EnerTchad anciens sont purgés, pas les caches
d'autres applications. Apache applique aux handlers privés une politique
distincte (no-store/private, CSP restrictive, DENY). La salle de données est
explicitement fermée avant session, même avec un dossier privé préexistant.
Aucun changement du flag de messagerie. Avant une ouverture ultérieure :
tests authentifiés sur données synthétiques, isolation des rôles et de
l'origine, purge/rotation de caches, décision écrite distincte.

## 02 — Gouvernance & rollback
Les workflows de contrôle Intégrité, Next.js et Security validation doivent
émettre leurs checks pour toute PR vers main (et merge_group). Le contrôle
Pre-merge source integrity reste obligatoire. Les workflows de contrôle sont
en lecture seule. Le SFTP est limité à main y compris un lancement manuel ;
aucun appel SFTP n'est requis par la PR. La configuration de la data room
par SFTP est également bloquée tant que le PHP exporté est fermé.

**Administration à valider séparément (hors branche) :**
- Confirmer les règles effectives dans GitHub Settings → Rules / Branches.
  L'audit API a montré protected:false et aucun ruleset visible ; l'API
  détaillée a répondu 403, ce n'est pas une preuve d'absence absolue.
- Interdire force-push/suppression ; imposer PR approuvée et branche à jour,
  conversation résolue, contrôle Pre-merge source integrity, Intégrité,
  Next.js build et Security validation (dependencies et php). Utiliser les
  noms exacts des checks observés sur cette PR, pas les titres de workflows
  supposés ; vérifier l'émission merge_group si une file de fusion est utilisée.
- Restreindre ovh-static au seul compte/app de publication nécessaire :
  vérifier que le workflow main peut écrire sans donner de contournement global.
- Mettre la production dans un environnement protégé à approbation explicite
  après étude des droits disponibles. Aucun changement des Settings ou secrets
  n'est effectué dans ce lot branch-only.

**Rollback :** conserver hors OVH l'archive publique du dernier export validé,
manifestes SHA-256, date UTC, SHA main/export, .htaccess et marqueur de version.
Tester la restauration en répertoire temporaire via
`python3 scripts/ovh/verify_rollback.py --archive ARCHIVE --revision SHA --sitemap-sha256 EMPREINTE`.
Cela ne valide pas les sauvegardes du serveur OVH (www-git, configuration,
données privées, permissions et rétention) : vérifier le point indépendant
dans le manager OVH et répéter sur un environnement distinct avant autorisation.
Ne jamais restaurer de données privées dans une racine servie. Pour une
restauration réelle approuvée, sauvegarder avant modification, publier les
ressources puis pages/handlers puis marqueur en dernier, vérifier empreintes
et HTTP, et traiter les fichiers obsolètes seulement après revue. Aucun
déploiement, ouverture de service ou modification DNS/messagerie ici.

## 03 — Référentiel
`audit_inventory.py` normalise les index de répertoires, les routes générées
(Boutique/Clients, deux outils, Ingénierie), le périmètre source documentaire
et prototype. Le rapport JSON donne la correspondance source-route-langue-
domaine. L'audit échoue si le sitemap n'est pas entièrement cartographié ou
si une source reste non classée. Les candidats source sans lien entrant
doivent être évalués sur les menus générés, sans compter noindex ni fixtures.

## 04 — Menus, routes et langues
Le build remplace uniquement les href d'ancres vers les alias permanents
exacts par leurs destinations canoniques, sans changer les redirections,
URLs historiques ni fragments/requêtes. Le sous-menu STIM est distinct
des quatre segments dans le référentiel ; l'en-tête conserve l'accès STIM
approuvé (filiale, non numérotée). Sept projets sont décrits dans les deux
langues. L'arabe distingue filiale et segments et propose des accès explicites
vers les ressources FR non traduites. L'index AR réintègre les termes
الوقود et المحروقات pour les pages qui traitent effectivement du carburant.
Ne pas inventer une traduction complète des URL canoniques : prioriser la relecture
native des parcours manquants et préserver les relations hreflang actuelles.

## QA de réception sur branche
Contrôles source (intégrité, routes, i18n, classification), SW synthétique,
Apache local avec fixtures inertes, PHP fermé sans mail, build Next.js,
contrat migration, graphe sitemap et alias, QA navigateur en boucle locale.
Toutes les opérations opérationnelles restent fermées ; les preuves et
éventuels échecs conditionnent la prochaine décision, non une fusion.

Les contrôles Lighthouse isolés et Ultra Phase 1 multi-navigateurs sont
également déclenchés par les changements transversaux de cache et de navigation
(ci-dessus) : export loopback, aucune publication, aucun envoi réel.
