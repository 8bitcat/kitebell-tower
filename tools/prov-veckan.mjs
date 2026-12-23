// Prov för veckans torn (s8): rutan Dagens torn har raden för veckan, Klättra startar veckans torn (eget frö),
// HUD:en visar veckan och resultatrutan sparar bästa höjden. Skärmbilder i shots/veckan-*.png.
//   PROV_PORT=8996 node tools/prov-veckan.mjs [lang]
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
  localStorage.setItem('kitebell.save', JSON.stringify({ v: 1, feathers: 420, rung: 12, best: 700, seen: { tut: 1, first: 1, ny11: 1, ny12: 1, ny14: 1, atGuide: 1, kedja: 1 }, sessions: 4 }));
  localStorage.setItem('kitebell.notis', JSON.stringify({ asked: true }));
});
const check = (n, v) => { ok.push(`${v ? '✓' : '✗'} ${n}`); if (!v) fel.push('fel: ' + n); };
const kb = (f, a) => pg.evaluate(f, a);
const tap = async (h) => {
  const v = await kb(() => ({ W: window.__kb.V.W, H: window.__kb.V.H }));
  const box = await kb(() => { const r = document.getElementById('game').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
  await pg.mouse.click(box.x + (h.x + h.w / 2) * box.w / v.W, box.y + (h.y + h.h / 2) * box.h / v.H);
  await pg.waitForTimeout(400);
};
await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&notch&prov`);
await pg.waitForFunction(() => window.__kb?.ready, null, { timeout: 20000 });
await pg.waitForTimeout(800);
await kb(() => { const G = window.__kb.G; G.queue = []; G.modal = null; G.show('dagens'); });
await pg.waitForTimeout(600);
await pg.screenshot({ path: 'shots/veckan-1-dagens.png' });
// Klättra-knappen för veckan: den gröna knappen 55 bred
const hs = await kb(() => window.__kb.hits.map((h) => ({ x: h.x, y: h.y, w: h.w, h: h.h })));
const k = hs.find((h) => h.w === 55 && h.h >= 22 && h.h <= 26);
check('veckans Klättra-knapp finns', !!k);
if (k) await tap(k);
await pg.waitForTimeout(800);
const r = await kb(() => { const R = window.__kb.current(); return { mode: R.mode, week: R.day?.week, seed: !!R.T }; });
check('veckans torn startar', r.mode === 'daily' && /^\d{4}-V\d{2}$/.test(r.week || ''));
await pg.screenshot({ path: 'shots/veckan-2-hud.png' });
// ett fall: resultatet sparas och rutan visas
await kb((wk) => window.__kb.G.onWeeklyOver({ m: 345, week: wk, n: 51, bells: 3, feathers: 42 }), r.week);
await pg.waitForTimeout(600);
await pg.screenshot({ path: 'shots/veckan-3-resultat.png' });
check('bästa höjden sparas', await kb((wk) => window.__kb.S.veckan[wk]?.best === 345 && window.__kb.G.modal === 'wresult', r.week));
await kb((wk) => { window.__kb.G.close(); window.__kb.G.onWeeklyOver({ m: 210, week: wk, n: 51, bells: 1, feathers: 9 }); }, r.week);
check('lägre försök sänker inte rekordet', await kb((wk) => window.__kb.S.veckan[wk].best === 345 && window.__kb.S.veckan[wk].tries === 2, r.week));
check('dagens torn påverkas inte', await kb(() => !Object.keys(window.__kb.S.daily || {}).length));
console.log(ok.join('\n'));
console.log(fel.length ? fel.join('\n') : 'inga fel');
await b.close(); srv.close();
process.exit(fel.length ? 1 : 0);
