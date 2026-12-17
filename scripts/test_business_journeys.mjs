import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {htmlToDOM} from 'html-react-parser';
import {withBusinessJourneys} from '../lib/business-journeys.js';
import {withYouTubeBadge} from '../lib/youtube.js';
import {renderSubsite,commercialPages} from './next/subsites.mjs';
const read=p=>readFileSync(p,'utf8');
const data=JSON.parse(read('assets/data/business-journeys.json'));
function nodes(html){const all=[],walk=n=>{all.push(n);(n.children||[]).forEach(walk);};htmlToDOM(html).forEach(walk);return all;}
const text=n=>n?.data||(n?.children||[]).map(text).join('');

test('seven project records preserve status, prerequisites and evidence while exposing dates and contextual contacts',()=>{
  for(const lang of ['fr','en']){
    const before=read(lang==='fr'?'projets.html':'projets-en.html'),after=withBusinessJourneys(before),all=nodes(after);
    assert.equal(withBusinessJourneys(after),after);
    const cards=all.filter(n=>n.attribs?.['data-project-reference']);assert.equal(cards.length,7);
    assert.equal(all.filter(n=>n.attribs?.class==='et-project-date').length,7);
    assert.equal(all.filter(n=>n.attribs?.class==='et-project-proof').length,7);
    // Lot 116 : la feuille de route, déplacée de l'accueil, porte aussi la date du 8 octobre 2026 ; le compte ne porte que sur les fiches de projet.
    const inCard=n=>{for(let p=n.parent;p;p=p.parent)if(p.attribs?.['data-project-reference'])return true;return false;};
    assert.equal(all.filter(n=>n.name==='time'&&n.attribs.datetime==='2026-10-08'&&inCard(n)).length,7);
    for(const key of Object.keys(data.projects)){
      assert(all.some(n=>n.attribs?.id==='projet-'+key));
      assert(all.some(n=>n.name==='a'&&n.attribs.href===`/contact${lang==='en'?'-en':''}?profil=partenariat&projet=${key}#ctForm`));
    }
    assert.equal((after.match(/data-project-evidence="unpublished"/g)||[]).length,(before.match(/data-project-evidence="unpublished"/g)||[]).length);
    for(const node of nodes(before).filter(n=>n.name==='article'&&n.attribs?.class==='mod-card')){
      const title=text(node.children.find(n=>n.name==='h3'));
      const parts=node.children.map(text).filter(s=>s.trim());
      assert(cards.some(n=>text(n).includes(title)&&parts.every(part=>text(n).includes(part))),title+' lost existing status or evidence text');
    }
    for(const a of nodes(before).filter(n=>n.name==='a'&&n.attribs.href))assert(all.some(n=>n.name==='a'&&n.attribs.href===a.attribs.href));
  }
});
test('review date is read from the published text and existing anchors remain intact',()=>{
  const source='<html lang="fr"><head></head><body><section id="avancement"><p>Informations revues le 9 novembre 2028.</p><article id="existing" class="mod-card"><h3>Water-to-Value</h3><p>Statut inchangé</p></article></section></body></html>';
  const output=withBusinessJourneys(source);
  assert(output.includes('datetime="2028-11-09"'));assert(output.includes('id="existing"'));assert(output.includes('Statut inchangé'));
  assert(!output.includes('class="et-project-proof"'),'do not invent an evidence state');
});
test('three sector pathways retain source details, useful resources and scoped enquiry links',()=>{
  for(const page of commercialPages.filter(p=>p.kind==='clients')){
    const source=read(page.source),decorated=withBusinessJourneys(source);
    assert.equal(withBusinessJourneys(decorated),decorated);
    const all=nodes(decorated),blocks=all.filter(n=>n.attribs?.['data-sector-journey']);assert.equal(blocks.length,3);
    assert.equal(all.filter(n=>n.attribs?.class==='et-sector-resources').length,3);
    const output=renderSubsite(withYouTubeBadge(source),page,'boutique'),rendered=nodes(output);
    for(const key of Object.keys(data.sectors))assert(rendered.some(n=>n.name==='a'&&(n.attribs.href||'').includes('secteur='+key)));
    assert(rendered.some(n=>n.name==='b'&&text(n)===data.sectors['industrie-chantiers'][page.language]));
    const ids=rendered.map(n=>n.attribs?.id).filter(Boolean);assert.equal(ids.length,new Set(ids).size);
    const before=nodes(source);
    for(const id of ['industriels','flottes','operateurs']){
      let expected=text(before.find(n=>n.attribs?.id===id));
      if(id==='industriels') expected=expected.replace('Présenter un besoin d’approvisionnement','Demander un devis indicatif de carburant')
        .replace('Discuss a supply requirement','Request an indicative fuel quote');
      if(id==='flottes') expected=expected.replace('Décrire votre flotte','Demander un devis indicatif pour ma flotte')
        .replace('Describe your fleet','Request an indicative fleet quote');
      if(id==='operateurs') expected=expected.replace('Présenter un projet technique','Demander une étude technique')
        .replace('Discuss a technical project','Request a technical study');
      assert(text(all.find(n=>n.attribs?.id===id)).includes(expected));
    }
  }
});
test('public contact pages receive safe localized context data once; Arabic remains unchanged',()=>{
  for(const page of ['contact.html','contact-en.html']){
    const output=withBusinessJourneys(read(page)),all=nodes(output);
    const contexts=all.filter(n=>n.attribs?.id==='et-enquiry-context-data');assert.equal(contexts.length,1);
    assert.deepEqual(JSON.parse(text(contexts[0])),data);
    assert.equal(withBusinessJourneys(output),output);
    assert(withYouTubeBadge(read(page)).includes('id="et-enquiry-context"'));
  }
  assert.equal(withBusinessJourneys(read('ar-contact.html')),read('ar-contact.html'));
});

test('client public-sector and closing actions reach the form without promising active nationwide service',()=>{
  for(const page of commercialPages.filter(p=>p.kind==='clients')){
    const source=read(page.source),decorated=withBusinessJourneys(source);
    assert.equal(withBusinessJourneys(decorated),decorated);
    for(const html of [decorated,renderSubsite(withYouTubeBadge(source),page,'boutique')]){
      const all=nodes(html),suffix=page.language==='en'?'-en':'';
      const inBlock=(node,id)=>{for(let p=node.parent;p;p=p.parent)if(p.attribs?.id===id)return true;return false;};
      for(const id of ['collectivites','b2g']){
        const exits=all.filter(n=>n.name==='a'&&inBlock(n,id)&&/^\/contact/.test(n.attribs?.href||''));
        assert.equal(exits.length,1);
        assert.equal(exits[0].attribs.href,`/contact${suffix}?profil=b2g#ctForm`);
      }
      const closing=all.find(n=>n.attribs?.id==='ensemble');
      assert(closing);
      assert(!/partout au Tchad|everywhere in Chad/.test(text(closing)));
      assert.match(text(closing),page.language==='en'?/newly incorporated company/:/société nouvellement constituée/);
      assert(all.some(n=>n.name==='a'&&inBlock(n,'ensemble')&&n.attribs?.href===`/contact${suffix}#ctForm`));
      assert(all.some(n=>n.name==='a'&&inBlock(n,'ensemble')&&n.attribs?.href==='#orientation'));
    }
  }
});

test('careers and investor email actions retain their recipient and expose a localized web alternative',()=>{
  for(const kind of ['carrieres','investisseurs'])for(const en of [false,true]){
    const source=read(`${kind}${en?'-en':''}.html`),output=withBusinessJourneys(source),all=nodes(output);
    assert.equal(withBusinessJourneys(output),output);
    const id=kind==='carrieres'?'et-careers-web-contact':'et-investor-web-contact';
    const actions=all.filter(n=>n.attribs?.id===id);assert.equal(actions.length,1);
    assert.equal(actions[0].attribs.href,`/contact${en?'-en':''}?profil=${kind==='carrieres'?'talents':'invest'}#ctForm`);
    const originalEmail=nodes(source).find(n=>n.name==='a'&&(n.attribs?.href||'').startsWith('mailto:')&&/candidature spontanée|unsolicited application|demander le mémorandum|request the memorandum/i.test(text(n)));
    const email=all.find(n=>n.name==='a'&&text(n)===text(originalEmail));
    assert.equal(new URL(email.attribs.href).pathname,new URL(originalEmail.attribs.href).pathname);
    if(kind==='carrieres'){
      assert(all.some(n=>n.name==='a'&&n.attribs?.href===`/contact${en?'-en':''}#ctForm`));
      if(en){
        const url=new URL(email.attribs.href);
        assert.equal(url.searchParams.get('subject'),'Unsolicited application — EnerTchad');
        assert.match(url.searchParams.get('body'),/Full name:.*\r\nJob family:.*\r\nPhone:/);
        assert(!/Candidature|Nom:|Téléphone/.test(url.search));
      }
    }
    for(const node of nodes(source).filter(n=>n.attribs?.id))assert(all.some(n=>n.attribs?.id===node.attribs.id));
  }
  const supplier=read('achats.html');assert(!withBusinessJourneys(supplier).includes('et-careers-web-contact'));
});

test('media contacts retain the press profile and English media resources use the English RSS feed',()=>{
  for(const kind of ['presse','communiques'])for(const en of [false,true]){
    const source=read(`${kind}${en?'-en':''}.html`),output=withBusinessJourneys(source),all=nodes(output),suffix=en?'-en':'';
    assert.equal(withBusinessJourneys(output),output);
    const inMain=n=>{for(let p=n.parent;p;p=p.parent)if(p.name==='main')return true;return false;};
    assert(all.some(n=>n.name==='a'&&inMain(n)&&n.attribs?.href===`/contact${suffix}?profil=presse#ctForm`));
    assert(!all.some(n=>n.name==='a'&&inMain(n)&&n.attribs?.href===`/contact${suffix}`));
    if(en){assert(!all.some(n=>n.name==='a'&&inMain(n)&&n.attribs?.href==='/feed.xml'));assert(all.some(n=>n.name==='a'&&inMain(n)&&n.attribs?.href==='/feed-en.xml'));}
    for(const n of nodes(source).filter(n=>n.name==='a'&&/\.(?:zip|pdf|md)(?:[?#]|$)/i.test(n.attribs?.href||'')))assert(all.some(a=>a.name==='a'&&a.attribs?.href===n.attribs.href));
  }
});

test('group partner section exposes one industrial contact without changing existing partner destinations',()=>{
  for(const en of [false,true]){
    const source=read(`groupe${en?'-en':''}.html`),output=withBusinessJourneys(source),all=nodes(output);
    assert.equal(withBusinessJourneys(output),output);
    const contacts=all.filter(n=>n.attribs?.id==='et-industrial-partner-contact');assert.equal(contacts.length,1);
    assert.equal(contacts[0].attribs.href,`/contact${en?'-en':''}?profil=partenariat#ctForm`);
    let inside=false;for(let p=contacts[0].parent;p;p=p.parent)if(p.attribs?.id==='partenaires')inside=true;assert(inside);
    for(const n of nodes(source).filter(n=>n.name==='a'&&n.attribs?.href))assert(all.some(a=>a.name==='a'&&a.attribs?.href===n.attribs.href));
  }
});
