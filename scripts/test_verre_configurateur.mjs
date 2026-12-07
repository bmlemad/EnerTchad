// Verre clair du Configurateur (7 décembre 2026) : l'application compilée à part ne reçoit pas verre-2026.css ;
// sa feuille (scripts/configurator-visual.css, injectée dans la page par scripts/apply_visual_polish.py) porte la
// recette en thème clair. Ce test vérifie la recette, que la page publiée contient bien la feuille à jour, et que
// la devise du pied du site garde son encre de titre.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('./configurator-visual.css', import.meta.url), 'utf8');
const page = readFileSync(new URL('../Configurateur_Service_Integre_v2.html', import.meta.url), 'utf8');
const verre = readFileSync(new URL('../assets/chrome/verre-2026.css', import.meta.url), 'utf8');

test('Configurateur : cartes en verre clair, fond de lumières, menus opaques', () => {
  const light = src.split('\n').find(l => l.trim().startsWith('html.et-plight[data-et-visual="config"] {--cfg-card:'));
  assert.ok(light, 'jetons du verre clair absents');
  assert.ok(light.includes('--cfg-card:rgba(255,255,255,.5)!important'), 'cartes : blanc 50 % attendu');
  assert.ok(light.includes('radial-gradient('), 'fond de lumières absent');
  assert.ok(src.includes('[data-radix-popper-content-wrapper] [role] {background:var(--cfg-menu)!important}'), 'menus déroulants : fond opaque attendu');
});

test('Configurateur : la page publiée porte la feuille à jour', () => {
  assert.ok(page.includes('--cfg-card:rgba(255,255,255,.5)!important'), 'relancer scripts/apply_visual_polish.py (page_patch, config)');
});

test('pied du site : la devise garde l\'encre de titre', () => {
  assert.ok(/html\.et-plight footer\.pft p\.pft-motto\.pft-motto:not\(\.lum-panel \*\)\{color:#0a1a2f/.test(verre), 'règle de la devise absente ou moins spécifique que la règle générale');
});
