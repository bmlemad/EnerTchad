import { withSustainabilityDashboard } from './sustainability-dashboard.js';
import { withHseIndicators } from './hse-indicators.js';
import { withImageQa } from './image-qa.js';
import { withMapSystem } from './map-system.js';
import { withPriorityImagery } from './priority-imagery.js';
import { withJournalIllustrations } from './journal-illustrations.js';
import { withPolePhotography } from './pole-photography.js';
import { withTchadiumPositioning } from './tchadium-positioning.js';
import { withVisualCoherence } from './visual-coherence.js';
import { withStimBrands } from './stim-brands.js';
import { withSegmentTopics } from './segment-topics.js';
import { withSpeculation } from './speculation.js';
import { withStimSchema } from './stim-schema.js';
import { withEnShareImages } from './en-share-images.js';
import { withPageShare } from './page-share.js';
import { withStructureReview } from './structure-review.js';
import { withDesignSystem } from './design-system.js';
import { withClientQaFixes } from './client-qa-fixes.js';
import { withVisualPriorities } from './visual-priorities.js';
import { withImageCollection } from './image-collection.js';
import { withRealisticImages } from './realistic-images.js';
import { withNavigationReview } from './navigation-review.js';
import { withProjectArchitecture } from './project-architecture.js';
import { withMainNav } from './main-nav.js';
import { withMobileBar } from './mobile-bar.js';
import { withHomeSignature } from './home-signature.js';
import { withHomeMaquette } from './home-maquette.js';
import { withNationalProgramme } from './national-programme.js';
import { withLocalContent } from './local-content.js';
import { withNationalProgrammeLocales } from './national-programme-locales.js';
import { withRigRigCoherence } from './rig-rig-coherence.js';
import { withMonoCountry } from './mono-country.js';
import { withProjectClaims } from './project-claims.js';
import { withEnquiryExpectations } from './enquiry-expectations.js';
import { withArNav } from './ar-nav.js';
import { withImmersifPoles } from './immersif-poles.js';
import { withImmersifAmont } from './immersif-amont.js';
import { withImmersifJournal } from './immersif-journal.js';
import { withPoleFolds } from './pole-folds.js';
import { withPoleCompact } from './pole-compact.js';
import { withLatestRelease, withLatestNews } from './latest-release.js';
import { withStructuredSlogan } from './structured-slogan.js';
import { withBlockFolds } from './block-folds.js';
import { withLegacyGrids } from './legacy-grids.js';
import { withPageFolds } from './page-folds.js';
import { withMobileFixes } from './mobile-fixes.js';
import { withButtonCoherence } from './button-coherence.js';
import { withSearchIndexVersion } from './search-index-version.js';
import { withQualifiedEnquiries } from './qualified-enquiries.js';
import { withBusinessJourneys } from './business-journeys.js';
import { withReleasesByMonth } from './releases-by-month.js';
import { withSingleSource } from './single-source.js';
import { withSingleLinkArrow } from './link-arrows.js';
import { withInvestorCompact } from './investor-compact.js';
import { withPageToc } from './page-toc.js';
import { withLogoColors } from './logo-colors.js';
import { withExternalLinks } from './external-links.js';
import { withDownloadLabels } from './download-labels.js';
import { withHeroAvif } from './hero-avif.js';
import { withAriaGroups } from './aria-groups.js';
import { withArchitectureWayfinding, withEditorialType, withAccessibleBackToTop } from './corporate-architecture.js';
// The EnerTchad channel is pending Google verification. Do not link a personal channel.
// Text colours carry !important inline: the light-theme sheets repaint every footer span (#2a3648 !important),
// which left "— Bientôt disponible" at 1.25:1 on the badge background (WCAG 1.4.3).
const YOUTUBE_BADGE = false;
export function withYouTubeBadge(html) {
  html = withProjectArchitecture(html);
  html = withNationalProgramme(html);
  html = withNationalProgrammeLocales(html);
  html = withLocalContent(html);
  html = withHseIndicators(html);
  html = withRigRigCoherence(html);
  html = withDesignSystem(html);
  html = withClientQaFixes(html);
  html = withVisualPriorities(html);
  html = withBusinessJourneys(html);
  html = withQualifiedEnquiries(html);
  html = withSearchIndexVersion(html);
  html = withEnShareImages(html); // 1er décembre 2026 : images de partage anglaises sur les pages lang="en"
  html = withMainNav(html); // lot 80 : menu principal unique, avant la revue de navigation
  html = withArNav(html); // lot 108 : menu mobile des pages arabes
  html = withMobileBar(html); // 13 décembre 2026 : barre du bas mobile sur les pages qui n'en avaient pas
  html = withImmersifPoles(html); // lot 113 : scène et pastilles d'état sur les pages d'entrée des pôles
  html = withImmersifAmont(html); // lot 122 : scène « ce que nous mettons en œuvre » sur dix pages sous /amont
  html = withImmersifJournal(html); // lot 138 : scène immersive dans les articles du journal (33 FR, 33 EN)
  html = withPoleCompact(html); // 1er décembre 2026 (lot 3) : pages d'entrée des segments industriels raccourcies
  html = withPoleFolds(html); // lot 136 : le détail des pages de pôle se replie sous son titre
  html = withHomeMaquette(html);
  html = withLatestRelease(html); // 17 novembre 2026 : ligne « Dernier communiqué » sous le héros de l'accueil
  html = withLatestNews(html); // 23 novembre 2026 : bloc « Actualités » de l'accueil, trois derniers communiqués
  html = withStructuredSlogan(html); // lot 144 : slogan du JSON-LD Organization = slogan de l'en-tête
  html = withBlockFolds(html); // lot 137 : la suite des blocs longs se replie (Investisseurs, Services parapétroliers)
  html = withLegacyGrids(html); // lot 142 : page Distribution, conteneurs en pleine largeur au lieu de colonnes de 266 px
  html = withPageFolds(html); // lot 147 : Produits raffinés et Réseau de stations, chapitres repliés
  html = withNavigationReview(html);
  html = withMobileFixes(html); // audit design du 20 novembre : slogan du pied de page et image des bandes sur mobile
  html = withButtonCoherence(html); // audit design du 20 novembre : trois boutons ramenés au bouton d'action maison
  html = withArchitectureWayfinding(html);
  html = withEditorialType(html);
  html = withAccessibleBackToTop(html);
  html = withPageShare(html);
  html = withImageCollection(html);
  html = withRealisticImages(html); // 30 novembre 2026 (décision du DG) : uniquement des images réalistes
  html = withStructureReview(html);
  html = withTchadiumPositioning(html);
  html = withStimBrands(html);
  html = withStimSchema(html); // 18 décembre 2026 (audit OFS, R3) : STIM SA en subOrganization, service OFS fourni par STIM SA
  html = withSegmentTopics(html); // 15 décembre 2026 (DG) : chaque sujet rangé sous son segment, liste complète sur la page du segment
  html = withReleasesByMonth(html); // 28 novembre 2026 : communiqués, index par mois
  html = withSingleSource(html); // 14 décembre 2026 (DG) : une page source par sujet — liste des communiqués résumée, kit presse sur /presse
  html = withSingleLinkArrow(html); // 28 novembre 2026 : une seule flèche sur les liens d’action
  html = withVisualCoherence(html);
  html = withInvestorCompact(html); // 1er décembre 2026 : Investisseurs plus courte sur mobile (grilles, agenda défilant)
  html = withLogoColors(html);
  html = withImageQa(html); // QA : cadrage formation, station mobile et crédits lisibles // 1er décembre 2026 (décision du DG) : bleu du logo sur les liens, statuts or / bleu / vert
  html = withPriorityImagery(html);
  html = withJournalIllustrations(html);
  html = withPolePhotography(html);
  html = withMapSystem(html);
  html = withMonoCountry(html);
  html = withSustainabilityDashboard(html);
  html = withProjectClaims(html);
  html = withEnquiryExpectations(html);
  html = withPageToc(html); // 25 décembre 2026 (lots 4 et 5 du design) : sommaire en colonne fixe sur ordinateur large (Investisseurs, Groupe, Réseau) ; après les réécritures de vocabulaire, pour reprendre les titres définitifs
  html = withHomeSignature(html); // Signature 2027: only the three public home routes
  html = withHeroAvif(html); // 12 décembre 2026 (QA-07) : image d'en-tête en AVIF quand la variante existe
  html = withDownloadLabels(html); // 8 décembre 2026 (QA-05) : format et poids des fichiers liés
  html = withExternalLinks(html); // 8 décembre 2026 (QA-16) : liens sortants en nouvel onglet, rel="noopener noreferrer"
  html = withSpeculation(html); // 17 décembre 2026 : préchargement des liens internes au survol ou à l'appui
  html = withAriaGroups(html); // 25 décembre 2026 (audit d'accessibilité) : blocs nommés par aria-label annoncés (role="group")
  // 17 novembre 2026 (décision du DG) : la pastille « YouTube — Bientôt disponible » n'est plus ajoutée au pied de page ;
  // elle reviendra, comme lien, quand la chaîne sera vérifiée. Le reste de la chaîne de transformations ne change pas.
  if (!YOUTUBE_BADGE || html.includes('data-social="youtube"') || !/<\/footer>/i.test(html)) return html;
  const language = html.match(/<html\b[^>]*\blang=["']([^"']+)/i)?.[1] || 'fr';
  const status = language.startsWith('ar') ? 'قريبًا' : language.startsWith('en') ? 'Coming soon' : 'Bientôt disponible';
  const badge = `<div data-social="youtube" style="display:flex;justify-content:center;align-items:center;gap:8px;flex-wrap:wrap;width:fit-content;max-width:calc(100% - 40px);margin:16px auto;padding:10px 16px;border-radius:12px;background:#172638;font:500 13px/1.5 system-ui,sans-serif;color:#f5f7fa"><svg xmlns="http://www.w3.org/2000/svg" width="28" height="20" viewBox="0 0 28 20" aria-hidden="true" focusable="false"><rect width="28" height="20" rx="5" fill="#ff0000"/><path d="M11 5.5v9l8-4.5z" fill="#fff"/></svg><span style="color:#f5f7fa!important;-webkit-text-fill-color:#f5f7fa!important">YouTube</span><span style="color:#c9d3df!important;-webkit-text-fill-color:#c9d3df!important">— ${status}</span></div>`;
  return html.replace(/<\/footer>/i, badge + '</footer>');
}
