import { withProjectFactsheets } from './project-factsheets.js';
import { withProjectStatus } from './project-status.js';

const updates = {
  '/projets': [
    ['12 stations · cible', '12 stations fixes EnerTchad · cible'],
    ['chantiers et zones rurales — au prix ARSAT.', 'chantiers et zones rurales, au tarif ARSAT applicable sous réserve d’homologation.']
  ],
  '/projets-en': [
    ['Satellite units to refine here rather than import. Trains of 500 to 2,000 b/d, deployed in stages; cumulative capacity set after the feasibility study.',
      'Modular refining in Chad. The first proposed site is <a href="/petrochimie/rig-rig-en">Rig-Rig (Kanem)</a>, subject to studies, approvals and funding. Indicative capacity is 500 to 2,000 b/d per train, with any expansion subject to feasibility.'],
    ['12 stations · target', '12 fixed EnerTchad stations · target'],
    ['worksites and rural areas — at the ARSAT price.', 'worksites and rural areas, at the applicable ARSAT tariff, subject to approval.']
  ],
  '/cibles-2030': [
    ['data-count="12" data-suffix=" stations">12 stations', 'data-count="12" data-suffix=" stations fixes">12 stations fixes'],
    ['Cible · stations fixes et stations mobiles, au prix ARSAT partout.',
      'Cible du réseau fixe de stations EnerTchad. Les unités mobiles font l’objet d’un volet distinct. Tarif ARSAT applicable sous réserve d’homologation.'],
    ['Dans le Kanem, au pied des champs, des trains modulaires 500–2 000 b/j alimentés par le brut de Sédigui et de Rig-Rig.',
      'Dans le Kanem, des trains modulaires de 500 à 2 000 b/j par train sont envisagés. L’approvisionnement à partir de Sédigui et de Rig-Rig dépend des études et des accords nécessaires.']
  ],
  '/cibles-2030-en': [
    ['data-count="12" data-suffix=" stations">12 stations', 'data-count="12" data-suffix=" fixed stations">12 fixed stations'],
    ['Target · fixed and mobile stations, at the ARSAT price everywhere.',
      'Target for the fixed EnerTchad station network. Mobile units form a separate part of the programme. The applicable ARSAT tariff is subject to approval.'],
    ['In Kanem, beside the fields, modular 500–2,000 b/d trains fed by crude from Sédigui and Rig-Rig.',
      'In Kanem, modular trains of 500 to 2,000 b/d per train are envisaged. Supply from Sédigui and Rig-Rig depends on studies and the necessary agreements.']
  ],
  '/petrochimie/rig-rig': [
    ['Le schéma retenu démarre d’emblée à 2 000 barils par jour ; l’étude de faisabilité devra le confirmer.',
      'Le scénario à l’étude retient une hypothèse de 2 000 barils par jour pour le premier train, à confirmer par l’étude de faisabilité.'],
    ['Un site dimensionné pour trois trains, soit jusqu’à 6 000 barils par jour.',
      'Une emprise envisagée pour accueillir jusqu’à trois trains. La capacité cumulée de 6 000 barils par jour correspond à une hypothèse d’extension soumise à faisabilité.']
  ],
  '/petrochimie/rig-rig-en': [
    ['The selected scheme starts at 2,000 barrels per day from the outset; the feasibility study will have to confirm it.',
      'The scenario under study assumes 2,000 barrels per day for the first train, subject to the feasibility study.'],
    ['A site sized for three trains, up to 6,000 barrels per day.',
      'A site footprint envisaged for up to three trains. A cumulative capacity of 6,000 barrels per day is an expansion scenario subject to feasibility.']
  ],
  '/aval/': [
    ['L’approvisionnement des professionnels d’abord, puis un réseau de stations et des stations mobiles — <strong>au prix homologué, partout et sans rupture</strong>.',
      'L’approvisionnement des professionnels d’abord ; réseau de stations et unités mobiles à l’étude. EnerTchad vise <strong>le prix homologué, partout et sans rupture</strong>.'],
    ['prix ARSAT partout au Tchad', 'tarif ARSAT applicable sous réserve d’homologation'],
    ['au prix ARSAT partout.', 'au tarif ARSAT applicable, sous réserve d’homologation.'],
    ['12 stations · cible', '12 stations fixes EnerTchad · cible'],
    ['Prix ARSAT homologué', 'Tarif sous réserve d’homologation']
  ],
  '/pole-aval-en': [
    ['Supply to professional customers first, then a station network and mobile stations — <strong>at the approved price, everywhere and without shortages</strong>.',
      'Supply to professional customers first; a station network and mobile units are under study. EnerTchad aims for <strong>the approved price, everywhere and without shortages</strong>.'],
    ['at the ARSAT price everywhere.', 'at the applicable ARSAT tariff, subject to approval.'],
    ['12 stations · target', '12 fixed EnerTchad stations · target'],
    ['Approved ARSAT price', 'Tariff subject to approval']
  ],
  '/aval/reseau': [['Prix ARSAT homologué', 'Tarif sous réserve d’homologation']],
  '/aval/reseau-en': [['Approved ARSAT price', 'Tariff subject to approval']],
  '/ar-aval': [['محطات مدروسة ومحطات متنقلة تصل القرى — قليلة لكن في مكانها.',
    'يستهدف مشروع شبكة تشاديوم ١٢ محطة ثابتة. وتُدرس الوحدات المتنقلة ضمن مسار منفصل لخدمة المناطق البعيدة. ويظل تطبيق التعرفة خاضعًا للاعتماد.']]
};

export function withProjectClaims(html) {
  const route = html.match(/<link\b[^>]*rel="canonical"[^>]*href="https:\/\/enertchad\.com([^"?#]*)/)?.[1];
  for (const [published, clarified] of updates[route] || []) {
    html = html.replaceAll(published, clarified);
  }
  return route ? withProjectFactsheets(withProjectStatus(html, route), route) : html;
}
