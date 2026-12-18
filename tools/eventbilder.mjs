// Bilderna till In-App Event «Lyktloftet» (p3, rapporten 18 dec) ur riktigt spel, utan HUD och utan text:
// App Store lägger själv eventets namn och korta text över kortet.
//   node tools/eventbilder.mjs  → app/store/event/lyktloftet/sida.jpg (1080×1920) och kort.jpg (1920×1080, tre bilder i rad)
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const UT = path.join(ROOT, 'app', 'store', 'event', 'lyktloftet');
fs.mkdirSync(UT, { recursive: true });
const PORT = 9400 + Math.floor(Math.random() * 300);
const srv = await startServer(PORT);
const br = await chromium.launch();
const fel = [];
async function sida(vp, dpr, golv, hopp) {
  const pg = await br.newPage({ viewport: { width: vp[0], height: vp[1] }, deviceScaleFactor: dpr, hasTouch: true });
  pg.on('pageerror', (e) => fel.push(e.message));
  await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await pg.addInitScript(() => {
    window.__utanHud = 1;
    localStorage.setItem('kitebell.save', JSON.stringify({ v: 1, feathers: 640, rung: 47, look: 'lykta', looks: { lapp: 1, lykta: 1 }, pets: { mal: 1 }, pet: 'mal',
      lyktor: { 0: 1, 1: 1, 2: 1, 3: 1 }, seen: { first: 1, tut: 1, ny11: 1, ny12: 1, atGuide: 1, kedja: 1, offerNyckel: 1, offerSilke: 1 }, sessions: 9 }));
    localStorage.setItem('kitebell.ljud', JSON.stringify({ music: false, sfx: false }));
  });
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=en`);
  await pg.waitForFunction(() => window.__kb?.ready, null, { timeout: 20000 });
  await pg.evaluate((g) => { const G = window.__kb.G; G.modal = null; G.queue = []; window.__kb.startClimb(g); }, golv);
  await pg.waitForTimeout(1100);
  const [cx, cy] = [vp[0] / 2, vp[1] * 0.6];
  for (const [ned, vanta] of hopp) { await pg.mouse.move(cx, cy); await pg.mouse.down(); await pg.waitForTimeout(ned); await pg.mouse.up(); await pg.waitForTimeout(vanta); }
  const b = await pg.screenshot({ type: 'png' });
  await pg.close();
  return b;
}
// sidan: ett glid mellan lyktavsatserna
const s = await sida([360, 640], 3, 44, [[60, 700], [60, 700], [700, 0]]);
// kortet: tre ögonblick i olika våningar, renderade i samma skala som sidan (864×1600, skala 4) och beskurna till 640×1080
const k = [await sida([288, 533], 3, 41, [[60, 800], [60, 260]]), await sida([288, 533], 3, 43, [[60, 700], [60, 700], [650, 0]]), await sida([288, 533], 3, 47, [[60, 700], [60, 700], [600, 0]])];
const pg = await br.newPage({ viewport: { width: 400, height: 400 } });
await pg.goto(`http://127.0.0.1:${PORT}/?lang=en`);
const ut = await pg.evaluate(async ([s, k]) => {
  const ladda = async (b) => { const i = new Image(); i.src = 'data:image/png;base64,' + b; await i.decode(); return i; };
  const jpg = (w, h, rita) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'); c.imageSmoothingEnabled = false; rita(c); return cv.toDataURL('image/jpeg', 0.93); };
  const si = await ladda(s), ki = await Promise.all(k.map(ladda));
  return {
    sida: jpg(1080, 1920, (c) => c.drawImage(si, 0, 0)),
    // tunna mörka skarvar (spelets konturfärg) mellan de tre bilderna
    kort: jpg(1920, 1080, (c) => { ki.forEach((im, i) => c.drawImage(im, (im.width - 640) >> 1, Math.round(im.height / 2) - 560, 640, 1080, i * 640, 0, 640, 1080)); c.fillStyle = '#2a1c1e'; c.fillRect(638, 0, 4, 1080); c.fillRect(1278, 0, 4, 1080); }),
  };
}, [s.toString('base64'), k.map((b) => b.toString('base64'))]);
for (const n of ['sida', 'kort']) fs.writeFileSync(path.join(UT, n + '.jpg'), Buffer.from(ut[n].split(',')[1], 'base64'));
await br.close(); srv.close();
console.log('✓ sida.jpg och kort.jpg i app/store/event/lyktloftet');
console.log(fel.length ? fel.join('\n') : 'inga fel');
