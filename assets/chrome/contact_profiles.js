/* Keep the current enquiry type when switching between French, English and Arabic. */
(function () {
  'use strict';
  var form = document.getElementById('ctForm');
  if (!form) return;
  var select = form.querySelector('#ctType');
  if (!select) return;
  var language = document.documentElement.lang;
  if (!/^(fr|en|ar)(-|$)/.test(language)) return;
  var arabic = language.slice(0, 2) === 'ar';
  var english = language.slice(0, 2) === 'en';
  var names = arabic
    ? {b2b: 'Supply', fournisseur: 'Supplier', partenariat: 'Partnership', invest: 'Investment', autre: 'Other'}
    : english
    ? {ep: 'E&P', b2b: 'Supply', partenariat: 'Industrial', b2g: 'Public contracts', invest: 'Investment', talents: 'Application', presse: 'Press', autre: 'Other'}
    : {ep: 'E&P', b2b: 'Approvisionnement', partenariat: 'Partenariat', b2g: 'Marchés publics', invest: 'Investissement', talents: 'Candidature', presse: 'Presse', autre: 'Autre'};
  var options = Array.from(select.options);
  function profileFor(option) {
    if (!option || !option.value) return '';
    if (option.dataset.contactProfile) return option.dataset.contactProfile;
    return Object.keys(names).find(function (key) {
      return option.value.indexOf(names[key]) !== -1;
    }) || '';
  }
  var params = new URLSearchParams(location.search);
  var incoming = (params.get('profil') || '').toLowerCase();
  if (arabic && incoming === 'b2b' && params.get('besoin') === 'flotte') incoming = 'flotte';
  var industry = params.get('secteur') === 'industrie-chantiers';
  var industryGuidance = arabic && document.getElementById('ct-industry-guidance');
  var fleetGuidance = arabic && document.getElementById('ct-fleet-guidance');
  var studyFields = arabic && document.getElementById('ct-study-fields');
  var studyService = arabic && document.getElementById('ct-study-service');
  var operator = params.get('secteur') === 'operateurs-petroliers';
  if (studyService && incoming === 'ep') {
    var area = Array.from(studyService.options).find(function (item) { return item.dataset.service === params.get('service'); });
    if (area) studyService.value = area.value;
  }
  var option = options.find(function (item) { return incoming && profileFor(item) === incoming; });
  if (option) select.value = option.value;
  function syncLanguageLinks() {
    var current = options.find(function (item) { return item.value === select.value; });
    var profile = profileFor(current);
    var fleet = arabic && profile === 'flotte';
    var study = arabic && profile === 'ep' && studyService;
    var domain = study && (studyService.selectedOptions[0]?.dataset.service || '');
    if (studyFields) studyFields.hidden = !study;
    if (studyService) studyService.disabled = !study;
    var industrySupply = arabic && profile === 'b2b' && industry;
    if (industryGuidance) industryGuidance.hidden = !industrySupply;
    if (fleetGuidance) fleetGuidance.hidden = !fleet;
    if (fleet) profile = 'b2b';
    document.querySelectorAll('a[href]').forEach(function (link) {
      var url = new URL(link.getAttribute('href'), location.origin);
      if (url.origin !== location.origin || !/^(?:\/contact(?:-en)?|\/ar-contact)$/.test(url.pathname)) return;
      var languageLink = /\bnx-lang\b/.test(link.getAttribute('class') || '') ||
        /^(fr|en|ar)$/.test(link.getAttribute('hreflang') || link.getAttribute('lang') || '') ||
        /^(Version française|English version|Français|English|FR|EN|ع)$/i.test(link.getAttribute('aria-label') || (link.textContent || '').trim());
      if (url.pathname === '/ar-contact' && ['#candidature', '#institutions'].includes(url.hash)) return;
      var followsSelection = link.getAttribute('data-et-contact-context') === 'true';
      // Keep explicit business routes (such as investor contact) independent
      // from the current form selection. Only language and generic links follow it.
      if (!languageLink && !followsSelection && url.searchParams.has('profil')) return;
      link.setAttribute('data-et-contact-context', 'true');
      if (languageLink && location.hash === '#ctForm') url.hash = 'ctForm';
      if (profile) url.searchParams.set('profil', profile);
      else url.searchParams.delete('profil');
      if (fleet) {
        url.searchParams.set('besoin', 'flotte');
        url.searchParams.set('secteur', 'transport-flottes');
      } else if (arabic && url.searchParams.get('besoin') === 'flotte') {
        url.searchParams.delete('besoin');
        if (url.searchParams.get('secteur') === 'transport-flottes') url.searchParams.delete('secteur');
      }
      if (industrySupply) url.searchParams.set('secteur', 'industrie-chantiers');
      else if (arabic && url.searchParams.get('secteur') === 'industrie-chantiers') url.searchParams.delete('secteur');
      if (study) {
        if (domain) url.searchParams.set('service', domain);
        else url.searchParams.delete('service');
        if (operator) url.searchParams.set('secteur', 'operateurs-petroliers');
      } else if (arabic) {
        url.searchParams.delete('service');
        if (url.searchParams.get('secteur') === 'operateurs-petroliers') url.searchParams.delete('secteur');
      }
      link.setAttribute('href', url.pathname + url.search + url.hash);
    });
  }
  select.addEventListener('change', syncLanguageLinks);
  if (studyService) {
    studyService.addEventListener('change', syncLanguageLinks);
  }
  if (studyService || industryGuidance) form.addEventListener('reset', function () { setTimeout(syncLanguageLinks, 0); });
  syncLanguageLinks();
  if (location.hash === '#ctForm') form.focus({ preventScroll: true });
})();

/* et-modern:start */
!function(){"use strict";var e={amont:["Étude de développement amont","Upstream development study"],depot:["Étude de dépôt et de logistique","Storage and logistics study"],raffinage:["Étude de raffinage","Refining study"],distribution:["Étude de distribution","Distribution study"],petrochimie:["Faisabilité de raffinage et de pétrochimie","Refining and petrochemical feasibility"],faisabilite:["Études et faisabilité","Studies and feasibility"],conception:["Conception et préparation","Design and preparation"],assistance:["Assistance technique","Technical assistance"],suivi:["Suivi de projets","Project monitoring"]};function t(t,i){return Object.prototype.hasOwnProperty.call(e,t)?e[t][i?1:0]:""}if("undefined"!=typeof module&&(module.exports={serviceName:t}),"undefined"!=typeof document&&/^(fr|en)(-|$)/.test(document.documentElement.lang)){var i=0===document.documentElement.lang.indexOf("en"),n=document.getElementById("ctForm"),a=new URLSearchParams(location.search).get("service")||"",r=t(a,i);if(n&&r){var o=document.createElement("p");o.className="mod-context",o.id="mod-service-context",o.textContent=(i?"Your project: ":"Votre projet : ")+r,n.prepend(o);var s=n.querySelector('[name="message"]');s&&!s.value.trim()&&(s.value=(i?"Project: ":"Projet : ")+r+"\n\n"+(i?"My requirements: ":"Mon besoin : ")),document.querySelectorAll("a[href]").forEach((function(e){var t=e.getAttribute("href");if(/^\/contact(?:-en)?(?:[?#]|$)/.test(t)){var i=e.getAttribute("aria-label")||e.textContent.trim();if(/^(FR|EN|Français|English|Version française|English version)$/i.test(i)||e.hasAttribute("hreflang")){var n=new URL(t,location.origin);n.searchParams.set("service",a),e.setAttribute("href",n.pathname+n.search+"#ctForm")}}}))}}}();

/* et-modern:end */
