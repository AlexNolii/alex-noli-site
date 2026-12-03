(() => {
  'use strict';
  const KEY = 'alex-noli-analytics-consent';
  const VERSION = 1;
  const MAX_AGE = 180 * 24 * 60 * 60 * 1000;
  const COLLECTOR = 'https://noli-analytics.alexdragon67.workers.dev';
  const productionHost = location.hostname === 'alexnolii.com';
  const ownScript = document.currentScript;
  if (!ownScript) return;
  const root = new URL('../', ownScript.src);
  const privacyURL = new URL('privacy.html', root).href;
  // Only public, known pages. Unknown 404 URLs can contain private tokens or email addresses.
  const paths = ['', 'index.html', 'privacy.html', 'blog/', 'blog/index.html',
    'blog/sasu-ou-micro-bnc.html',
    'blog/designing-simulations-for-clearer-decisions.html',
    'blog/from-mechanical-design-to-digital-products.html',
    'blog/industrial-information-that-stays-useful.html'];
  const publicPath = paths.some((path) => new URL(path, root).pathname === location.pathname);
  let memory = null;
  let loading = false;
  let cloudflareLoaded = false;
  let open = false;
  let interacted = false;
  let lastFocus = null;

  const text = {
    en: { title: 'Audience measurement', description: 'Allow Cloudflare and Noli Analytics to measure visits, performance and traffic sources?', accept: 'Accept', reject: 'Refuse', withdraw: 'Withdraw consent', settings: 'Analytics choices', privacy: 'Privacy', blocked: 'Your browser privacy preference disables analytics.', close: 'Close', saved: 'Your choice is saved for up to 6 months. You can change it at any time.' },
    fr: { title: 'Mesure d’audience', description: 'Autoriser Cloudflare et Noli Analytics à mesurer les visites, les performances et la provenance du trafic ?', accept: 'Accepter', reject: 'Refuser', withdraw: 'Retirer mon accord', settings: 'Choix de mesure d’audience', privacy: 'Confidentialité', blocked: 'Votre préférence de confidentialité du navigateur désactive la mesure.', close: 'Fermer', saved: 'Votre choix est conservé jusqu’à 6 mois. Vous pouvez le modifier à tout moment.' },
  };

  function language() {
    if (document.getElementById('language-toggle')) return document.documentElement.lang === 'fr' ? 'fr' : 'en';
    let saved;
    try { saved = localStorage.getItem('alex-noli-lang'); } catch { /* Optional preference. */ }
    if (saved === 'fr' || saved === 'en') return saved;
    return /^fr\b/i.test(navigator.languages?.[0] || navigator.language || 'en') ? 'fr' : 'en';
  }

  function blocked() {
    return navigator.globalPrivacyControl === true || navigator.doNotTrack === '1' || window.doNotTrack === '1';
  }

  function valid(record) {
    return record && record.version === VERSION && ['granted', 'denied'].includes(record.choice) &&
      Number.isFinite(record.at) && record.at <= Date.now() && Date.now() - record.at < MAX_AGE;
  }

  function decision() {
    if (valid(memory)) return memory.choice;
    let record = memory;
    try { record = JSON.parse(localStorage.getItem(KEY)); } catch { /* Storage denied: choice remains in this page only. */ }
    return valid(record) ? record.choice : null;
  }

  function allowed() { return publicPath && decision() === 'granted' && !blocked(); }

  function syncCloudflare() {
    let choice = memory;
    if (!valid(choice)) {
      try { choice = JSON.parse(localStorage.getItem(KEY)); } catch { choice = null; }
    }
    const enabled = productionHost && allowed() &&
      valid(choice) && choice.cloudflare === true;
    if (cloudflareLoaded && !enabled) { location.reload(); return; }
    if (!enabled || cloudflareLoaded) return;
    cloudflareLoaded = true;
    const script = document.createElement('script');
    script.type = 'module';
    script.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    script.dataset.cfBeacon = JSON.stringify({ token: '1f2291dfa24d4f73bc91be88cb34e158', spa: false });
    script.referrerPolicy = 'origin';
    script.onerror = () => { cloudflareLoaded = false; script.remove(); };
    document.head.appendChild(script);
  }

  function sync() {
    syncCloudflare();
    if (!allowed()) {
      window.noli?.revoke();
      return;
    }
    if (window.noli) {
      window.noli.grant();
      return;
    }
    if (loading) return;
    loading = true;
    const script = document.createElement('script');
    script.src = `${COLLECTOR}/tracker.js`;
    script.dataset.site = 'alex-noli';
    script.defer = true;
    script.referrerPolicy = 'no-referrer';
    script.onload = () => {
      loading = false;
      if (window.noli) sync(); // Recheck refusal/withdrawal made while the script loaded.
      else script.remove();
    };
    script.onerror = () => { loading = false; script.remove(); };
    document.head.appendChild(script);
  }

  function node(tag, className) {
    const value = document.createElement(tag);
    if (className) value.className = className;
    return value;
  }

  const panel = node('section', 'analytics-consent');
  panel.id = 'analytics-consent';
  panel.setAttribute('aria-labelledby', 'analytics-consent-title');
  panel.hidden = true;
  const heading = node('h2');
  heading.id = 'analytics-consent-title';
  const description = node('p');
  const status = node('p', 'analytics-consent-note');
  const controls = node('div', 'analytics-consent-actions');
  const reject = node('button');
  const accept = node('button');
  const close = node('button', 'analytics-consent-close');
  const privacy = node('a');
  privacy.href = privacyURL;
  for (const button of [accept, reject, close]) button.type = 'button';
  controls.append(reject, accept);
  panel.append(heading, description, status, controls, privacy, close);

  const settings = node('button', 'analytics-settings');
  settings.type = 'button';
  settings.setAttribute('aria-controls', panel.id);
  settings.setAttribute('aria-expanded', 'false');
  const settingsRegion = node('div', 'analytics-settings-wrap');
  settingsRegion.append(settings);
  const footer = document.querySelector('footer');
  if (footer) footer.append(settingsRegion);
  else document.body.append(settingsRegion);
  document.body.append(panel);

  function render() {
    const words = text[language()];
    panel.lang = language();
    heading.textContent = words.title;
    description.textContent = words.description;
    status.hidden = !blocked() && !decision();
    status.textContent = blocked() ? words.blocked : words.saved;
    reject.textContent = decision() === 'granted' ? words.withdraw : words.reject;
    accept.textContent = words.accept;
    accept.disabled = blocked();
    privacy.textContent = words.privacy;
    close.textContent = words.close;
    settings.textContent = words.settings;
    settings.lang = language();
    settings.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
  }

  function choose(choice) {
    interacted = true;
    memory = { version: VERSION, choice, cloudflare: choice === 'granted', at: Date.now() };
    try { localStorage.setItem(KEY, JSON.stringify(memory)); } catch { /* Essential preference; no tracking fallback. */ }
    open = false;
    sync();
    render();
    (lastFocus || settings).focus();
  }

  settings.addEventListener('click', () => {
    interacted = true;
    lastFocus = settings;
    open = !open;
    render();
    if (open) reject.focus();
  });
  accept.addEventListener('click', () => choose('granted'));
  reject.addEventListener('click', () => choose('denied'));
  close.addEventListener('click', () => { open = false; render(); (lastFocus || settings).focus(); });
  panel.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') { open = false; render(); (lastFocus || settings).focus(); }
  });
  window.addEventListener('storage', (event) => {
    if (event.key !== KEY && event.key !== 'alex-noli-lang' && event.key !== null) return;
    if (event.key === KEY || event.key === null) memory = null;
    sync();
    render();
  });
  for (const event of ['focus', 'pageshow']) window.addEventListener(event, () => { sync(); render(); });
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  open = !decision() && !blocked() && publicPath;
  render();
  sync();
  if (open && productionHost && typeof fetch === 'function') {
    fetch('https://nymero.org/privacy/display', { credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store' })
      .then(async response => response.ok ? response.json() : null)
      .then(policy => {
        if (policy?.prompt !== false || interacted || panel.contains(document.activeElement)) return;
        open = false;
        render();
      }).catch(() => {});
  }
})();
