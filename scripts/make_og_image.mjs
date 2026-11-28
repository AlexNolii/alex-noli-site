// Renders the social share image (assets/og-image.png, 1200x630) and the iOS home-screen icon
// (assets/apple-touch-icon.png, 180x180) from the site's own fonts, colours and portrait.
// Run after a design change:  npm run images
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = resolve(import.meta.dirname, '..');
const config = JSON.parse(readFileSync(join(root, 'site.config.json'), 'utf8'));
const asset = (p) => pathToFileURL(join(root, p)).href;
const host = config.site_url.replace(/^https?:\/\//, '');

const base = `
  @font-face{font-family:Geist;src:url(${asset('assets/fonts/Geist-Variable.woff2')}) format("woff2");font-weight:100 900}
  @font-face{font-family:"Geist Mono";src:url(${asset('assets/fonts/GeistMono-Variable.woff2')}) format("woff2");font-weight:100 900}
  *{box-sizing:border-box;margin:0}
  body{font-family:Geist,sans-serif;color:#2A211B;-webkit-font-smoothing:antialiased}`;

const share = `<!doctype html><meta charset="utf-8"><style>${base}
  body{width:1200px;height:630px;background:#FAF6F0;display:flex;align-items:center;gap:72px;padding:0 96px;position:relative;overflow:hidden}
  body::after{content:"";position:absolute;left:0;right:0;bottom:0;height:14px;background:#83381E}
  .portrait{flex:none;width:248px;height:248px;border-radius:50%;background:#F3E6D6;box-shadow:0 0 0 7px #83381E;overflow:hidden}
  .portrait img{width:100%;height:100%;object-fit:cover;display:block}
  h1{font-size:96px;line-height:1;letter-spacing:-.045em;font-weight:720}
  h1 span{color:#C4572F}
  .en{margin-top:30px;font-size:29px;line-height:1.3;font-weight:560;color:#2A211B;white-space:nowrap}
  .fr{margin-top:10px;font-size:26px;line-height:1.3;color:#4A4039}
  .host{margin-top:44px;font:500 22px "Geist Mono",monospace;letter-spacing:.02em;color:#83381E}
</style>
<div class="portrait"><img src="${asset(config.author.portrait)}" alt=""></div>
<div>
  <h1>${config.author.name}<span>.</span></h1>
  <p class="en">Mechanical design · Product design · Online tools</p>
  <p class="fr">Conception mécanique · Design · Outils en ligne</p>
  <p class="host">${host}</p>
</div>`;

const icon = `<!doctype html><meta charset="utf-8"><style>${base}
  body{width:180px;height:180px;background:#83381E;display:flex;align-items:center;justify-content:center}
  b{font-size:84px;font-weight:760;letter-spacing:-.06em;color:#FAF6F0;line-height:1;transform:translateY(-4px)}
</style><b>an.</b>`;

const dir = mkdtempSync(join(tmpdir(), 'og-'));
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
for (const [name, html, width, height] of [
  [config.share_image.path, share, config.share_image.width, config.share_image.height],
  ['assets/apple-touch-icon.png', icon, 180, 180],
]) {
  const file = join(dir, 'page.html');
  writeFileSync(file, html);
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(file).href);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: join(root, name) });
  await page.close();
  console.log('wrote', name);
}
await browser.close();
