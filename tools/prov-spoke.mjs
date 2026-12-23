// Prov för spöket (s4): ett lopp i dagens torn sparas som spöke när det tar slut, och nästa lopp visar det.
// Ett sämre lopp skriver inte över det. Skärmbild i shots/spoke-1.png.
//   PROV_PORT=8996 node tools/prov-spoke.mjs [lang]
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const lang = process.argv[2] || 'sv';
const PORT = +(process.env.PROV_PORT || 8984);
const srv = await startServer(PORT);
const b = await chromium.launch();
const pg = await b.newPage({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 3, hasTouch: true });
const fel = [], ok = [];
pg.on('pageerror', (e) => fel.push('pageerror: ' + e.message + ' ' + (e.stack || '').split('\n').slice(0, 3).join(' | ')));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/kitebell.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"482915","vanner":[]}' }));
await pg.addInitScript(() => {
  window.__vinter = 0; window.__prov = 1;
  if (!localStorage.getItem('kitebell.save')) localStorage.setItem('kitebell.save', JSON.stringify({ v: 1, feathers: 420, rung: 12, best: 700, seen: { tut: 1, first: 1, ny11: 1, ny12: 1, ny14: 1, atGuide: 1, kedja: 1 }, sessions: 4 }));
  localStorage.setItem('kitebell.notis', JSON.stringify({ asked: true }));
});
const check = (n, v) => { ok.push(`${v ? '✓' : '✗'} ${n}`); if (!v) fel.push('fel: ' + n); };
const kb = (f, a) => pg.evaluate(f, a);
const tap = async (ms = 60) => { await pg.mouse.move(196, 520); await pg.mouse.down(); await pg.waitForTimeout(ms); await pg.mouse.up(); };
await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&notch&prov`);
await pg.waitForFunction(() => window.__kb?.ready, null, { timeout: 20000 });
await pg.waitForTimeout(700);
const lopp = async (hopp) => {
  await kb(() => { const G = window.__kb.G; G.queue = []; G.modal = null; window.__kb.startDaily(); });
  await pg.waitForTimeout(700);
  for (let i = 0; i < hopp; i++) { await tap(); await pg.waitForTimeout(650); }
  await kb(() => { const R = window.__kb.current(); R.deadT = R.t; });   // ett fall
  await pg.waitForTimeout(2200);
};
await lopp(4);
const g1 = await kb(() => JSON.parse(localStorage.getItem('kitebell.spoke.d') || 'null'));
check('loppet sparas som spöke', !!g1 && g1.p.length > 30 && g1.p.length % 3 === 0);
await kb(() => { const G = window.__kb.G; G.queue = []; G.modal = null; window.__kb.startDaily(); });
await pg.waitForTimeout(1500);
check('nästa lopp har spöket', await kb(() => !!window.__kb.current().ghost));
await pg.screenshot({ path: 'shots/spoke-1.png' });
await kb(() => { const R = window.__kb.current(); R.deadT = R.t; });
await pg.waitForTimeout(2200);
const g2 = await kb(() => JSON.parse(localStorage.getItem('kitebell.spoke.d') || 'null'));
check('ett sämre lopp skriver inte över', g2 && g2.m === g1.m && g2.p.length === g1.p.length);
console.log(ok.join('\n'));
console.log(fel.length ? fel.join('\n') : 'inga fel');
await b.close(); srv.close();
process.exit(fel.length ? 1 : 0);
