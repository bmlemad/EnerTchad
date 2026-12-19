# Phase 5 — Galyam Surplus Management : cadrage et prototype synthétique

**Statut : proposition technique, non opérationnelle.** Galyam Procurement assure intégralement la déclaration, la qualification, le rapprochement, la validation des conditions et le suivi des transferts entre acteurs du secteur pétrolier au Tchad. EnerTchad conserve un rôle sectoriel : information, orientation et lecture d'indicateurs agrégés, sans pilotage des opérations. Galyam Procurement SAS et G.P TCHAD SASU sont des sociétés juridiquement indépendantes : l'entité contractante, les responsabilités de traitement et les délégations doivent être confirmées avant la mise en service.

## Circuit de référence (à valider avec Galyam)

| Étape | Responsable | Conditions de passage |
|---|---|---|
| Déclaration | Entreprise participante | Besoin ou surplus ; référence, quantité, unité, localisation et justificatifs uniquement dans un futur espace sécurisé. Premier contact public limité à l'expression d'intérêt, sans document sensible. |
| Qualification | Galyam seul | Propriété/droit de disposition, état, compatibilité, documentation, exigences HSE et capacité ; écart ou validation motivée. |
| Rapprochement | Galyam seul | Compatibilité technique, disponibilité, unité et quantité ; prix/conditions, confidentialité, concurrence et règles contractuelles à examiner. |
| Consentements | Deux entreprises concernées | Accord distinct, explicite et conservé ; aucun engagement automatique. |
| Planification | Galyam seul | Accords et conditions confirmés, validation documentaire, logistique, destination et contrôles nécessaires. |
| Clôture | Galyam seul | Réception, dossier de preuve et traçabilité ; dérogations, annulation, fractionnement et litiges à définir avant MVP. |

## Rôles et cloisonnement à valider

- Participant : ses propres déclarations, propositions le concernant et consentements. Aucun inventaire complet d'un autre acteur.
- Galyam : rôle opérationnel exclusif, qualification, rapprochement, planification et clôture ; contrôles de séparation des tâches à définir pour les agents réels.
- EnerTchad : indicateurs agrégés seulement, sans fiches, contreparties ni piste détaillée. Définir les seuils d'agrégation et la prévention de la réidentification.

## Ce que démontre le prototype

Interface FR/EN, deux thèmes, 4 rôles fictifs, 4 déclarations initiales et catalogue de 3 exemples synthétiques prédéfinis. Les seuls rapprochements simulés sont de même ressource, unité et quantité exacte, entre deux entreprises différentes ; pas de fractionnement ni d'équivalence technique automatique. Vérifications de propriété/état/HSE, deux accords et preuves de transfert sont des cases de simulation, pas des pièces vérifiées. La trace se limite à la séquence, l'heure et les références fictives en mémoire. Le sélecteur de rôle n'est pas une authentification : les règles client démontrent le comportement attendu mais ne constituent ni une autorisation côté serveur ni une protection des données. Aucune donnée ne persiste, aucun trafic réseau externe, aucun champ libre, aucun envoi ou transaction. Réinitialisation à tout moment.

Le prototype est rangé sous `scripts/qa/galyam-prototype/` (hors export du site) et essayé exclusivement sur localhost ou dans la CI. Ouvrir localement avec `python3 -m http.server 8785 --bind 127.0.0.1 --directory scripts/qa/galyam-prototype` puis `http://127.0.0.1:8785/`. Les tests CI vérifient explicitement son absence de l'export.

## Prérequis de mise en service réelle (aucun n'est réputé acquis)

1. Accord écrit de Galyam : représentant, rôle du mandant/de l'entité contractante, processus et responsabilité des décisions, capacité opérationnelle.
2. Valider le canal de remise confidentielle et la destination des premiers contacts. Le formulaire actuel est reçu par EnerTchad (contrat PHP à destinataire unique), pas une transmission automatique confirmée à Galyam. Aucun envoi réel effectué ; la délivrabilité Phase 2 reste à confirmer.
3. Validation de la gouvernance des données par les parties : finalités, responsables, accès et revues d'habilitations, durée de conservation, confidentialité, suppression, traitement des incidents et fournisseurs. Les exigences juridiques/douanières/fiscales/HSE applicables doivent être vérifiées par les responsables compétents.
4. Architecture authentifiée et contrôles serveur : identification/validation des organisations, permissions par organisation/ressource, journal d'audit non modifiable par le client, validation des entrées et des fichiers, chiffrement, sauvegarde, surveillance et plan de reprise. Tests d'isolation et de sécurité indépendants avant pilote.
5. Pilote validé sur données synthétiques, puis décision spécifique concernant des données réelles et des transferts. Aucun paiement, vente, disponibilité ou transfert ferme annoncé sur le site public.

Les modifications éditoriales proposées précisent seulement que l'expression d'intérêt est reçue par EnerTchad et que les modalités de transmission à Galyam restent à confirmer. Les profils FR/EN/AR existants et le traitement du formulaire ne sont pas modifiés. Toute mise en production reste soumise à la recette et à l'accord explicite DG, distincts de l'accord opérationnel de Galyam.
