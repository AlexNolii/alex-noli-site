(() => {
  'use strict';
  const button = document.getElementById('language-toggle');
  const form = document.getElementById('newsletter-form');
  const field = document.getElementById('newsletter-email');
  const status = document.getElementById('newsletter-status');
  const consent = document.getElementById('newsletter-consent');
  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
  // The process diagram scrolls sideways on small screens: make it keyboard-reachable only then.
  const scroller = document.querySelector('.diagram-scroll');
  const syncScroller = () => { if (!scroller) return; if (scroller.scrollWidth > scroller.clientWidth + 1) scroller.tabIndex = 0; else scroller.removeAttribute('tabindex'); };
  syncScroller(); window.addEventListener('resize', syncScroller);
  // On phones the newsletter sits after the projects; on larger screens it stays in the profile column.
  const letter = document.getElementById('newsletter');
  const letterHome = document.getElementById('newsletter-home');
  const letterMobile = document.getElementById('newsletter-mobile');
  const phone = window.matchMedia('(max-width: 820px)');
  const placeLetter = () => {
    if (!letter || !letterHome || !letterMobile) return;
    const target = phone.matches ? letterMobile : letterHome;
    if (letter.parentElement === target) return;
    const focused = letter.contains(document.activeElement) ? document.activeElement : null;
    target.appendChild(letter);
    if (focused) focused.focus();
  };
  placeLetter();
  if (phone.addEventListener) phone.addEventListener('change', placeLetter);
  function changeLanguage(lang, remember) {
    const french = lang === 'fr';
    document.documentElement.lang = lang;
    if (button) { button.textContent = french ? 'EN' : 'FR'; button.lang = french ? 'en' : 'fr'; button.setAttribute('aria-label', french ? 'EN – Switch to English' : 'FR – Passer en français'); }
    document.querySelectorAll('[data-alt-fr]').forEach(img => { img.alt = french ? img.dataset.altFr : img.dataset.altEn; });
    document.querySelectorAll('[data-label-fr]').forEach(el => el.setAttribute('aria-label', french ? el.dataset.labelFr : el.dataset.labelEn));
    if (field) { field.placeholder = french ? 'votre@email.fr' : 'you@example.com'; field.setAttribute('aria-label', french ? 'Votre adresse e-mail' : 'Your email address'); }
    document.title = french ? 'Alex Noli — Conception mécanique, design & outils en ligne' : 'Alex Noli — Mechanical design, product design & online tools';
    const diagram = document.querySelector('.diagram-scroll');
    if (diagram) diagram.setAttribute('aria-label', french ? 'Démarche : des idées brouillonnes à une conception clarifiée par itérations.' : 'Design process: from rough ideas to progressively refined products.');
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