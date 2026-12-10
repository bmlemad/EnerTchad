# Exploitation EnerTchad — contrôles avant publication

## Référence
Le dépôt bmlemad/EnerTchad est le candidat de référence, à confirmer par le propriétaire OVH. Ne pas archiver les autres dépôts avant inventaire et sauvegarde.

## DNS et messagerie (lot 02)
Exporter la zone OVH avant modification. Vérifier A, AAAA, NS, MX, SPF (un seul enregistrement), DKIM selon le sélecteur fourni par le service mail, DMARC et certificats. Ne pas modifier les MX sans confirmer le fournisseur. Tester réception et émission des boîtes contact et invest puis les formulaires FR/EN/AR avec données fictives autorisées. Un succès PHP mail() ne garantit pas la réception.

## Production et reprise (lot 04)
Comparer deploy-version.txt sur main/export/production (main: SHA du commit, export: contenu du fichier). Vérifier HTTPS, pages principales, en-têtes, redirections, ressources et erreurs. Conserver une archive OVH validée et une sauvegarde de la configuration avant publication. En cas de régression, restaurer la dernière archive validée via OVH et refaire les contrôles. Ne pas réécrire l'historique Git.

## Sous-sites (lot 05)
Vérifier clients, boutique et atlas: DNS, certificat, redirections, canonical, sitemap et robots. Ne pas changer les URL publiques avant validation du propriétaire et tests de non-régression.

## Gouvernance (lot 06)
Exiger une PR et des contrôles réussis avant fusion; vérifier les règles de protection main et ovh-static dans GitHub. Documenter les responsables OVH, DNS et messagerie sans publier de secrets. Conserver les preuves de tests et le SHA publié. Les opérations externes restent à confirmer dans les consoles concernées.
