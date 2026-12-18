// Keep the static, no-JS glossary and JSON-LD in sync with the existing bilingual
// term tables. No new sector data is added. The browser filters these same nodes.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { runInNewContext } from 'node:vm';
import assert from 'node:assert/strict';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
let stale = 0;
for (const [file, lang] of [['glossaire-petrolier.html','fr'], ['glossaire-petrolier-en.html','en']]) {
  const path = join(ROOT, file);
  const html = readFileSync(path, 'utf8');
  const start = html.indexOf('var C={'), end = html.indexOf('var grid=document.getElementById');
  assert(start >= 0 && end > start, file + ': term data not found');
  // Evaluate only the existing C/T/CN literal declarations, no page code or I/O.
  const { C, T, CN } = runInNewContext(html.slice(start, end) + ';({C,T,CN})', Object.create(null),
    {timeout: 1000, contextCodeGeneration:{strings:false,wasm:false}});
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
    return '<div class="term" id="' + esc(id) + '" data-category="' + esc(cat) + '" style="--ac:' + C[cat] + '"><dt>' + esc(name) + '</dt><dd><div class="ab">' + esc(ab + ' · ' + CN[cat]) + '</div>' + esc(def) + '</dd></div>';
  }).join('');
  assert(used.has('t-eor'), file + ': existing direct anchor missing');
  const route = 'https://enertchad.com/' + file.replace(/\.html$/, '');
  const schema = {'@context':'https://schema.org','@type':'DefinedTermSet','@id':route+'#glossary',url:route,isPartOf:{'@id':route+'#webpage'},publisher:{'@id':'https://enertchad.com/#organization'},name:lang==='en'?'EnerTchad oil & gas glossary':'Glossaire pétrolier EnerTchad',inLanguage:lang,
    hasDefinedTerm:T.map(t=>({'@type':'DefinedTerm',name:t[2],alternateName:t[1],description:t[3]}))};
  const ld = '<script type="application/ld+json" id="gl-ld">' + JSON.stringify(schema).replace(/</g, '\\u003c') + '</script>';
  const dl = /<dl class="grid" id="grid">[\s\S]*?<\/dl>/;
  assert(dl.test(html), file + ': missing glossary grid');
  let out=html.replace(dl,()=>'<dl class="grid" id="grid">'+grid+'</dl>');
  assert(out.includes('</head>'));
  const oldLD=/<script type="application\/ld\+json" id="gl-ld">[\s\S]*?<\/script>/;
  out=oldLD.test(out)?out.replace(oldLD,()=>ld):out.replace('</head>',()=>ld+'\n</head>');
  if(out!==html){stale++; if(check) console.error(file+': static glossary stale'); else writeFileSync(path,out);}
  console.log(file+': '+T.length+' terms, '+used.size+' stable anchors'+(out===html?' — up to date':check?' — stale':' — generated'));
}
process.exitCode=check&&stale?1:0;
