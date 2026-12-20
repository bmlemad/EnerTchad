# STIM SA — Modèle cible de services pétroliers intégrés
Décision d'orientation du 20 décembre 2026. Document de cadrage interne ; ne constitue ni une certification ni une autorisation de mobilisation.

## Mandat et périmètre
STIM SA (Société des Technologies Industrielles et de Maintenance), filiale à 100 % d’EnerTchad, porte Ingénierie & Services et les services pétroliers intégrés pour les quatre segments du groupe et pour les clients tiers sous contrats distincts. EnerTchad reste concentrée sur son cœur de métier, l’investissement, la stratégie, les décisions d'opérateur pour ses futurs actifs. L’Académie reste chez EnerTchad. Aucun changement juridique ou opérationnel ne découle de ce document.

## Organisation cible
| Pôle | Prestations à qualifier | Livrables types |
|---|---|---|
| Géosciences et réservoir | Données, caractérisation, laboratoire, études, préparation des projets de développement | Rapport technique, données contrôlées, options |
| Forage, complétion et interventions | Forage, cimentation, complétion, wireline, interventions, stimulation, P&A | Programme, rapport d’intervention, réception |
| Production et EOR | Diagnostics, qualification, préparation des pilotes, injection et suivi technique | Dossier de faisabilité opérationnelle, protocole approuvé, bilan pilote |
| Ingénierie, construction et installations | Études, préparation des sites, installations de surface, mise en service | Dossier d’ingénierie, dossiers qualité et de réception |
| Maintenance, intégrité et O&M | Maintenance, inspection, fiabilité, intégrité-robotique, eau de production, O&M | Plans de maintenance, inspections, disponibilité, rapports |
| Technologies industrielles | OT/IT, instrumentation, automatisation, SCADA, télémétrie, données et cybersécurité industrielle, solutions énergétiques techniques | Architecture, essais, dossier de configuration et transfert |

Les six pôles organisent les huit familles OFS, douze lignes d'intervention et quatre fonctions avancées existantes ; ces chiffres du catalogue restent inchangés. Les fonctions communes (proposées) sont la direction technique et commerciale, la coordination des contrats et opérations, la qualité et le HSE, les finances et l'administration. Les fonctions ne présument pas d'une équipe recrutée, d'un parc acquis ou de postes attribués.

## Interfaces et gouvernance
- EnerTchad : stratégie EOR et décisions d'investissement, validation des études de réservoir et des programmes propres, contrôle et réception des prestations intragroupe, rôle d'exploitant futur sur ses actifs.
- STIM : intégration et exécution technique des prestations contractées, mobilisation après qualification des ressources, assurance qualité, HSE propre à ses missions et reporting au client. Pas de transfert des droits pétroliers ni de la responsabilité d'opérateur.
- NGSC : partenaire d'EnerTchad, levage artificiel ; coordination technique au cas par cas, sans réassignation de mandat.
- Galyam Procurement : approvisionnement spécialisé et responsabilité intégrale du Surplus Management ; aucune mise en service réelle dans ce lot.
- AfrikSafe : partenaire ESG/HSE d'EnerTchad ; l'appui ne décharge ni l'opérateur ni STIM de leurs responsabilités.
- Transport routier : transporteurs sous contrat, sans annonce de flotte détenue.

## Modèle de mobilisation
1. Qualifier la demande, le donneur d'ordre, les données, les objectifs et les interfaces.
2. Définir le contrat, les ressources propres/sous-traitées, les compétences, les licences/autorisation le cas échéant, les moyens techniques et HSE, la gestion des risques et les critères de réception.
3. Obtenir l'approbation du client/opérateur et les autorisations applicables ; aucun lancement réel sans ces validations.
4. Exécuter dans le périmètre contractuel et documenter le contrôle qualité, la remise des livrables et le retour d'expérience.
5. Mesurer qualité/réception, délais, incidents et actions correctives, disponibilité et performance technique selon contrat, coûts et contenu local. Aucun KPI réel n'est affirmé.

## Feuille de route proposée
- Phase A : inventaire des capacités réelles, organigramme, contrats intragroupe, matrice de responsabilités, qualification des partenaires.
- Phase B : catalogue commercial conditionnel et procédures techniques, HSE et qualité, plan de formation, assurance et conformité.
- Phase C : pilotes qualifiés avec périmètre, équipements et opérateur approuvés ; mesurer les résultats, sans promesse de gain EOR.
- Phase D : extension des offres intégrées selon preuves, capacité et validation de la direction.

## Site
Pages STIM FR/EN, Groupe FR/EN, OFS FR/EN, EOR FR/EN, Société/Amont AR. Conserver les sources, communiqués datés, calculateur EOR et données historiques. Vérifier l'export, les index et tests de cohérence, puis recette responsive et approbation explicite avant fusion/publication. Aucun changement de messagerie/DNS.

---

# Référentiel de mise en place — version 0.2

**Statut :** organisation cible et outils de préparation validés dans leur principe. Aucun poste pourvu, équipement disponible, agrément, assurance, contrat signé ni capacité de terrain n'est attesté par cette version. Les données à collecter sont à tenir dans un registre privé, jamais dans le dépôt web (noms des salariés, pièces d'identité, certificats, prix, contrats, données de puits, coordonnées clients et secrets). Les responsables de fonction ci-dessous restent à désigner formellement. Les échéances sont relatives au lancement administratif autorisé (J0), non à une mobilisation de terrain.

## 1. Organigramme fonctionnel et responsabilités

Organisation matricielle : les six pôles sont propriétaires de leur expertise et de leurs méthodes ; une direction des opérations pilote chaque contrat avec un responsable de mission unique. Les fonctions transversales peuvent être mutualisées avec le groupe par accord écrit, tout en préservant les comptes, décisions et obligations de STIM.

```mermaid
flowchart TD
  E["EnerTchad SA — actionnaire et gouvernance de groupe"]
  DG["Direction générale STIM SA"]
  E --> DG
  DG --> DO["Direction technique et opérations"]
  DG --> BD["Développement commercial et contrats"]
  DG --> Q["QHSE et qualité — alerte directe à la DG"]
  DG --> F["Finance, contrôle de gestion et administration"]
  DG --> RH["RH, compétences et coordination Academy"]
  DO --> PM["Coordination des projets et contrats"]
  DO --> P01["P01 Géosciences et réservoir"]
  DO --> P02["P02 Forage, complétion et interventions"]
  DO --> P03["P03 Production et EOR"]
  DO --> P04["P04 Ingénierie, construction et installations"]
  DO --> P05["P05 Maintenance, intégrité et O&M"]
  DO --> P06["P06 Technologies industrielles"]
  DO --> EQ["Gestion des moyens techniques et logistique"]
```

| Fonction cible | Mandat | Preuve de mise en place |
|---|---|---|
| DG STIM | stratégie filiale, arbitrages, budget, risques, signature selon délégations et redevabilité à la gouvernance | décision de gouvernance et délégations validées |
| Direction technique et opérations | intégration des pôles, revue d'exécutabilité, ressources, qualité des livrables, conduite du portefeuille | responsables désignés, planning de capacité |
| Responsable de pôle P01–P06 | méthode, compétence, estimation des charges, revue technique, contrôle de la qualité métier | fiche de fonction et dossier de compétence |
| Responsable de mission | périmètre, interfaces, planification, coûts, sous-traitants, communication et réception | lettre de mission, plan de projet |
| Développement commercial et contrats | qualification des prospects, offres, revue contractuelle, variations de périmètre, relation client | registre offres/contrats et validation |
| QHSE et qualité | revue indépendante des risques, exigences client, non-conformités, audit, droit d'alerte et arrêt de travail | procédures validées, indépendance de contrôle vérifiée |
| Finance/administration | devis, contrôle budgétaire, facturation, trésorerie, comptabilité analytique, séparation des tâches | budgets et contrôles, rapprochements |
| RH et compétences | qualifications, affectations, validité des habilitations, parcours avec EnerTchad Academy | registre de compétences et plan de formation |
| Moyens techniques et logistique | inventaire, état, maintenance, traçabilité, disponibilité et réservation ; interface Galyam pour achats et transporteurs contractuels | registre équipement, contrats et inspections |

**Organisation au démarrage :** ne pas présumer un effectif de neuf directions ni créer immédiatement six départements salariés. Désigner des responsables fonctionnels et référents qualifiés à temps partagé selon charge et indépendance des contrôles. Les activités à risque élevé ne démarrent jamais sur la seule base d'une désignation. Confier la vérification QHSE et la validation des capacités à des personnes distinctes de l'auteur du dossier. Les arbitrages et transactions intragroupe nécessitent traçabilité, séparation des tâches et revue des liens d'intérêts.

## 2. Catalogue commercial et correspondance technique

Les codes STIM-P01 à STIM-P06 sont proposés pour le centre de responsabilité et le catalogue ; ils ne remplacent ni les ancres ni les références OFS du site. Un code de service est un identifiant de préparation, non une liste d'actes autorisés. Pour toutes les offres, la promesse est limitée au périmètre contractualisé et aux capacités qualifiées.

| Code | Ligne d'offre cible | Livrable ou critère de réception | Modèle de devis à étudier | Mode initial |
|---|---|---|---|---|
| STIM-P01-A | Études de données géoscientifiques/réservoir | jeu de données contrôlé, interprétation revue, rapport d'hypothèses | forfait par livrable validé | étude sur données autorisées |
| STIM-P01-B | Géosciences et laboratoire | plan d'acquisition, résultats laboratoire et traçabilité, note de décision | forfait ou unité d'essai | partenaire/labo à qualifier |
| STIM-P02-A | Préparation, coordination forage et complétion | programme revu, interface opérateur, dossier de fin de mission | forfait d'ingénierie puis contrat par campagne | expertise et partenaires à qualifier |
| STIM-P02-B | Interventions de puits | programme approuvé, dossier de conformité et rapport de réception | unité/jour, campagne ou forfait circonscrit | partenaires et moyens qualifiés uniquement |
| STIM-P02-C | Fin de vie, P&A | dossier de préparation, contrôle des obligations et rapport de réception | contrat par puits/lot | uniquement après autorisations |
| STIM-P03-A | Diagnostic production, maturité et screening EOR | référence de production, options comparées, critères de décision | forfait d'étude | étude documentée |
| STIM-P03-B | Qualification et pilote EOR | dossier d'exécutabilité, programme pilote validé, bilan mesuré et incertitudes | étude + tranches de pilote ; part variable éventuelle | projet pilote soumis à autorisation |
| STIM-P03-C | Optimisation et chimie de production | diagnostic, plan convenu, suivi production | forfait, prestation récurrente | levage artificiel par NGSC selon accord |
| STIM-P04-A | Ingénierie et préparation de projet | dossier d'études, estimation, revues, dossier d'interface | forfait par jalon | ingénierie ; pas de travaux automatiques |
| STIM-P04-B | Construction, installations et mise en service | dossier qualité, contrôles, réception client | lot/contrat intégrateur | exécution sous contrat qualifié |
| STIM-P05-A | Maintenance, inspection et intégrité | plan, rapport d'inspection, actions et traçabilité | forfait, unité d'inspection, contrat cadre | expertise et prestataires à qualifier |
| STIM-P05-B | O&M, disponibilité et eau de production | plan O&M, indicateurs contractuels, dossier eau | récurrent/jour ou forfait de service | capacité d'exploitation sous contrat à qualifier |
| STIM-P06-A | Diagnostic numérique, instrumentation et SCADA | inventaire OT, architecture, dossier d'essais et transfert | forfait d'étude puis jalons | audit en lecture seule autorisé |
| STIM-P06-B | Intégration numérique, données, énergie technique et cybersécurité industrielle | réception, documentation, sauvegarde et transfert | projet, abonnement contractuel si autorisé | environnement isolé ; aucun contrôle réel initié |

### Correspondance au catalogue amont actuel

| Huit familles OFS existantes | Pôle principal |
|---|---|
| Géosciences & sous-sol | P01 |
| Construction de sites & wellpads | P04 |
| Forage & puits | P02 |
| Complétion & workover | P02 |
| Ingénierie des installations de surface | P04 |
| Intégrité & robotique | P05, interface P06 |
| Eau de production | P05, interface P03 pour EOR |
| O&M & production | P05, interface P03 |

| Douze lignes existantes | Responsable technique cible / interface |
|---|---|
| Wireline | P02, appui P01 |
| Slickline | P02 |
| Coiled tubing | P02 |
| Stimulation | P02 pour intervention, P03 pour objectifs de récupération |
| Cimentation | P02 |
| Repêchage | P02 |
| Essais de puits | P02, interprétation P01/P03 |
| Snubbing & contrôle de puits | P02 ; personnel, équipement et approbations obligatoires |
| Activation des puits / artificial lift | NGSC (partenaire EnerTchad) ; P03 coordonne l'interface STIM, sans transfert de mandat |
| Bouchage & abandon | P02, P04/P05 pour surface et remise en état selon contrat |
| Fluides de forage & boues | P02, coordination achats Galyam et expertise chimie |
| Forage directionnel MWD/LWD | P02, appui géosciences P01 |

| Quatre fonctions avancées existantes | Pôle principal |
|---|---|
| Sand control & gravel pack | P02 |
| Well testing étendu | P02, P01/P03 |
| Contrôles NDT | P05 |
| Diagnostics fond de puits | P02, P03 pour diagnostic production |

Appuis de chantier : base-vie et logistique (coordination de mission, transporteurs sous contrat), approvisionnement (Galyam), formation et transfert (EnerTchad Academy). L'offre intégrée par phase de champ peut assembler plusieurs codes ; éviter le double comptage des prestations, prévoir un seul responsable de mission et des livrables distincts.

**Fiche de qualification de demande (à remplir pour chaque opportunité) :**

| Champ | À renseigner dans le registre privé |
|---|---|
| Identifiant, client/autorité, actif et site | — |
| Codes d'offre, besoin, données autorisées et limites | — |
| Périmètre de l'opérateur / STIM / partenaires | — |
| Livrables, réception, exclusions et hypothèses | — |
| Ressources, HSE, permis, clauses, délais et coûts | — |
| Décision offre : refuser / cadrer / proposer avec réserves | — |
| Responsable, version, date de revue | — |

Une offre ne peut être présentée comme exécutable que lorsque les conditions bloquantes ont été levées. La communication externe reste conditionnelle ; aucun chiffre de disponibilité, réduction de coûts, délai ou gain EOR n'est garanti.

## 3. Matrice de compétences, moyens et qualification

Toutes les lignes démarrent au statut **NV (non vérifié)**. Une matrice de besoins n'est pas un inventaire d'actifs. Une qualification doit se rattacher à une mission et à des éléments de preuve valides.

| Pôle | Compétences minimales à inventorier | Familles de moyens à inventorier/qualifier | Contrôle avant engagement |
|---|---|---|---|
| P01 | géoscience, réservoir, interprétation, QA des données, expertise labo | logiciels/licences, environnement de données, accès laboratoire | autorisation d'accès aux données, méthode et revue par pair |
| P02 | ingénierie forage/puits, superviseurs, spécialistes intervention et contrôle de puits | moyens de forage/workover, équipements d'intervention et contrôle, instruments | conformité, inspection, compétence liée à la mission, barrières et consentement opérateur |
| P03 | production, réservoir, chimie EOR, mesure et interprétation | moyens d'essai labo et terrain, moyens d'injection et mesures compatibles avec la mission | validation des études et du pilote, HSE, plan de surveillance, référence de production |
| P04 | projet, génie civil, mécanique/procédés, QA/QC | outils d'études, engins et moyens de levage/inspection, installations adaptées | revue de conception, qualification des entreprises et équipements, réception |
| P05 | fiabilité, inspection/NDT, maintenance, O&M et eau | outils de diagnostic, inspection/robotique, maintenance et mesure | traçabilité des contrôles, étalonnage, maintenance et dossiers d'intégrité |
| P06 | instrumentation, automaticien, OT/IT, cybersécurité, données | instruments, bancs d'essais, logiciels, interfaces et environnement isolé | accès autorisés, essais isolés, gestion des modifications, plan de retour arrière |

Statuts de preuve : NV (non vérifié), EC (en cours), Q (qualifié sur périmètre défini), EX (expiré/suspendu). EX bloque la mobilisation concernée ; un nouveau document n'autorise pas seul le passage en Q. Pour un moyen, distinguer propriété STIM, location, mise à disposition intragroupe et prestataire par contrat, et vérifier disponibilité par date et réservation. Aucune propriété d'équipement n'est présumée.

**Registres à initialiser sans inventer de données :**

| Registre | Colonnes obligatoires |
|---|---|
| Compétence | ID fonction, personne (accès RH restreint), code service, qualification exigée, preuve, périmètre, organisme, dates validité, évaluateur, statut, écart, action |
| Équipement | ID, catégorie, code service, mode de détention, fournisseur/propriétaire, disponibilité, preuve, inspection, étalonnage/maintenance et échéance, restrictions, vérificateur, statut |
| Prestataire | ID, mandat et périmètre, preuves de qualification, capacité, assurance à vérifier, références vérifiées, HSE, accord, échéance, responsable et statut |
| Écart de préparation | ID, mission, exigence manquante, risque, responsable, preuve attendue, échéance, statut et décision |

**Règle de ressources :** qualifier les exigences avant de choisir « faire, louer ou sous-traiter ». Privilégier initialement les études et l'intégration, puis louer/contracter les moyens à faible utilisation ou forte spécialisation, si l'offre et les risques le permettent. Acheter uniquement après justification de la charge récurrente, de la maintenance, des besoins de financement et du risque de sous-utilisation. Galyam pilote le sourcing et le Surplus Management ; STIM exprime le besoin, définit l'acceptation technique et conserve la responsabilité des moyens employés dans ses missions.

## 4. Modèle économique et centres de profit

Créer six centres analytiques STIM-P01 à STIM-P06, un centre partagé STIM-SUP (fonctions communes), et un code projet/contrat unique. À maturité seulement, chaque pôle peut devenir un centre de profit disposant d'une délégation et de données de coûts valides. La marge consolidée STIM inclut les coûts communs ; les refacturations internes entre pôles sont neutralisées dans le consolidé pour éviter les doubles comptes. Les services intragroupe sont contractualisés, documentés et revus à des conditions de marché comparables lorsque cela est possible.

| Flux cible | Unité de suivi | Règle |
|---|---|---|
| Études et ingénierie | forfait/livrable ou temps plafonné | jalons et réception |
| Interventions et moyens mobilisés | campagne, jour/unité ou lot | bon de commande, indisponibilités, coûts variables |
| O&M et contrats récurrents | période et périmètre | disponibilité/SLA définis, exclusions, variations |
| Projet intégrateur | lots, jalons et commande de modification | ventilation par code, intégration sans double facturation |
| EOR pilote | étude + jalons et éventuel intéressement | aucun paiement au résultat automatique ni promesse de gain ; attribution et risque contractualisés |

**Gabarit devis et suivi de marge (FCFA, hors taxes sauf champ explicite) :**

| Ligne | Prévision | Réalisé |
|---|---:|---:|
| Chiffre d'affaires / valeur des livrables acceptés selon règles comptables | à saisir | à saisir |
| Personnel direct et temps de travail | à saisir | à saisir |
| Location, amortissement analytique imputable et maintenance directe, sans double comptage | à saisir | à saisir |
| Sous-traitance, achats, consommables | à saisir | à saisir |
| Mobilisation, transport, base-vie | à saisir | à saisir |
| Autres coûts directs, provisions de risque validées (distinctes du réel) | à saisir | à saisir |
| Marge contributive = CA − coûts directs | calcul | calcul |
| Quote-part des fonctions communes (clés documentées) | à saisir | à saisir |
| Résultat analytique = marge contributive − coûts communs répartis | calcul | calcul |
| Taux de marge contributive = marge contributive / CA | calcul si CA > 0 | calcul si CA > 0 |
| Solde de trésorerie projet = encaissements − décaissements | calcul séparé | calcul séparé |

Préparer un budget de trésorerie glissant, calendrier des factures/encaissements, besoins de financement, coût des moyens, charges fixes et retards possibles. Analyser scénario prudent/base/haut avec hypothèses documentées, taux d'utilisation et volumes non garantis. Un investissement est soumis à revue de rentabilité, liquidité et risque. Aucun montant de budget, chiffre d'affaires ou rentabilité de STIM n'est inventé ici.

**Cas particulier EOR :** une part variable n'est envisagée qu'avec une référence de production préalablement convenue, un protocole de mesure et d'attribution du gain, une période, des exclusions (changements opérateur et autres causes), audit et plafonds contractuels. La décision d'investissement et le résultat du champ appartiennent à l'opérateur ; STIM ne garantit pas les barils additionnels. La tarification, fiscalité, conventions liées et conditions contractuelles doivent faire l'objet d'une revue par les personnes habilitées avant signature.

## 5. Gouvernance, qualité et HSE

RACI cible : A = autorité de décision sur le périmètre indiqué ; R = responsable d'exécution ; C = consulté ; I = informé. L'autorité contractuelle du client/opérateur et les autorisations applicables restent nécessaires indépendamment de la RACI. Pour les actifs EnerTchad, EnerTchad cumule son rôle actionnaire avec son rôle d'opérateur selon le cas ; tracer séparément l'approbation opérateur et l'approbation du contrat STIM. « DG » = direction STIM ; « Ops » = direction technique/mission ; « Q » = QHSE/qualité ; « FC » = Finance/Commercial ; « Opr » = client/opérateur.

| Décision/action | DG | Ops | Q | FC | Opr | Autres interfaces |
|---|---|---|---|---|---|---|
| Stratégie et budget de filiale (selon délégation) | R | C | C | R | I | A = gouvernance EnerTchad compétente |
| Qualification interne d'une offre | A | R | C | R | C | Galyam/NGSC/AfrikSafe consultés selon périmètre |
| Programme de réservoir sur actif | I | R (appui) | C | I | A | EnerTchad pilote stratégie et coordination sur ses actifs |
| Revue technique et disponibilité des moyens | I | A/R | C (revue indépendante) | C | C | prestataires, Galyam sourcing |
| Revue HSE, qualité et droit de blocage | I | R | A | I | C | AfrikSafe en appui suivant mandat |
| Attribution approvisionnement/surplus | C | C (spécification/acceptation) | C | C | I | Galyam A/R dans son mandat et ses délégations, activation séparée |
| Signature du contrat STIM | A | C | C | R | C (accord client distinct) | groupe selon seuil autorisé |
| Autorisation d'intervenir sur site | I | R (dossier) | C (avis préalable) | I | A | autorités le cas échéant |
| Exécution, contrôle des changements et rapport | I | A/R | C (contrôle et droit de blocage) | C | C | partenaires contractuels |
| Réception de prestation | I | R | C | C | A | — |
| Facturation et suivi des encaissements | A | C | I | R | C | — |
| Incident, suspension et actions correctives STIM | I | R | A | I | C | coordination d'urgence opérateur ; autorités selon obligations |

Toute exigence technique/HSE/contractuelle non satisfaite interdit de libérer le lot. Le droit d'arrêt de travail et l'alerte peuvent être exercés par toute personne ; la reprise exige clôture des écarts, autorisation opérateur et validation interne. Le rôle d'AfrikSafe ne remplace ni la fonction QHSE de STIM ni l'autorité du client.

**Socle documentaire à produire et approuver avant lancement :**
- Contrôle des documents, qualifications, achats/prestataires, traçabilité des équipements, inspection et réception, gestion des écarts et actions correctives.
- Évaluation des risques de mission, plan HSE et exigences du donneur d'ordre, permis, responsabilités et préparation aux urgences, déclaration des événements, suivi environnemental.
- Revue contractuelle, liste des exclusions, limites de responsabilité, ordre de changement, suivi des coûts, réception et retour d'expérience.
- Règles de confidentialité, accès aux données, sauvegardes et contrôle des modifications numériques ; aucune intervention OT en production sans autorisation de l'opérateur.
- Référentiels techniques applicables à identifier avec les experts et le client ; la mention API, ISO, IEC ou ASME n'est pas une certification. Vérifier les exigences légales, permis, assurances et habilitations avec les personnes compétentes avant tout engagement.

**Tableau de bord de direction (mensuel, mesures initialement non disponibles) :**

| Axe | Indicateur et définition | Source / fonction |
|---|---|---|
| Sécurité | événements et actions critiques ouvertes/échéances ; 100 % des exigences bloquantes levées avant mission (cible) | registre QHSE / Q |
| Qualité | livrables acceptés au premier passage / livrables soumis | fiches réception / Ops-Q |
| Autonomie | fonctions et moyens qualifiés validés / exigences recensées pour le périmètre | registre capacités / RH-Ops |
| Exécution | jalons acceptés à date / jalons dus ; temps non productif défini par contrat | planning, rapport de mission / Ops |
| Commercial | offres qualifiées, commandes signées, taux de transformation = commandes / offres décidées | registre contrats / Commercial |
| Finances | marge contributive, trésorerie projet, factures échues non payées | comptabilité / Finance |
| Contenu local | heures de personnel tchadien / heures totales ; achats locaux éligibles / achats totaux éligibles (distincts) | RH et achats, preuves / Finance-Galyam |
| EOR | gain attribuable mesuré selon référence contractuelle, incertitude et périmètre | rapport pilote approuvé / P03-Opr |
| Retour d'expérience | actions clôturées dans le délai / actions arrivées à échéance | revue qualité / Q |

Ratios à afficher « N/D » si dénominateur nul ou données non validées ; ne pas convertir les cibles historiques (80 % de contenu local visé, gains EOR, délais) en résultats constatés. Seuils d'alerte et objectifs approuvés à J30, après établissement des références.

## 6. Plan de mobilisation progressif (90 jours de préparation)

| Phase / délai cible | Travaux | Porte de décision et preuves attendues | Responsable de préparation |
|---|---|---|---|
| A — J0 à J30 | désignation des fonctions, état des capacités, inventaire, engagements existants, risques, contrats intragroupe, validation des codes analytiques | G1 : gouvernance et périmètre écrits, inventaire documenté, liste des écarts critiques ; aucune opération | DG / Ops / Finance |
| B — J31 à J60 | fiches service, modèle devis, règles de contrôle, dossiers de partenaires, formation et qualification, budget scénario, procédures qualité/HSE | G2 : offres d'étude/cadrage validées au cas par cas, budget et dossier contractuel revus ; aucune présomption de terrain | Ops / Q / Commercial / RH |
| C — J61 à J90 | sélection d'une étude ou mission pilote potentielle, dossier complet des ressources, contractualisation, planning, revue de risques, critères d'arrêt/réception | G3 : dossier de pilote vérifié ; exécution seulement si décision distincte des autorités/client/opérateur et direction STIM, permis et moyens validés | responsable de mission / Q / client |
| D — après preuve d'exécution | réception, bilan qualité/coût/HSE, retour d'expérience, plan de correction, extension conditionnelle | G4 : décision de dimensionnement sur résultats vérifiés, pas d'extension automatique | DG / gouvernance / client |

Priorisation proposée (sous réserve de l'inventaire) : d'abord études/dossiers et prestations d'intégration technique à faible mobilisation ; ensuite maintenance, inspection, instrumentation et ingénierie de projet lorsque vérifiées ; enfin interventions puits à risques élevés, exécution EOR et contrats d'exploitation intégrés après qualification spécifique, contrat et autorisations. Ceci n'est pas un calendrier de démarrage opérationnel.

### Registre de décision Go/No-Go par mission

| Contrôle | Responsable de vérification | Preuve | État initial |
|---|---|---|---|
| Mandat client/opérateur et périmètre contractualisé | Commercial / client | accord signé et limites | NV |
| Autorisations et exigences applicables | mission / conseil compétent / opérateur | dossier validé | NV |
| Personnel, habilitations et moyens disponibles | Ops / RH | dossiers, réservation et inspection | NV |
| Risques, procédures HSE, urgence, qualité | Q / opérateur | revues approuvées, écarts levés | NV |
| Prestataires et interfaces (dont Galyam/NGSC selon périmètre) | Ops / Commercial | contrats, contrôles techniques | NV |
| Budget, trésorerie et assurance | Finance / DG | revue et preuves | NV |
| Critères de mesure, réception et retour d'expérience | Ops / client | plan accepté | NV |
| Décision interne et feu vert de l'opérateur | DG / client | validations datées | NV |

**Décision initiale : NO-GO terrain.** Les huit contrôles doivent être documentés, approuvés et valides pour la mission ; tout écart bloquant ou changement substantiel impose une nouvelle revue. L'approbation de ce référentiel n'est pas l'autorisation de commencer les opérations.

### Premières décisions à soumettre à la direction (G1)

- Nommer les responsables fonctionnels et formaliser leurs délégations, incluant l'indépendance QHSE et la gestion des liens d'intérêts.
- Valider le périmètre STIM/EnerTchad et le mécanisme contractuel intragroupe, y compris EOR, NGSC, Galyam et Academy.
- Ouvrir le registre de compétences/moyens en espace privé, inventorier les preuves et choisir la première offre d'étude à qualifier.
- Valider les clés de coûts analytiques et le budget indicatif sur données réelles, avant engagements.
- Approuver le référentiel QHSE et le processus de libération de mission avant tout pilote.

**Pilotage proposé :** revue de portefeuille hebdomadaire STIM, revue mensuelle de direction (qualité, sécurité, commercial, coûts, ressources, risques), revue trimestrielle avec EnerTchad ; revue de décision spécifique aux quatre portes G1–G4. Tenir un registre daté des décisions avec responsable, preuve et échéance.

## Sources internes et cohérence

- [Catalogue amont OFS FR](../amont/services-ep.html) — familles, lignes d'intervention, fonctions avancées et modèle de contrat.
- [Récupération assistée FR](../amont/eor.html) — répartition cible du périmètre EOR.
- [STIM FR](../stim/index.html) — six pôles et processus de mobilisation.
- [Groupe FR](../groupe.html) — identité, filiale et partenaires.
- Les responsabilités décrites sont des choix organisationnels proposés ; vérifier les contrats et éléments opérationnels à partir de pièces authentifiées avant de les qualifier de réels. Ne pas transférer d'informations internes ni réelles vers le site public.
