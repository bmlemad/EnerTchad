// Keep the static, no-JS glossary and structured data in sync with the existing bilingual
// term tables. No new sector data is added. The browser filters these same nodes.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import assert from 'node:assert/strict';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');
const canonical = JSON.parse(readFileSync(join(ROOT,'scripts/data/glossaire-terms.json'),'utf8'));
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
let stale = 0;
for (const [file, lang] of [['glossaire-petrolier.html','fr'], ['glossaire-petrolier-en.html','en']]) {
  const path = join(ROOT, file);
  const html = readFileSync(path, 'utf8');
  const { C, T, CN } = canonical[lang];
  assert(Array.isArray(T) && T.length > 0);
  const used = new Set();
  const grid = T.map(t => {
    assert(Array.isArray(t) && t.length === 4 && t.every(x=>typeof x === 'string' && x.length), file + ': malformed term');
    const [cat, ab, name, def] = t;
    assert(Object.hasOwn(C,cat) && Object.hasOwn(CN,cat) && /^[a-z]+$/.test(cat) && /^#[0-9a-f]{6}$/i.test(C[cat]), file + ': invalid category');
    let id = 't-' + norm(ab).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    if (used.has(id)) id += '-' + cat;
    assert(id !== 't-' && !used.has(id), file + ': duplicate or empty anchor ' + id);
    used.add(id);
    return '<div class="term" id="' + esc(id) + '" data-category="' + esc(cat) + '" style="--ac:' + C[cat] + '" itemprop="hasDefinedTerm" itemscope itemtype="https://schema.org/DefinedTerm"><dt itemprop="name">' + esc(name) + '</dt><dd><div class="ab"><span itemprop="alternateName">' + esc(ab) + '</span> · ' + esc(CN[cat]) + '</div><span class="gl-def" itemprop="description">' + esc(def) + '</span></dd></div>';
  }).join('');
  assert(used.has('t-eor'), file + ': existing direct anchor missing');
  const route = 'https://enertchad.com/' + file.replace(/\.html$/, '');
  // Microdata makes the exact visible terms machine-readable without duplicating
  // definitions as JSON-LD, which would exceed the site's compressed HTML budget.
  const metadata='<div data-glossary-schema itemscope itemtype="https://schema.org/DefinedTermSet" itemid="'+route+'#glossary"><meta itemprop="name" content="'+esc(lang==='en'?'EnerTchad oil & gas glossary':'Glossaire pétrolier EnerTchad')+'"><meta itemprop="inLanguage" content="'+lang+'"><link itemprop="url" href="'+route+'"><link itemprop="isPartOf" href="'+route+'#webpage"><link itemprop="publisher" href="https://enertchad.com/#organization">';
  const dl = /<dl class="grid" id="grid">[\s\S]*?<\/dl>/;
  const wrapped = /<div data-glossary-schema[^>]*>[\s\S]*?<dl class="grid" id="grid">[\s\S]*?<\/dl><\/div>/;
  assert(dl.test(html), file + ': missing glossary grid');
  const oldLD=/<script type="application\/ld\+json" id="gl-ld">[\s\S]*?<\/script>/;
  const withoutLD=html.replace(oldLD,'');
  const out=withoutLD.replace(wrapped.test(withoutLD)?wrapped:dl,()=>metadata+'<dl class="grid" id="grid">'+grid+'</dl></div>');
  if(out!==html){stale++; if(check) console.error(file+': static glossary stale'); else writeFileSync(path,out);}
  console.log(file+': '+T.length+' terms, '+used.size+' stable anchors'+(out===html?' — up to date':check?' — stale':' — generated'));
}
process.exitCode=check&&stale?1:0;
