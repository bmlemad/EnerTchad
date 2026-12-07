// Pied de page en verre clair (7 décembre 2026) : en thème clair, footer.pft passe au verre des surfaces
// (assets/chrome/verre-2026.css). Ce test vérifie le verre, le logo clair (fichier présent), le contraste du texte
// (4,5:1) et des pictogrammes de contact (3:1, élément graphique) sur les deux pires arrêts du verre clair.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const css = readFileSync(new URL('../assets/chrome/verre-2026.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const lines = css.split('\n').filter(l => l.startsWith('html.et-plight footer.pft'));
const lum = hex => { const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(x => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * t + parseInt(b.slice(i, i + 2), 16) * (1 - t)).toString(16).padStart(2, '0')).join('');
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const WORST = [mix('#ffffff', '#dce9fa', 0.5), mix('#ffffff', '#f8e7c0', 0.5)];

test('pied : verre des surfaces en thème clair', () => {
  const base = lines.find(l => l.startsWith('html.et-plight footer.pft{'));
  assert.ok(base && base.includes('background-color:var(--vc-verre)!important') && base.includes('background-image:none!important'), 'règle de verre du pied absente');
});

test('pied : logo clair en thème clair, fichier présent', () => {
  const m = lines.join('\n').match(/img\.et-logo\{content:url\(([^)]+)\)\}/);
  assert.ok(m, 'remplacement du logo absent');
  assert.ok(existsSync(new URL('..' + m[1], import.meta.url)), `logo introuvable : ${m[1]}`);
  assert.ok(!m[1].includes('sombre'), 'le logo de thème clair ne doit pas être la version sombre');
});

test('pied : texte à 4,5:1, pictogrammes de contact à 3:1', () => {
  const colors = [...lines.join('\n').matchAll(/(?:^|[;{])color:(#[0-9a-fA-F]{6})!important/gm)].map(m => m[1].toLowerCase());
  assert.ok(colors.length >= 5, `couleurs relevées : ${colors.length}`);
  for (const c of new Set(colors)) for (const w of WORST) assert.ok(ratio(c, w) >= 4.5, `${c} sur ${w} : ${ratio(c, w).toFixed(2)}:1`);
  const icons = lines.filter(l => l.includes('.pft-contact'));
  assert.equal(icons.length, 3, 'trois pictogrammes de contact attendus');
  for (const l of icons) {
    const s = decodeURIComponent((l.match(/stroke=%22%23([0-9A-Fa-f]{6})/) || [])[1] || '');
    assert.ok(s, 'trait du pictogramme introuvable');
    assert.ok(ratio('#' + s, '#ffffff') >= 3, `#${s} sur blanc : ${ratio('#' + s, '#ffffff').toFixed(2)}:1`);
  }
});
