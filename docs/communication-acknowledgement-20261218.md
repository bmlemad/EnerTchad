# Phase 2 — communication : accusé de prise en charge, pas preuve de livraison

Le récepteur OVH conserve le même destinataire public extrait de la page contact et la validation/limitation de débit existantes. Le transport `mail()` est inchangé : aucune hypothèse sur le fournisseur ni changement de DNS.

- Les formulaires Contact FR/EN/AR et Référencement fournisseur FR/EN demandent explicitement `Accept: application/json`. Une réponse HTTP 202 avec `{"status":"accepted","deliveryConfirmed":false}` est nécessaire pour afficher la prise en charge et effacer le brouillon. Une page HTML 200, une redirection, un JSON invalide, une erreur 502, un délai dépassé ou un retour tardif ne confirment pas la transmission. L'utilisateur conserve le texte et peut utiliser une autre voie.
- PHP n'émet le 202 que si `mail()` accepte le message (ou si le champ piège est rempli, pour ne pas fournir d'indice aux robots). Sans JavaScript, la redirection historique 303 est conservée, avec une page d'information conditionnelle qui n'annonce pas une réception en boîte.
- La limite 429 affiche une consigne d'attente de dix minutes. Aucun renvoi automatique.
- L'événement Analytics historique `et:contact-received` conserve son nom par compatibilité ; il signifie uniquement acceptation du transport. Aucune donnée de formulaire n'est ajoutée à Analytics.
- Tests unitaires simulés et tests HTTP PHP avec un binaire local de transport fictif. Aucun vrai message, aucune donnée client, aucun changement DNS. Le succès du serveur ne prouve pas que contact@ ou invest@ reçoit. La vérification en conditions réelles exige fournisseur, boîte de test et confirmation de réception.
- Déployer PHP et les ressources ensemble via export OVH. Pendant un décalage temporaire entre le JS et le récepteur, une réponse non conforme est traitée comme non confirmée ; le contenu reste conservé. Ne pas réexpédier automatiquement une demande incertaine.
