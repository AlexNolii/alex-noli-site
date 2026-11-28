// Browser checks run in CI: serves the site exactly like GitHub Pages (under the site path, with the
// custom 404 page) and, for every page in English and in French, checks:
//   - accessibility with axe-core (WCAG 2.x A, AA and AAA rules)
//   - no JavaScript error and no Content-Security-Policy violation
//   - the language detected from the browser and the language toggle
//   - no horizontal scroll at 320 px (WCAG 1.4.10 reflow)
//   - the first Tab reaches the "skip to content" link
//   - on desktop, the profile sits on the right and stays in view down to the bottom of the page
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { extname, join, resolve, normalize } from 'node:path';
import { createRequire } from 'node:module';

const root = resolve(import.meta.dirname, '..');
const config = JSON.parse(readFileSync(join(root, 'site.config.json'), 'utf8'));
const basePath = (new URL(config.site_url).pathname.replace(/\/$/, '')) + '/';
const axeSource = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml',
  '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8' };

const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  let file = null;
  if (url.pathname.startsWith(basePath)) {
    let rel = normalize(decodeURIComponent(url.pathname.slice(basePath.length)));
    if (rel.startsWith('..')) rel = '';
    let candidate = join(root, rel);
    try { if ((await stat(candidate)).isDirectory()) candidate = join(candidate, 'index.html'); await stat(candidate); file = candidate; } catch { /* 404 */ }
  }
  if (!file) {
    res.writeHead(404, { 'content-type': types['.html'] });
    return res.end(await readFile(join(root, '404.html')));
  }
  res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' });
  res.end(await readFile(file));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const origin = `http://127.0.0.1:${server.address().port}${basePath}`;

const pages = [
  { path: '', toggle: true },
  { path: 'blog/', toggle: true },
  { path: 'blog/designing-simulations-for-clearer-decisions.html', toggle: true },
  { path: 'blog/from-mechanical-design-to-digital-products.html', toggle: true },
  { path: 'blog/industrial-information-that-stays-useful.html', toggle: true },
  { path: 'privacy.html', toggle: false },
  { path: 'this-page-does-not-exist', toggle: false, status: 404 },
];
const failures = [];
const fail = (where, msg) => failures.push(`${where}: ${msg}`);

const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
for (const lang of ['en', 'fr']) {
  const context = await browser.newContext({ locale: lang === 'fr' ? 'fr-FR' : 'en-US', viewport: { width: 1280, height: 900 } });
  for (const pg of pages) {
    const where = `${lang} /${pg.path}`;
    const page = await context.newPage();
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error' && !/status of 404/.test(m.text())) errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(e.message));
    const response = await page.goto(origin + pg.path, { waitUntil: 'load' });
    if (response.status() !== (pg.status || 200)) fail(where, `HTTP ${response.status()}`);
    if (pg.toggle) {
      const htmlLang = await page.evaluate(() => document.documentElement.lang);
      if (htmlLang !== lang) fail(where, `page shown in "${htmlLang}" for a ${lang} browser`);
    }
    await page.evaluate(axeSource);
    const result = await page.evaluate(() => axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'wcag2aaa'] } }));
    for (const v of result.violations) fail(where, `axe ${v.id} (${v.impact}) ×${v.nodes.length}: ${v.nodes[0].target.join(' ')}`);
    for (const e of errors) fail(where, `console: ${e.slice(0, 160)}`);
    await page.close();
  }
  await context.close();
}
// Keyboard and language toggle, in a fresh browser so the remembered choice does not leak into other pages
{
  const context = await browser.newContext({ locale: 'en-US' });
  const page = await context.newPage();
  await page.goto(origin);
  await page.keyboard.press('Tab');
  const first = await page.evaluate(() => document.activeElement.className);
  if (first !== 'skip-link') fail('en /', `first Tab lands on "${first}", expected the skip link`);
  await page.click('#language-toggle');
  await page.goto(origin + 'blog/');
  if (await page.evaluate(() => document.documentElement.lang) !== 'fr') fail('en /blog/', 'the language chosen on the home page is not kept on the blog');
  await context.close();
}
// Desktop: profile on the right, still fully in view after scrolling to the bottom (common laptop and desktop windows)
for (const [width, height] of [[1920, 1000], [1440, 900], [1366, 650], [1280, 720], [1024, 700]]) {
  const context = await browser.newContext({ viewport: { width, height }, locale: 'fr-FR' });
  const page = await context.newPage();
  await page.goto(origin);
  await page.evaluate(() => document.fonts.ready);
  const r = await page.evaluate(async () => {
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
    await new Promise((ok) => setTimeout(ok, 150));
    const side = document.querySelector('.sidebar'), main = document.querySelector('main');
    const name = side.querySelector('h1').getBoundingClientRect();
    return { right: side.getBoundingClientRect().left > main.getBoundingClientRect().left,
             inView: name.top >= 0 && name.bottom <= innerHeight, overflow: side.scrollHeight - side.clientHeight };
  });
  if (!r.right) fail(`${width}x${height}`, 'profile is not on the right');
  if (!r.inView) fail(`${width}x${height}`, 'profile leaves the screen when scrolling');
  if (r.overflow > 1) fail(`${width}x${height}`, `profile taller than the window by ${r.overflow}px`);
  await context.close();
}
// Reflow at 320 px (equivalent to 400 % zoom on a 1280 px screen)
const narrow = await browser.newContext({ viewport: { width: 320, height: 640 } });
for (const pg of pages) {
  const page = await narrow.newPage();
  await page.goto(origin + pg.path);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  if (overflow > 1) fail(`320px /${pg.path}`, `horizontal scroll of ${overflow}px`);
  await page.close();
}
await browser.close();
server.close();

if (failures.length) {
  console.log(`${failures.length} problem(s):\n  ` + failures.join('\n  '));
  process.exit(1);
}
console.log(`OK: ${pages.length} pages × EN/FR — axe WCAG A/AA/AAA, no console or CSP error, language detection, skip link, profile on the right and always in view, 320 px reflow.`);
