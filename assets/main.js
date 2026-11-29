(() => {
  'use strict';
  const button = document.getElementById('language-toggle');
  const form = document.getElementById('newsletter-form');
  const field = document.getElementById('newsletter-email');
  const status = document.getElementById('newsletter-status');
  const consent = document.getElementById('newsletter-consent');
  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
  // Larger screens: the design curve and the newsletter stay in the profile column, always in view.
  // Phones: the newsletter follows the projects, then the curve comes just before the consulting block.
  const phone = window.matchMedia('(max-width: 820px)');
  const movers = [['.mini-curve-block', 'curve-phone-slot'], ['#newsletter', 'newsletter-phone-slot']]
    .map(([selector, slotId]) => {
      const el = document.querySelector(selector);
      return el && { el, home: el.parentElement, next: el.nextElementSibling, slot: document.getElementById(slotId) };
    })
    .filter((m) => m && m.slot);
  const place = () => movers.forEach((m) => {
    const target = phone.matches ? m.slot : m.home;
    if (m.el.parentElement === target) return;
    const focused = m.el.contains(document.activeElement) ? document.activeElement : null;
    if (target === m.home && m.next && m.next.parentElement === m.home) m.home.insertBefore(m.el, m.next);
    else target.appendChild(m.el);
    if (focused) focused.focus();
  });
  place();
  if (phone.addEventListener) phone.addEventListener('change', place);
  function changeLanguage(lang, remember) {
    const french = lang === 'fr';
    document.documentElement.lang = lang;
    if (button) { button.textContent = french ? 'EN' : 'FR'; button.lang = french ? 'en' : 'fr'; button.setAttribute('aria-label', french ? 'EN – Switch to English' : 'FR – Passer en français'); }
    document.querySelectorAll('[data-alt-fr]').forEach(img => { img.alt = french ? img.dataset.altFr : img.dataset.altEn; });
    document.querySelectorAll('[data-label-fr]').forEach(el => el.setAttribute('aria-label', french ? el.dataset.labelFr : el.dataset.labelEn));
    if (field) { field.placeholder = french ? 'votre@email.fr' : 'you@example.com'; field.setAttribute('aria-label', french ? 'Votre adresse e-mail' : 'Your email address'); }
    document.title = french ? 'Alex Noli — Conception mécanique, design & outils en ligne' : 'Alex Noli — Mechanical design, product design & online tools';
    if (status) status.textContent = '';
    if (remember) { try { localStorage.setItem('alex-noli-lang', lang); } catch (_) {} }
  }
  // First visit: follow the browser's preferred language; afterwards, keep the visitor's own choice.
  let saved = null; try { saved = localStorage.getItem('alex-noli-lang'); } catch (_) {}
  if (saved !== 'fr' && saved !== 'en') {
    const preferred = (navigator.languages && navigator.languages[0]) || navigator.language || 'en';
    saved = /^fr\b/i.test(preferred) ? 'fr' : 'en';
  }
  changeLanguage(saved, false);
  if (button) button.addEventListener('click', () => changeLanguage(document.documentElement.lang === 'fr' ? 'en' : 'fr', true));
  if (form) form.addEventListener('submit',event => {
    event.preventDefault();
    if (!form.reportValidity() || !consent.checked) return;
    const fr=document.documentElement.lang==='fr';
    const email=field.value.trim();
    const subject=fr?'Demande de réception de la newsletter — Alex Noli':'Alex Noli newsletter request';
    const body=fr?`Bonjour,\n\nJe souhaite recevoir les notes Alex Noli sur l'ingénierie, le design et les produits numériques.\nAdresse : ${email}\n\nJ'accepte les e-mails occasionnels et peux me désinscrire par réponse. Merci de confirmer ma demande.`:`Hello,\n\nI would like to receive Alex Noli's occasional notes about engineering, design and digital products.\nEmail: ${email}\n\nI agree to receive occasional messages and can unsubscribe by replying. Please confirm this request.`;
    status.textContent=fr?'Un e-mail va s’ouvrir. Envoyez-le pour demander votre inscription ; aucune inscription n’est encore confirmée.':'Your email app will open. Send the message to request updates; you are not subscribed yet.';
    window.location.href=`mailto:alexandre.nicoletti@hotmail.fr?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
})();