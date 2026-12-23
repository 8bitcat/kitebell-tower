// Prov för vibrationsraden i inställningarna (1.2, a10): raden syns bara med Haptics-pluginet, och knappen sparar valet.
//   PROV_PORT=8996 node tools/prov-vibra.mjs [lang]
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const lang = process.argv[2] || 'sv';
const PORT = +(process.env.PROV_PORT || 8984);
const srv = await startServer(PORT);
const b = await chromium.launch();
const pg = await b.newPage({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 3, hasTouch: true });
const fel = [];
pg.on('pageerror', (e) => fel.push('pageerror: ' + e.message));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.addInitScript(() => {
  window.__vinter = 0;   // vintern har ett eget prov (prov-vinter.mjs)
  localStorage.setItem('kitebell.save', JSON.stringify({ v: 1, feathers: 420, rung: 12, best: 700, seen: { tut: 1, first: 1, ny11: 1, ny12: 1, ny14: 1, atGuide: 1 }, sessions: 4 }));
  localStorage.setItem('kitebell.notis', JSON.stringify({ asked: true }));
  window.__buzz = [];
  window.Capacitor = { isNativePlatform: () => true, Plugins: { Haptics: { impact: (o) => window.__buzz.push(o.style), notification: (o) => window.__buzz.push(o.type) } } };
});
await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&notch&prov`);
await pg.evaluate(() => { window.__prov = 1; });
await pg.waitForTimeout(1200);
await pg.evaluate(() => window.__kb.G.show('settings'));
await pg.waitForTimeout(600);
await pg.screenshot({ path: `shots/prov-vibra-${lang}.png` });
const tap = async (h) => {
  const v = await pg.evaluate(() => ({ W: window.__kb.V.W, H: window.__kb.V.H }));
  const box = await pg.evaluate(() => { const r = document.getElementById('game').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
  await pg.mouse.click(box.x + (h.x + h.w / 2) * box.w / v.W, box.y + (h.y + h.h / 2) * box.h / v.H);
  await pg.waitForTimeout(300);
};
const hs = await pg.evaluate(() => window.__kb.hits.map((h) => ({ x: h.x, y: h.y, w: h.w, h: h.h })));
// fjärde raden (efter musik, ljud och påminnelser) är vibrationen: alla rader är 26 höga
const rader = hs.filter((h) => h.h === 26 && h.w > 150).sort((a, b) => a.y - b.y);
await tap(rader[3]);
const efter = await pg.evaluate(() => ({ v: localStorage.getItem('kitebell.vibra'), b: window.__buzz.slice() }));
await tap(rader[3]);
const igen = await pg.evaluate(() => ({ v: localStorage.getItem('kitebell.vibra'), b: window.__buzz.slice() }));
const ok = rader.length >= 4 && efter.v === '0' && igen.v === '1' && igen.b.length === 1;
console.log(ok ? '✓ vibrationen stängs av och sätts på, ett surr när den slås på' : '✗ ' + JSON.stringify({ n: rader.length, efter, igen }));
console.log(fel.length ? fel.join('\n') : 'inga fel');
await b.close(); srv.close();
process.exit(ok && !fel.length ? 0 : 1);
