// Maakt alle app-iconen en opstartschermen met de papieren papegaai (assets/parrot.png).
// Draaien: node tools/make_icons.js  (gebruikt Playwright/Chromium)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..');
const parrot = 'data:image/png;base64,' + fs.readFileSync(path.join(root, 'assets/parrot.png')).toString('base64');
// Felle achtergrond die bij de rode papegaai past (blauw-turquoise, de kleur van zijn vleugels maar feller).
const TILE = 'radial-gradient(circle at 30% 20%, #5fd0ff 0%, #1a8cf0 55%, #0b5fc0 100%)';
const BG = '#f7f5f2';
const SPLASH = [[750, 1334], [828, 1792], [1125, 2436], [1170, 2532], [1179, 2556], [1242, 2688], [1284, 2778], [1290, 2796], [1080, 2340]];
// k = hoogte van de papegaai als deel van het icoon (maskable: binnen de veilige zone).
const icon = (n, k) => `<div style="width:${n}px;height:${n}px;background:${TILE};display:grid;place-items:center">
  <img src="${parrot}" style="height:${n * k}px;margin-left:${n * 0.03}px;filter:drop-shadow(0 ${n / 40}px ${n / 30}px rgba(0,0,0,.28))"></div>`;
(async () => {
  const b = await chromium.launch();
  const page = await b.newPage();
  async function shot(file, w, h, html) {
    await page.setViewportSize({ width: w, height: h });
    await page.setContent(`<html><body style="margin:0;width:${w}px;height:${h}px;overflow:hidden">${html}</body></html>`);
    await page.screenshot({ path: path.join(root, file) });
  }
  await shot('icons/apple-touch-icon.png', 180, 180, icon(180, 0.8));
  await shot('icons/icon-192.png', 192, 192, icon(192, 0.8));
  await shot('icons/icon-512.png', 512, 512, icon(512, 0.8));
  await shot('icons/icon-maskable-512.png', 512, 512, icon(512, 0.62));
  for (const [w, h] of SPLASH) {
    const n = Math.round(w * 0.32);
    await shot(`icons/splash/splash-${w}x${h}.png`, w, h, `<div style="width:100%;height:100%;background:${BG};display:grid;place-items:center"><img src="${parrot}" style="width:${n}px;filter:drop-shadow(0 ${n / 16}px ${n / 10}px rgba(0,0,0,.18))"></div>`);
  }
  await b.close();
  console.log('iconen klaar');
})();
