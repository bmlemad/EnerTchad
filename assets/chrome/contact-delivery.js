/* Submit only to the site's form receiver; never send field values to Analytics. */
(function () {
  'use strict';
  var form = document.getElementById('ctForm');
  if (!form || !/^enertchad-contact-(fr|en|ar)$/.test(form.getAttribute('name') || '')) return;
  form.setAttribute('data-delivery-ready', form.getAttribute('data-et-delivery') === 'enabled' ? 'true' : 'false');
  var english = document.documentElement.lang === 'en';
  var arabic = document.documentElement.lang === 'ar';
  var status = document.getElementById('ctDeliveryStatus');
  var button = document.getElementById('ctSend');
  // État désactivé annoncé aussi aux lecteurs d'écran (aria-disabled), QA du 29 décembre 2026.
  function setDisabled(on) {
    button.disabled = on;
    if (on) button.setAttribute('aria-disabled', 'true'); else button.removeAttribute('aria-disabled');
  }
  function unavailable() {
    setDisabled(true);
    status.hidden = false;
    status.textContent = arabic ? 'المراسلة غير متاحة مؤقتًا. هذه معاينة فقط: يُرجى عدم إدخال بيانات شخصية أو سرية. لا يمكن إرسال أي نموذج.' : english ? 'Messaging is temporarily inactive. This screen is a preview: do not enter personal or confidential data. No form can be submitted.' : 'Messagerie temporairement inactive. Cet écran est un aperçu : ne saisissez aucune donnée personnelle ou confidentielle. Aucun formulaire ne peut être transmis.';
  }
  if (form.getAttribute('data-et-delivery') !== 'enabled') unavailable();
  var sending = false;
  var sent = false;
  form.addEventListener('submit', async function (event) {
    event.preventDefault();
    if (form.getAttribute('data-et-delivery') !== 'enabled') { unavailable(); return; }
    if (sending || sent || !form.reportValidity()) return;
    var body = new URLSearchParams(new FormData(form));
    if (body.get('website')) return;
    if (!body.get('name').trim() || !body.get('message').trim()) {
      status.hidden = false;
      status.textContent = arabic ? 'يرجى إدخال الاسم والرسالة.' : english ? 'Please enter your name and message.' : 'Veuillez renseigner votre nom et votre message.';
      return;
    }
    sending = true;
    setDisabled(true);
    status.hidden = false;
    status.textContent = arabic ? 'جارٍ الإرسال…' : english ? 'Sending…' : 'Envoi en cours…';
    var controller = new AbortController();
    var timedOut = false;
    var timeout = setTimeout(function () {
      timedOut = true;
      controller.abort();
    }, 30000);
    try {
      var response = await fetch(form.action, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Accept': 'application/json' }, body: body.toString(), signal: controller.signal, redirect: 'error' });
      if (response.status === 429) throw new Error('rate-limited');
      if (timedOut || !response.ok || response.status !== 202 ||
          !(response.headers.get('content-type') || '').toLowerCase().startsWith('application/json')) throw new Error('Submission not accepted');
      var acknowledgement = await response.json();
      if (timedOut || !acknowledgement || acknowledgement.status !== 'accepted' || acknowledgement.deliveryConfirmed !== false) throw new Error('Submission not accepted');
      sent = true;
      status.textContent = arabic ? 'قبل خادم الموقع إرسال طلبك. لم يتم تأكيد وصوله إلى البريد الإلكتروني أو الموافقة عليه.' : english ? 'Your request was accepted for transmission by the website. Delivery to the inbox and approval of the request are not yet confirmed.' : 'Le site a accepté la transmission de votre demande. Sa réception en boîte mail et son acceptation ne sont pas encore confirmées.';
      // Historic analytics event: a transport acknowledgement only, never proof of inbox delivery.
      form.dispatchEvent(new CustomEvent('et:contact-received', { bubbles: true }));
      form.reset();
    } catch (error) {
      status.textContent = error && error.message === 'rate-limited' ? (arabic ? 'محاولات كثيرة. انتظر عشر دقائق أو استخدم قناة تواصل أخرى. تم الاحتفاظ بالنص.' : english ? 'Too many attempts. Wait ten minutes or use another contact channel. Your text has been kept.' : 'Trop de tentatives. Attendez dix minutes ou utilisez un autre canal de contact. Votre texte est conservé.') : arabic ? 'لم يتم تأكيد الاستلام. حاول مجددًا أو استخدم البريد الإلكتروني أو واتساب. تم الاحتفاظ بالنص.' : english ? 'Receipt could not be confirmed. Retry or use email or WhatsApp. Your text has been kept.' : 'La réception n’a pas pu être confirmée. Réessayez ou utilisez l’e-mail ou WhatsApp. Votre texte est conservé.';
      setDisabled(false);
    } finally {
      clearTimeout(timeout);
      sending = false;
      status.focus();
    }
  });
})();
