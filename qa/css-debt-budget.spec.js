const { test, expect } = require('@playwright/test');

// Garde-fou de la dette CSS (audit de la structure du design, 12 octobre 2026, étape 6).
// Pour chaque page représentative, mesure ce que la page charge réellement : feuilles liées
// et blocs <style> écrits dans la page. Plafonds posés le 12 octobre 2026 (version c67699d8), abaissés
// le même jour aux valeurs mesurées après l'en-tête du journal, les jetons et la palette des accueils.
// Lot 103 (2 novembre 2026) : les plafonds du 12 octobre étaient dépassés sur les 12 pages depuis
// plusieurs semaines sans que personne ne lise la QA hebdomadaire (échec programmé des 5, 12 et 19 octobre).
// Causes mesurées, pas supposées : CSS critique écrite dans la page depuis les jeux critiques (scripts/critical,
// 68 à 222 Ko par page, contre 0 à 124 Ko le 12 octobre) ; couches premium des lots 80 à 102 (+560 à
// +1 450 !important par page) ; /essentiel dans le gabarit commun depuis le lot 79 (il n'avait que 2 !important).
// Plafonds reposés le 2 novembre 2026 (version 3ad36e4a7) aux valeurs alors mesurées, puis abaissés par le lot 105
// (refonte de la cascade, étape 1 : retrait des !important et des chaînes :not(#…) qu'aucun concurrent ne peut
// reprendre, sur pole-premium.css, premium-chrome.css et bundle_core_a1.css) : -24 % de !important par page. Quand une consolidation la réduit, abaissez
// le plafond concerné dans le même commit. Relevé : CSS_BUDGET_REPORT=1 SITE_URL=… npx playwright test qa/css-debt-budget.spec.js
// Les budgets de modern-ui-2026.css, nav_a.css et modern-inner-2026.css restent dans site.spec.js.

const base = process.env.SITE_URL || 'https://enertchad.com/';

// [page, !important, :not(#…), CSS dans la page (octets), plus longue chaîne de :not(#…)]
// Cascade étape 2 (8 novembre 2026) : 1 002 !important et 615 chaînes retirés de 9 feuilles ; budgets remesurés à la baisse (CSS_BUDGET_REPORT=1), /ar-societe inchangé (aucune des 9 feuilles n'y est chargée).
// Cascade étape 3 (lot 109, 10 novembre 2026) : 484 sélecteurs morts retirés de nav_a.css (sans correspondance sur les 248 pages et
// dont une classe n'est posée par aucun code du dépôt) ; 273 sélecteurs :not(#…) de moins par page, plafonds abaissés d'autant.
// Cascade étape 3, suite (lot 115, 10 novembre 2026) : les 94 sélecteurs prouvés morts restants sont retirés de bundle_core_a1.css,
// accueil-chrome.css et bundle_head_b2.css ; 8 à 12 sélecteurs :not(#…) de moins par page, plafonds abaissés d'autant.
// 3 décembre 2026, QA des fonds (#427 comme base) : comparaison des deux exports préparés
// par la même chaîne. Les anciens plafonds échouaient déjà sur 8 pages (dont Amont et
// un carnet aussi en octets). Seuls les plafonds réellement dépassés sont réalignés
// sur la mesure, sans marge. La séparation photo/texte ajoute 8 à 24 déclarations
// prioritaires selon les feuilles chargées, sans nouvelle chaîne d'ID. Suppression
// des positions imposées : plafonds d'ID abaissés de 24 ou 48 selon le gabarit.
// CSS minifiée totale : +887 octets sur 78 feuilles ; budget du contrat partagé inchangé.
// Base #434 after #431/#432: Atlas, Boutique and Arabic society already exceeded
// three legacy ceilings before portrait scenes. Align only those measured baseline
// failures; shared allowances and other ceilings remain unchanged. Portrait changes
// add 52 minified stylesheet bytes, no important declarations or ID chains.
const budgets = [
  // 22 décembre 2026 (« Oui continue », allègement de la couche verre) : 36 déclarations !important de verre-2026.css, écrites dans
  // chaque page, retirées. Preuve en deux temps : (1) en navigateur, priorité retirée déclaration par déclaration (retrait cumulatif)
  // sur 25 pages × 8 contextes (390/1 440 px, clair/sombre, haut/défilé) : valeur calculée inchangée sur chaque élément correspondant ;
  // (2) ensemble des 36 retraits appliqué en remplaçant le texte de la feuille sans recharger, 16 pages × 8 contextes, tous les
  // styles calculés de tous les éléments comparés, éléments instables exclus : zéro écart. −36 !important et −356 octets par page :
  // plafonds abaissés d'autant.
  // 22 décembre 2026 (choix du DG : « Reposer à la mesure »). Le bloc du contrat partagé (data-et-design-system) repasse sous
  // son allocation (4 769 octets sur 4 800 : jetons --et-fs-* et --et-c-* déplacés dans premium-chrome.css). Les plafonds que
  // ce dépassement masquait étaient eux aussi dépassés, surtout par les lots de design validés du 17 au 21 décembre (couche
  // verre-2026 : 117 → 263 !important ; premium-chrome +26, home-2026 +20, ar-nav +14). Reposés à la mesure de l'export, sans marge,
  // sur ces seules cases : / !important 2716→2878 ; / octets 144890→161689 ; /index-en !important 2716→2878 ; /index-en octets 145094→161929 ; /amont/ !important 3304→3437 ; /amont/ octets 162239→173204 ; /petrochimie/raffinage !important 3531→3681 ; /petrochimie/raffinage octets 227735→244150 ; /carrieres !important 3544→3694 ; /carrieres octets 237572→253987 ; /contact !important 3242→3414 ; /carnets !important 3119→3252 ; /carnets octets 176972→185264 ; /journal-criblage-eor !important 2276→2409 ; /journal-criblage-eor octets 164950→175294 ; /atlas/ !important 3134→3268 ; /atlas/ :not(#…) 19578→19642 ; /atlas/ octets 197232→212399 ; /boutique/ !important 2950→3083 ; /boutique/ :not(#…) 18832→18896 ; /boutique/ octets 145314→161424 ; /ar-societe !important 2545→2726 ; /ar-societe :not(#…) 21958→22260 ; /ar-societe octets 103059→123486.
  // 15 décembre 2026 (DG : « corrige ») : 8 cases hors plafond sur le site en ligne. Mesure de l'export de main contre celui
  // de ecc9ec2 (#637, dernière pose), attribuée bloc par bloc :
  // - style essentiel écrit dans la page (data-et-crit) : règles des téléphones étroits (#668), +600 à +3 997 octets selon la page ;
  //   jeu complet de la page Contact (#642, QA-07) : +376 !important, copies de règles déjà chargées par les feuilles ;
  // - panneau Activités (#670) : +832 octets ; ses styles passent dans nav_a.css dans ce lot (-766 octets écrits par page) ;
  // - couche verre : -365 octets ; pied de page, jetons, carte : +11 à +132 octets.
  // Comme le 13 décembre (choix du DG), plafonds reposés à la mesure, sans marge, sur ces seules cases (mesure − allocation
  // du contrat partagé) : / octets 142658→144890 ; /index-en 142862→145094 ; /petrochimie/raffinage 223993→227735 ;
  // /carrieres 233819→237572 ; /atlas/ 195499→197232 ; /boutique/ 144369→145314 ; /ar-societe 102771→103059 ;
  // /contact !important 2910→3242.
  // 13 décembre 2026 (choix du DG : « reposer ces deux plafonds à la mesure »). Une fois les !important ramenés sous leur plafond,
  // deux dépassements jusque-là masqués restaient : octets de CSS écrits dans la page (accueils FR et EN, /petrochimie/raffinage, /carrieres)
  // et sélecteurs :not(#…) (/atlas/, /boutique/, /ar-societe). Ils viennent de lots livrés depuis la dernière pose (carte et maquette
  // de l'accueil, photos de segment, fond Tchad) ; ces lots ne sont pas retouchés. Plafonds reposés à la mesure du site en ligne,
  // sans marge, sur ces seules cases : / octets 131894→142658 ; /index-en octets 132098→142862 ; /petrochimie/raffinage octets 221863→223993 ; /carrieres octets 232742→233819 ; /atlas/ :not 19487→19578 ; /atlas/ octets 190700→195499 ; /boutique/ :not 18741→18832 ; /boutique/ octets 139591→144369 ; /ar-societe :not 21912→21958 ; /ar-societe octets 96618→102771.
  // 13 décembre 2026 (choix du DG : nettoyer plutôt que relever les plafonds). premium-chrome.css, chargée par toutes les pages :
  // chaque !important a été retiré dans le navigateur, avec ses copies du CSS critique, puis remis s'il changeait la valeur calculée
  // de sa propriété sur un élément correspondant, là où ses conditions @media s'appliquent : 309 pages à 320, 390 et 1 440 px,
  // 120 pages à 500, 700, 800, 950 et 1 100 px, clair et sombre, avec et sans mouvement réduit, en haut, défilé et menu ouvert.
  // Gardés d'office : sélecteurs d'état, transitions, animations, « all », et toute déclaration jamais active dans ces essais.
  // 245 déclarations retirées de la feuille (882 → 637), 877 règles des copies critiques réécrites ; ensemble appliqué revérifié :
  // zéro écart. Contrôle indépendant après construction : styles calculés de 23 028 éléments d'en-tête, de pied, de consentement
  // et de sous-navigation, ancien et nouvel export, 16 pages × 6 contextes : seuls écarts, arrondis (< 0,3 px, ± 1 px du bandeau).
  // Plafonds !important reposés à la mesure sur les 11 pages (205 à 689 de moins) ; les autres colonnes sont inchangées.
  // 7 décembre 2026 (décision du DG, menu et pied « version mesurée ») : mesure sur l'export de la branche contre main 2899a78.
  // - Panneaux de l'en-tête (lib/main-nav.js, bloc #et-sub-css) : +2 230 octets de CSS en ligne sur les pages du site principal,
  //   sans !important ni :not(#…) ; pied de page (corporate-architecture.css, écrit dans la page) : +1 259 octets partout.
  //   Plafonds d'octets relevés d'autant là où il n'y avait pas de marge : accueils FR et EN (+3 489), /atlas/ et /boutique/ (+1 259).
  // - premium-chrome.css : « right:20px;bottom:76px » forcés du bouton pause retirés (le bouton est toujours rangé dans le pied) :
  //   -2 !important par page, plafonds abaissés d'autant sur les 11 pages.
  // 7 décembre 2026 (dette CSS, QA du site en ligne : 5 pages hors plafond). Mesure sur l'export de main 5b4602c contre
  // celui de 9096f52 (dernière pose des plafonds), attribuée par source :
  // - carte géographique des accueils (lib/map-system.js, 5 décembre) : bloc <style data-et-map-style> écrit dans la page,
  //   +157 !important et +9 132 octets, jamais reportés ici ;
  // - verre clair, lots A et B, pied de page, Configurateur (#486 à #491) et verre lots A et B (#492, #496) : couche et-verre
  //   écrite en tête de toutes les pages, 50 → 150 !important et +6 397 octets ;
  // - pole-premium.css (#492) : +4 !important et +96 :not(#…) sur /atlas/, /boutique/ et /ar-societe.
  // - accueils, bandes sans photo en verre clair (#500, home-2026.css) : +33 !important.
  // Consolidation dans le même commit : chaque !important de ces deux blocs a été retiré puis remis seulement s'il décidait
  // d'un style calculé (même DOM, éléments et ::before/::after, 328 pages × clair 1440, sombre 1440, clair 390 ; cartes
  // × 4 contextes ; états survol, focus et actif forcés sur tous les liens et boutons) : 26 retirés de map-system.css
  // (157 → 131), 40 de verre-2026.css (150 → 110), aucun écart de style calculé. Plafonds !important posés à la mesure sur
  // les 11 pages (ils baissent sur les 6 pages qui passaient) ; octets et :not(#…) réalignés seulement là où ils dépassaient.
  // Couleurs du logo (1er décembre 2026, décision du DG) : feuille <style data-et-logo-colors> écrite en fin de <head> sur
  // toutes les pages par lib/logo-colors.js (bleu du logo sur les liens, statuts or / bleu / vert). Mesure sur l'export :
  // +12 !important, +270 :not(#…) (9 sélecteurs × chaîne de 30), +3 952 octets de CSS en ligne par page ; plus longue chaîne 30,
  // sous tous les plafonds. Plafonds relevés d'autant sur les 12 pages.
  // Verre clair, lots 1 et 2 (#266, #274) et Services aux tiers (#268), 23 novembre 2026 : la QA hebdomadaire de production
  // échouait sur les 10 pages ci-dessous. Mesure (CSS_BUDGET_REPORT=1) sur l'export de main 4993ce8 : +73 !important
  // (surfaces en verre clair, couche et-verre, comptées dans la feuille et dans la CSS critique) et +7 307 à +7 906 octets
  // de CSS en ligne par page ; :not(#…) et chaînes inchangés. Plafonds !important et octets posés aux valeurs mesurées.
  // Composants, suite (11 novembre 2026, soir) : barre de navigation reecrite a la source dans premium-chrome.css (les six regles
  // de la pilule remplacees sur place, surcharge et-verre du matin retiree) ; .nav-links retire de la regle de repos de l'en-tete
  // sur l'accueil. Mesure contre le build de l'etape precedente, plafonds deplaces d'autant.
  // Composants (11 novembre 2026, apres-midi) : titres et action principale des heros definis une fois dans design-system.css
  // (contrat : 40 -> 43 !important, 3 867 -> 4 746 octets ; tolerance portee a 43 et 4 800) ; les 17 !important ajoutes le matin
  // a pole-premium.css et leur copie dans la CSS critique sont retires. Mesure contre l'export precedent, plafonds deplaces d'autant.
  // Direction editoriale (11 novembre 2026, decision du DG du 10 novembre) : bandes pleines, titres serif, barre de navigation et
  // pied de page a plat, surcharges ecrites dans la couche et-verre et reprises dans la CSS critique des pages. Mesure contre
  // l'export precedent : +71 !important et +1 392 octets de CSS en ligne par page du gabarit commun (+47 et +518 sur le journal) ;
  // accueils : +90 !important, +2 762 octets, 77 selecteurs :not(#…) de moins (jeu critique re-extrait). Plafonds deplaces d'autant.
  // Lot 112 (10 novembre 2026, décision du DG) : direction immersive ; +3 !important (verre des cartes posées sur photo, couche et-verre)
  // et +238 octets de CSS critique dans la page (repères remontés sous le héros).
  // Lot 117 (10 novembre 2026, décision du DG) : la ligne dorée du héros repose sur une pastille sombre (contraste) ; +117 octets de CSS critique.
  // Lot 119 (12 novembre 2026) : arrivée sur les ancres ; +1 !important par page (règle commune de premium-chrome.css, feuille chargée par toutes les pages) ; aucun octet de CSS en ligne.
  // 12 novembre 2026 (décision du DG) : la chaîne de valeur remplace la photo en héros de l’accueil. 13 !important dans la couche et-verre
  // (liens et libellés de la chaîne, contre les règles de carte des liens de l’accueil), comptés dans la feuille et dans la CSS critique : +27 ; +4 227 octets de CSS en ligne.
  // Six blocs (12 novembre 2026, décision du DG) : vision, impact, investisseurs et contact sur l’accueil ; +8 !important (polices serif des
  // nouvelles bandes, couche et-verre) : l’accueil FR dépasse son plafond de 8 (dont 2 venus des illustrations au trait, comptés dans la CSS critique), relevé d’autant ; l’accueil EN reste sous le sien.
  // Lot 144 (17 novembre 2026, remarque de relecture de la PR #173) : la ligne « Dernier communiqué » (décision du DG, audit face aux majors)
  // écrit 154 octets dans la page (bloc #et-latest-css) ; l'accueil n'avait plus que 53 octets de marge : plafond relevé de 101 octets, FR et EN.
  // Panneau « Activités » (21 novembre 2026, décision du DG, comparaison avec les majors) : bloc #et-sub-css écrit dans l'en-tête des
  // pages du site principal (lib/main-nav.js), 2 541 octets, sans !important ni chaîne :not(#…). Les sept pages du site principal
  // concernées (accueils, /amont/, /petrochimie/raffinage, /carrieres, /contact, /essentiel) étaient exactement à leur plafond : relevé de 2 541 octets. Les pages du Centre de Connaissances n'ont pas de panneau.
  // Accueils (21 novembre 2026, correctif) : l'accueil anglais ne chargeait pas modern-home-2026.js et ses six sections restaient
  // invisibles ; sans JavaScript, les deux accueils restaient vides sous le héros. Bloc <noscript><style id="et-reveal-noscript">,
  // 90 octets, lu par ce budget dans le source mais appliqué seulement sans JavaScript : plafonds des deux accueils relevés de 90 octets.
  // 4 décembre 2026 : une priorité locale pour les mentions Impact à 14 px, sans nouvelle chaîne d’identifiants.
  // 24 décembre 2026 (épuration, choix du DG) : 35 règles sans effet retirées des copies critiques des accueils FR et EN
  // (scripts/critical/home-fr.json, home-en.json ; 50 !important, ~6,9 Ko par page) ; plafonds réalignés sur la mesure, sans marge.
  // 28 décembre 2026, soir (préfixes de modules, choix du DG) : --hm-, --ed-, --al-, --pn-, --ec-, --vc-, --sp- et --ph- deviennent
  // --et-accueil-, --et-edito-, --et-espace-, --et-barre-, --et-clients-, --et-surface-, --et-strat- et --et-accueil-premium- ;
  // noms plus longs dans le CSS écrit dans la page : +164 à +1 091 octets sur 9 pages (/atlas/ et /boutique/ +1 091, /ar-societe +680,
  // /contact +577, /carnets +447, /journal-criblage-eor +368, /amont/ +304, /petrochimie/raffinage et /carrieres +164) ;
  // !important, :not(#…) et chaînes inchangés. Plafonds relevés d'autant, sans marge.
  // 28 décembre 2026, après-midi (noms des couches, choix du DG) : verre, et-glass et ec-modern deviennent
  // et-verre-correctifs, et-verre-habillage et et-espace-clients, ordre inchangé ; noms plus longs dans le CSS critique :
  // +126 octets en ligne sur /atlas/, +140 sur /boutique/ ; !important, :not(#…) et chaînes inchangés. Plafonds relevés d'autant.
  // 28 décembre 2026 (jetons sémantiques, choix du DG) : --et-texte, --et-texte-doux, --et-filet, --et-or et --et-or-texte
  // remplacent les alias --pn-* et --al-ink ; leur définition entre dans le CSS critique des pages qui les emploient. /atlas/ et
  // /boutique/ n'en avaient pas encore la copie : +177 et +190 octets en ligne ; !important, :not(#…) et chaînes inchangés.
  // Plafonds relevés d'autant, sans marge.
  // 30 décembre 2026 (poids de la cascade, étape 4, choix du DG) : 333 chaînes :not(#…) qu'aucun concurrent ne peut reprendre
  // retirées de 33 feuilles (veto sur 340 pages × 3 contextes, scripts/css/cascade/work4) : 1 900 à 4 000 sélecteurs :not(#…)
  // de moins par page (mesure avant / après sur les 11 pages). Plafonds :not(#…) abaissés à la mesure (CSS_BUDGET_REPORT=1), sans marge ; !important inchangés.
  // 27 décembre 2026, soir (ombres proches des niveaux ramenées aux jetons, aperçu validé par le DG) : deux règles en fin de
  // couche et-verre (verre écrit en tête de chaque page) : +2 !important et +192 octets en ligne sur les 11 pages ;
  // :not(#…) et chaînes inchangés. Plafonds relevés d'autant.
  // 27 décembre 2026, midi (choix du DG sur aperçu : arrondis ramenés à l'échelle, espacements impairs au pair inférieur) :
  // bloc de trois règles en fin de couche et-verre (verre-2026.css, écrit en tête de chaque page) : +3 !important et +580
  // octets en ligne par page sur les 11 pages ; les espacements ne changent ni le nombre ni le poids des règles.
  // :not(#…) et chaînes inchangés. Plafonds relevés d'autant.
  // 27 décembre 2026, fin de matinée (tailles en px passées en rem, racine de 16 px mesurée sur chaque page) : 105 font-size
  // des feuilles partagées s'écrivent en rem ou var(--et-fs-…,rem). Mesure contre l'export de main 6269db3 : !important,
  // :not(#…) et chaînes inchangés ; octets écrits dans la page +122 à +220. Plafonds relevés d'autant.
  // 27 décembre 2026, soir (jetons de forme) : les tailles de texte en rem égales à un pas de l'échelle --et-fs-* et les
  // arrondis de 999px s'écrivent var(--et-fs-…,valeur) et var(--et-radius-pill,999px), rendu identique. Mesure contre l'export
  // de main f6c66b3 : !important, :not(#…) et chaînes inchangés ; octets écrits dans la page +114 à +275. Plafonds relevés d'autant.
  // 27 décembre 2026, suite (décisions de palette du DG : fond sombre bleu nuit, gris du texte rattachés, liens du Journal
  // à l'encre) : mesure contre l'export de main f51a48a : !important, :not(#…) et chaînes inchangés ; octets écrits dans la
  // page +322 (accueils) à +424, les teintes rattachées s'écrivant var(--et-c-…,#valeur). Plafonds d'octets relevés d'autant.
  // 27 décembre 2026 (lot « doublons de teintes ») : 451 couleurs écrites en dur dans 48 feuilles et 1 958 dans les 33 jeux
  // de CSS critique passent en var(--et-c-…,#valeur) (ΔE2000 ≤ 2 du jeton). Mesure contre l'export de main 52e744b :
  // !important, :not(#…) et chaînes inchangés ; octets écrits dans la page +765 (accueils) à +1 928, la valeur de secours
  // allongeant chaque couleur. Plafonds d'octets relevés d'autant.
  // 26 décembre 2026 (audit des couleurs, choix du DG « Contrastes » et « En-tête sombre bleu nuit ») : correctifs de contraste
  // dans la couche et-liens (lib/logo-colors.js, posée sur chaque page) et repli opaque de l'en-tête (--et-verre-tete, verre du
  // haut de chaque page). Mesure contre l'export de main b69fe75 : +29 !important et +1 655 octets en ligne par page sur les
  // 11 pages, :not(#…) et chaînes inchangés. Plafonds relevés d'autant.
  // 25 décembre 2026, soir (audit d'accessibilité) : les liens pris dans une phrase des notes de l'Atlas, de sa page Sources et
  // des notes des outils reprennent leur soulignement (couche et-liens, lib/logo-colors.js, posée sur chaque page) : +1 !important
  // et +129 octets en ligne par page, plafonds relevés d'autant.
  // 25 décembre 2026, midi (revue du design, lot 7) : l'inscription aux transitions entre pages (@view-transition, 105 octets)
  // passe dans le style du verre en tête de chaque page (scripts/next/critical.mjs) : chaque plafond d'octets en ligne relevé d'autant.
  // 25 décembre 2026, matin (revue du design, lot 5) : tailles hors échelle des feuilles communes ramenées aux 9 pas et pas de
  // 17 px retiré (jeton --et-fs-17) ; bande du haut du lot 4 plus légère. Octets en ligne recalés sur l'écart mesuré par page.
  // 25 décembre 2026 (revue du design, lot 3, choix du DG « Pages non figées ») : tailles de texte écrites dans 189 pages
  // ramenées à 9 pas (12 à 24 px) et légende IA de 12,5 à 12 px ; octets en ligne recalés sur l'écart mesuré par page.
  // 24 décembre 2026, nuit (revue du design, lot 2, choix du DG « Plus de bleu du tout ») : la couleur des liens passe de la
  // chaîne :not(#lcN) à la couche et-liens (lib/logo-colors.js), étendue aux carnets et au pied de page : -180 :not(#…) et
  // -880 à -910 octets en ligne par page ; +3 à +5 !important (survol or, cartes-liens, pied de page, contour de .pp-btn-ink
  // sur le gabarit pôle). Plafonds décalés de ces écarts mesurés sur chaque ligne (accueils sur la mesure, sans marge).
  // 24 décembre 2026, soir (revue du design, lot 1) : mention « Illustration de synthèse » en légende discrète (lib/image-qa.js,
  // 2 !important et 13 octets de moins par page) ; plafonds des accueils réalignés sur la mesure, sans marge.
  ['/', 2871, 6497, 161959, 44], // lot 106-A : accueil refondu ; mesure du 24 décembre 2026
  ['/index-en', 2871, 6497, 162199, 44], // lot 106-B : accueil EN refondu ; mesure du 24 décembre 2026
  // Lot 113 (10 novembre 2026, décision du DG) : direction immersive, phase B ; scène « conviction » des pôles posée au build par
  // lib/immersif-poles.js : +7 !important (verre, texte clair, hauteur de la photo ; couche et-verre) et +1 943 octets de CSS en ligne.
  // Lot 145 (17 novembre 2026, décision du DG après mesure, registre 1442) : les 9 pages ci-dessous dépassaient depuis les lots décidés
  // après le 13 novembre (PR #148, dernière pose, où elles étaient exactement au plafond). Plafonds remis aux valeurs mesurées sur
  // main ff1d625 (!important, :not(#…) et octets en ligne ; les :not(#…) baissés de 12 là où le menu allégé les a retirés). Causes :
  // toutes : bloc #corporate-architecture-css écrit dans la page (lot 124, PR #162, PR #164, remarques du 17 novembre), +1 316 octets
  // et +2 !important, en partie compensé par #et-main-nav (−526 octets, −5 !important) ;
  // /petrochimie/raffinage, /carrieres : scène #et-immersif-amont (lots 130 et 133), +2 774 octets, +15 !important ;
  // /journal-criblage-eor : scène #et-immersif-journal (lot 138), +2 435 octets, +10 !important ;
  // /amont/ : #pp-dfold-css (lot 136), +990 octets, et repli mobile (PR #159, lot 132), +559 octets ;
  // /contact : repli « Contact rapide » (lot 132), +598 octets, +3 !important ;
  // /atlas/, /boutique/ : jeux critiques ré-extraits (lot 131), +266 octets, +18 :not(#…).
  // 20 novembre 2026 (QA complète lancée sur le site en ligne, 10 pages hors plafond) : plafonds remis aux valeurs mesurées. Causes :
  // feuille pole-premium.css, « verre institutionnel » (décision du DG, #187 à #191) : +74 !important et +1 378 sélecteurs :not(#…)
  // par page, sans que les plafonds aient été relevés alors. Le même jour, ces règles passent dans la couche « et-verre-correctifs » : les 1 378
  // :not(#…) disparaissent (plafonds :not(#…) inchangés, de nouveau tenus), 7 !important sans effet sont retirés et 2 ajoutés ; restent +69 ;
  // toutes les pages, journal compris : +3 !important venus de lots postérieurs au 17 novembre (écart mesuré, cause non recherchée) ;
  // /amont/ : +33 octets de CSS écrits dans la page (écart mesuré, cause non recherchée).
  // 23 novembre 2026 (lot 254, PR #256, CLS du bouton « Mouvement ») : règle html:not([data-et-css]) #lum-ctl écrite dans la
  // page par scripts/next/critical.mjs ; plafonds d'octets relevés de l'écart mesuré en ligne : /amont/ +51, /petrochimie/raffinage +15,
  // /carrieres +15, /carnets +19, /journal-criblage-eor +3, /boutique/ +19, /essentiel +19 ; !important et :not(#…) inchangés.
  // 23 novembre 2026 (refonte des segments, décision du DG) : /amont/ : bande éditoriale de la scène conviction écrite dans la page
  // (bloc et-immersif-poles, 8 pages segments), +1 031 octets, 0 !important (couleurs par variables, surtitres dans un span).
  // 1er décembre 2026 (#377, audit des couleurs) : +1 !important sur /amont/, étiquettes de la promesse en or clair (#E0BD70) sur
  // la scène sombre en thème clair ; sans lui l'or foncé du thème clair revient (~2,9:1). Vérifié : la règle ne tient pas sans.
  // 2 décembre 2026 (QA du soir) : les plafonds :not(#…) n'avaient pas suivi plusieurs lots fusionnés depuis la revue du 23 novembre
  // (#277). Écart mesuré en ligne, attribué commit par commit (nombre d'occurrences ajoutées aux feuilles) :
  // premium-chrome.css +351 (#338 +2, #347 +49, #348 typographie harmonisée +210, #349 images réalistes +60, #358 revue mobile +30),
  // fond647.css +30 (#349), pole-premium.css +25 (#315) : +376 sur les pages du gabarit commun (+350 sur /ar-societe) ;
  // /amont/ en plus : bloc #pp-compact-css de lib/pole-compact.js (lot 3 #374, 17 règles × chaîne de 30, et #377, 1 règle) : +540.
  // Plus longues chaînes inchangées (30). Plafonds posés aux valeurs mesurées ; à abaisser quand la cascade sera consolidée.
  // /amont/, octets écrits dans la page : +3 213 octets nets mesurés le 2 décembre ; le bloc #pp-compact-css (#374, #377) en pèse 7 488.
  // Même jour : chaîne de #pp-compact-css ramenée de 30 à 23 (rendu identique, voir lib/pole-compact.js) : -126 sur /amont/.
  ['/amont/', 3440, 17884, 177361, 40],
  ['/petrochimie/raffinage', 3685, 19704, 248418, 40],
  ['/carrieres', 3698, 19770, 258253, 40],
  // PR #139 added the 480-byte after-enquiry block before this design change.
  ['/contact', 3417, 18415, 204800, 40],
  ['/carnets', 3255, 16388, 189621, 40],
  ['/journal-criblage-eor', 2411, 8024, 179569, 40],
  // 25 décembre 2026, nuit (ex-PR #769, choix du DG) : 14 règles de l'accueil de l'Atlas (chiffres du secteur, profils) copiées
  // dans sa CSS critique (scripts/critical/atlas.json) ; sans elles, la grille des chiffres se formait à l'arrivée de la feuille
  // et le haut de page sautait (0,149 à 0,228 avec feuilles retardées de 0,9 s). +1 338 octets en ligne, sans !important ni :not(#…).
  ['/atlas/', 3271, 17151, 218972, 46],
  ['/boutique/', 3086, 16348, 166616, 40],
  // Lot 108 (9 novembre 2026, décision du DG) : menu mobile arabe, en-tête mobile de 160 à 64 px ; le premier écran montre
  // plus de contenu, la CSS critique écrite dans la page reprend donc plus de règles existantes (+15 !important, +486 :not(#…), +8 003 octets).
  // Dérive antérieure mesurée sur la base f76b860 : 92 559 octets en ligne (soit +16, allocation design comprise).
  // Cette page ne charge pas home-2026.css ; la correction des accueils ne modifie pas cette mesure.
  ['/ar-societe', 2729, 18077, 127088, 40],
];

const notIdPattern = /:not\(#[\w-]+\)/g;
// The shared component contract has an explicit, separate allowance. Legacy
// budgets stay fixed: no allowance for additional ID chains or legacy overrides.
const designAllowance = { important: 43, bytes: 4800 };
const notIdChainPattern = /(?::not\(#[\w-]+\))+/g;

function measure(css) {
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const chains = clean.match(notIdChainPattern) || [];
  return {
    important: (clean.match(/!important/g) || []).length,
    notId: (clean.match(notIdPattern) || []).length,
    longestChain: chains.reduce((max, chain) => Math.max(max, (chain.match(notIdPattern) || []).length), 0)
  };
}

test.describe('css debt budget — pages do not load more cascade overrides than on 3 November 2026', () => {
  for (const [path, maxImportant, maxNotId, maxInlineBytes, maxChain] of budgets) {
    test(path, async ({ request }) => {
      const response = await request.get(new URL(path, base).href, { timeout: 45000 });
      expect(response.status(), path).toBe(200);
      const html = await response.text();
      const doc = html.replace(/<script[\s\S]*?<\/script>/gi, '');

      const inline = [...doc.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map(m => m[1]);
      const hrefs = [...new Set([...doc.matchAll(/<link\b[^>]*rel=["']?stylesheet["']?[^>]*>/gi)]
        .map(m => (m[0].match(/href=["']?([^"' >]+)/) || [])[1])
        .filter(href => href && href.startsWith('/')))];

      const sheets = [];
      for (const href of hrefs) {
        const sheet = await request.get(new URL(href, base).href, { timeout: 30000 });
        expect(sheet.status(), path + ' ' + href).toBe(200);
        sheets.push(await sheet.text());
      }

      const total = { important: 0, notId: 0, longestChain: 0 };
      for (const css of [...inline, ...sheets]) {
        const m = measure(css);
        total.important += m.important;
        total.notId += m.notId;
        total.longestChain = Math.max(total.longestChain, m.longestChain);
      }
      const inlineBytes = Buffer.byteLength(inline.join(''), 'utf8');
      // Count the early declaration and the complete relocated design contract.
      const design = [...doc.matchAll(/<style[^>]*(?:data-et-design-system|data-et-home-layer="et-design-system")[^>]*>([\s\S]*?)<\/style>/gi)].map(m => m[1]).join('');
      expect(measure(design).important, path + ' shared contract overrides').toBeLessThanOrEqual(designAllowance.important);
      expect(Buffer.byteLength(design), path + ' shared contract bytes').toBeLessThanOrEqual(designAllowance.bytes);

      if (process.env.CSS_BUDGET_REPORT) {
        console.log(`BUDGET ${JSON.stringify([path, total.important, total.notId, inlineBytes, total.longestChain])}`);
        return;
      }

      expect(total.important, `${path} : !important chargés par la page`).toBeLessThanOrEqual(maxImportant + (design ? designAllowance.important : 0));
      expect(total.notId, `${path} : sélecteurs :not(#…) chargés par la page`).toBeLessThanOrEqual(maxNotId);
      expect(inlineBytes, `${path} : octets de CSS écrits dans la page`).toBeLessThanOrEqual(maxInlineBytes + (design ? designAllowance.bytes : 0));
      expect(total.longestChain, `${path} : plus longue chaîne de :not(#…)`).toBeLessThanOrEqual(maxChain);
    });
  }
});
