// Prov för Klockspelet och slutet (s6): våning 50–59 är den sjätte världen, den stora klockan högst upp ringer
// slutfilmen, ger Klockspelsdraken + 500 fjädrar och prestationen v60. Efter slutet börjar varvet om (murgröna).
// Den som redan klättrat förbi får slutet vid första starten. Skärmbilder i shots/slut-*.png.
//   PROV_PORT=8996 node tools/prov-slut.mjs [lang]
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const lang = process.argv[2] || 'sv';
const PORT = +(process.env.PROV_PORT || 8984);
const srv = await startServer(PORT);
const b = await chromium.launch();
const fel = [], ok = [];
const check = (n, v) => { ok.push(`${v ? '✓' : '✗'} ${n}`); if (!v) fel.push('fel: ' + n); };
const sida = async (save) => {
  const pg = await b.newPage({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 3, hasTouch: true });
  pg.on('pageerror', (e) => fel.push('pageerror: ' + e.message + ' ' + (e.stack || '').split('\n').slice(0, 3).join(' | ')));
  await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await pg.route('**/kitebell.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"482915","vanner":[]}' }));
  await pg.addInitScript((sv) => {
    window.__vinter = 0; window.__prov = 1;
    if (!localStorage.getItem('kitebell.save')) localStorage.setItem('kitebell.save', JSON.stringify(sv));
    localStorage.setItem('kitebell.notis', JSON.stringify({ asked: true }));
  }, save);
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&notch&prov`);
  await pg.waitForFunction(() => window.__kb?.ready, null, { timeout: 20000 });
  await pg.waitForTimeout(700);
  return pg;
};
const seen = { tut: 1, first: 1, ny11: 1, ny12: 1, ny14: 1, atGuide: 1, kedja: 1 };

// 1) en spelare på väg upp: våning 50 är Klockspelet
let pg = await sida({ v: 1, feathers: 420, rung: 57, best: 27000, seen, sessions: 9 });
const kb = (f, a) => pg.evaluate(f, a);
await kb(() => { const G = window.__kb.G; G.queue = []; G.modal = null; window.__kb.startClimb(49); });
await pg.waitForTimeout(1500);
check('våning 50 är Klockspelet', await kb(() => { const F = window.__kb.current().T.floor(49); return F.world === 5 && F.kind === 'bronze'; }));
check('våning 60 är murgröna igen (nytt varv)', await kb(() => window.__kb.current().T.floor(59).world === 0));
await pg.screenshot({ path: `shots/slut-1-${lang}.png` });
// 2) den stora klockan högst upp
await kb(() => { const R = window.__kb.current(), W = R.W; W.x = 30; W.y = 58 * 480 + 440; W.vy = 0; W.ground = null; R.storm = null; });
await pg.waitForTimeout(2200);
await pg.screenshot({ path: `shots/slut-2-${lang}.png` });
// 3) ring den: hoppa upp på klockavsatsen
await kb(() => { const W = window.__kb.current().W; W.x = 104; W.y = 59 * 480 + 24; W.vy = 0; W.ground = null; });
await pg.waitForTimeout(1200);
check('slutfilmen visas', await kb(() => window.__kb.G.modal === 'slut'));
check('Klockspelsdraken och 500 fjädrar', await kb(() => window.__kb.S.looks.klockspel === 1 && window.__kb.S.feathers >= 920));
await pg.waitForTimeout(2500);
await pg.screenshot({ path: `shots/slut-3-${lang}.png` });
await pg.waitForTimeout(4500);
await pg.screenshot({ path: `shots/slut-4-${lang}.png` });
check('knappen Klättra vidare', await kb(() => (window.__kb.hits || []).some((h) => h.w > 150 && h.h >= 24)));
// den stora klockan i guld efter slutet, med Wren under den
await kb(() => { const G = window.__kb.G; G.queue = []; G.modal = null; const R = window.__kb.current(); R.cam = 59 * 480 - 150; });
await pg.waitForTimeout(150);
await pg.screenshot({ path: `shots/slut-6-${lang}.png` });
await pg.close();

// 4) den som redan klättrat förbi våning 60 får slutet vid första starten
pg = await sida({ v: 1, feathers: 100, rung: 64, best: 31000, seen: { tut: 1, first: 1, ny11: 1, atGuide: 1, kedja: 1 }, sessions: 12 });
check('slutet i efterhand', await pg.evaluate(() => window.__kb.G.modal === 'slut' && window.__kb.S.looks.klockspel === 1 && window.__kb.S.seen.ny12 === 1));
await pg.close();
// 5) en spelare som inte nått dit får nyhetsrutan
pg = await sida({ v: 1, feathers: 100, rung: 20, best: 9000, seen: { tut: 1, first: 1, ny11: 1, atGuide: 1, kedja: 1 }, sessions: 5 });
check('nyhetsrutan om Klockspelet', await pg.evaluate(() => window.__kb.G.modal === 'reward' && !window.__kb.S.looks.klockspel));
await pg.screenshot({ path: `shots/slut-5-${lang}.png` });
await pg.close();

console.log(ok.join('\n'));
console.log(fel.length ? fel.join('\n') : 'inga fel');
await b.close(); srv.close();
process.exit(fel.length ? 1 : 0);
