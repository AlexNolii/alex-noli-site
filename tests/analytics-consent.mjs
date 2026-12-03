import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { test } from 'node:test';

const code = readFileSync(new URL('../assets/analytics.js', import.meta.url), 'utf8');
const KEY = 'alex-noli-analytics-consent';
const record = (choice, days = 0) => JSON.stringify({ version: 1, choice, at: Date.now() - days * 86400000 });

function fixture({ stored, gpc = false, dnt, storageDenied = false, pathname = '/', hostname = 'localhost', lang = 'en' } = {}) {
  const all = [];
  class Element {
    constructor(tag) { this.tag = tag; this.id = ''; this.children = []; this.attributes = {}; this.events = {}; this.dataset = {}; this.hidden = false; all.push(this); }
    append(...items) { this.children.push(...items); }
    appendChild(item) { this.append(item); }
    setAttribute(key, value) { this.attributes[key] = value; }
    addEventListener(name, callback) { this.events[name] = callback; }
    focus() { /* Focus is checked in browser accessibility suite. */ }
    remove() { this.removed = true; }
  }
  const memory = new Map(stored ? [[KEY, stored]] : []);
  const window = { events: {}, addEventListener(name, callback) { this.events[name] = callback; } };
  const html = new Element('html'); html.lang = lang;
  const head = new Element('head');
  const body = new Element('body');
  const footer = new Element('footer');
  const toggle = new Element('button'); toggle.id = 'language-toggle';
  const storage = {
    getItem(key) { if (storageDenied) throw new Error('Storage disabled'); return memory.get(key) ?? null; },
    setItem(key, value) { if (storageDenied) throw new Error('Storage disabled'); memory.set(key, value); },
  };
  const policyRequests = [];
  const context = {
    fetch(url) { policyRequests.push(url); return Promise.resolve({ ok: false }); },
    document: { currentScript: { src: `https://${hostname}/assets/analytics.js` },
      documentElement: html, head, body, getElementById(id) { return all.find((node) => node.id === id); },
      querySelector(selector) { return selector === 'footer' ? footer : null; }, createElement(tag) { return new Element(tag); } },
    window, localStorage: storage, navigator: { globalPrivacyControl: gpc, doNotTrack: dnt, language: lang },
    location: { hostname, pathname }, URL, Date, Number, JSON, MutationObserver: class { observe() {} },
  };
  vm.runInNewContext(code, context);
  const panel = all.find((node) => node.id === 'analytics-consent');
  const controls = panel.children.find((node) => node.className === 'analytics-consent-actions');
  const settings = all.find((node) => node.className === 'analytics-settings');
  const click = (node) => node.events.click();
  let grants = 0;
  let revokes = 0;
  return {
    window, memory, panel, controls, settings, click, policyRequests,
    scripts: () => head.children.filter((node) => node.tag === 'script' && !node.removed),
    loaded() { window.noli = { grant() { grants += 1; }, revoke() { revokes += 1; } }; head.children.at(-1).onload(); },
    counts: () => ({ grants, revokes }),
  };
}

test('no tracker before consent; refusal is stored and never loads it', () => {
  const f = fixture();
  assert.equal(f.panel.hidden, true);
  assert.equal(f.memory.has(KEY), false);
  f.click(f.settings);
  assert.equal(f.panel.hidden, false);
  assert.equal(f.scripts().length, 0);
  f.click(f.controls.children[0]);
  assert.equal(f.panel.hidden, true);
  assert.equal(JSON.parse(f.memory.get(KEY)).choice, 'denied');
  assert.equal(f.scripts().length, 0);
});

test('the custom domain measures public visits immediately and enables Noli only on acceptance', () => {
  const f = fixture({ hostname: 'alexnolii.com', pathname: '/blog/index.html' });
  assert.deepEqual(f.policyRequests, []);
  assert.deepEqual(f.scripts().map(s => s.src), ['https://static.cloudflareinsights.com/beacon.min.js']);
  for (const options of [{gpc: true}, {dnt: '1'}, {stored: record('denied')}, {pathname: '/private/token'}]) {
    assert.equal(fixture({hostname: 'alexnolii.com', ...options}).scripts().length, 0);
  }
  f.click(f.settings);
  f.click(f.controls.children[1]);
  assert.deepEqual(f.scripts().map((script) => script.src).sort(), [
    'https://noli-analytics.alexdragon67.workers.dev/tracker.js',
    'https://static.cloudflareinsights.com/beacon.min.js',
  ]);
});

test('acceptance loads exactly one tracker and grant follows its load', () => {
  const f = fixture();
  f.click(f.settings);
  f.click(f.controls.children[1]);
  assert.equal(f.scripts().length, 1);
  assert.equal(f.scripts()[0].src, 'https://noli-analytics.alexdragon67.workers.dev/tracker.js');
  assert.equal(f.scripts()[0].dataset.site, 'alex-noli');
  f.window.events.focus();
  assert.equal(f.scripts().length, 1);
  f.loaded();
  assert.equal(f.counts().grants, 1);
  f.click(f.settings);
  assert.equal(f.controls.children[0].textContent, 'Withdraw consent');
  f.click(f.controls.children[0]);
  assert.equal(f.counts().revokes, 1);
});

test('withdrawal during download prevents late grant', () => {
  const f = fixture();
  f.click(f.settings);
  f.click(f.controls.children[1]);
  f.click(f.settings);
  f.click(f.controls.children[0]);
  f.loaded();
  assert.deepEqual(f.counts(), { grants: 0, revokes: 1 });
});

test('saved acceptance works; expired and malformed preferences fail closed', () => {
  assert.equal(fixture({ stored: record('granted', 1) }).scripts().length, 1);
  assert.equal(fixture({ stored: record('granted', 181) }).scripts().length, 0);
  assert.equal(fixture({ stored: '{broken' }).scripts().length, 0);
  assert.equal(fixture({ stored: record('granted', -1) }).scripts().length, 0);
});

test('GPC, DNT and unknown paths prevent tracker load despite saved acceptance', () => {
  for (const options of [{ gpc: true }, { dnt: '1' }, { pathname: '/private/token' }]) {
    const f = fixture({ stored: record('granted'), ...options });
    assert.equal(f.scripts().length, 0);
  }
});

test('cross-tab refusal revokes and local choice still works with denied storage', () => {
  const f = fixture({ stored: record('granted') });
  f.loaded();
  f.memory.set(KEY, record('denied'));
  f.window.events.storage({ key: KEY });
  assert.equal(f.counts().revokes, 1);
  const local = fixture({ storageDenied: true, lang: 'fr' });
  assert.equal(local.controls.children[1].textContent, 'Accepter');
  local.click(local.settings);
  local.click(local.controls.children[1]);
  local.loaded();
  assert.equal(local.counts().grants, 1);
  local.click(local.settings);
  local.click(local.controls.children[0]);
  assert.equal(local.counts().revokes, 1);
});

test('newsletter mailto is never recorded as a confirmed conversion', () => {
  assert.doesNotMatch(code, /\.track\(/);
});
