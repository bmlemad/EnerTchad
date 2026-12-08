import test from 'node:test';
import assert from 'node:assert/strict';
import { withDownloadLabels } from '../lib/download-labels.js';

const stat = () => ({ size: 93438 });
const page = (lang, body) => `<html lang="${lang}"><head><title>t</title></head><body>${body}</body></html>`;
const run = (lang, body) => withDownloadLabels(page(lang, body), { root: '/x', stat }).match(/<body>([\s\S]*)<\/body>/)[1];

test('fichier du site sans format ni poids', () => {
  assert.equal(run('fr', '<a href="/Doc.pdf">Brochure</a>'), '<a href="/Doc.pdf">Brochure (PDF, 91 Ko)</a>');
  assert.equal(run('en', '<a href="/Doc.pdf">Brochure</a>'), '<a href="/Doc.pdf">Brochure (PDF, 91 KB)</a>');
});
test('format déjà dit : seul le poids est ajouté, avant la flèche', () => {
  assert.equal(run('fr', '<a href="/Doc.pdf">Brochure — PDF</a>'), '<a href="/Doc.pdf">Brochure — PDF (91 Ko)</a>');
  assert.equal(run('ar', '<a href="/Doc.pdf">الورقة (PDF) ↓</a>'), '<a href="/Doc.pdf">الورقة (PDF) (⁦91 KB⁩) ↓</a>');
});
test('carte : le poids rejoint le dernier texte', () => {
  assert.equal(run('ar', '<a href="/D.xlsx"><b>03</b><span>دفتر</span><em>XLSX · بيانات</em></a>'), '<a href="/D.xlsx"><b>03</b><span>دفتر</span><em>XLSX · بيانات · ⁦91 KB⁩</em></a>');
});
test('poids déjà affiché, dans le lien ou juste après : inchangé', () => {
  for (const b of ['<a href="/Doc.pdf">Brochure (PDF, 91 Ko)</a>', '<a href="/Doc.pdf">Brochure (PDF)</a> (91 Ko)', '<a href="/Doc.pdf">PDF · 6 pages · 91 Ko</a>'])
    assert.equal(run('fr', b), b);
});
test('fichier externe : format seulement, et rien si déjà dit', () => {
  assert.equal(run('fr', '<a href="https://ex.org/r.pdf">Rapport 2023</a>'), '<a href="https://ex.org/r.pdf">Rapport 2023 (PDF)</a>');
  const said = '<a href="https://ex.org/r.pdf">Rapport 2023 (PDF)</a>';
  assert.equal(run('fr', said), said);
});
test('liens ordinaires, webcal, images et fichier absent : inchangés', () => {
  const missing = withDownloadLabels(page('fr', '<a href="/Absent.pdf">x</a>'), { root: '/x', stat: () => { throw new Error('ENOENT'); } });
  assert.equal(missing, page('fr', '<a href="/Absent.pdf">x</a>'));
  for (const b of ['<a href="/groupe">g</a>', '<a href="webcal://enertchad.com/a.ics">Agenda</a>', '<a href="/Doc.pdf"><img src="/a.png" alt="x"></a>'])
    assert.equal(run('fr', b), b);
});
test('idempotent', () => {
  const once = run('fr', '<a href="/Doc.pdf">Brochure</a> <a href="https://ex.org/r.pdf">R</a>');
  assert.equal(run('fr', once), once);
});
