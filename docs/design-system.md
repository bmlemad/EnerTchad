# EnerTchad — référentiel visuel v1

Ce référentiel relie l’accueil, les activités, l’espace clients et les pages
éditoriales. Source des règles : `assets/chrome/design-system.css`. Leur insertion
au premier affichage est assurée par `lib/design-system.js`, avant les styles
historiques. Les sous-sites héritent du même contrat lors de leur génération.

## Règles communes

| Élément | Règle | Usage |
| --- | --- | --- |
| Texte clair | Encre #0a1a2f, secondaire #4b5870 | Cartes et formulaires sur fond blanc |
| Texte sombre | Encre #f1f3f6, secondaire #b5c0d0 | Cartes sur fond #172536 |
| Accent | Or #80611e en clair, #e0bd70 en sombre | Focus et repères ; pas de texte doré pâle sur blanc |
| Titres de pages | 34 à 58 px, graisse 600, interligne 1,12 | Activités et espace clients |
| Titre d’accueil | 40 à 80 px, interligne 1,05 | Introduction institutionnelle |
| Titres de sections | 26 à 36 px, interligne 1,2 | Sections comparables des modèles de référence |
| Arabe | Noto Sans Arabic, espacement naturel, interligne 1,5 | Préserver la lecture RTL |
| Lecture | Interligne 1,7 | Texte courant des introductions et blocs éditoriaux |
| Conteneur | 1 240 px au maximum | Alignements éditoriaux ; cartes et applications gardent leur propre espace |
| Sections | 48 à 80 px ; 40 px sur mobile | Sections compactes et offres clients |
| Cartes | Arrondi 16 px, ombre légère, sans flou | Offres, fiches, informations utiles |
| Cartes sur photo | Verre de contenu : teinte 58 %, flou 18 px, filet 1 px ; sous 760 px, teinte 88 % sans flou ; opaque 96 % si transparence réduite | Seulement dans une scène à photo de fond (`.im-scene .im-glass`, lot 112) |
| Contrôles | Arêtes vives (rayon 0) ; trois tailles de bouton : grand 56 px / 16 px, moyen 44 px / 14 px, compact 32 px / 13 px (en-tête, rayon 2 px) | Boutons et champs de contact (direction éditoriale, 11 novembre 2026) |
| Groupes d’actions | Écart 12 px, retour à la ligne | Éviter les boutons coupés sur mobile |
| Focus | Contour visible 3 px, écart 4 px | Liens, boutons, champs, résumés, curseurs |

## Direction éditoriale (décision du DG, 10 novembre 2026)

Elle remplace la direction immersive du lot 112 sur l’accueil et fixe l’allure des titres, de la barre de
navigation et du pied de page sur le reste du site.

| Élément | Règle | Source |
| --- | --- | --- |
| Accueil | Bandes pleines alternées : papier #FAF8F3, le crème des pages intérieures depuis le 21 novembre 2026 (papier nuit #101B2E en thème sombre) et encre #0A1220 ; plus de photo de fond ni de carte en verre dans « Quatre maillons » et « Direction et gouvernance » ; filets 1 px | `immersif-2026.css`, bloc « direction éditoriale » |
| Titres | Instrument Serif, graisse 400 : `h1` et `h2` du gabarit `.ppl` (hors `.pp-k`), titres de l’accueil ; pages arabes : Noto Sans Arabic, graisse 600, échelle antérieure | `design-system.css` (`--et-ui-display`, `--et-ui-h1`, `--et-ui-h2`, `--et-ui-heading-weight`) ; accueil : `immersif-2026.css` |
| Actions | Arêtes vives ; un seul or pour toute action principale, #D4A64A (`--et-ui-action`), texte #102A2A | `design-system.css` (`--et-ui-control-radius`, `--et-ui-accent`, `--et-ui-accent-text`) |
| Barre de navigation | Rubriques à plat, sans pilule, à partir de 1241 px ; rubrique survolée ou ouverte soulignée, rubrique courante soulignée d’un filet or ; halo de focus clavier d’origine conservé ; tiroir mobile inchangé | `premium-chrome.css`, règles d’origine de `@layer verre` réécrites sur place (plus de surcharge) |
| Pied de page | Devise en grand serif (hors pages arabes), colonnes à plat sur filets | `premium-chrome.css` |

Titres et actions sont des composants du contrat (`@layer et-design-system`) : les gabarits ne les surchargent plus.
L’accueil et le pied de page restent écrits dans `@layer et-verre`, première couche déclarée
des pages construites, en attendant d’entrer à leur tour dans le contrat. Le verre de
contenu reste la règle des scènes des pôles (`.im-scene .im-glass` hors accueil).

## Hiérarchie et états

Un bouton principal sert l’action de la section. Les liens secondaires conservent
un traitement plus discret et un libellé explicite. Les cartes de lecture utilisent
des fonds solides. Le verre reste réservé aux surfaces de navigation déjà gérées
par `verre-2026.css`, dont le repli sans transparence est conservé, et, depuis le lot 112
(choix du DG, 10 novembre 2026), aux cartes posées sur une photo de fond (`immersif-2026.css`) :
une carte de lecture sur fond uni garde un fond solide. L’immersif s’applique aux scènes « conviction » des 16 pages d’entrée
des pôles (lot 113) et, depuis le lot 122 (12 novembre 2026, pilote), à la scène « Ce que nous mettons en œuvre » de dix
pages sous `/amont` puis, au lot 123, à une section choisie de chacune des douze autres (activités, EOR, parc, méthane et torchage, services E&P, titulaire de droits pétroliers ; `lib/immersif-amont.js`) puis, au lot 130 (phase C), à une section choisie de treize pages sous `/aval`, `/petrochimie`, `/intermediaire` et `/enertech`, en FR et en EN (table `PICK_130` : mêmes sections dans les deux langues, texte inchangé, photo déjà publiée et différente du héros ; `aval/boutique` et `aval/commercialisation` restent sans scène) ; puis, au lot 133 (phase C, première série de pages racine), à une section choisie de neuf pages narratives — société, engagements, innovation, projets, carrières, communautés, cibles 2030, savoirs, achats —, en FR et en EN (table `PICK_133`, mêmes règles ; pages juridiques, formulaires, articles du journal et pages arabes exclus, ce que le contrat vérifie) , puis, au lot 134 (phase C, espace Clients), à la section « Comment vous situer avant de nous écrire » de la page Clients, en FR et en EN (table `PICK_134`, copie `/boutique/clients` comprise) ; l’Atlas (cartes, estimateur, tableaux de données) et la Boutique (catalogue et demande de devis) restent sans scène, car ce sont des pages d’outils ; une section rangée dans un repli fermé ne peut pas porter de scène, et le contrat exige une scène visible d’au moins 200 px; les autres pages du gabarit de pôle n’en ont pas. Dans ces scènes, tout texte (étiquettes, `summary`, légendes, texte de schéma) prend l’encre claire de la carte ; le contrat `qa/immersif-phase-c-contract.spec.js` refuse tout texte sombre restant. Aucun flou n’est
ajouté aux blocs de texte. Les animations des composants harmonisés sont supprimées
si le visiteur demande une réduction des mouvements. Les couleurs système restent
disponibles en contraste forcé.

Les photographies de couverture conservent leur cadrage adaptatif. Le choix de
nouvelles photographies doit être validé sur des documents dont les droits et le
lien avec l’activité sont établis ; ce lot ne change pas les images éditoriales.

## Extension et validation

Réutiliser les variables `--et-ui-*` pour les nouveaux composants ; éviter de
recréer une échelle d’arrondis ou d’ombres par page. Les règles ciblent les composants
éditoriaux connus plutôt que tous les `h1`, `section` ou `button`, afin de préserver
les tableaux, les cartes, les petits libellés et les outils intégrés.

La couche nommée résout les conflits des anciens styles sans augmenter la
spécificité des sélecteurs. Les styles restent en ligne pour préserver les jeux
CSS critiques existants et éviter une requête bloquante supplémentaire. Les règles
marquées importantes ne concernent que les propriétés déjà verrouillées par les
modèles historiques. La migration vers les variables communes peut ensuite retirer
ces anciens verrouillages composant par composant.

Contrôler les modèles de référence en français, anglais et arabe, en clair et en
sombre, sur petit écran et ordinateur : hiérarchie, contraste, débordements, focus,
navigation et formulaires sans envoi. Les captures de validation accompagnent la PR.

## Fiches composants (21 décembre 2026)

Une fiche par composant : usage, variantes, forme, états, accessibilité. Elles sont rendues avec les classes du site sur
la page Charte (`/charte#composants`, `/charte-en#composants`) ; les règles vivent dans `verre-2026.css` (couche
`et-verre`) et dans les feuilles citées. La suite de ce document est le journal daté des décisions, en annexe.

### Bouton

- **Usage** : un bouton plein par écran au plus, pour l'action de la section ; les autres actions sont des liens d'action.
- **Variantes** : primaire or #D4A64A, texte #102A2A (`.pp-btn-gold`, `.et-primary`, `.ec-primary`, envois de formulaire) ;
  encre #0A1A2F, texte blanc (`.pp-btn-ink`), sur fond clair ; contour, filet de 1 px de la couleur du texte (`.et-secondary`,
  liens d'action de l'accueil, « Présenter un besoin » du pied de page), sur fond sombre et en pied de page.
- **Tailles** : grand 56 px / 16 px (action de section) ; moyen 44 px / 14 px (pied de page, carnets, cartes) ; compact
  32 px / 13 px (en-tête seulement, rayon 2 px).
- **États** : survol = ombre portée ; appui = enfoncé d'un pixel et `brightness(.92)` ; focus clavier = contour de 3 px
  écarté de 4 px ; désactivé (`:disabled`, `aria-disabled="true"`) = opacité 45 %, curseur interdit.
- **Accessibilité** : 6,7:1 sur l'or, 17:1 sur l'encre ; cible de 44 px au moins ; libellés canoniques
  (`lib/button-coherence.js`) ; flèche seulement ↗ (externe) et ↓ (téléchargement).

### Carte

- **Usage** : éléments comparables, trois ou quatre par rangée : sur-titre, titre court, deux lignes, au plus un lien.
- **Variantes** : claire (verre du site : `--vc-verre`, `--vc-filet`, `--vc-reflet`, `--vc-ombre`, qui suivent le thème) ;
  sombre sur bandeau bleu nuit (filet blanc 1 px à 16 %, sans ombre) ; accent (carte claire, filet gauche de 3 px à la
  couleur du statut : or visé, bleu en cours, vert fait).
- **Forme** : rayon 18 px, retrait 24 px.
- **États** : carte cliquable (`a.pp-cell`, `a.atlas-card`, `a.ec-offer`) = filet or #D4A64A au survol et au focus ;
  les cartes des grilles se soulèvent de 3 à 5 px au survol ; focus clavier = contour de 3 px.
- **Accessibilité** : une carte cliquable est un seul lien nommé par son titre ; texte à 4,5:1 au moins dans les deux thèmes.

### Sur-titre

- **Usage** : situe la section au-dessus de son titre (rubrique, numéro, lieu), deux à cinq mots, jamais une phrase.
- **Style** : Inter 12 px / 600, capitales par la feuille, interlettrage 0,2 em ; la police mono reste aux chiffres.
- **Teintes** : bronze #7A5A12 sur fond clair ; or sable #D9B567 sur fond sombre.
- **Accessibilité** : 6,4:1 sur blanc, 9:1 sur bleu nuit ; texte saisi en casse normale ; 12 px au moins.

### Autres composants de la page Charte

Compteurs (chiffre et libellé lus d'une traite, toujours qualifiés), note (carte claire sans titre, phrase d'ouverture en
gras), pastilles (non cliquables), libellé et valeur, étapes (flèches décoratives masquées aux lecteurs d'écran), cartes
de navigation (un lien par carte), question repliable (`details` natif, clavier Entrée ou Espace ; vocabulaire des replis :
« Replis de texte : un seul vocabulaire » ci-dessous), tableau (légende, en-têtes, zone défilante focalisable), statut
(`im-status`, cinq états aux couleurs du logo, décision du 1er décembre 2026).

# Journal des décisions (annexe)

## Accueil en six blocs (12 novembre 2026)

Décision du DG : sous le héros, l’accueil FR/EN ne garde que six blocs — vision, activités, impact, leadership,
investisseurs, contact — en bandes papier et encre alternées (`home-2026.css`, bloc « Six blocs », sélecteurs `section#…`).
Les repères, le projet phare, le tableau « Cadre · état publié » et la bande « Dernière publication » ne sont plus sur
l’accueil : la bande est sous le héros du Centre de connaissances (`/savoirs`), qui gagne quatre entrées — gouvernance,
investisseurs, conformité, HSE & durabilité — vers des pages et ancres déjà publiées. L’impact de l’accueil est une liste
(`.hm-impact`), pas des cartes `.hm-card` : le rayon de 16 px du contrat partagé ne s’y applique donc pas.

## En-tête minimaliste (lot 124, 14 novembre 2026)

L’en-tête principal (`#nav`, 267 pages françaises et anglaises) se limite au logo, au slogan « L’énergie du Tchad. Intégrée. », à cinq liens simples (Vision, Activités, Impact, Investisseurs, Contact) et au bouton « Investisseurs » ; la barre d’outils garde les langues et la recherche. Sa définition vit dans la clé `header` de `assets/data/navigation.json` (posée par `lib/main-nav.js`) ; les six menus complets restent dans le même fichier pour le pied de page et le repérage. Gouvernance, Publications, Atlas, FAQ, Carrières et Communiqués passent dans la rangée « Ressources » du pied de page (`lib/navigation-review.js`). L’en-tête arabe suit la même logique depuis le lot 125 (`lib/ar-nav.js`) : cinq liens simples (الرئيسية، الرؤية، الأنشطة، المستثمرون، اتصل بنا), sans lien de recherche dans la barre (il reste dans le pied de page) ; il n’y a pas d’« Impact » en arabe, aucune page d’engagements n’existant dans cette langue. Lot 143 (17 novembre 2026) : le pied de page arabe passe, comme le français, à deux colonnes (`data-et-footer-columns="2"`, `lib/navigation-review.js` ; règle de grille dans `ar-nav.css`) : la colonne qui répétait l’en-tête est retirée, « بحث (FR) » rejoint la colonne d’informations, aucun autre lien n’est supprimé. L’en-tête arabe garde sa forme (81 px, liens en 19 px, bouton plein) : décision du DG de ne pas l’aligner sur le style français ; le slogan n’existant pas en arabe dans les sources, il n’est pas inventé. Lot 144 (17 novembre 2026) : le JSON-LD Organization des pages reprend le slogan de l’en-tête (`lib/structured-slogan.js`, lu dans la clé `header` de `assets/data/navigation.json`) au lieu de « Accès aux Énergies » / « Access to Energy » ; les titres de page ne changent pas.

### Bande d'outils supprimée (lot 127, 14 novembre 2026)

> 13 décembre 2026 (choix du DG) : l'en-tête actuel est conservé. À partir de 1 241 px il porte de nouveau une bande d'outils (`.et-utility-bar`, 37 px : 90 secondes, Rechercher, FR · EN, ع, Présenter un besoin) au-dessus de la barre principale (108 px), soit 146 px. Le contrat `qa/light-chrome-contract.spec.js` est aligné : bande ≤ 40 px, barre ≤ 110 px, en-tête ≤ 150 px, chrome fixe ≤ 220 px. Le paragraphe ci-dessous décrit l'état du 14 novembre.

La bande d'outils au-dessus de l'en-tête (FR · EN, ع, Rechercher, bouton « Investisseurs ») n'existe plus à aucune largeur : avec cinq liens au lieu de six menus, la fusion du lot 102 tient dès 1 241 px (seuil ramené de 1 536 px dans `allege-2026.css` et `nav_a.js`), les liens de langue et le bouton rejoignent la droite de la barre principale, la recherche reste l'icône de la barre. Sous 1 241 px, le tiroir mobile est inchangé. En passant : le « EN » de FR · EN reprend la couleur du lien (il était presque blanc sur fond clair en thème clair).

### Tiroir arabe : bouton « إبداء الاهتمام » (lot 128, 15 novembre 2026)

Le tiroir mobile arabe (sous 768 px, lot 108) reprend le bouton « إبداء الاهتمام » vers `/ar-investisseurs`, comme le tiroir français son bouton « Investisseurs » : une ligne entière sous les langues et le thème (`ar-nav.css`). La règle qui le cachait sous 900 px (`home-inline-ar-premium.css`) ne vaut plus que de 768 à 900 px ; au-dessus de 900 px, le bouton reste dans l'en-tête comme avant. Les trois jeux critiques arabes (`ar-home`, `ar-pole`, `ar-investisseurs`) sont ré-extraits pour ces deux feuilles.


### Repère d'ouverture du menu mobile commun (lot 131)

Demande du DG (16 novembre 2026) : un même repère d'ouverture et de fermeture sur le site principal, l'espace Clients et l'Atlas. Le bouton « Menu + » de `details.et-al-tog` (Atlas, Clients ; `scripts/next/subsites.mjs`, `assets/chrome/subsites.css`) et de `details.sp-mobile-menu` (`lib/strategic.jsx`, `assets/chrome/strategic-premium.css`) prend la forme du bouton `#navTog` du site principal : trois barres de 18 × 2 px dans un carré de 44 × 44 px, qui deviennent une croix à l'ouverture (transition coupée si le visiteur réduit les mouvements). Le nom accessible reste « Menu » (`aria-label`) ; Échap referme le menu. Contrat : `qa/menu-icon-contract.spec.js`.


### Replis mobiles des pages Amont et Contact (lot 132)

Choix du DG (16 novembre 2026, après relecture de la PR #159). Page Amont : sur mobile (≤ 760 px), les cinq cas d'usage et les cinq principes de la méthode se replient sous leur titre dans un `details[data-mobile-fold]` ; sur ordinateur ils restent ouverts, sans bouton, et sans JavaScript tout reste ouvert. Page Contact : « Contact rapide — choisissez votre sujet » devient un `details.ct-fold` replié sur tous les écrans (liens WhatsApp et e-mail conservés), et le bandeau est resserré sur mobile par des variables d'espacement (`--ct-pt`, `--ct-pb`). Mesures sur mobile : formulaire de Contact 3 610 → 2 747 px, page Amont 19 850 → 18 716 px. Source : `lib/visual-priorities.js` ; contrat : `qa/mobile-folds-contract.spec.js`.

### FAQ de la page Clients (lot 135)

La règle héritée `#reperes-clients,#faq-clients{max-width:1012px;margin:0 auto}` de `clients.html` et `clients-en.html` bornait la FAQ à 1012 px, collée à gauche, avec un bloc blanc à droite à 1440 px. `#faq-clients` n'y figure plus : la section prend la largeur de `<main>` et son contenu (`.pp-wrap`) s'aligne sur celui des sections voisines. Le contrat `qa/clients-faq-contract.spec.js` le vérifie à 390 et 1440 px, en FR et en EN, sur `/clients` et sur la copie `/boutique/clients` (il amène la FAQ à l'écran avant de mesurer, car `content-visibility:auto` laisse une section hors écran sans contenu mesurable).

## Navigation épurée : le Centre de connaissances comme index (16 novembre 2026)

Décision du DG : épurer la navigation sans supprimer de contenu. L’en-tête porte six liens simples — Vision, Activités,
Impact, Investisseurs, Contact, Centre de connaissances (clé `header` de `assets/data/navigation.json`). Le pied de page
reprend ces six liens, garde quatre accès par public (clients, fournisseurs, presse, carrières) et la colonne d’information ;
la rangée « Ressources » du lot 124 disparaît.

Rubrique active (17 novembre 2026, revue des menus) : la page d’une entrée porte `aria-current="page"` ;
une page secondaire marque l’entrée de sa rubrique avec `aria-current="true"`. Les deux reçoivent la classe `is-active`, que
`premium-chrome.css` habille du filet d’or de la direction éditoriale (les règles `[aria-current]` du lot 124 ne s’appliquaient pas :
elles sont hors couche `verre` et les règles `!important` de la couche `et-glass` les écrasent). La rubrique se déduit de
`navigation.json` (Entreprise → Vision, Engagements → Impact, Centre de connaissances → Centre, Investisseurs), sans table à tenir
à jour ; les carnets (`journal-…`) et les communiqués individuels relèvent du Centre. Jamais deux entrées marquées à la fois ; Projets,
qui n’a pas d’entrée d’en-tête, ne marque rien.

Le Centre (`/savoirs`, `/savoirs-en`) devient l’index de toutes les pages secondaires : ses sections de cartes restent, et
la section `#savoirs-index` (« Toutes les pages, rubrique par rubrique », composant `.pp-smgrid` du plan du site) liste
chaque pôle avec ses sous-pages, l’atlas, la société et les informations pratiques. Un champ de filtre
(`[data-savoirs-filter]`, script en ligne `savoirs-filter-js`) réduit cartes et entrées à la frappe, sans accent ni
casse ; sans résultat, il renvoie à la recherche du site. Sans JavaScript, le champ reste masqué et tout l’index s’affiche.

## Pages de pôle : le détail se replie (lot 136, 17 novembre 2026)

Décision du DG : alléger les quatre pages d’entrée de pôle (FR et EN) sans rien supprimer. Restent visibles le statut, le
métier, les offres, les enjeux, les projets et le contact. Le détail — offre détaillée, méthode, cas d’usage, chiffres,
capacités, référentiel d’expertise, documents — est regroupé avant le chapitre de contact sous « Le détail, rubrique par
rubrique » et chaque rubrique se replie sous son titre (`details.pp-dfold`, transformation d’export `lib/pole-folds.js`).

Chaque rubrique garde son identifiant : un lien d’ancre (sous-navigation, recherche, lien profond) l’ouvre et s’y place ;
l’impression ouvre tout ; sans JavaScript le repli natif fonctionne. Sur la page Amont, l’offre technique condensée au
lot 131 reste visible, et le repli mobile du lot 132 sur les cas et la méthode est remplacé par ce repli.

Lot 141 (17 novembre 2026) : la même règle s’applique aux quatre pôles de service, FR et EN, soit cinq rubriques repliées chacun :
GreenTech (`cas`, `hseq`, `impact`, `transition`, `patrimoine`), EnerConseils (`cas`, `conseil`, `audits`, `esg` ; « Ingénierie » reste ouverte, lot 142),
EnerTech (`cas`, `socle`, `rd`, `innovations`, `recits`) et TchadiTude (`emplois-jeunesse`, `cas`, `academie`, `rayonnement`,
`partenariats`). Le bloc replié se place avant le chapitre `carnets-…` ou, sur EnerTech qui n’en a pas, avant `offre-tiers`.

## Articles du journal : une scène par article (lot 138, 17 novembre 2026)

Phase C, articles du journal (33 en français, 33 en anglais). Un article est une colonne de lecture sans section pleine largeur :
`lib/immersif-journal.js` coupe la colonne (`div.jbody`) avant un intertitre et la rouvre après son passage, qui se pose dans la carte
de verre (`section.im-scene.im-journal`) sur une illustration de fond déjà publiée, texte clair, liens dorés. Le passage est déjà dans
l'article : aucun texte n'est ajouté ni retiré, les liens et identifiants sont conservés. Une seule scène par article ; le passage est
le dernier intertitre, au plus l'avant-dernier, dont le contenu ne comporte que des paragraphes, listes ou citations (ni chiffre clé,
tableau ni figure) et compte de 40 à 170 mots ; il est identique en français et en anglais. Illustration choisie par article
(table `PHOTOS`), jamais la planche. La page Carnets (index) n'est pas concernée. Contrats : `scripts/test_immersif_journal.mjs`
(66 pages) et `qa/immersif-journal-contract.spec.js` (390 et 1440 px, thèmes clair et sombre).

## Pages longues en blocs : la suite se replie (lot 137, 17 novembre 2026)

Décision du DG, dans la suite du lot 136 : sur Investisseurs et Services parapétroliers (FR et EN), chaque bloc
`.pp-block` garde son titre (colonne de gauche) et son premier paragraphe ; la suite de la colonne de texte se replie sous
« Lire la suite » (`details.pp-bfold`, transformation d’export `lib/block-folds.js`). Un bloc dont la suite fait moins de
soixante mots, ou sans titre, reste ouvert. Aucun texte n’est supprimé : un lien d’ancre vers le bloc ou vers un élément
replié l’ouvre, l’impression ouvre tout, le repli natif fonctionne sans JavaScript. Le style reprend l’accordéon existant de
`.pp-prose details`.

### Extension du repli des blocs (lot 140, 17 novembre 2026)

La règle du lot 137 s’applique aussi à Engagements, Société et Produits raffinés (FR et EN). Le seuil de mots est propre à chaque langue (58 en français, 53 en anglais) pour que les
deux versions d’un même bloc se replient ensemble ; un test le vérifie sur les dix pages. Clients n’est pas concerné
(déjà replié par section au lot 134), ni Réseau de stations, dont douze rubriques sont déjà repliées (`details.rsx-more`).

## Page Distribution : grille réparée (lot 142, 17 novembre 2026)

La section principale de `/aval/distribution` rangeait quatre conteneurs entiers comme quatre cartes d’une grille : tout le
détail tenait dans une colonne de 266 px, haute de près de 10 000 px. `lib/legacy-grids.js` rend à chaque conteneur toute la
largeur et aux listes de cartes leur grille (styles en ligne à l’export, aucun texte modifié). La section passe d’environ
10 100 à 5 100 px à 1440 px ; sur mobile la mise en page reste sur une colonne.

### Récupération assistée, même réparation (lot 143, 17 novembre 2026)

`/amont/eor` (FR et EN) rejoint `lib/legacy-grids.js`. La page ne raccourcit presque pas — ses quatre colonnes de 266 px étaient
remplies en parallèle — mais chaque chapitre se lit maintenant de haut en bas sur toute la largeur. Règles ajoutées : une
carte fait au moins 240 px de large (quatre par ligne à 1440 px), et une carte seule à côté de blocs pleine largeur prend la
ligne entière.

L’Espace Clients et l’Atlas, qui ont leur propre barre de navigation, reçoivent un lien « Centre de connaissances » dans la
colonne d’information de leur pied de page (lot 143) : c’est leur accès à Carrières et aux pages secondaires.

### Chapitres repliés sur Distribution et Récupération assistée (lot 146, 17 novembre 2026)

Une fois en pleine largeur, les chapitres de ces deux pages se replient sous leur titre et leur premier paragraphe
(« Afficher le détail », même composant `details.pp-bfold` que `lib/block-folds.js`). Deux formes sont reconnues : un bloc qui
porte son titre puis son détail, ou un bloc de titre suivi de blocs frères. Le premier chapitre de la section reste ouvert,
comme tout chapitre qui porte un lien d’action. Lien d’ancre, impression et navigation sans JavaScript : comme les autres replis.

### Produits raffinés et Réseau de stations (lot 147, 17 novembre 2026)

`lib/page-folds.js` applique le même repli « Afficher le détail » aux deux dernières pages longues du pôle. Produits raffinés :
les chapitres « GPL & gaz » et « Lubrifiants, bitumes & produits spéciaux » gardent leur titre et leurs repères chiffrés.
Réseau de stations : cinq encadrés de la section principale gardent leur titre et leur introduction ; schémas et tableaux se
replient avec le composant déjà présent sur cette page (`details.rsx-more`). L’en-tête de la section reste ouvert.

### Liens d’action et replis des pages de pôle (correctif de recette, 20 novembre 2026)

La règle des lots 137 et suivants — un lien d’action ne se cache pas dans un repli — s’applique aussi à `lib/pole-folds.js`.
La rangée d’actions qui termine une rubrique (« La boutique », « Composer votre service intégré », « Tous les documents »…)
sort du repli et reste visible sous le titre de sa rubrique (`.pp-dfold-a`). Une rubrique dont les actions sont réparties dans
le texte reste ouverte, à sa place : c’est le cas de « Emplois & jeunesse » sur TchadiTude, qui passe de cinq à quatre replis.

## Replis de texte : un seul vocabulaire (harmonisation du 20 novembre 2026)

Décision du DG. Les replis de texte ajoutés depuis le lot 137 (`details.pp-bfold`, sur seize pages) utilisaient deux libellés
— « Lire la suite » et « Afficher le détail » — et un signe « + » repoussé à droite, à côté du composant `.pp-more`
(« En savoir plus », 70 blocs) qui existait déjà. Tous prennent désormais le libellé et l’apparence de `.pp-more` :

- fermé : « En savoir plus + » (EN « Learn more + »), corps 500 à 0,92 rem, signe doré juste après le libellé ;
- ouvert : « Replier − » (EN « Close − »), comme les rubriques des pages de pôle ;
- sur fond sombre (sections nuit, scènes immersives, encadrés), le signe prend la couleur du texte.

Libellés et style sont définis une seule fois, dans `lib/block-folds.js` (`LABEL`, `CLOSE`, `SUMMARY_STYLE`, `STYLE`), et repris
par `lib/legacy-grids.js` et `lib/page-folds.js`. Les replis dont le libellé nomme leur contenu — rubriques de pôle, FAQ,
atlas, pièces d’un dossier — gardent ce libellé : c’est lui qui dit ce qu’on va ouvrir.

## Défauts visibles sur mobile (audit design du 20 novembre 2026)

Audit mesuré sur le site en ligne (18 pages types, 390 et 1440 px). Quatre défauts corrigés, sans règle ajoutée aux feuilles :
les corrections sont des styles en ligne posés à l’export (`lib/mobile-fixes.js`, `lib/latest-release.js`), hors budget de dette CSS.

- **Slogan du pied de page** : `.brand-tx{max-width:145px}` (mobile) coupait « L’énergie du Tchad. Intégrée. » après « Tchad. »
  hors accueil. Le slogan du pied de page n’a plus de largeur maximale ; celui de l’en-tête n’est pas touché.
- **Image des bandes immersives** (`.vi-band-img`) : une règle `height:auto!important` la ramenait à sa hauteur naturelle sur
  mobile ; la bande, plus haute, montrait une couture au milieu du texte. L’image couvre de nouveau toute la bande.
- **Ligne « Dernier communiqué » de l’accueil** : elle touchait le bord de l’écran sous 1 240 px. Elle reprend la gouttière des
  sections voisines (`max(20px,4vw)`).
- **Lien du bandeau de mesure d’audience** : 18 px de haut ; il passe à 25 px (cible tactile de 24 px au moins).

- **Bouton « retour en haut »** : sur mobile il recouvrait du contenu au-dessus de la barre du bas. Décision du DG : il est masqué
  là où cette barre est affichée (≤ 768 px) et reste disponible au-delà. Son `display` lit la variable `--et-totop`
  (style en ligne), que la feuille posée par `assets/chrome/audience-consent.js` met à `none` sous 769 px — une règle sans
  `!important` ni chaîne de sélecteurs, hors feuilles liées (leurs jeux de CSS critique ne bougent pas).

Contrôle : `qa/mobile-audit-fixes.spec.js`.

## Boutons d’action : un seul gabarit (audit design du 20 novembre 2026)

Le bouton d’action maison est `.pp-btn` : angles vifs, 56 px de haut, Inter 16 px / 600 — or clair sur fond sombre
(`.pp-btn-light`), or ou encre sur fond clair (`.pp-btn-gold`, `.pp-btn-ink`). Inventaire mesuré sur 25 pages : 115 boutons,
19 variantes, dont trois écarts ramenés au gabarit par `lib/button-coherence.js` (styles en ligne à l’export, feuilles liées
intactes) :

- `.mod-button` (« Discuter de cette étude → ») : rayon de 8 px → angles vifs ;
- `#ctSend` (envoi du formulaire de contact) : rayon de 10 px, police système, 48 px, collé au texte → angles vifs, Inter, 56 px,
  16 px d’air au-dessus ;
- `.et-primary` du héros de l’accueil : 54 px → 56 px, comme ses deux voisins.

Seules des propriétés sans état de survol sont posées en ligne ; les couleurs restent aux feuilles. Ne sont pas des boutons
d’action et gardent leur forme : les pastilles (filtres de la boutique, canaux de la page Contact) et les tuiles de liens.
Contrôle : `qa/button-coherence.spec.js`.

## Petits textes : 12 px au moins pour ce qui se lit (audit design du 20 novembre 2026)

Mesure sur 24 pages : 863 textes sous 12 px à 390 px, dont 770 sont des étiquettes en capitales (`.pp-k` et libellés de
cartes, 11,5 px) — un jeton du design system, conservé. Les 93 textes en minuscules se trouvaient presque tous sur deux pages :
Réseau de stations (84) et Nos activités (13), dans des styles écrits dans la page (0,6875 à 0,74 rem).

- `aval/reseau(-en).html` et `nos-activites(-en).html` : toute taille en rem sous 0,75 passe à 0,75 rem (12 px).
- Nos activités : plus aucun texte en minuscules sous 12 px. Réseau de stations : 84 → 21 ; les 21 restants tiennent à des
  feuilles liées (`premium-chrome.css`, `.et-product-specs span` à 0,72 rem…), non modifiées ici pour ne pas ré-extraire les
  jeux de CSS critique.

Contrôles : `scripts/test_small_text.mjs`, `qa/mobile-audit-fixes.spec.js`.

## Panneau « Activités » de l’en-tête (21 novembre 2026, décision du DG)

Question posée : migrer vers un méga-menu comme les majors ? Relevé des en-têtes le 21 novembre (Eni ~400 liens, TotalEnergies
~100 derrière 11 panneaux, BP six entrées à panneau, Shell et Equinor un bouton « Menu ») : réponse non, le site n’a ni le volume
ni les actifs qui justifient un méga-menu. Option retenue par le DG : **un seul panneau, sous « Activités »**.

- Contenu : les quatre métiers de l’accueil (Produire, Transporter, Raffiner & distribuer, Transformer, avec leur segment) et la
  vue d’ensemble. Données : clé `panel` de l’en-tête dans `assets/data/navigation.json` (FR et EN). Site principal seulement :
  le Centre de Connaissances garde son en-tête à sept liens.
- Balisage (`lib/main-nav.js`) : « Activités » reste un lien ; un bouton voisin `button.et-sub-tog` (`aria-expanded`,
  `aria-controls`, nom accessible) ouvre `div.et-sub` ; les deux portent `hidden` jusqu’à ce que `nav_a.js` révèle le bouton —
  sans JavaScript, l’en-tête est celui d’avant. Classes neuves : la logique des méga-menus du lot 80, encore dans `nav_a.js`, ne
  les voit pas. Le métier de la page courante est marqué `aria-current="page"`.
- Comportement (`nav_a.js`) : à partir de 1 241 px, ouverture au survol (pointeur souris seulement, `pointerType`) et au clic, fermeture par Échap (focus rendu au bouton),
  clic ailleurs ou sortie du focus ; le panneau part du bas de la barre, un pont invisible garde le survol. Dans le tiroir mobile :
  accordéon, bouton de 44 px.
- Styles : bloc `#et-sub-css` écrit dans l’en-tête (2 541 octets, aucun `!important`, aucune chaîne `:not(#…)`) ; spécificité
  mesurée au-dessus des deux règles concurrentes (`html #nav.pn .pn-item`, liens `html.et-jlight a:not(#_)…`). Fond crème et
  encre en thème clair, encre et textes clairs en thème sombre ; contrastes mesurés de 5,9:1 à 17:1. Plafonds de CSS dans la page
  relevés d’autant sur les sept pages du site principal du budget.

Contrôles : `scripts/test_main_nav.mjs`, `qa/activities-panel.spec.js` (préfixe « mega-menu — », tourne sur chaque PR),
`qa/mega-menu-contract.spec.js`.

## Menu et pied de page, « version mesurée » (7 décembre 2026, décision du DG)

Question reposée : un « ultra méga-menu » et un pied de page moderne ? Les décisions du 21 novembre (pas de méga-menu) et du
17 novembre (pas de colonne qui répète l'en-tête) sont maintenues ; option retenue : **version mesurée**.

- Panneau « Activités » (≥ 1 241 px, `lib/main-nav.js`) : 900 px, les cinq segments sur une ligne reliés par un filet or, le
  verbe de l'étape en surtitre ; « Projets & jalons » et la vue d'ensemble côte à côte. Mêmes liens, même balisage.
- Les quatre panneaux : coins bas de 18 px, filet, reflet, ombre douce. Fond opaque : essayé à 96 %, le titre du héros se lisait
  à travers (la barre floutée est la racine du flou de ses enfants).
- Pied de page (`lib/navigation-review.js`, `corporate-architecture.css`) : « Un besoin, un projet ? Présenter un besoin » sous la
  devise, à droite, sauf sur les accueils et Contact ; sur ordinateur, le bouton pause et « Préférences de mesure d'audience »
  sur la ligne légale (pied de 1 049 à 844 px à 1 440 px). Aucun `!important` ajouté ; deux forcés morts retirés de
  `premium-chrome.css`.
- Mobile (même jour, lot suivant) : pause et préférences côte à côte, centrées, au-dessus de la barre du bas (≤ 900 px en
  portrait) ; réserve du bas de pied 88 → 110 px ; pied de 1 207 à 1 093 px à 390 px. Valeurs forcées existantes modifiées
  sur place dans `premium-chrome.css`, sans nouvelle déclaration forcée ; pages arabes inchangées (pas de bouton pause).

Contrôles : `qa/verre-maison.spec.js` (panneau en chaîne, pied resserré, pas d'invitation en double), `qa/activities-panel.spec.js`.

## Crème unique (21 novembre 2026)

Les bandes papier des deux accueils (`#vision`, `#impact`, `#investisseurs-accueil`) passent de #F5F0E6 à #FAF8F3, le crème
déjà peint sur les pages intérieures (Société, Amont, Contact mesurées). Une seule valeur change : `--ed-paper` du thème clair
dans `immersif-2026.css` ; le thème sombre garde #101B2E. Les trois jeux de CSS critique qui embarquent cette feuille
(`home-fr`, `home-en`, `gouvernance`) portent la nouvelle empreinte, et les deux accueils la nouvelle valeur. Contrastes
mesurés sur #FAF8F3 : or #76550F 6,43:1, encre #0A1220 17,66:1, gris #3F4A5C 8,44:1 (tous au-dessus de 4,5:1).

## Longueur de page stable (22 novembre 2026)

Le rendu différé (`content-visibility:auto`) est retiré du site. Il réservait aux sections hors écran une hauteur estimée
(680 px en bureau, 760 px sur mobile, ou des hauteurs relevées page par page en octobre) qui ne suivait plus le contenu, replié
ou réécrit depuis. Relevé avant correction, à 1 440 et 390 px, sur les 293 pages exportées hors Centre : 89 pages
annonçaient une longueur fausse de plus de 600 px. La barre de défilement mentait, puis sautait pendant la lecture (Réseau de
stations : 43 620 px annoncés, 20 249 px réels sur mobile). Mesure avec processeur ralenti ×4 sur six pages longues : LCP et
temps de mise en page identiques à l'erreur de mesure près, avec ou sans rendu différé. Aucun gain à garder.

- Retiré : la règle commune de `premium-chrome.css` (bureau), celle de `modern-inner-2026.css` (mobile) et sa dérogation
  Atlas, celle de `modern-ui-2026.css` (identifiants de l'ancien accueil, et `#cta-band`), et les blocs `cv506`, `cv579` et
  `et-projets-rendu` de 36 pages sources.
- Gardé : `html:has(:target) main *{content-visibility:visible!important}` et les règles d'impression, désormais sans effet.
- Jeux de CSS critique : empreintes mises à jour sur les 31 jeux. Aucun n'embarquait les règles retirées.

Contrôle : `qa/page-length-stable.spec.js` (préfixe « mobile navigation — », tourne sur chaque PR).

## QA Engagements (22 novembre 2026)

Pages `/engagements` et `/engagements-en`, script `scripts/align_engagements_qa.py` (rejouable).

- Doctrine : la « continuité du corridor Doba ↔ Kribi » quitte la matérialité financière, remplacée par l'approvisionnement
  fiable du marché national (la stratégie exclut le pipeline d'export).
- Référentiels : TCFD, dissoute en 2023, remplacée par IFRS S2 (ISSB) pour la note climat, ici et sur Rapports ; ajout du
  décret tchadien n° 630/PR/PM/MEERH/2010 (études d'impact) et des Normes de performance de la SFI.
- Tableau des indicateurs : base « 100 % (équipe fondatrice) » confirmée par le DG et gardée ; base « 0 % »
  renouvelables devient « Néant — aucun site ». Sous 640 px, chaque ligne devient une carte étiquetée (`data-label`).
- Nouvelle section 06 « Plan environnemental » au conditionnel : étude d'impact, consultation publique, PGES, suivi et
  publication ; eau, air, sols, biodiversité, urgence, fin de vie.
- Structure : la grille « Parcourir cette page » doublait la barre de navigation et part ; numérotation 01 à 10 ; la section
  « Preuve » passe avant l'appel final.
- Petits textes : sous la règle du site (hors étiquettes en capitales), aucun texte de lecture sous 12 px ; rien changé.

Contrôle : `qa/engagements-qa.spec.js` (préfixes « disclosure controls keep » et « mobile navigation — », sur chaque PR).

## Boutons face aux majors (22 novembre 2026)

Mesure des pages d'accueil d'ExxonMobil, TotalEnergies, bp, Eni, Chevron et Shell : chacun une seule géométrie de bouton, une
hauteur, au plus trois niveaux, des libellés de 2 à 5 mots. Relevé EnerTchad avant correction (293 pages, 1 440 et 390 px,
hors Boutique et Atlas en sous-sites) : 48 styles de boutons d'action, arrondis 0, 8, 10 px, pilule ; hauteurs 40 à 56 px ;
deux ors (#E3BC62, #D9B567), deux encres (#0A1A2F, #172638), un bleu, un or #C9A227 ; flèches sans règle.

Règle : angles vifs, 56 px, Inter 16 px / 600 ; or plein #E3BC62 (action principale ; #D4A64A depuis le 21 décembre 2026), encre pleine #0A1A2F (secondaire),
texte (lien). Flèche seulement vers l'extérieur (↗) ou pour un téléchargement (↓). Libellés : « Nous contacter » /
« Contact us », « Discuter de ce projet » / « Discuss this project ».

- `lib/button-coherence.js` (styles en ligne et libellés posés à l'export) : `.pp-btn-gold`, héros de l'accueil, `.isv-cta`,
  `.btn` (Atlas, Carnets, Outils), `.fl-cta` (Réseau), envois des formulaires Contact et Achats (or principal), accusé de
  réception arabe, pilules E-mail / WhatsApp de Contact portées à 44 px.
- `premium-chrome.css` : `.mod-button`, `.mod-preview`, boutons des filtres de Publications à angles vifs et 56 px ;
  empreinte mise à jour dans les 31 jeux critiques, règle mise à jour dans le jeu `pole`.
- `scripts/next/clients.mjs` : bouton principal de l'espace Clients, sans flèche ↗ (ancre interne).
- Laissé tel quel : le configurateur de service intégré (outil à part), les pilules de contact (canaux, pas actions).

Contrôles : `qa/button-coherence.spec.js` (géométrie, couleurs, flèches et libellés sur 12 pages, pilules), et
`scripts/test_button_coherence.mjs`.

## Réseau de stations et Communautés (22 novembre 2026)

- Réseau de stations (FR, EN) : 11 arrondis différents dans le contenu (13 à 22 px) contre 1 ou 2 (18 px) sur les autres pages
  de pôle. `scripts/align_reseau_cards.py` (script ponctuel, retiré le 31 décembre 2026) a ramené à 18 px les arrondis de 12 à 22 px des styles en ligne et des blocs `<style>`
  de la page (hors carte du réseau, navigation, bande image) ; le bloc `#reseau-cartes-18` couvre les grandes cartes stylées par
  les feuilles partagées (`.card-m`, `.divc`, `.flagship`, `.ngs-stage`, tableau). Les éléments imbriqués gardent 14 px, les
  pastilles et cercles ne changent pas. Après : 18 px sur 129 éléments, plus 14 px imbriqués.
- Communautés (FR, EN) : la grille « Parcourir cette page » répétait 5 des 6 entrées de la barre ; elle part, la barre gagne
  « Enjeux » (`scripts/align_communautes_nav.py`).

Contrôle : `qa/reseau-communautes.spec.js`.

## Trois polices maison (22 novembre 2026)

Inter (texte, étiquettes), Instrument Serif (titres), JetBrains Mono (données). Relevé avant correction sur 278 pages :
l'ancienne police d'affichage (`Space Grotesk`, fichiers NationalPark) sur 81 pages (854 éléments : Carnets, planches des
articles du journal, carte de l'Atlas) et téléchargée sur toutes les pages (1 à 3 fichiers, 11 à 16 Ko chacun) ; la signature
des accueils en Georgia (une règle `!important` partagée écrasait `var(--ed-serif)`) ; le bouton des préférences d'audience en
police système.

- `--fd` (police d'affichage historique) vaut Inter dans `bundle_head_b2.css`, `autonomes-racine.css`, `fond647.css`,
  `s_9c80e27170.css`, comme déjà dans `pole-premium.css` ; empreintes et valeur mises à jour dans 28 jeux critiques.
- `lib/mobile-fixes.js` : signature des accueils en `var(--ed-serif)` (style en ligne).
- `audience-consent.js` : bandeau et bouton des préférences en Inter, bouton à angles vifs.
- Reste : des étiquettes en `ui-monospace` (police à chasse fixe du système) au lieu de JetBrains Mono sur 88 pages.

Contrôles : `qa/typography-house.spec.js`, `scripts/test_mobile_fixes.mjs`.

## Refonte de l'accueil « société pétrolière intégrée » (23 novembre 2026)

Maquette validée par le DG (canevas « EnerTchad — refonte de l'accueil »), logo et en-tête inchangés. Accueils FR et EN ;
l'accueil arabe garde ses six blocs jusqu'à son lot.

- Ordre : héros pleine largeur sur l'illustration de la raffinerie → vision et quatre chiffres clés → quatre métiers en grandes
  cartes illustrées, numérotées 01 à 04 (première implantation retenue : Rig-Rig) → Actualités (trois derniers communiqués,
  écrits au build depuis la liste officielle par `withLatestNews`, `lib/latest-release.js`) → Impact et engagements (bande
  illustrée ; Environnement remplace Formation) → Leadership (monogrammes, aucun portrait publié) → Investisseurs et Carrières
  côte à côte → Contact.
- Source : `scripts/apply_home_refonte.py` (script ponctuel retiré le 31 décembre 2026, consultable dans l'historique git ; l'accueil est désormais construit par `lib/home-signature.js`). Styles : fin de `immersif-2026.css` ; les couleurs passent par les
  variables lues par la couche et-glass, les surcharges `!important` sont écrites dans `@layer et-verre`. Cartes opaques
  (contrat `glass-chrome`).
- CSS critique des deux accueils ré-extrait (`scripts/critical/extract.py`) ; premier écran identique avec ou sans feuilles liées.
- Légende corrigée : « Illustrations dessinées », et non plus « Photographies d'illustration ».

Contrôles : `scripts/test_home_major_review.py` (structure en sept sections), `qa/glass-chrome-contract.spec.js`.

## Pages des segments — langage du nouvel accueil (23 novembre 2026)

Décision du DG : « Continue sur les pages des segments », illustrations « Dessins au trait ».

- Pages : Amont, Transport (intermédiaire), Raffinage et distribution (aval), EnerChimie — en français et en anglais (8 pages).
- Les images générées sortent des segments : le héros reprend l'illustration au trait `/assets/img/p/` (entrées retirées de
  `POLES`, `lib/image-collection.js`). Elles restent sur EnerConseils, GreenTech et Clients.
- Scène « conviction » : bande éditoriale encre (classe `et-ed`, `lib/immersif-poles.js`) — illustration à droite sous un voile,
  surtitre en JetBrains Mono, manifeste en Instrument Serif, plus de carte en verre.
- Styles écrits en ligne seulement sur ces 8 pages (bloc `et-immersif-poles`) : `pole-premium.css`, chargée par 265 pages,
  n'est pas modifiée, pour ne pas augmenter le budget de surcharges des autres pages.
- Correctif du même jour : aucun `!important` dans ce bloc. Couleurs de fond et de texte par les variables lues par la couche
  et-glass (`--et-glass-solid`, `--et-glass-ink`) et par les règles existantes de la scène, sélecteur élargi ; surtitre (`h2`) et
  intertitre (`h3`) dans un `span` en bloc (`.pp-kt`, `.pp-ht`), que les tailles imposées aux titres n'atteignent pas.

Contrôles : `qa/image-collection.spec.js` (héros dessiné sur les 8 pages), `qa/glass-chrome-contract.spec.js` (pas de verre de
contenu sur l'accueil ni sur les segments), `qa/immersif-poles-contract.spec.js` (bande éditoriale sur les segments),
`qa/css-debt-budget.spec.js` (/amont/ : +1 031 octets écrits dans la page, 0 !important).

## Verre maison de l'accueil (QA verre, 1er décembre 2026)

Demande du DG : « faire un QA de la structure transparente sur les deux thèmes pour un rendu ultra premium », puis « applique ».
Mesure (site en ligne, 12 pages × 2 thèmes × 1 440 / 390 px) : lisibilité réelle du texte sur le fond rendu (verre, photo, dégradé),
aucun texte sous WCAG AA ; sur l'accueil, quatre recettes de flou en thème clair, six rayons, cartes Leadership à 0, liens sur la
photo de la Vision de forme différente selon le thème.

- Deux recettes de flou seulement : barre de navigation `blur(12px) saturate(1.2)` (10 px sous 760 px, verre-2026.css) ;
  surfaces de contenu `blur(10px) saturate(1.3)` (home-2026.css, pseudo-éléments compris). Valeurs du lot « verre architectural »
  du 8 décembre 2026 (avant : 16 px et 20 px).
- Deux rayons : cartes 18 px (chiffres, Impact, segments, équipes, Leadership `.mod-card`), panneaux 28 px (titres en verre,
  carte du Tchad, cartes de segment). Les boutons restent à 0 (règle maison).
- Thème clair, Vision : verre blanc à 88 % (au lieu de 78 %, effet gris sur la photo de nuit), filet et reflet.
- Liens posés sur la photo de la Vision : même boîte de verre dans les deux thèmes (sombre à 62 % en thème sombre).
- Choix retenu sans réponse du DG : l'accueil reste une vitrine sombre dans les deux thèmes (pas de bandes claires ajoutées).

Contrôle : `qa/verre-maison.spec.js` (recettes, rayons, cartes Leadership, liens sur photo, deux thèmes).

## Verre architectural (8 décembre 2026)

Demande du DG : passer du verre léger à un verre dépoli dense, plus institutionnel, puis « Applique ».
Mesure avant travaux (site en ligne, 15 pages, deux thèmes, 1 280 et 390 px) : cartes posées sur photo (`.im-glass`) et cellules
de chiffres (`.vi-band .pp-cell`, `.pp-box`) à 58 % d'opacité et 20 px de flou, bande de chiffres (`.pp-figs`) à 72 %.

- Verre de contenu sur photo : teinte 88 %, flou 10 px, filet 1 px conservé ; sous 760 px, aucun flou et teinte 96 %.
- Navigation, sous-navigation : teinte 95 % depuis le 12 décembre 2026 (contrat glass-chrome) ; bandeau de consentement : 80 % ; flou 12 px (10 px sous 760 px).
- Fond (12 décembre 2026) : motif Tchad (#uni544, assets/chrome/da_glass.js) — contour du Tchad (Natural Earth, domaine public), isolignes décoratives, corridor Douala–N'Djamena, oléoduc Doba–Kribi, bassins de Doba, Bongor et du Lac Tchad et champs repris de la carte de l'Atlas (atlas/carte.html) ; tracés stylisés, non cartographiques ; pas de réseaux futurs (aucune source publique). Encadré .et-readiness en marine dense en thème sombre.
- Lecture longue (Carnets, formulaires, tableaux, mentions) : surfaces pleines, sans flou (déjà le cas).
- Surfaces de contenu sans photo (`--vc-verre` : cellules, encadrés, citations, tableaux, glossaire, atlas) : voile 50 % → 92 %
  dans les deux thèmes (lot suivant, « Next » du même jour). Contraste mesuré avant : 5,9:1 à 6,8:1 en thème clair.
- Pas de classe `.et-glass-card` ajoutée : les réglages portent sur les éléments existants.

Contrôles : `qa/glass-chrome-contract.spec.js`, `qa/verre-maison.spec.js`.

## Cohérence des sous-pages (13 décembre 2026)

Audit des 117 sous-pages en ligne (en-tête, fil d'Ariane, pied de page, paires FR/EN, métadonnées) : structure homogène. Corrigé :

- **Recherche Ctrl+K** : ses règles vivaient dans `palette-recherche.css` et `c_c79b7a1d9fec.css`, absentes de 125 pages sur 309 (communiqués, Investisseurs, sous-pages Amont/Aval anglaises…) où la fenêtre s'affichait sans mise en forme. Elles sont recopiées dans `nav_a.css`, chargé par toute page qui a la recherche.
- **Onglets des sous-pages** (`nav.pp-sub`) : les onglets ne rétrécissent plus. Sous 1241 px la barre défile ; au-delà, elle passe à la ligne (lignes serrées par une marge basse de -30 px qui annule l'écart prioritaire de `pole-premium.css`).
- **Barre du bas mobile** : l'Atlas et l'Espace clients la gardent (`scripts/next/subsites.mjs`) ; le Calculateur et le Configurateur la reçoivent au build (`lib/mobile-bar.js`, feuille autonome `nezbar-autonome.css`, hors jeux critiques). Les pages arabes ont leur barre `#arBar`.
- **`/communique/`** : redirigé vers `/communiques` (`redirects.json`), au lieu d'une erreur 403.

## 14 décembre 2026 — thème clair : blanc institutionnel

Décision du Directeur Général : le thème clair est blanc. Le papier crème (#FAF8F3, #F6F4EE et leurs variantes en transparence) devient #FFFFFF partout : fond de page (`--vc-fond`, `--vc-haut`, `--vc-bas`), verre de la barre et des menus (`--et-verre`, `--et-glass-*`), `--et-paper`, bandes de l'accueil. Les mentions antérieures du crème dans ce document décrivent l'état d'avant cette date. Contrastes : le blanc est plus clair que le crème, tous les rapports mesurés sur #FAF8F3 montent. Thème sombre inchangé.

## 15 décembre 2026 — règle d'arrivée sur ancre retirée

`html:has(:target) main *{content-visibility:visible!important}` (lot 119) est retirée de `premium-chrome.css`. Sans rendu différé sur le site depuis le 22 novembre, elle n'avait plus d'effet ; accrochée à la racine, elle obligeait le navigateur à recalculer le style de toute la page à chaque changement. Mesure sur la page Réseau (2 600 éléments, processeur ralenti ×4, construction locale) : 14 à 15 recalculs de toute la page au chargement avec la règle, 6 sans. Ne pas réintroduire de `:has()` accroché à `html` ou `body` avec un sélecteur descendant large.


## Palette du contrat (20 décembre 2026, audit du design system)

Dix-neuf tokens `--et-c-*`, définis dans `design-system.css`, nomment les vingt couleurs les plus employées en dur
(48 % des 2 059 emplois mesurés dans les feuilles). Une feuille les appelle par `var(--et-c-nom,#valeur)` : la valeur de
secours est identique au token, donc rien ne change à l'écran, même sur une page sans le contrat. Premier lot :
`bundle_core_a1.css` (223 emplois) et les 29 jeux de CSS critique qui en reprennent des règles (empreinte relevée).
Les définitions de propriétés personnalisées, les `url()` et les chaînes ne sont pas touchées
(`tools/palette_tokens.py` hors dépôt). Vérifié : 0 différence de style calculé sur 35 066 éléments (12 pages,
clair et sombre, 1280 et 390 px), contrôle négatif propre.

| Token | Valeur | Remplace |
| --- | --- | --- |
| `--et-c-blanc` | #fff | #fff, #ffffff |
| `--et-c-noir` | #000 | #000, #000000 |
| `--et-c-encre` | #0b1422 | #0b1422 |
| `--et-c-encre-nuit` | #0a1a2f | #0a1a2f |
| `--et-c-encre-profonde` | #10161f | #10161f |
| `--et-c-ardoise` | #2a3648 | #2a3648 |
| `--et-c-gris-bleu` | #4a5668 | #4a5668 |
| `--et-c-or` | #e8c36a | #e8c36a |
| `--et-c-or-clair` | #f0ce82 | #f0ce82 |
| `--et-c-or-sable` | #d9b567 | #d9b567 |
| `--et-c-or-pale` | #ead9a8 | #ead9a8 |
| `--et-c-or-fonce` | #6b500f | #6b500f |
| `--et-c-bronze` | #7a5a12 | #7a5a12 |
| `--et-c-bronze-fonce` | #4c380b | #4c380b |
| `--et-c-bleu` | #155fa8 | #155fa8 |
| `--et-c-bleu-clair` | #5aa7f0 | #5aa7f0 |
| `--et-c-brume` | #f5f7fa | #f5f7fa |
| `--et-c-ciel` | #eaf0f8 | #eaf0f8 |
| `--et-c-creme` | #faf7f1 | #faf7f1 |

- **21 décembre 2026** : même conversion pour `accueil-chrome.css` (accueils FR et EN, 99 emplois) et `bundle_head_b2.css` (237 pages, 29 emplois, avec ses 27 copies de CSS critique et leur empreinte). Les couleurs déjà écrites en `var(--…,#hex)` ne sont pas reconverties ; `@property` n'est pas touché. Rendu identique au pixel sur les accueils FR/EN, Groupe et Contact (clair/sombre, 1440/390).
- **21 décembre 2026, suite** : `verre-2026.css` (en tête de toutes les pages, 51 emplois), `plight_extrait.css` (Nos activités FR/EN et deux outils, 30, avec sa copie de CSS critique), `hub-nav-lisible-a.css` et `-b.css` (pages de segments, 34 chacune). Styles calculés identiques sur 47 000 éléments (toutes propriétés de couleur, ::before et ::after compris, 10 pages, clair/sombre, 1440/1241/390).
- **21 décembre 2026, fin de la palette** : les 26 dernières feuilles (136 emplois : home-2026, immersif-2026, premium-chrome, pole-premium, nav_a…) et leurs copies dans les 33 jeux de CSS critique. Plus aucune couleur de la palette n'est écrite en dur hors `var()` dans `assets/chrome/`. Styles calculés identiques (toutes propriétés de couleur) sur 80 000 éléments, 18 pages.

## Décisions de palette (27 décembre 2026, choix du DG sur aperçus avant / après)

Recensement des couleurs rendues (324 URL, 1 440 px) : en thème sombre, 53 % de la surface des fonds était vert pétrole
(fond de page, cartes de verre) sous un en-tête et des bandeaux bleu nuit ; en thème clair, 37 % des caractères étaient dans
22 gris bleutés hors palette ; 0,9 % étaient des liens bleus du Journal. Trois choix du DG :

- **A — une seule teinte sombre, le bleu nuit** (« Bleu nuit ») : les sept teintes vert pétrole (#081918, #0B1C1B, #0B1D1B,
  #102A2A, #103030, #1D5A5A, #061412) deviennent leurs équivalents bleu nuit à luminosité égale (teinte 214°), dans les
  deux thèmes : fond `--vc-*`, cartes de verre, bandes `--vc-bande`, texte des boutons or (`lib/button-coherence.js`,
  #101C2B) ; rattachées à un jeton quand il est à ΔE ≤ 2. Le sarcelle des boutons d'Achats et les verts de statut restent.
- **B — gris du texte rattachés** (« Rattacher ») : 22 gris bleutés à ΔE 2 à 6 d'un jeton prennent ce jeton (ardoise,
  gris-bleu, nuit-claire, encre-ardoise…).
- **C — derniers liens bleus à l'encre** (« Encre du texte ») : les liens « Dans le même segment » du Journal
  (`nav.seg-topics`, 82 pages) rejoignent la règle des liens de la couche `et-liens` ; ils étaient bleus en thème clair et
  or sable en thème sombre.

Contrôle : styles calculés de tous les éléments, main contre le lot, 324 URL, deux thèmes : tout écart relève de A, B ou C.
Contraste des textes sur fond uni : aucun passage sous le seuil ; axe : 0 échec AA. Pire contraste du fond sombre
(`test_verre_clair_contrast.py`) : 5,20:1 (5,00:1 avant).

## Doublons de teintes (27 décembre 2026, lot suivant l'audit des couleurs)

Les couleurs écrites en dur à ΔE2000 ≤ 2 d'un jeton (sous le seuil de perception, 2,3) sont rattachées à ce jeton, dans
les feuilles de `assets/chrome/` (451 emplois, 48 feuilles) et dans les 33 jeux de CSS critique (1 958 emplois, empreintes
recalées) ; la forme est celle de la palette, `var(--et-c-…,#VALEUR)`. Quatre familles hors palette, les plus employées,
prennent un jeton (dans `premium-chrome.css`, bloc des jetons) :

| Jeton | Valeur | Rôle | Emplois rattachés |
| --- | --- | --- | --- |
| `--et-c-gris-clair` | #A9B4C4 | texte atténué en thème sombre | 35 |
| `--et-c-encre-ardoise` | #1A2330 | encre des en-têtes de page | 37 |
| `--et-c-nuit-claire` | #142033 | panneaux sombres | 40 |
| `--et-c-perle` | #CBD5E3 | texte secondaire sur fond sombre | 26 |

Contrôle : styles calculés de tous les éléments comparés entre main et le lot sur les 324 URL, thèmes clair et sombre
(1 440 px), animations figées dès le chargement : seules des couleurs changent, ΔE2000 ≤ 2,0 ; aucune autre propriété,
mise en page identique. axe : contrastes inchangés. Hors champ : les définitions `--et-ui-*` du contrat
(`design-system.css`, plafond d'octets), la configuration du configurateur, les couleurs avec transparence (rgba, #rrggbbaa)
et les teintes sans jeton à ΔE ≤ 2 (bleus des liens, vert pétrole du fond sombre, ors foncés) : environ 500 emplois, qui
demandent une décision de palette plutôt qu'un rattachement.

## Audit des couleurs (26 décembre 2026, choix du DG « Contrastes » et « En-tête sombre bleu nuit »)

Mesure : 324 URL du plan du site, thème clair et sombre à 1 440 px, thème clair à 390 px. axe (color-contrast) : 0 échec AA,
mais 43 000 à 53 000 éléments par configuration qu'il ne sait pas évaluer (verre, dégradés, photos). Mesure au pixel : texte
rendu transparent, fond capturé écran par écran avec l'en-tête en place, contraste calculé par pixel (médiane), élément retenu
seulement s'il est au premier plan (elementFromPoint) ; chaque cas vérifié à l'œil. Avant : 12 défauts réels (texte blanc sur
le bouton or du bandeau d'appel en thème sombre, 73 pages, 1,8:1 ; configurateur, 1,7:1 ; lien vers Cibles 2030 sombre sur
sombre, 1,3:1 ; étiquettes de la carte des intrants, 1,05:1 ; séparateur du fil d'Ariane de l'Atlas, 1,4:1 ; lien de la
bannière des cookies, 4,2:1 ; « haut de page » du pied arabe, 2,2:1 ; légendes de carte, 1,5 et 2,1:1 ; chapeau du
calculateur baril, 2,4:1 ; numéros du sommaire, 3,7:1 ; flèches du bouton vert des Achats, 2,5:1 ; séparateurs, 2,1 à 3,6:1).
Après : plus aucun texte sous le seuil, hormis les boutons désactivés (« Envoi indisponible », zoom de carte), exemptés par
WCAG 1.4.3.

- Correctifs dans la couche `et-liens` (`assets/chrome/logo-colors.css`, bloc daté), première couche de chaque page ; le bouton
  or plein (`.cb-btn.cb-p`) sort de la règle qui fait prendre aux liens l'encre du texte voisin. Configurateur (application
  compilée à part, sans cette couche) : `scripts/configurator-visual.css` et sa copie dans la page.
- Deux sélecteurs évitent des mots que testent les générateurs (`data-esg-backlink` dans `lib/sustainability-dashboard.js`,
  `hm-latest` dans `scripts/next/critical.mjs`) : la feuille étant posée dans la page, ces mots y feraient croire le bloc déjà
  écrit. Contrôle : export comparé à main, pages identiques hors feuilles injectées.
- En-tête du thème sombre : barre, boutons et replis opaques passent du vert pétrole #102A2A au bleu nuit #0A1A2F
  (`--et-verre`, `--et-verre-tete`, `--et-premium-control` dans `verre-2026.css`), comme les bandeaux et le méga-menu.
  `--et-verre-plein` (cartes de l'accueil), le fond `--vc-*` et le pied restent dans leur teinte.
- Relevé sans correction dans ce lot : 294 couleurs distinctes encore écrites en dur hors palette, dont 36 groupes de
  quasi-doublons (ΔE < 4 : 27 bleus nuit, 22 crèmes, 17 gris clairs…) ; trois verts d'interface en plus du vert du logo.

## Une teinte de bandeau, des angles droits (20 décembre 2026, QA du design, choix du DG sur aperçus)

- **Bandeaux de tête** : une seule teinte sombre, le bleu nuit de l'accueil `--et-c-encre-nuit` (#0a1a2f). Avant : vert pétrole
  #102a2a sur les pages institutionnelles et l'Atlas, presque noir #07111f sur les pages de segments. Modifié :
  `verre-2026.css` (`.atlas-hero`, `.pp-hero.pp-hero-s`), `pole-premium.css` et `scripts/pole-premium.src.css` (`.pp-hero`,
  son voile `::before` teinté en bleu nuit à la même opacité, `.pp-hero-plain`, bandeau mobile `header[data-et-bg-layout]`),
  avec les copies des 29 jeux de CSS critique et leur empreinte. Les photos et leur cadrage ne changent pas.
  Non modifiés : le bandeau de l'accueil en thème sombre (`--hm-band`, presque noir, propre à l'accueil) et l'accueil arabe (#101a2c).
- **Boutons de l'en-tête** : angles droits de 2 px, comme les actions du contrat (arêtes vives) : langues, thème, recherche,
  menu mobile, « Présenter un besoin », raccourcis Investisseurs / Presse / Espace clients, onglets des sous-sites Atlas et
  Espace clients. Les capsules de 999 px de `verre-2026.css` sont retirées.

## Bouton unifié (21 décembre 2026, choix du DG)

Inventaire mesuré avant correction (26 pages, 1 440 px, thèmes clair et sombre) : 555 boutons, 95 signatures visuelles,
dont la plupart sont des pastilles de filtre et des tuiles de liens, qui restent hors du composant. Quatre écarts corrigés :

- **Un seul or** : #D4A64A, le jeton « action » du contrat (`--et-ui-action`), texte #102A2A (contraste 6,7:1). Les boutons
  posés à l'export par `lib/button-coherence.js` (héros de l'accueil, `.pp-btn-gold`, envois des formulaires Contact et
  Achats, `.fl-cta` du Réseau) passent de #E3BC62 à #D4A64A, comme les boutons des bandeaux.
- **Pied de page** : « Présenter un besoin » passe de la pilule (999 px) au contour à angles vifs (`corporate-architecture.css`).
- **Accueil** : les liens d'action en bas de section passent de 48 px / 16 px à la taille moyenne, 44 px / 14 px
  (`home-2026.css`, couche `et-verre.et-home-scale`) ; les boutons du héros gardent la grande taille.
- **Cartes** : les commandes de zoom (+, −, Vue d'ensemble) passent de 8 px d'arrondi aux angles vifs (`map-system.css`).

Référentiel : grand (56 px, 16 px) pour l'action de section, moyen (44 px, 14 px) pour le pied de page, les carnets et les
cartes, compact (32 px, 13 px, rayon 2 px) dans l'en-tête seulement. Variantes : primaire or, encre (fond clair seulement),
contour. Après correction, sur les mêmes 26 pages : 92 signatures, aucun bouton en #E3BC62, aucun bouton arrondi hors pastilles et tuiles. Empreinte de
`home-2026.css` mise à jour dans les jeux critiques `home-fr` et `home-en`.

## Fichiers morts retirés (21 décembre 2026)

`assets/chrome/tokens.css` (second jeu de tokens abandonné) et `assets/chrome/qa-premium-20261003.css` ne sont chargés par
aucune page : aucune référence dans le HTML, les scripts ni le build (seulement un commentaire de `home-2026.css` et le test
`test_home_major_review.py`, qui vérifie justement que l'accueil ne les charge plus). Ils sont supprimés ; le rendu ne change pas.
Les jetons de couleur vivent dans `design-system.css` (`--et-ui-*`) et la palette `--et-c-*`.

## Carte et sur-titre unifiés (21 décembre 2026, choix du DG)

Inventaire mesuré avant correction (26 pages, 1 440 px, thème clair) : 402 cartes en 25 signatures, 343 sur-titres en
17 signatures. Les classes (81 de carte, 69 de sur-titre) ne sont pas renommées : les règles s'appliquent par dessus, dans
`verre-2026.css` (couche `et-verre`, mise en ligne en tête de chaque page).

- **Sur-titre** : Inter 12 px / 600, capitales, interlettrage 0,2 em. Bronze #7A5A12 (`--et-c-bronze`, 6,4:1 sur blanc)
  sur fond clair ; or sable #D9B567 (`--et-c-or-sable`, 9:1 sur bleu nuit) sur fond sombre (héros, bandeaux bleu nuit,
  scènes, verres sombres, thème sombre). Classes couvertes : `.pp-k`, `.hm-eyebrow`, `.pv-category`, `.jn-kick`,
  `.atlas-kicker`, `.hm-seg-k`, `.mod-eyebrow`, `.seg-topics-k`, `.et-map-kicker` (réglé dans `map-system.css`, sa propre
  sous-couche), `.ec-kicker`, `.hz .hk` (Cibles 2030) et le sur-titre en `span` des cellules `.pp-cell`. Les deux sur-titres
  en JetBrains Mono de l'accueil passent en Inter ; la police mono reste aux chiffres et aux données.
- **Carte claire** : le verre du site (`--vc-verre`, `--vc-filet`, `--vc-reflet`, `--vc-ombre`, qui suivent le thème),
  rayon 18 px, retrait 24 px. Alignées : `.pp-cell` (22 → 24 px), `.ec-offer` (26 → 24 px), `.mod-card` (fond blanc
  plein → verre), cartes de l'accueil arabe (blanc 96 % sans ombre → verre), liste « Le Tchad » de l'accueil (`.tc-list`,
  numéro à 24 px du bord), cartes de la maquette en thème sombre.
- **Carte sombre** (bandeaux bleu nuit) : filet blanc 1 px à 16 %, sans ombre, retrait 24 px. Alignées : cellules des verres
  sombres (`.im-glass .pp-cell`, filet de 2 px à 28 % avec ombre), standards de Gouvernance (`.vi-band .pp-cell`, filet or
  de 2 px), cartes Impact (`.hm-impact>li`) et segments (`.hm-seg-body`) de l'accueil.
- **Carte accent** (Cibles 2030 : horizons `.hz>.h`, jalons `.cops-list>li`) : carte claire, filet gauche de 3 px gardé.
- **Hors composant** : les panneaux (contact et impact de l'accueil, manifeste des pôles) ; les cadres de catégorie de la
  Boutique gardent leur couleur, seul leur retrait passe à 24 px.

Après correction, sur 28 pages et deux thèmes : sur-titres en 2 teintes (bronze, or sable) et un seul gabarit ; cartes en
3 gabarits (claire, sombre, accent) plus les cadres de la Boutique et les panneaux. Comparaison des styles calculés avant /
après sur 16 pages et deux thèmes : aucun changement hors des cartes et des sur-titres (contrôle négatif : le bouton
« Partager » change d'état d'un chargement à l'autre).

## Points de rupture regroupés (21 décembre 2026, choix du DG : « regroupement doux »)

Mesure des feuilles partagées (`assets/chrome`) : 456 requêtes `@media`, 46 bornes distinctes (une borne = `max-width: X`
ou `min-width: X+1`). Passer à quatre bornes (560, 760, 900, 1240) aurait déplacé 220 requêtes, dont 185 de plus de
24 px, et changé la mise en page sur tablette et petit portable ; le DG a choisi le regroupement doux : chaque borne
rejoint la borne voisine la plus employée à 24 px au plus.

| Avant | Après |
|---|---|
| 359, 374 | 360 |
| 400 | 390 |
| 460, 470 (min 471) | 480 |
| 519 | 520 |
| 700 (min 700) | 680 |
| 767, 768 (min 768, 769) ; min 760 | 760 (min 761) |
| 840 ; min 820 | 820 (min 821) |
| 880 | 860 |
| 899, 920 (min 921) | 900 (min 901) |
| 980 | 1000 |
| 1040 | 1024 |
| 1079, 1080 (min 1080, 1100) | 1100 (min 1101) |
| 1200 | 1180 |
| 1319 | 1339 |
| 1379 | 1399 |
| 1450 | 1460 |

Résultat : 24 bornes au lieu de 46 (360, 390, 420, 480, 520, 560, 600, 640, 680, 720, 760, 820, 860, 900, 1000, 1024,
1100, 1180, 1240, 1339, 1399, 1420, 1460, 1500), 84 requêtes déplacées dans les feuilles et 438 dans les copies de CSS
critique (27 empreintes mises à jour dans les 33 jeux). Hors périmètre : le CSS écrit dans les pages, les pages figées
(communiqués, carnets) et le CSS produit par les scripts (`lib/`), qui garde par exemple 767, 840 et 1200.

Contrôle : styles calculés identiques avant / après à 1 440 et 390 px sur 8 pages, deux thèmes (un écart de couleur sur
la liste repliée « Le Tchad » à 390 px apparaît aussi d'un chargement à l'autre, sans changement) ; aux largeurs des bandes
déplacées (365, 395, 470, 690, 764, 830, 870, 910, 990, 1 030, 1 090, 1 190, 1 330, 1 390, 1 455 px), aucun débordement
horizontal nouveau sur 15 pages.

## CSS écrit dans les pages : pilote d'extraction mesuré, non retenu (21 décembre 2026, choix du DG)

Mesure sur 360 pages construites : 207 Ko de CSS écrit dans chaque page (médiane), dont 101 Ko de CSS critique posé
exprès pour le premier affichage (jeux de `scripts/critical`). Le reste pourrait sortir en feuilles partagées : 10 à
16 Ko compressés de HTML en moins par page vue (Atlas 6 Ko, verre 4 Ko, blocs « fusion » 3 Ko, blocs de l'en-tête 3 Ko),
contre une à quatre requêtes de plus à la première visite.

Pilote (non fusionné) : bloc `atlas-space-style` (35 Ko, identique sur les 16 pages sources de l'Atlas) et blocs de
l'en-tête (`et-main-nav`, `et-sub-css`, `corporate-architecture-css`) remplacés par des feuilles partagées, bloquantes à
la même place, hors des jeux critiques. Rendu identique à main (1 440 et 390 px, deux thèmes). Vitesse mesurée sur un
serveur aux en-têtes de production (gzip, cache d'un an des feuilles versionnées), mobile 390 px, 150 ms d'aller-retour,
1,6 Mb/s, processeur ralenti ×4, médiane de 9 à 15 chargements :

| Page | Première visite, LCP | Visite suivante, LCP |
|---|---|---|
| Le Groupe | 964 → 1 068 ms | 596 → 592 ms |
| Accueil | — | 364 → 416 ms |
| Atlas, cadre sectoriel | 608 → 800 ms | 376 → 412 ms |

Le premier affichage (FCP) arrive 100 à 290 ms plus tôt sur Le Groupe et l'accueil, mais le contenu principal (LCP) non ;
sur l'Atlas tout est plus lent (un aller-retour de plus avant l'affichage). Le CSS écrit dans la page se compresse bien et
ne coûte aucune requête : il reste dans les pages. Action 3 de l'audit close comme « mesurée, non rentable ». À refaire
seulement si les blocs dépassent nettement ces tailles ou si la page passe en HTTP/3 avec préchargement.

## Échelle typographique (21 décembre 2026, choix du DG : regroupement de 0,5 px au plus)

Mesure des feuilles partagées : 741 tailles de police écrites en px ou en rem (210 valeurs distinctes en comptant les
autres écritures) ; 118 seulement tombaient exactement sur une échelle simple, 684 (92 %) à 0,5 px ou moins d'un pas.

- **Échelle** (`design-system.css`, `--et-fs-N`, valeur en rem) : un pas par pixel de 12 à 18 px, puis 20, 22, 24, 28, 32,
  36, 40 et 48 px.
- **Regroupement** : chaque `font-size` à 0,5 px ou moins d'un pas y est ramené, unité gardée. En rem, il devient
  `var(--et-fs-N,valeur)` (valeur de secours identique au jeton) ; en px, il prend la valeur entière du pas. Exemples :
  .84rem (13,44 px), .85rem, .86rem → `var(--et-fs-13,.8125rem)` ; 15.2px → 15px.
- **Gardées** : les tailles à plus de 0,5 px d'un pas (dont .6875rem, soit 11 px, et les tailles fluides `clamp()` de
  l'échelle `--ts-*`), les tailles écrites dans la propriété raccourcie `font:` et le CSS écrit dans les pages.
- Feuilles : 397 déclarations en rem et 26 en px ramenées, 118 exactes passées en jeton ; copies de CSS critique : 554 en
  rem et 37 en px, empreintes mises à jour.

Contrôle sur 20 pages, 1 440 et 390 px, deux thèmes : 23 558 éléments changent de taille, de 0,5 px au plus ; aucune autre
propriété ne change hors des retraits exprimés en em (4,512 → 4,5 px) et du bouton « Partager » (son état varie d'un
chargement à l'autre) ; aucun débordement horizontal ; pages 0 à 1,5 % moins hautes (lignes recalculées).

### Suite : valeurs exactes rattachées aux jetons (27 décembre 2026)

Mesure du 27 décembre dans `assets/chrome/` : 106 tailles en rem encore écrites en dur tombaient exactement sur un pas de
l'échelle (.75rem 80 fois, 1.25rem 16, 1.5rem 9, 1.125rem et 2.4rem une fois), et 84 arrondis de 999px sur le jeton
`--et-radius-pill`. Ils s'écrivent désormais `var(--et-fs-N,valeur)` et `var(--et-radius-pill,999px)` : 191 déclarations
dans 40 feuilles et 350 dans 30 jeux de CSS critique (empreintes recalées). La valeur de secours est la même que celle du
jeton : le rendu ne change pas.

- **Gardés** : les tailles en px (passer en rem changerait le comportement quand le lecteur agrandit le texte du
  navigateur : c'est une décision à part) ; les rayons 6, 10 et 16 px, que les jetons `--et-radius-sm/md/lg` de
  `premium-chrome.css` désignent encore mais qui ne font pas partie de l'échelle 0 / 2 px / 18 px / pilule / cercle
  validée le 21 décembre ; `design-system.css` (plafond de 4 800 octets du contrat partagé) ; `modern-ui-2026.css`, qu'aucune
  page ne charge et qui redéfinit ces jetons à d'autres valeurs.
- **Contrôle** : styles calculés (taille, interligne, quatre rayons, largeur et hauteur de chaque élément et de ses
  pseudo-éléments) et position de chaque élément, main contre le lot, 323 URL en clair à 1 440 px et en sombre à 390 px.

### Suite : tailles en px passées en rem (27 décembre 2026)

Mesure : sur les 324 pages, la racine vaut 16 px à 390 et 1 440 px et aucune règle ne la fixe ; elle suit donc le réglage
de taille du navigateur. Les 105 `font-size` écrits en px dans 21 feuilles de `assets/chrome/` (et leurs 181 copies dans les
33 jeux de CSS critique, empreintes recalées) passent en rem : `var(--et-fs-N,valeur)` sur un pas de l'échelle (92), la valeur
rem exacte sinon (10, 10,5, 11, 17, 19 et 42 px : 13). À la taille par défaut, rendu identique ; quand le lecteur agrandit le
texte du navigateur, ces textes grandissent avec le reste (WCAG 1.4.4).

- **Gardés en px** : tailles dans la propriété raccourcie `font:`, bornes px des `clamp()`, CSS écrit dans les pages et
  attributs `style`, `design-system.css`, `modern-ui-2026.css` (chargé par aucune page).

## Espacements : valeurs impaires au pair inférieur (27 décembre 2026, aperçu validé par le DG : option A)

Mesure des feuilles partagées : 2 625 valeurs en px dans `margin*`, `padding*` et `gap`, 64 valeurs distinctes, 86 % paires.
Chaque valeur impaire ou fractionnaire de 3 à 64 px passe au pair inférieur (1 px au plus) : 354 valeurs dans 43 feuilles,
602 dans les 33 jeux de CSS critique (empreintes recalées). L'option B (grille de 4 px, 2 px au plus, pages 1,5 à 1,9 %
moins hautes) n'a pas été retenue.

- **Gardés** : 0 à 2 px ; au-delà de 64 px (décalages calés sur la hauteur de l'en-tête : 77, 79, 83 px) ; valeurs de secours
  des `var()` (`var(--nav-h,77px)`) ; CSS écrit dans les pages et attributs `style` ; `design-system.css` ; `modern-ui-2026.css`.
- Une échelle de jetons d'espacement (`--et-sp-*`) reste à décider : l'écrire partout en `var()` alourdirait chaque page.

## Jetons d'espacement : pour le CSS nouveau (27 décembre 2026, choix du DG : « Jetons pour le neuf »)

Échelle `--et-sp-N` (valeur en px) définie dans le bloc des jetons de `assets/chrome/premium-chrome.css`, à côté de
`--et-c-*` et `--et-fs-*` : 2, 4, 6, 8, 12, 16, 20, 24, 32, 40, 48 et 64 px.

- **Règle** : tout `margin`, `padding` ou `gap` nouveau s'écrit avec ces jetons (`padding:var(--et-sp-16) var(--et-sp-24)`).
- **L'existant n'est pas réécrit** : l'écrire partout en jetons coûterait 2 à 6 Ko de CSS de plus par page (3,9 Ko en
  médiane) et 43 Ko dans les feuilles partagées, sans changement visible.
- **Garde-fou** : `qa/spacing-tokens.spec.js` vérifie l'échelle et plafonne à 2 051 (mesure du 27 décembre) le nombre
  d'espacements écrits en px (3 à 64 px, hors `var()`) dans les 37 feuilles partagées que chargent 12 pages représentatives.
  Le plafond se baisse quand un lot remplace des valeurs par des jetons ; il ne se relève pas.

## Nommage des feuilles (28 décembre 2026, choix du DG : « Les 20 libres seulement », noms déduits du contenu)

Vingt feuilles de `assets/chrome/` portaient un nom illisible (préfixe et empreinte). Elles prennent un nom qui dit ce
qu'elles habillent, en minuscules avec tirets ; toutes leurs mentions sont mises à jour (pages, générateurs, jeux de CSS
critique, tests, documentation). Contrôle : la sortie construite est identique octet pour octet à celle de main une fois
les anciens noms remplacés par les nouveaux (hors PDF horodatés et identifiants de construction).

| Ancien nom | Nouveau nom |
|---|---|
| `x_cd256286824c.css` | `accueil-chrome.css` |
| `u2_2588bdebd508.css` | `atlas-modernisation.css` |
| `c_ac3d961d5d38.css` | `autonomes-racine.css` |
| `u_057e77b5b4cf.css` | `calculateur-blocs-communs.css` |
| `x_685ad1e3eb1b.css` | `calculateur-diaporama.css` |
| `x_9e73ac04de58.css` | `cartes-halo-chiffres.css` |
| `u2_9911ff40ea28.css` | `cartes-reflets.css` |
| `x_8fabe2089c24.css` | `cartes-retournables.css` |
| `x_d941ee01aba2.css` | `entete-pole-clair.css` |
| `s_5aa38ca9bd.css` | `fond-aval-reseau.css` |
| `s_19895ec63c.css` | `fond-technologies-outils.css` |
| `x_dd3f8c61af27.css` | `formulaires-accents.css` |
| `x_fd494c68ff2b.css` | `heros-diaporama.css` |
| `u2_031e3ab1ced4.css` | `liens-connexes.css` |
| `x_a5f948c9bac5.css` | `nav-onglets-verre.css` |
| `x_00bf8a1c8438.css` | `palette-recherche.css` |
| `x_ccf230b9a3a4.css` | `pied-de-page.css` |
| `x_917896c622c8.css` | `reglage-luminosite.css` |
| `s_d0fc612525.css` | `sommaire-lateral.css` |
| `x_54cf12a81868.css` | `sous-menu-pole.css` |

Les huit dernières, chargées par les articles figés du Journal, sont renommées le 31 décembre 2026 (choix du DG
« Appliquer ») sans toucher à ces sources : `rewriteRefs` (`scripts/next/fingerprint.mjs`, table `LEGACY_SHEETS`) remplace
l'ancien nom par le nouveau quand il pose l'empreinte `?v=`, dans toutes les pages publiées ; `check_integrity.py` lit la
même table pour les liens des sources ; les anciennes URL répondent 410 (`scripts/ovh/package.py`, règle testée sur
Apache 2.4). Contrôle : export identique octet pour octet à celui de main une fois les anciens noms remplacés (831
fichiers ; seuls diffèrent les identifiants de construction de Next).

| Ancien nom | Nouveau nom |
|---|---|
| `c_c79b7a1d9fec.css` | `journal-navigation.css` |
| `c_eda8729082dd.css` | `polices-titres.css` |
| `s_9c80e27170.css` | `journal-article.css` |
| `u2_1d8cb71437ac.css` | `journal-pour-aller-plus-loin.css` |
| `u2_d951178f3383.css` | `journal-reseaux-ariane.css` |
| `x_110e0ca4d730.css` | `finitions-chiffres.css` |
| `x_1576951582b2.css` | `bandeau-appel.css` |
| `x_a68928222982.css` | `boutons-relief.css` |

Plus aucune feuille de `assets/chrome/` ne porte de nom à empreinte.

## Dernières ombres ramenées aux niveaux (31 décembre 2026, aperçu validé par le DG : « Appliquer »)

- Recensement des ombres rendues sur les 323 pages (clair et sombre, 1 440 px, haut de page et défilé ; 1 296 chargements) : 46 966 ombres affichées, 65 % déjà au niveau 1 ou 2. Hors niveaux : 11 618 filets intérieurs, 2 898 halos, 682 ombres vers le haut, 80 anneaux, tous gardés comme convenu le 21 décembre, et 1 134 ombres portées réparties en 34 valeurs.
- Deux règles en fin de couche `et-verre` (`verre-2026.css`) : cartes de comparaison, paliers de fidélité et cartes du réseau Aval (`.cmp-c`, `.divc`, `.ngs-t`, `.ngs-p`, `.ec-tier`, `.dist-btn`), cartes d’outils (`.app-card`, `.tool-card`, `.tool-feature-card`, `.glow-card`), cartes de document (`.et-dr-card`) → niveau 1 ; crédits photo, carte de retour, figures et tableaux de l’Atlas et du Journal (`.cr-item`, `.pp-backcard`, `figure.tp-map`, `figure.ppmap`, `table.atl-tbl`, `table.jtab`) → niveau 1 en thème clair seulement ; panneaux du réseau, des outils et de la carte (`.avnet-panel`, `.app-panel`, `.cdm-frame`) → niveau 2 ; panneau des corridors (`.icorr-panel`) → niveau 2 en clair ; scène du réseau et info-bulle de la carte (`.ngs-stage`, `.cdm-tip`) → niveau 2 en sombre. Chaque règle ne vise que le thème où l’élément portait déjà une ombre ; le survol de `.divc` et `.dist-btn` reste tel quel.
- Vérification : ombre calculée de chaque élément et de ses `::before`/`::after`, avant et après, sur les 53 pages qui portent une de ces classes et 20 pages témoins, clair et sombre, 1 440 et 390 px, haut et défilé (584 couples) : 1 060 changements, tous d’une ombre hors niveau vers le niveau 1 ou 2, sur 21 pages ; aucune ombre ajoutée là où il n’y en avait pas, aucune ombre retirée. Un premier essai sans restriction de thème en ajoutait 490 (crédits photo et tableaux en sombre, contexte d’architecture) : corrigé avant publication.
- Restent hors niveaux : contexte d’architecture (ombre propre à 6 pages), halo coloré du lien actif du Journal (`a.on`, 78 pages), configurateur (sa propre boîte à outils), boutons, halos, anneaux de focus, filets intérieurs, ombre vers le haut du bandeau de consentement.

## Classes de carte mortes (31 décembre 2026, choix du DG : « Retirer les 39 mortes »)

- Mesure sur 648 chargements (toutes les pages, clair à 390 px et sombre à 1 440 px, scripts exécutés, page défilée) : sur 53 noms de carte présents dans les feuilles, 14 sont portés par un élément et gardent leur nom : `im-amont-card` (66 pages), `card-m`, `pp-card`, `mod-card`, `hm-maquette-card`, `glow-card` (posée par script), `et-dr-card`, `app-card`, `tool-card` et ses trois variantes `tool-card-blue|gold|green`, `tool-feature-card`, `atlas-card`. Une nouvelle carte réutilise l’une d’elles ou la carte unifiée (`pp-cell`, `et-proof-card`), jamais un nom neuf.
- Les 39 autres (`card`, `esg-card`, `biz-card`, `hm-card`, `sb-card`, `hxi-card`, `sc-card`…) ne sont portées par aucun élément ; les scripts qui les citent ne font que les chercher. Retirées de 30 feuilles et de leurs copies de CSS critique : un sélecteur qui exige l’une d’elles hors de toute pseudo-classe fonctionnelle est supprimé (règle entière si tous ses sélecteurs le sont), et un argument de `:where()` qui l’exige est retiré (spécificité nulle). Preuve : les 184 sélecteurs ou arguments retirés ne trouvent aucun élément sur les 648 chargements, et aucun n’est invalide (un sélecteur invalide annule toute sa règle : le retirer l’aurait réveillée). Occurrences dans les feuilles : 1 145 → 573 ; 25 Ko de moins.
- Restent volontairement les occurrences dans `:is()`, `:not()` et `:has()` (leur spécificité dépend de leurs arguments), les blocs de style recopiés dans les pages sources (dont les pages figées du Journal et des communiqués) et `design-system.css`. Constat non traité ici : `home-corporate-2026.css` n’est chargée par aucune page.
- Outil corrigé au passage : un bloc `@media` précédé d’un commentaire était lu comme une règle ordinaire et sauté en entier.

## Poids de la cascade, étape 4 (30 décembre 2026, choix du DG : « Poids de la cascade »)

- Les chaînes `:not(#…)` (`:not(#_):not(#__)`, `:not(#q0)…:not(#q16)`…) ne servent qu'à gonfler la spécificité d'une règle pour qu'elle l'emporte sur une autre. Une chaîne n'est retirée que si, sur chacune des 340 pages, en clair et en sombre à 1 440 px et en clair à 412 px, aucune autre règle ne reprendrait la main après retrait : media queries et états transitoires (survol, focus, classes posées par script) comptés comme présents, propriétés logiques et physiques traitées ensemble, propriétés animées exclues. Même outillage que les étapes 1 à 3 (`scripts/css/cascade/`).
- Résultat : 333 des 1 412 règles qui portaient encore une chaîne la perdent, dans 33 feuilles et leurs copies de CSS critique (12 779 copies mises à jour, 253 laissées intactes parce qu'ambiguës). 4 931 `:not(#…)` de moins dans les feuilles (25 629 → 20 698), 48 Ko de moins ; 1 900 à 4 000 de moins par page. Les 1 079 autres chaînes décident réellement d'un style et restent. Aucun `!important` touché (5 468 avant et après).
- Vérification : styles calculés de chaque élément et pseudo-élément comparés avant et après sur 76 pages : les 12 pages de l'échantillon dans leurs 13 états (largeurs, thèmes, menu ouvert, survol et focus forcés, volet mobile, défilé), plus des pages choisies pour que chaque feuille modifiée soit vérifiée sur au moins trois pages qui la chargent, ou sur toutes quand elle en compte moins (`home-corporate-2026.css` n'est chargée par aucune page). 277 chargements identiques sur 284 ; les 7 écarts, rejoués un par un sans autre processus, disparaissent tous sauf un : les étiquettes de la maquette de Rig-Rig, placées image par image, qui varient de la même façon quand on compare l'ancienne version à elle-même. Les écarts de couleur relevés pendant les transitions (animations figées) ont été recontrôlés animations actives : styles finaux identiques.
- Fichiers supprimés au lot « Code mort » : le publieur SFTP ne retire jamais un fichier du serveur. `scripts/ovh/package.py` déclare donc `strategic-premium.css` et `home-inline-premium.css` « supprimés définitivement » (410) dans le `.htaccess` (règle testée sur Apache 2.4).

## Code mort retiré (30 décembre 2026, choix du DG : « Code mort »)

- `strategic-premium.css` (22 Ko) et `home-inline-premium.css` (60 Ko) étaient publiées mais chargées par aucune page (les pages React stratégiques et l'ancien accueil premium ne sont plus servis) : supprimées, avec la source et le générateur de la seconde (`scripts/home-premium.src.css`, `scripts/premium_home_css.py`).
- 59 règles de `coherence-20261013.css` (6,9 Ko, chargée par 343 pages) et une de `clarity-20261005.css` visaient `.sp`, `.sp-top`, `.sp-dark` ou `main.php`, classes qu'aucune page ne porte (le seul script qui pose `sp-dark` exige `body.sp`, absent partout) : retirées des feuilles et de 27 jeux de CSS critique, avec 5 blocs `@media` devenus vides. Les alias `--et-strat-*` et `--et-accueil-premium-*` disparaissent avec elles.
- Vérification : chacun des 162 sélecteurs retirés ne trouve aucun élément sur les 324 pages, en thème clair à 390 px et sombre à 1 440 px.

## Préfixes de modules (28 décembre 2026, choix du DG : « Préfixes de modules »)

Les variables propres à un module portent désormais le préfixe de la marque suivi du nom du module, au lieu de deux lettres :

| Ancien préfixe | Nouveau préfixe | Module |
|---|---|---|
| `--hm-` | `--et-accueil-` | accueil (`home-2026.css`, `immersif-2026.css`, `verre-2026.css`…) |
| `--ed-` | `--et-edito-` | bandes éditoriales de l'accueil |
| `--al-` | `--et-espace-` | en-tête des espaces Atlas et Clients |
| `--pn-` | `--et-barre-` | barre de navigation (`premium-chrome.css`) |
| `--ec-` | `--et-clients-` | espace Clients |
| `--vc-` | `--et-surface-` | fond de page et verre des cartes (`verre-2026.css`) |
| `--sp-` | `--et-strat-` | pages stratégiques (feuille chargée par aucune page) |
| `--ph-` | `--et-accueil-premium-` | ancien accueil premium (feuille chargée par aucune page) |

127 noms renommés, 1 901 emplois, dans les feuilles, le CSS critique, les scripts qui écrivent du CSS et les tests ; aucun nom nouveau ne heurte une variable existante ; aucune page figée ne cite ces préfixes. Les sections antérieures de ce document gardent les anciens noms. Hors champ : `--pp-*` et `--g-*`, cités par les pages figées du Journal. Vérification : site construit comparé à celui d'avant, anciens noms remplacés et empreintes de cache neutralisées : identique octet pour octet. Coût : noms plus longs dans le CSS écrit dans la page, +164 à +1 091 octets sur les 9 pages du garde-fou de dette concernées (plafonds relevés d'autant) ; !important et :not(#…) inchangés.

## Noms des couches (28 décembre 2026, choix du DG : « Noms des couches »)

Les couches gardent leur ordre et leur rôle (voir « Les trois couches du verre » ci-dessous) ; seuls leurs noms changent, pour se lire dans une même famille :

| Ancien nom | Nouveau nom | Rôle |
|---|---|---|
| `et-verre` | `et-verre` (inchangé) | première couche, posée en tête de chaque page : règles de dernier mot |
| `et-glass` | `et-verre-habillage` | habillage premium des gabarits |
| `verre` | `et-verre-correctifs` | corrections du verre de l'en-tête et de l'accueil, dernière couche déclarée |
| `ec-modern` | `et-espace-clients` | présentation de l'espace Clients (ce n'est pas une couche du verre, d'où un nom hors de la famille `et-verre-*`) |

Renommés partout où ils sont écrits : feuilles, CSS critique, pages qui déclarent l'ordre des couches, scripts qui écrivent du CSS (`lib/main-nav.js`, `lib/pole-folds.js`, etc.), commentaires. Les sections antérieures de ce document gardent les anciens noms. Règle inchangée : une nouvelle règle va dans `et-verre` si elle doit gagner, dans `et-design-system` si c'est un composant du contrat ; rien de neuf dans `et-verre-habillage` ni dans `et-verre-correctifs`. Vérification : site construit comparé à celui d'avant, anciens noms remplacés par les nouveaux et empreintes de cache neutralisées : identique octet pour octet ; garde-fou de dette CSS relevé de 126 octets sur /atlas/ et 140 sur /boutique/ (noms plus longs dans leur CSS critique).

## Jetons sémantiques (28 décembre 2026, choix du DG : « Jetons sémantiques »)

Cinq jetons nomment un rôle et non une teinte ; ils basculent une seule fois, avec le thème. Définis dans `premium-chrome.css` (bloc `:root` des jetons de couleur pour le thème clair, règle `html:not(.et-plight):not(.et-jlight)` juste après pour le thème sombre) :

| Jeton | Thème clair | Thème sombre | Remplace |
|---|---|---|---|
| `--et-texte` | `--et-ink-900` | `--et-snow` | `--pn-ink` (barre), `--al-ink` (en-tête Atlas et Clients) |
| `--et-texte-doux` | `--et-ink-600` | `--et-slate-300` | `--pn-ink2` |
| `--et-filet` | `--et-line-light` | `--et-line-dark` | `--pn-line` |
| `--et-or` | `--et-gold-500` | `--et-gold-300` | `--pn-gold` |
| `--et-or-texte` | `--et-gold-700` | `--et-gold-300` | `--pn-gold-ink` |

Les six alias, définis chacun dans leur module avec les mêmes paires de valeurs, sont retirés : 83 emplois dans `premium-chrome.css`, `subsites.css` et `coherence-20261013.css`, et leurs copies dans 29 jeux de CSS critique (qui reçoivent aussi la définition des jetons). Quatre emplois de `--pn-gold` situés hors de la barre, où l'alias n'était pas défini, gardent la valeur de secours qui s'appliquait déjà (`--et-gold-500`). Pour toute nouvelle règle de texte, filet ou or qui suit le thème : ces cinq jetons, plutôt qu'un alias de module.

Vérification : styles calculés de tous les éléments et pseudo-éléments (couleurs, fonds, bordures, contours, ombres, remplissages) et valeur des jetons comparée à celle des anciens alias, sur 324 pages, thèmes clair et sombre, 390 et 1 440 px, avant et après : aucune différence. Seule variation relevée, l'apparition au défilement de /aval/sites, qui varie de la même façon quand on compare main à lui-même. Garde-fou de dette CSS : plafonds de /atlas/ et /boutique/ relevés de 177 et 190 octets (définition des jetons ajoutée à leur CSS critique), !important et :not(#…) inchangés.

Hors de ce lot :
- Les alias `--sp-*` (`strategic-premium.css`) et `--ph-*` (`home-inline-premium.css`) ont les mêmes paires de valeurs, mais aucune page publiée ne charge ces deux feuilles, et aucun élément ne porte les classes `.sp`, `.sp-top` ou `main.php` qu'elles visent. Leur retrait relève d'un lot de code mort.
- `--et-ui-ink`, `--et-ui-muted` et `--et-ui-line` forment un jeu plus ancien, aux valeurs différentes (`#142033` en clair) ; ils ne sont pas fusionnés avec les jetons sémantiques.

## Les trois couches du verre : trois priorités, pas trois noms d'une même couche (21 décembre 2026)

L'audit du 20 décembre les présentait comme « trois noms pour la même couche ». Mesure faite, c'est faux : fusionner `verre`
et `et-glass` dans `et-verre` change 609 styles sur 17 pages (comparaison des styles calculés). Ce sont trois niveaux de
la cascade, gardés et décrits ici (choix du DG).

Ordre mesuré dans le navigateur (première déclaration de chaque couche) :

| Page | Ordre des couches |
|---|---|
| Accueil | et-verre > et-allege > et-verre.et-map-ui > et-image-qa > et-visual-coherence > et-design-system > et-glass > verre > et-verre.et-home-scale |
| Le Groupe, Contact, Boutique | et-verre > et-allege > et-image-qa > et-design-system > et-glass > verre |
| Amont | … > et-glass > verre > et-verre.et-pole-folds |
| Atlas | et-verre > et-allege > et-design-system > et-glass > verre |
| Accueil arabe | et-verre > et-allege > et-design-system > verre > et-glass |

- **`et-verre`** (première couche, posée en tête de chaque page par `verre-2026.css`) : règles de dernier mot du site
  (verre du chrome, harmonisations, bouton, carte, sur-titre). Ses `!important` l'emportent sur toutes les autres couches ;
  ses déclarations normales perdent contre elles.
- **`et-glass`** (`premium-chrome.css`, `home-2026.css`, feuilles des hubs et de l'arabe) : habillage premium des gabarits.
- **`verre`** (`premium-chrome.css`, `pole-premium.css`, `nav_a.css`, `home-2026.css`, `lib/main-nav.js`) : corrections du
  verre de l'en-tête et de l'accueil ; dernière couche déclarée, ses déclarations normales gagnent, ses `!important` perdent.

Règle : une nouvelle règle va dans `et-verre` si elle doit gagner, dans `et-design-system` si c'est un composant du contrat.
On n'ajoute rien à `et-glass` ni à `verre`. À noter : sur l'accueil arabe, `verre` est déclarée avant `et-glass` (déclaration
`@layer verre,et-glass;` lue en premier), l'inverse des autres pages.

## Ombres et arrondis : trois niveaux, cinq rayons (21 décembre 2026, aperçu validé par le DG)

Inventaire mesuré dans le navigateur (26 pages, deux thèmes, 1 440 px) : 44 ombres et 15 rayons réellement rendus, pour 254 ombres et 47 rayons écrits dans les feuilles. Règles ajoutées en fin de couche `et-verre` de `assets/chrome/verre-2026.css`.

| Rayon | Pour quoi | Ramené ici |
|---|---|---|
| 0 | contrôles : boutons, champs, menus déroulants | menus de conditionnement (Boutique, 9 px), menus de la carte (12 px), filtres de Savoirs (8 px) et de Cibles 2030 (6 px), boutons d'appel du Journal (10 px), bouton de commande de la Boutique (12 px) |
| 2 px | petites cases et étiquettes | boutons de section du pied de page (4 px), liens d'évitement (10 px), étiquettes et icônes des fiches Boutique (6, 11, 5 px), icônes des documents Investisseurs (13 px), pastilles des coordonnées (10 px) |
| 18 px | cartes et panneaux | panneaux et segments de l'accueil (28 px), filtres de la Boutique (14 px), encadré de statut (6 px) |
| pilule | statuts et pastilles | statuts de Cibles 2030 (6 px) |
| cercle | icônes rondes | inchangé |

Images et cases de quantité restent hors règle.

| Ombre | Valeur | Pour quoi |
|---|---|---|
| niveau 0 | aucune | icônes sociales du pied de page en thème sombre, filtre actif de la Boutique (halo doré retiré) |
| niveau 1, carte | `inset 0 1px 0 var(--vc-reflet), var(--vc-ombre)` | cartes en verre, indicateurs, encadrés d'article, figures, pavés de chiffres |
| niveau 2, panneau ou flottant | `inset 0 1px 0 var(--vc-reflet), var(--vc-ombre-2)` ; `--vc-ombre-2` = 0 24px 48px −24px, rgba(16,42,42,.32) en clair, rgba(0,0,0,.6) en sombre | panneaux de l'accueil, panneaux de verre des scènes, panneau Contact, contexte d'architecture, info-bulle de l'Atlas, bouton de luminosité |

Un panneau posé sur un fond sombre garde, en thème clair, l'ombre du thème sombre (même logique que les sur-titres de ces contextes). Restent hors niveaux : filets intérieurs des contrôles de l'en-tête, soulignement du menu actif, contours de focus, halos de la carte et de la chaîne de valeur.

Vérification : diff des styles calculés contre la version en ligne, avec témoin négatif (version en ligne contre elle-même) ; seuls le rayon et l'ombre changent, le reste relève du bruit déjà présent dans le témoin.

### Ombres proches des niveaux (27 décembre 2026, aperçu validé par le DG : « Appliquer »)

Recensement des ombres rendues sur les 324 pages, deux thèmes : 85 % des éléments portent déjà un des trois niveaux. Cinq cas
proches sont ramenés aux jetons par deux règles en fin de couche `et-verre` (`verre-2026.css`) : encadré « Pour aller plus
loin » du Journal (`.jfoot`), cartes des services de l'Intermédiaire (`.isv-s`, `.svc-head`), tuiles et cartes de navigation
(`.ppl-tile`, `.pp-navcards`) → niveau 1 ; bouton « Haut de page » (`#toTop`, flottant) → niveau 2. Restent hors niveaux,
comme convenu le 21 décembre : filets intérieurs des contrôles, soulignement du menu actif, halos de la chaîne de valeur et
du fil des articles, ombre du bandeau de consentement (posé en bas, ombre vers le haut).

### Ombres écrites sans effet retirées (27 décembre 2026, choix du DG : « Mesurer puis retirer »)

Méthode (celle de l'allègement du 22 décembre) : dans le navigateur, sur les 324 pages, en 8 contextes (390 et 1 440 px,
clair et sombre, haut de page et page défilée), toutes les déclarations `box-shadow` candidates (valeur sans `var()`, règle
sans état : survol, focus, ouvert, actif, sélectionné…) sont retirées ensemble ; l'ombre calculée de chaque élément et de ses
pseudo-éléments `::before`/`::after` est comparée ; toute règle qui touche un élément changé est gardée ; on recommence
jusqu'au point fixe, page par page puis sur tout le site (les règles gardées ailleurs peuvent en rendre d'autres nécessaires).

- Le bandeau de consentement reste affiché pendant la mesure (une première passe le retirait et aurait supprimé son ombre).
- Résultat : 284 déclarations candidates (sélecteur et valeur), 110 gardées, 174 sans effet ; passe finale avec les 110
  seules, bandeau affiché : aucun écart sur les 1 296 pages × contextes.
- Retirées : 182 déclarations dans 29 feuilles de `assets/chrome/` et 296 copies dans 32 jeux de CSS critique (empreintes
  recalées). Celles écrites dans le CSS des pages restent.
- Feuilles partagées : 536 → 354 déclarations d'ombre, 191 → 115 valeurs écrites en dur, `!important` 5 904 → 5 806,
  1,640 → 1,626 Mo.

### Derniers rayons hors échelle (27 décembre 2026, aperçu validé par le DG : « Appliquer »)

Recensement des rayons rendus sur les 324 pages (1 440 px, éléments visibles avec fond, bordure ou ombre) : 327 éléments
hors de l'échelle sur une vingtaine de pages. Trois règles en fin de couche `et-verre` de `assets/chrome/verre-2026.css` :

- **0** : champs du formulaire fournisseur (Achats), filtres de Publications, recherche du glossaire, liste des champs de
  la carte Atlas, boutons du calculateur de baril, bouton GALYAM ;
- **2 px** : pastilles et puces de la carte Atlas, étiquettes et icônes du réseau aval ;
- **18 px** : encadrés du formulaire fournisseur, notes de cible, défilement des projets, cadres de carte, liste du
  cadastre, héros, barres et chiffres du calculateur, étapes du corridor logistique, carte de la page Tchad.

Après : cercles et pilules inchangés (1 752 et 1 059 éléments) ; restent hors échelle 59 éléments, tous dans le
configurateur (page autonome) ou dans des attributs `style` écrits dans les pages.

### Derniers boutons en pilule (21 décembre 2026, aperçu validé par le DG)

Inventaire sur les 360 pages en thème clair : huit boutons ou liens d'action gardaient une forme de pilule malgré la règle des angles vifs du bouton unifié. Ils passent à 0 : partage des articles du Journal (78 articles), liens WhatsApp, appel et courriel de Contact, « Ajouter » et « Ma demande de devis » de la Boutique, lien vers le portail du segment (Activités), « Continuer » (Technologies, outils), boutons des couches de la carte Atlas. Restent en pilule les filtres et pastilles (Boutique, Glossaire, Cibles 2030, Atlas, Projets, sujets du Journal), les statuts, le compteur du panier et les cases de quantité. Les pages autonomes (maquette 3D de Rig-Rig, configurateur) gardent leur propre interface.

### Or unique dans la Boutique, menu plat du configurateur (21 décembre 2026, aperçu validé par le DG)

Les boutons « Ajouter », « Ma demande de devis » et « Demander mon devis » de la Boutique portaient encore un or dégradé ou un brun : ils prennent l'or du bouton unifié (#D4A64A, texte #102A2A) dans les deux thèmes. Le configurateur de service intégré charge une ancienne série de feuilles qui dessinait le menu d'en-tête en pilules : ses liens deviennent plats, en Inter, comme sur les autres pages.

## Accessibilité mobile, WCAG 2.2 (21 décembre 2026, mesure puis choix du DG)

Mesure sur 26 pages, deux thèmes, 390 et 320 px : pas de défilement horizontal à 320 px (1.4.10) ; aucune cible tactile sous 24 px hors exceptions (2.5.8) ; un contour de focus sur chaque élément atteint au clavier (2.4.7) ; aucun élément focalisé entièrement masqué (2.4.11) ; cartes manipulables sans glisser grâce aux boutons de déplacement (2.5.7). Contraste (1.4.3) : 10 816 textes sur fond uni conformes ; sur 1 071 textes posés sur une image ou un dégradé, un seul défaut, corrigé : en thème clair, les liens de la bande sombre des pages Amont, Aval et Intermédiaire prennent la teinte du thème sombre (#74DDC7), par la seule variable --et-premium-link posée sur .pp-night dans pole-premium.css : aucune déclaration prioritaire ni octet écrit dans la page, plafonds de dette CSS inchangés. Restent sous la règle maison des 12 px deux libellés de dessins SVG (carte de l'accueil, chaîne de la page Activités), sans défaut WCAG.

## Jetons de mouvement (22 décembre 2026, choix du DG : feuilles partagées et CSS critique)

Inventaire : 57 durées différentes dans les feuilles partagées (689 emplois), 1 616 emplois dans le CSS critique, 11 courbes d'accélération. Échelle retenue pour les transitions d'interface : 150, 200, 300, 400 et 550 ms (`--et-dur-1` à `--et-dur-5`, déclarés dans `premium-chrome.css`) ; une seule courbe de sortie, `cubic-bezier(.2,.7,.2,1)` (`--et-ease-out`), qui remplace quatre variantes ; « ease » reste la courbe standard. Les valeurs ont été arrondies en place (la plus proche ; à égalité, la plus courte) : 1 033 durées déplacées de 50 ms au plus (350 → 300, 250 → 200, 220 → 200, 100 et 120 → 150…), 30 courbes alignées. Restent hors échelle : les entrées de 600 ms et plus, les boucles lentes de décor et les valeurs quasi nulles de la réduction des mouvements. Le CSS propre à chaque page (5 203 emplois dans 317 pages) n'est pas touché par ce lot. Pour toute nouvelle règle : `var(--et-dur-N)` et `var(--et-ease-out)`.

Vérification : styles calculés comparés à la version en ligne, animations neutralisées, avec témoin négatif : aucune différence hors durées et courbes ; CSS écrit dans les pages réduit de 1 062 octets au total ; garde-fou de dette CSS 11/11.
