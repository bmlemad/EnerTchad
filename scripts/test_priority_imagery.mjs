import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { htmlToDOM } from 'html-react-parser';
import { withPriorityImagery } from '../lib/priority-imagery.js';
import { withRealisticImages } from '../lib/realistic-images.js';
import { withImmersifJournal } from '../lib/immersif-journal.js';
import { withImageCollection } from '../lib/image-collection.js';

const nodes = html => { const all = [], walk = n => { all.push(n); (n.children || []).forEach(walk); }; htmlToDOM(html).forEach(walk); return all; };
const text = n => n.data || (n.children || []).map(text).join('');
const cases = [['amont/eau', 'eau-production'], ['amont/methane-torchage', 'methane'], ['tchadium', 'tchadium'], ['aval/reseau', 'tchadium'], ['journal-eau-de-production', 'eau-production'], ['journal-gpl-bois-energie', 'gpl'], ['journal-mobile-stations', 'station-mobile']];
for (const [route, key] of cases) for (const en of [false, true]) test(`priority images preserve content and disclosure: ${route}${en ? '-en' : ''}`, () => {
  const source = fs.readFileSync(route + (en ? '-en' : '') + '.html', 'utf8');
  const before = withRealisticImages(withImmersifJournal(source));
  const out = withPriorityImagery(before), all = nodes(out), original = nodes(before);
  assert.equal(withPriorityImagery(out), out, 'idempotent');
  assert(all.some(n => n.attribs?.['data-et-priority-image'] === key));
  for (const n of original.filter(n => /^h[1-6]$/.test(n.name || ''))) assert(all.some(x => x.name === n.name && text(x) === text(n)), 'preserve heading: ' + text(n));
  for (const n of original.filter(n => n.name === 'a' && n.attribs?.href && !n.attribs.href.startsWith('/credits-photos'))) assert(all.some(x => x.name === 'a' && x.attribs?.href === n.attribs.href), 'preserve enquiry/navigation link');
  for (const n of all.filter(n => n.name === 'img' && n.attribs?.['data-et-priority-image'])) {
    assert(n.attribs.alt.length > 30);
    assert.equal(n.attribs.width, '1400'); assert.equal(n.attribs.height, '788');
    for (const width of [800, 1400]) assert(fs.statSync(n.attribs.src.slice(1).replace('-1400.', '-' + width + '.')).size > 1000);
  }
  assert(all.some(n => n.name === 'a' && n.attribs?.href === '/credits-photos' + (en ? '-en' : '') + '#collection-20261204'));
  assert(out.includes(en ? 'fictional scene' : 'scène fictive'));
  if (route === 'tchadium') {
    const header = all.find(n => n.name === 'header' && n.attribs?.id === 'top-pole');
    assert(!text(header).includes(en ? 'target organisation' : 'organisation cible'));
    assert(all.some(n => n.attribs && 'data-et-tchadium-figures' in n.attribs));
  }
});
for (const en of [false, true]) test(`new credits coexist with existing collections ${en}`, () => {
  const source = fs.readFileSync('credits-photos' + (en ? '-en' : '') + '.html', 'utf8');
  const out = withPriorityImagery(withRealisticImages(withImageCollection(source))), all = nodes(out);
  for (const id of ['collection-20261117', 'collection-20261125', 'collection-20261204']) assert.equal(all.filter(n => n.attribs?.id === id).length, 1);
  const section = all.find(n => n.attribs?.id === 'collection-20261204');
  const descend = []; const walk = n => { descend.push(n); (n.children || []).forEach(walk); }; walk(section);
  assert.equal(descend.filter(n => n.name === 'article').length, 5);
  assert(!out.includes(en ? 'every image on this site' : 'toutes les images de ce site'));
});
