// Contrat du verre clair (thème clair) — regroupe les tests des lots du 7 décembre 2026 :
//  - lot A : derniers blocs sombres ou pleins passés au verre des surfaces (assets/chrome/verre-2026.css) ;
//  - lot B : deuxième recette (dégradés et flou sur le contenu) alignée sur celle des surfaces ;
//  - pied de page (footer.pft) en verre, logo clair, pictogrammes de contact lisibles ;
//  - Configurateur : application compilée à part, sa feuille (scripts/configurator-visual.css) porte la recette.
// Mesures communes : contraste WCAG calculé sur les deux pires arrêts du verre clair (blanc 50 % sur la lumière bleue
// et sur la lumière or du fond, arrêts de verre-2026.css). Texte : 4,5:1 ; élément graphique : 3:1.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const read = p => readFileSync(new URL(p, import.meta.url), 'utf8');
const VERRE = read('../assets/chrome/verre-2026.css').replace(/\/\*[\s\S]*?\*\//g, '');
const LINES = VERRE.split('\n');

const lum = hex => {
  const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(x => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * t + parseInt(b.slice(i, i + 2), 16) * (1 - t)).toString(16).padStart(2, '0')).join('');
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const WORST = [mix('#ffffff', '#dce9fa', 0.5), mix('#ffffff', '#f8e7c0', 0.5)];
const assertText = (colors, where) => {
  for (const c of new Set(colors.map(x => x.toLowerCase()))) for (const w of WORST) {
    const r = ratio(c, w);
    assert.ok(r >= 4.5, `${where} : ${c} sur ${w} : ${r.toFixed(2)}:1`);
  }
};

// ---- Lot A ----
test('lot A : chaque surface est en verre clair (blanc 50 %)', () => {
  const SURFACES = ['html.et-plight #et-status', 'html.et-plight #chantiers-nav', 'html.et-plight figure:is(.ppmap,.tp-map,.vcx)',
    'html.et-plight .atlas-note', 'html.et-plight summary.atl-h', 'html.et-plight #order', 'html.et-plight .ec-offer', 'html.et-jlight .jfoot'];
  const rule = VERRE.match(/([^{}]+)\{background-color:rgba\(255,255,255,\.5\)!important;[^}]*\}/g)?.find(r => r.includes('#et-status'));
  assert.ok(rule, 'règle de verre du lot A absente');
  for (const s of SURFACES) assert.ok(rule.includes(s), `surface absente de la règle : ${s}`);
});

test('lot A : les couleurs de texte tiennent 4,5:1 sur le verre clair', () => {
  const start = VERRE.indexOf('html.et-plight #et-status :is(');
  const end = VERRE.indexOf('html.et-plight :is(#cta-band,');
  assert.ok(start > -1, 'bloc de texte du lot A absent');
  const block = VERRE.slice(start, end > start ? end : undefined);
  // 27 déc. 2026 : couleurs passées aux variables de la palette (var(--et-…,#hex)), !important retiré là où rien ne concourt.
  const colors = [...block.matchAll(/(?:color|fill):(?:var\(--[a-z0-9-]+,)?(#[0-9a-fA-F]{6})\)?(?:!important)?/g)].map(m => m[1]);
  assert.ok(colors.length >= 8, `couleurs relevées : ${colors.length}`);
  assertText(colors, 'lot A');
});

// ---- Lot B ----
const LOT_B = LINES.find(l => l.startsWith('html.et-plight :is(#cta-band,'));

test('lot B : chaque famille passe au verre des surfaces, sans flou', () => {
  const FAMILIES = ['#cta-band', '.pgr a', '.jfoot .more a', '.jkey', '.lie558-c', '.lie560-c', '.ppl-tile', '.app-card', '.tool-card', '.tool-feature-card', '.card-m', '.pp-navcards', '.res .kpi'];
  assert.ok(LOT_B, 'règle du lot B absente');
  const list = LOT_B.slice(LOT_B.indexOf(':is(') + 4, LOT_B.indexOf('):not(')).split(',');
  for (const f of FAMILIES) assert.ok(list.includes(f), `famille absente : ${f}`);
  for (const d of ['background-color:var(--et-surface-verre)!important', 'background-image:none!important', 'backdrop-filter:none!important']) assert.ok(LOT_B.includes(d), `déclaration absente : ${d}`);
});

test('lot B : la rampe de sections et le bouton de défilement gardent leur flou', () => {
  for (const s of ['#secrail', '.scrollcue']) assert.ok(!LOT_B.includes(s), `${s} ne doit pas perdre son flou`);
});

// ---- Pied de page ----
const PIED = LINES.filter(l => l.startsWith('html.et-plight footer.pft'));

test('pied : verre des surfaces en thème clair', () => {
  const base = PIED.find(l => l.startsWith('html.et-plight footer.pft{'));
  assert.ok(base && /background-color:var\(--et-surface-verre\)(!important)?[;}]/.test(base) && /background-image:none(!important)?[;}]/.test(base), 'règle de verre du pied absente'); // 7 décembre 2026 : !important retiré là où aucune règle concurrente ne pose d'image
});

test('pied : logo clair en thème clair, fichier présent', () => {
  const m = PIED.join('\n').match(/img\.et-logo\{content:url\(([^)]+)\)\}/);
  assert.ok(m, 'remplacement du logo absent');
  assert.ok(existsSync(new URL('..' + m[1], import.meta.url)), `logo introuvable : ${m[1]}`);
  assert.ok(!m[1].includes('sombre'), 'le logo de thème clair ne doit pas être la version sombre');
});

test('pied : texte à 4,5:1, pictogrammes de contact à 3:1', () => {
  const colors = [...PIED.join('\n').matchAll(/(?:^|[;{])color:(?:var\(--[a-z0-9-]+,)?(#[0-9a-fA-F]{6})\)?(?:!important)?/gm)].map(m => m[1]);
  assert.ok(colors.length >= 5, `couleurs relevées : ${colors.length}`);
  assertText(colors, 'pied');
  const icons = PIED.filter(l => l.includes('.pft-contact'));
  assert.equal(icons.length, 3, 'trois pictogrammes de contact attendus');
  for (const l of icons) {
    const s = (l.match(/stroke=%22%23([0-9A-Fa-f]{6})/) || [])[1];
    assert.ok(s, 'trait du pictogramme introuvable');
    assert.ok(ratio('#' + s, '#ffffff') >= 3, `#${s} sur blanc : ${ratio('#' + s, '#ffffff').toFixed(2)}:1`);
  }
});

test('pied : la devise garde l\'encre de titre', () => {
  assert.ok(/html\.et-plight footer\.pft p\.pft-motto\.pft-motto:not\(\.lum-panel \*\)\{color:(?:var\(--et-c-encre-nuit,)?#0a1a2f/.test(VERRE), 'règle de la devise absente ou moins spécifique que la règle générale');
});

// ---- Configurateur ----
test('Configurateur : cartes en verre clair, fond de lumières, menus opaques', () => {
  const src = read('./configurator-visual.css');
  const light = src.split('\n').find(l => l.trim().startsWith('html.et-plight[data-et-visual="config"] {--cfg-card:'));
  assert.ok(light, 'jetons du verre clair absents');
  assert.ok(light.includes('--cfg-card:rgba(255,255,255,.5)!important'), 'cartes : blanc 50 % attendu');
  assert.ok(light.includes('radial-gradient('), 'fond de lumières absent');
  assert.ok(src.includes('[data-radix-popper-content-wrapper] [role] {background:var(--cfg-menu)!important}'), 'menus déroulants : fond opaque attendu');
});

test('Configurateur : la page publiée porte la feuille à jour', () => {
  assert.ok(read('../Configurateur_Service_Integre_v2.html').includes('--cfg-card:rgba(255,255,255,.5)!important'), 'relancer scripts/apply_visual_polish.py (page_patch, config)');
});
