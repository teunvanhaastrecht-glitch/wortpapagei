// Maakt alle app-iconen en opstartschermen uit assets/logo.svg (het logo met de papieren papegaai).
// Draaien: node tools/make_icons.js  (gebruikt Playwright/Chromium om de SVG te tekenen)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..');
const svg = fs.readFileSync(path.join(root, 'assets/logo.svg'), 'utf8');
// Zonder afgeronde hoeken: iOS en Android ronden het icoon zelf af.
const square = svg.replace('rx="15"', 'rx="0"');
// Maskable: de papegaai binnen de veilige zone (80%), de verloop-achtergrond loopt door tot de rand.
const inner = square.replace(/<svg[^>]*>/, '').replace('</svg>', '').replace(/<defs>[\s\S]*?<\/defs>/, '').replace(/<rect[^>]*\/>/, '');
const defs = (svg.match(/<defs>[\s\S]*?<\/defs>/) || [''])[0];
const framed = k => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${defs}<rect width="64" height="64" fill="url(#t)"/><g transform="translate(${32 - 32 * k} ${33 - 32 * k}) scale(${k})">${inner}</g></svg>`;
const maskable = framed(0.7);
const icon = framed(0.88);
const BG = '#f7f5f2';
const SPLASH = [[750, 1334], [828, 1792], [1125, 2436], [1170, 2532], [1179, 2556], [1242, 2688], [1284, 2778], [1290, 2796], [1080, 2340]];
(async () => {
  const b = await chromium.launch();
  const page = await b.newPage();
  async function shot(file, w, h, html) {
    await page.setViewportSize({ width: w, height: h });
    await page.setContent(`<html><body style="margin:0;width:${w}px;height:${h}px;overflow:hidden">${html}</body></html>`);
    await page.screenshot({ path: path.join(root, file), omitBackground: false });
  }
  const full = (s, n) => s.replace('<svg', `<svg width="${n}" height="${n}" style="display:block"`);
  await shot('icons/apple-touch-icon.png', 180, 180, full(icon, 180));
  await shot('icons/icon-192.png', 192, 192, full(icon, 192));
  await shot('icons/icon-512.png', 512, 512, full(icon, 512));
  await shot('icons/icon-maskable-512.png', 512, 512, full(maskable, 512));
  for (const [w, h] of SPLASH) {
    const n = Math.round(w * 0.3);
    await shot(`icons/splash/splash-${w}x${h}.png`, w, h, `<div style="width:100%;height:100%;background:${BG};display:grid;place-items:center">${svg.replace('<svg', `<svg width="${n}" height="${n}" style="filter:drop-shadow(0 ${n / 16}px ${n / 8}px rgba(229,52,31,.35))"`)}</div>`);
  }
  await b.close();
  console.log('iconen klaar');
})();
