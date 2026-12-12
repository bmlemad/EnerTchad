import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const script = readFileSync('assets/chrome/contact_profiles.js', 'utf8');
function fixture(lang, search = '', hash = '') {
  const english = lang === 'en';
  const names = english ? ['Supply / B2B contract', 'Engineering / upstream services — study / pilot', 'Industrial or technical partnership', 'Public contracts / Institutions (B2G)', 'Investment', 'Application / Talent', 'Press', 'Other'] : ['Approvisionnement / Contrat B2B', 'Ingénierie / services amont — étude / pilote', 'Partenariat industriel ou technique', 'Marchés publics / Institutions (B2G)', 'Investissement', 'Candidature / Talents', 'Presse', 'Autre'];
  const options = [{ value: '', dataset: {} }, ...names.map((value, i) => ({ value, dataset: i === 1 ? { contactProfile: 'ep' } : {} })), ...['particulier', 'fournisseur', 'centrale-achat', 'achats'].map(profile => ({ value: profile, dataset: { contactProfile: profile } }))];
  const listeners = {};
  const select = { options, value: '', addEventListener(name, callback) { listeners[name] = callback; } };
  let focused = false;
  const form = { querySelector() { return select; }, focus() { focused = true; } };
  const links = ['/contact?source=menu#formulaire', '/contact-en', 'https://other.example/contact', '/achats', 'mailto:', '/contact-en?profil=invest', '/contact-en?profil=fournisseur'].map(href => ({ href, textContent: '', attrs: {}, getAttribute(name) { return name === 'href' ? this.href : (this.attrs[name] || null); }, setAttribute(name, value) { if (name === 'href') this.href = value; else this.attrs[name] = value; } }));
  runInNewContext(script, { URL, URLSearchParams, location: { search, hash, origin: 'https://enertchad.com' }, document: { documentElement: { lang }, getElementById(id) { return id === 'ctForm' ? form : null; }, querySelectorAll() { return links; } } });
  return { select, links, get focused() { return focused; }, change(value) { select.value = value; listeners.change(); } };
}

test('all supported request types preselect and survive language switching in both languages', () => {
  for (const lang of ['fr', 'en']) {
    for (const profile of ['ep', 'b2b', 'partenariat', 'b2g', 'invest', 'talents', 'presse', 'autre', 'particulier', 'fournisseur', 'centrale-achat', 'achats']) {
      const f = fixture(lang, '?profil=' + profile);
      assert.notEqual(f.select.value, '', lang + ' ' + profile);
      assert.equal(new URL(f.links[1].href, 'https://enertchad.com').searchParams.get('profil'), profile);
    }
  }
});

test('a changed selection replaces the incoming context and preserves other URL details', () => {
  const f = fixture('en', '?profil=invest');
  f.change('fournisseur');
  assert.equal(f.links[0].href, '/contact?source=menu&profil=fournisseur#formulaire');
  assert.equal(f.links[1].href, '/contact-en?profil=fournisseur');
});

test('selection works without an incoming profile and clearing removes stale context', () => {
  const f = fixture('fr');
  f.change('achats');
  assert.equal(f.links[1].href, '/contact-en?profil=achats');
  f.change('');
  assert.equal(f.links[1].href, '/contact-en');
});

test('unknown context and unrelated destinations do not propagate', () => {
  const f = fixture('en', '?profil=unknown');
  assert.equal(f.select.value, '');
  assert.equal(f.links[1].href, '/contact-en');
  f.change('Investment');
  assert.deepEqual(f.links.slice(2).map(link => link.href), ['https://other.example/contact', '/achats', 'mailto:', '/contact-en?profil=invest', '/contact-en?profil=fournisseur']);
});


test('dedicated investor and supplier links keep their own profile after selection changes', () => {
  const f = fixture('en', '?profil=achats');
  assert.equal(f.links[5].href, '/contact-en?profil=invest');
  assert.equal(f.links[6].href, '/contact-en?profil=fournisseur');
  f.change('Investment');
  f.change('');
  assert.equal(f.links[5].href, '/contact-en?profil=invest');
  assert.equal(f.links[6].href, '/contact-en?profil=fournisseur');
});

test('language links still follow selection when they already carry a profile', () => {
  const f = fixture('en', '?profil=achats');
  const language = f.links[5];
  language.attrs['aria-label'] = 'Version française';
  f.change('fournisseur');
  assert.equal(language.href, '/contact-en?profil=fournisseur');
});

test('mobile language labels and generic cloned links follow the current selection', () => {
  const f = fixture('en', '?profil=achats');
  const language = f.links[5];
  language.textContent = 'Français';
  const clonedGeneric = { ...f.links[0], attrs: { ...f.links[0].attrs } };
  f.links.push(clonedGeneric);
  f.change('fournisseur');
  assert.equal(language.href, '/contact-en?profil=fournisseur');
  assert.equal(new URL(clonedGeneric.href, 'https://enertchad.com').searchParams.get('profil'), 'fournisseur');
});


test('the Arabic language switch preserves the reason, while Arabic careers and institution anchors stay independent', () => {
  const f = fixture('fr', '?profil=talents', '#ctForm');
  const language = { ...f.links[1], href: '/ar-contact', attrs: { lang: 'ar' } };
  const careerGuide = { ...f.links[1], href: '/ar-contact#candidature', attrs: {} };
  const institutions = { ...f.links[1], href: '/ar-contact#institutions', attrs: {} };
  f.links.push(language, careerGuide, institutions);
  f.change('Presse');
  assert.equal(language.href, '/ar-contact?profil=presse#ctForm');
  assert.equal(careerGuide.href, '/ar-contact#candidature');
  assert.equal(institutions.href, '/ar-contact#institutions');
});

test('explicit form arrival focuses the form and keeps its language destination', () => {
  const f = fixture('en', '?profil=invest', '#ctForm');
  assert.equal(f.focused, true);
  f.links[1].attrs['aria-label'] = 'Version française';
  f.change('fournisseur');
  assert.equal(f.links[1].href, '/contact-en?profil=fournisseur#ctForm');
  assert.equal(f.links[5].href, '/contact-en?profil=invest');
});

test('Arabic request values retain investment and supplier context across all contact languages', () => {
  const options = ['', 'Supply', 'Supplier', 'Partnership', 'Investment', 'Other'].map(value => ({value, dataset:{}}));
  options.push({ value: 'Individual customer / stations', dataset: { contactProfile: 'particulier' } });
  options.push({ value: 'Fleet management / quote request', dataset: { contactProfile: 'flotte' } });
  const listeners = {};
  const select = {options, value:'', addEventListener(name,fn){listeners[name]=fn;}};
  let focused = false;
  const form = {querySelector(){return select;},focus(){focused=true;}};
  const links = ['/contact', '/contact-en', '/ar-contact'].map(href => ({href,textContent:'',attrs:{},getAttribute(name){return name==='href'?this.href:(this.attrs[name]||null);},setAttribute(name,value){if(name==='href')this.href=value;else this.attrs[name]=value;}}));
  runInNewContext(script,{URL,URLSearchParams,location:{search:'?profil=invest',hash:'#ctForm',origin:'https://enertchad.com'},document:{documentElement:{lang:'ar'},getElementById(id){return id==='ctForm'?form:null;},querySelectorAll(){return links;}}});
  assert.equal(select.value,'Investment');
  assert.equal(focused,true);
  for(const link of links) assert.equal(new URL(link.href,'https://enertchad.com').searchParams.get('profil'),'invest');
  select.value='Supplier';listeners.change();
  for(const link of links) assert.equal(new URL(link.href,'https://enertchad.com').searchParams.get('profil'),'fournisseur');
  select.value='Fleet management / quote request';listeners.change();
  for(const link of links) {
    const url=new URL(link.href,'https://enertchad.com');
    assert.equal(url.searchParams.get('profil'),'b2b');
    assert.equal(url.searchParams.get('besoin'),'flotte');
    assert.equal(url.searchParams.get('secteur'),'transport-flottes');
  }
  select.value='Individual customer / stations';listeners.change();
  for(const link of links) {
    const url=new URL(link.href,'https://enertchad.com');
    assert.equal(url.searchParams.get('profil'),'particulier');
    assert.equal(url.searchParams.has('besoin'),false);
    assert.equal(url.searchParams.has('secteur'),false);
  }
});
