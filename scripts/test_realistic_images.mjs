import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {htmlToDOM} from 'html-react-parser';
import { withRealisticImages, PHOTOS } from '../lib/realistic-images.js';
import { withImmersifJournal } from '../lib/immersif-journal.js';

// 30 novembre 2026 (décision du DG) : uniquement des images réalistes.
const LINE = /\/assets\/img\/p\/|\/assets\/img\/(chantier-ferraillage|casques-chantier|code-numerique)\.webp/;
// 3 décembre 2026 : investisseurs.html ouvre sur « engineering » depuis #383 (1er décembre, accord du DG « les deux » :
// la photo de raffinerie ouvrait 39 pages, répartition par sujet via FIRST) ; le test attendait encore « refining ».
const cases = [
  ['amont/index.html', 'upstream'], ['amont-en.html', 'upstream'], ['achats.html', 'clients'],
  ['investisseurs.html', 'engineering'], ['communautes.html', 'communautes-eau'], ['academie/index.html', 'formation-talents'],
  ['intermediaire/index.html', 'transport'], ['petrochimie/index.html', 'petrochemicals'], ['aval/produits.html', 'station-service']
];
for (const [file, photo] of cases) test(`photo réaliste en héros : ${file}`, () => {
  const out = withRealisticImages(fs.readFileSync(file, 'utf8'));
  assert.ok(!LINE.test(out), 'plus aucun dessin au trait');
  assert.ok(out.includes(`<picture data-et-realiste="${photo}">`));
  assert.ok(out.includes('data-et-image-credit'));
  assert.equal(withRealisticImages(out), out);
});
test('les planches au trait des carnets sont retirées, le texte reste', () => {
  const src = fs.readFileSync('journal-gaz-torche.html', 'utf8');
  const out = withRealisticImages(withImmersifJournal(src));
  assert.ok(!/<figure class="jn-fig"/.test(out));
  assert.equal((out.match(/data-et-image-credit/g) || []).length, 1, 'mention IA après la scène');
  assert.equal((out.match(/<p\b/g) || []).length - 1, (src.match(/<p\b/g) || []).length, 'texte inchangé (+ la mention)');
});
test('chaque photo a ses quatre variantes', () => {
  for (const [key, [dir]] of Object.entries(PHOTOS)) for (const v of ['1400.webp', '800.webp', 'm720.webp', 'm720.avif'])
    assert.ok(fs.statSync(`${dir.slice(1)}${key}-${v}`).size > 1000, `${key}-${v}`);
});

test('bounded hero photos preserve copy, focal points and a single matching preload',()=>{
  const nodes=html=>{const all=[],walk=n=>{all.push(n);(n.children||[]).forEach(walk)};htmlToDOM(html).forEach(walk);return all};
  for(const file of ['index.html','index-en.html','groupe.html','groupe-en.html','carrieres.html','contact-en.html','amont/index.html']){
    const source=fs.readFileSync(file,'utf8'),out=withRealisticImages(source),all=nodes(out);
    assert.equal(withRealisticImages(out),out,file);
    assert.equal(all.filter(n=>n.attribs?.['data-et-bg-layout']).length,1,file);
    const image=all.find(n=>n.name==='img'&&/^(pp-hero-img|et-hero-bg)\b/.test(n.attribs?.class||''));
    assert(image,file);assert.match(image.attribs.style,/object-position:/);assert.equal(image.attribs.sizes,'100vw');
    const picture=image.parent;assert.equal(picture.name,'picture');assert(!picture.children.some(n=>n.name==='source'),'landscape photo area must not select a portrait source');
    assert.equal(all.filter(n=>n.attribs?.id==='et-bg-hero-preload').length,1,file);
    for(const n of nodes(source).filter(n=>n.name==='a'&&n.attribs?.href))assert(all.some(a=>a.name==='a'&&a.attribs?.href===n.attribs.href),file+' lost an existing link');
    for(const n of nodes(source).filter(n=>/^h[1-6]$/.test(n.name||''))){const txt=n=>n.data||(n.children||[]).map(txt).join('');assert(all.some(a=>a.name===n.name&&txt(a)===txt(n)),file+' lost a heading')}
  }
});

test('secondary scenes use existing portrait artwork without changing their content or desktop image',()=>{
  const walk=html=>{const all=[],visit=n=>{all.push(n);(n.children||[]).forEach(visit)};htmlToDOM(html).forEach(visit);return all};
  for(const [key,[dir,,,focus]] of Object.entries(PHOTOS)){
    const src=dir+key+'-1400.webp';
    const source=`<html lang="fr"><head><style>.im-scene>.im-bg{height:100%!important}</style></head><body><main class="ppl"><section class="im-scene"><img class="im-bg" src="${src}" alt="" aria-hidden="true" loading="lazy" width="1400" height="788" style="object-position:${focus}"><h2>Un sujet conservé</h2><a href="/contact#ctForm">Contact</a></section></main></body></html>`;
    const out=withRealisticImages(source),all=walk(out);
    assert.equal(withRealisticImages(out),out,key+' remains idempotent');
    const image=all.find(n=>n.name==='img');
    assert.equal(image.attribs.src,src,key+' desktop fallback');
    assert.equal(image.attribs.loading,'lazy');assert.equal(image.attribs.alt,'');assert.equal(image.attribs['aria-hidden'],'true');
    assert.equal(image.attribs.style.match(/object-position:([^;!]+)/)[1].trim(),focus);
    assert.equal(image.parent.name,'picture');
    const variants=image.parent.children.filter(n=>n.name==='source');
    assert.equal(variants.length,2);
    for(const variant of variants){assert.match(variant.attribs.media,/max-width:900px/);assert.match(variant.attribs.media,/orientation:portrait/);assert(fs.existsSync(variant.attribs.srcset.slice(1)),key+' portrait asset');}
    assert(out.includes('<h2>Un sujet conservé</h2>'));assert(out.includes('href="/contact#ctForm"'));
    assert(out.includes(':is(.im-scene,.im-scene>:where(picture[data-et-bg-portrait]))>.im-bg{height:100%!important}'));
    assert(withRealisticImages(source.replace('class="ppl"','class="et-home"')).includes('data-et-bg-portrait'),'home secondary scenes also receive portrait artwork');
  }
});

test('both home pages receive exactly three portrait backgrounds while preserving the separate landscape hero',()=>{
  for(const file of ['index.html','index-en.html']){
    const source=fs.readFileSync(file,'utf8'),out=withRealisticImages(source);
    assert.equal((out.match(/<picture data-et-bg-portrait/g)||[]).length,3,file);
    assert.equal((out.match(/class="et-hero-pic"/g)||[]).length,1,file);
    assert.match(out,/<picture class="et-hero-pic"><img[^>]*sizes="100vw"/,file);
    assert.equal(withRealisticImages(out),out,file+' idempotent');
  }
});

test('generated Arabic photo descriptions and AI provenance are Arabic, with French credits marked as a fallback', () => {
  for (const file of ['ar-poles.html','ar-investisseurs.html','ar-contact.html','ar-societe.html','ar-leadership.html','ar-cookies.html']) {
    const out = withRealisticImages(fs.readFileSync(file,'utf8'));
    assert.match(out, /<img\b[^>]+alt="صورة توضيحية مولّدة بالذكاء الاصطناعي · [^"]+"/, file);
    assert.match(out, /<a href="\/credits-photos#collection-\d+" hreflang="fr">صورة توضيحية مولّدة بالذكاء الاصطناعي · لا تمثّل أي منشأة فعلية لإينيرتشاد\. \(بالفرنسية\)<\/a>/, file);
    assert(!out.includes('Illustration de synthèse générée par IA · Aucune installation réelle d’EnerTchad représentée.'), file);
    assert.equal(withRealisticImages(out), out, file + ' idempotent');
  }
});
