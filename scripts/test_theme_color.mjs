// QA iOS du 3 decembre 2026 : deux scripts accordent la barre de Safari
// (meta theme-color) au theme affiche — tcol-js, en ligne dans les pages, et
// le bloc « Barre d'adresse de Safari » de u_cd226c00eb4b.js. S'ils ne posent
// pas les memes couleurs, ils se contredisent : ouverte en clair puis passee
// en sombre, la page gardait une barre ivoire au-dessus d'un fond bleu nuit.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const u = readFileSync(new URL('../assets/chrome/u_cd226c00eb4b.js', import.meta.url), 'utf8');
const page = readFileSync(new URL('../carrieres.html', import.meta.url), 'utf8');

test('le bloc theme-color de u_ ne relit pas la balise, deja modifiee par tcol-js', () => {
  const bloc = u.slice(u.indexOf("Barre d'adresse de Safari"));
  const fin = bloc.indexOf('})()}catch(e){}');
  assert.ok(fin > 0, 'bloc theme-color introuvable');
  assert.doesNotMatch(bloc.slice(0, fin), /SOMBRE\s*=\s*m\.getAttribute/);
});

test('u_ et tcol-js posent les memes couleurs claire et sombre', () => {
  const sombre = u.match(/SOMBRE='(#[0-9A-Fa-f]{6})'/)[1];
  const clair = u.match(/CLAIR='(#[0-9A-Fa-f]{6})'/)[1];
  const tcol = page.match(/id="tcol-js">[\s\S]*?\?"(#[0-9A-Fa-f]{6})":"(#[0-9A-Fa-f]{6})"/);
  assert.ok(tcol, 'tcol-js introuvable dans carrieres.html');
  assert.equal(clair.toUpperCase(), tcol[1].toUpperCase());
  assert.equal(sombre.toUpperCase(), tcol[2].toUpperCase());
  assert.match(page, new RegExp(`name="theme-color" content="${sombre}"`, 'i'));
});
