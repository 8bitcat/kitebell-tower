// Extra vyer till omritningen: guidens steg, delningsbilden, fallet och andra skärmmått → tools/out/omritning/x-*.png
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import fs from 'fs';
const UT = 'tools/out/omritning', PORT = 9100 + Math.floor(Math.random() * 200), srv = await startServer(PORT), b = await chromium.launch(), fel = [];
fs.mkdirSync(UT, { recursive: true });
async function sida(w, h, lang = 'sv') {
  const pg = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: true });
  pg.on('pageerror', (e) => fel.push(e.message));
  await pg.route('**/*.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&notch&prov`);
  await pg.waitForFunction(() => window.__kb?.S); await pg.waitForTimeout(600);
  await pg.evaluate(() => { const k = window.__kb, S = k.S; window.__prov = 1; S.feathers = 1420; S.rung = 25; S.seen.tut = 1; S.seen.atGuide = 1; k.G.queue = []; k.G.modal = null; k.goHome(); });
  return pg;
}
const ta = (pg, n) => pg.screenshot({ path: `${UT}/x-${n}.png` });
await Promise.all([
  (async () => { const pg = await sida(390, 844); for (let i = 0; i < 6; i++) { await pg.evaluate((i) => { const G = window.__kb.G; G.queue = []; G.modal = 'guide'; G.guideStep = i; }, i); await pg.waitForTimeout(300); await ta(pg, 'guide' + i); }
    const d = await pg.evaluate(async () => (await import('/js/share.js')).shareCanvas({ m: 437, stars: 2, n: 112, best: 512, feathers: 31, bells: 6 }).toDataURL()); fs.writeFileSync(`${UT}/x-dela.png`, Buffer.from(d.split(',')[1], 'base64')); })(),
  (async () => { const pg = await sida(390, 844); await pg.evaluate(() => { const k = window.__kb; k.startClimb(13); }); for (let i = 0; i < 60; i++) { await pg.waitForTimeout(100); if (await pg.evaluate(async () => (await import('/js/climb.js')).current?.()?.deadT != null)) break; } await ta(pg, 'fall'); await pg.waitForTimeout(1500); await ta(pg, 'fall2'); })(),
  ...[[430, 932, 'sv', 'stor'], [320, 568, 'de', 'liten'], [820, 1180, 'en', 'ipad'], [390, 844, 'fi', 'fi'], [390, 844, 'ja', 'ja']].map(async ([w, h, l, n]) => { const pg = await sida(w, h, l); await pg.waitForTimeout(500); await ta(pg, n + '-hem'); for (const m of ['atelier', 'shop', 'settings']) { await pg.evaluate((m) => { const G = window.__kb.G; G.queue = []; G.modal = m; G.mdata = {}; }, m); await pg.waitForTimeout(250); await ta(pg, `${n}-${m}`); } await pg.evaluate(() => { const k = window.__kb; k.G.queue = []; k.G.modal = null; k.startClimb(23); }); await pg.waitForTimeout(500); await ta(pg, n + '-klatt'); }),
]);
console.log(fel.length ? 'FEL ' + fel.join('\n') : 'inga fel'); await b.close(); srv.close?.(); process.exit(fel.length ? 1 : 0);
