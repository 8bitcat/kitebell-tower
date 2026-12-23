// Prov för rummen, dörrarna, dagens vindar och drakarna (balansen 23 dec 2026). Bilder i shots/bal-*.png.
//   PROV_PORT=8997 node tools/prov-balans.mjs [lang] [kort]
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import fs from 'fs';
const lang = process.argv[2] || 'sv', PORT = +(process.env.PROV_PORT || 8997), srv = await startServer(PORT);
fs.mkdirSync('shots', { recursive: true });
const b = await chromium.launch(), fel = [];
const pg = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
pg.on('pageerror', (e) => fel.push('pageerror: ' + e.message + ' ' + (e.stack || '').split('\n').slice(0, 3).join(' | ')));
pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) fel.push('console: ' + m.text()); });
await pg.route('**/*.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }));
await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&notch&prov`);
await pg.evaluate(() => { window.__prov = 1; }); await pg.waitForTimeout(1200);
const shot = async (n) => { await pg.waitForTimeout(350); await pg.screenshot({ path: `shots/bal-${lang}-${n}.png` }); };
const ok = (v, t) => { console.log(v ? 'ok ' : 'FEL', t); if (!v) fel.push(t); };
// en spelare med 14 klockor och stängd dörr till Urverket
await pg.evaluate(() => { const K = window.__kb, S = K.S; S.feathers = 400; S.rung = 18; S.fri = 0; S.rum = {}; for (let f = 0; f < 9; f++) S.rum[f] = f < 4 ? 2 : 1; S.tutDone = 1; K.goHome(); K.G.queue = []; K.G.modal = null; });
await shot('01-hem');
await pg.evaluate(() => { const G = window.__kb.G; G.queue = []; G.modal = 'atelier'; G.atTab = 'rum'; }); await shot('02-rum');
await pg.evaluate(() => { const G = window.__kb.G; G.modal = 'atelier'; G.atTab = 'look'; }); await shot('03-utseende');
await pg.evaluate(() => { const G = window.__kb.G; G.modal = 'atelier'; G.atTab = 'parts'; }); await shot('04-delar');
await pg.evaluate(() => { const K = window.__kb; K.G.queue = []; K.G.modal = 'dorr'; K.G.mdata = K.dorr(); }); ok(await pg.evaluate(() => window.__kb.G.modal === 'dorr' && window.__kb.G.mdata.krav === 13), 'dörren till Urverket är stängd'); await shot('05-dorr-stangd');
await pg.evaluate(() => { const S = window.__kb.S; for (let f = 0; f < 13; f++) S.rum[f] = S.rum[f] || 1; const G = window.__kb.G; G.modal = 'dorr'; G.mdata = { w: 2, har: 13, krav: 13, oppen: 1 }; }); await shot('06-dorr-oppen');
await pg.evaluate(() => { const G = window.__kb.G; G.modal = 'dagens'; G.mdata = null; }); await shot('07-dagens');
await pg.evaluate(() => { const G = window.__kb.G; G.modal = null; for (let f = 0; f < 59; f++) window.__kb.S.rum[f] = 2; window.__kb.startClimb(2); }); await pg.waitForTimeout(700); await shot('08-torn-inrett');
// hela vägen i appen: klockan ringer, dörren är stängd, KLÄTTRA börjar i världen under, rummen öppnar dörren och nästa klättring går in i Urverket
await pg.evaluate(() => { const K = window.__kb, S = K.S; S.rung = 17; S.rum = {}; for (let f = 0; f < 12; f++) S.rum[f] = 1; S.feathers = 0; K.G.queue = []; K.G.modal = null; K.startClimb(18); const W = K.current().W; W.x = 104; W.y = 19 * 480 + 24; W.vy = 0; W.ground = null; });
await pg.waitForFunction(() => window.__kb.G.modal === 'dorr', null, { timeout: 8000 }).catch(() => {});
ok(await pg.evaluate(() => { const G = window.__kb.G; return window.__kb.S.rung === 18 && G.modal === 'dorr' && G.mdata.har === 12 && G.mdata.krav === 13; }), 'dörren stannar klättringen efter klocka 19'); await shot('09-dorr-efter-klockan');
await pg.evaluate(() => { const K = window.__kb; K.G.close(); K.G.queue = []; K.G.modal = null; K.startClimb(); }); ok(await pg.evaluate(() => Math.floor(window.__kb.current().W.y / 480) === 9), 'KLÄTTRA börjar på Molnträdgårdens första våning');
await pg.evaluate(() => { const K = window.__kb; K.goHome(); K.S.feathers = 5000; K.G.queue = []; K.G.atTab = 'rum'; K.G.show('atelier'); }); await pg.waitForTimeout(400);
const kn = await pg.evaluate(() => { const K = window.__kb, h = K.hits.find((x) => x.w === 66 && x.h >= 20 && x.h <= 28), r = document.getElementById('game').getBoundingClientRect(); return h && { x: r.left + (h.x + h.w / 2) * r.width / K.V.W, y: r.top + (h.y + h.h / 2) * r.height / K.V.H }; }); if (kn) await pg.mouse.click(kn.x, kn.y); await pg.waitForTimeout(400);
await shot('10-efter-kop');
ok(await pg.evaluate(() => { const K = window.__kb; return Object.keys(K.S.rum).length === 13 && K.G.modal === 'dorr' && !!K.G.mdata.oppen && !K.dorr(); }), 'trettonde rummet köps med ett tryck och öppnar dörren');
await pg.evaluate(() => { const K = window.__kb; K.G.queue = []; K.G.modal = null; K.startClimb(); }); ok(await pg.evaluate(() => Math.floor(window.__kb.current().W.y / 480) === 19), 'klättringen fortsätter in i Urverket');
for (let i = 0; i < (process.argv[3] === 'kort' ? 0 : 14); i++) {
  const dag = `2026-12-${String(12 + i).padStart(2, '0')}`; const q = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true });
  q.on('pageerror', (e) => fel.push(dag + ' ' + e.message)); await q.route('**/*.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }));
  await q.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&notch&prov&dag=${dag}`); await q.waitForTimeout(500);
  await q.evaluate(() => { const K = window.__kb; K.S.tutDone = 1; K.S.rung = 12; K.G.queue = []; K.G.modal = null; K.startDaily(); }); await q.waitForTimeout(900);
  for (let k = 0; k < 4; k++) { await q.mouse.move(196, 500); await q.mouse.down(); await q.waitForTimeout(120); await q.mouse.up(); await q.waitForTimeout(350); }
  await q.screenshot({ path: `shots/bal-${lang}-vind-${String(i).padStart(2, '0')}.png` }); await q.close();
}
await b.close(); srv.close();
console.log(fel.length ? 'FEL:\n' + fel.join('\n') : 'inga fel'); process.exit(fel.length ? 1 : 0);
