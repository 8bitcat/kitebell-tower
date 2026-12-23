// Prov för det som kom med rapporten 18 dec (1.1.3 och senare): erbjudandekortet på startskärmen, rutan för ny
// värld, gåvans svitbonus, ateljén, vimpeln för ny våning och den mjuka återstarten. Skärmbilder i shots/nytt-*.png.
//   PROV_PORT=8996 node tools/nytt-prov.mjs [lang]
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import fs from 'fs';
const lang = process.argv[2] || 'sv';
const PORT = +(process.env.PROV_PORT || 8984);
const srv = await startServer(PORT);
fs.mkdirSync('shots', { recursive: true });
const b = await chromium.launch();
const pg = await b.newPage({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 3, hasTouch: true });
const fel = [];
pg.on('pageerror', (e) => fel.push('pageerror: ' + e.message + ' ' + (e.stack || '').split('\n').slice(0, 4).join(' | ')));
pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) fel.push('console: ' + m.text()); });
await pg.route('**/kitebell.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"482915","vanner":[{"kod":"222333","namn":"Breezy Owl","rang":14,"streak":4,"inne":true,"idag":{"stjarnor":2,"tips":512}}]}' }));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
// en spelare som kommit en bit: våning 14, sviten 5 dagar, ett erbjudande som väntar
await pg.addInitScript(() => {
  window.__vinter = 0;   // vintern har ett eget prov (prov-vinter.mjs)
  const d = (n) => { const x = new Date(); x.setDate(x.getDate() - n); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
  if (!localStorage.getItem('kitebell.save')) localStorage.setItem('kitebell.save', JSON.stringify({ v: 1, feathers: 420, rung: 12, best: 700, seen: { tut: 1, first: 1, ny11: 1, ny12: 1, ny14: 1, atGuide: 1 }, sessions: 4, streak: { n: 5, last: d(1), best: 5, freeze: '' }, gift: { i: 2, last: d(1) }, offers: [{ k: 'startpaket', t: Date.now(), until: Date.now() + 72 * 3600e3 }] }));
  localStorage.setItem('kitebell.notis', JSON.stringify({ asked: true }));
});
await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&notch&prov`);
await pg.evaluate(() => { window.__prov = 1; });
await pg.waitForTimeout(1200);
const shot = async (n) => { await pg.screenshot({ path: `shots/nytt-${n}.png` }); console.log('shot', n); };
const kb = (f) => pg.evaluate(f);
const tapHit = async (pred) => {
  const h = await kb(`(${pred})(window.__kb.hits)`);
  if (!h) throw new Error('ingen knapp: ' + pred);
  const v = await kb(() => ({ W: window.__kb.V.W, H: window.__kb.V.H }));
  const box = await pg.evaluate(() => { const r = document.getElementById('game').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
  await pg.mouse.click(box.x + (h.x + h.w / 2) * box.w / v.W, box.y + (h.y + h.h / 2) * box.h / v.H);
  await pg.waitForTimeout(300);
};
const ok = [];
const check = (namn, v) => { ok.push(`${v ? '✓' : '✗'} ${namn}`); if (!v) fel.push('fel: ' + namn); };

// 1. startskärmen med erbjudandekortet och orden under knapparna
await shot('01-hem-erbjudande');
check('erbjudandet ligger som kort', await kb(() => window.__kb.S.offers.length === 1 && !window.__kb.G.modal));
// Visa öppnar butiken med paketet markerat och tar bort kortet
const hits = await kb(() => window.__kb.hits.length);
await tapHit('(hs) => hs.find((h) => h.w === 50 && h.h === 26)');
check('Visa öppnar butiken', await kb(() => window.__kb.G.modal === 'shop' && window.__kb.G.mdata?.mark === 'startpaket'));
check('kortet är borta', await kb(() => window.__kb.S.offers.length === 0));
await pg.waitForTimeout(300); await shot('02-butik-fran-kortet');
await kb(() => window.__kb.G.close());

// 2. gåvan med svitbonus
await kb(() => window.__kb.G.show('gift')); await pg.waitForTimeout(400); await shot('03-gava-svit');
await kb(() => window.__kb.G.close());

// 3. rutan för ny värld
await kb(() => window.__kb.G.show('world', { world: 2, fl: 20 })); await pg.waitForTimeout(80); await shot('04a-varld-oppnas');
await pg.waitForTimeout(400); await shot('04-varld');
await kb(() => window.__kb.G.close());

// 4. ateljén: uppgradera och se draken snurra
await kb(() => window.__kb.G.show('atelier')); await pg.waitForTimeout(400);
await tapHit('(hs) => hs.filter((h) => h.h >= 24 && h.w > 120).sort((a, b) => a.y - b.y)[2]');
await pg.waitForTimeout(150); await shot('05-atelje-snurr');
check('en del köptes', await kb(() => window.__kb.S.feathers < 420));
await kb(() => { window.__kb.G.modal = null; window.__kb.G.queue = []; });

// 5. klättra: vimpeln efter klockan och den mjuka återstarten efter ett fall
await kb(() => window.__kb.startClimb(13)); await pg.waitForTimeout(500);
const R = () => kb(() => { const R = window.__kb.current(); return { y: R.W.y, ground: !!R.W.ground, dead: R.deadT, banner: R.banner?.txt || null, cam: R.cam, soft: R.softBase }; });
// ring klockan direkt: lägg Wren precis ovanför klockavsatsen
await kb(() => { const R = window.__kb.current(); R.W.ground = null; R.W.y = 14 * 480 + 6; R.W.vy = -10; });
await pg.waitForTimeout(400); const r1 = await R();
await shot('06-vimpel');
check('vimpeln för ny våning visas', !!r1.banner);
// ett fall: Wren träffas, och efter fallet glider hon ned till klockan
await kb(() => { const R = window.__kb.current(); R.W.ground = null; R.W.y += 200; R.W.dead = true; R.deadT = R.t; R.W.vy = 180; });
await pg.waitForTimeout(1700); const r2 = await R();
await shot('07-aterstart');
check('återstarten glider ned (inte hårt klipp)', r2.dead == null && (r2.soft != null || r2.ground));
await pg.waitForTimeout(1200); const r3 = await R();
check('Wren landar vid klockan', r3.ground && r3.dead == null);

// 6. stormvåningen (våning 9): stormen börjar stiga när Wren kommer in på våningen
await kb(() => { window.__kb.G.modal = null; window.__kb.startClimb(8); }); await pg.waitForTimeout(2500);
const st = await kb(() => window.__kb.current().W.stormY);
await shot('08-storm');
check('stormen stiger på våning 9', st != null);

// 7. stjärnloppet: våning 3 på tid, klockan avslutar och resultatrutan visas
await kb(() => { window.__kb.G.modal = null; window.__kb.startFloor(2); }); await pg.waitForTimeout(1500);
await shot('09-stjarnlopp');
await kb(() => { const R = window.__kb.current(); R.W.ground = null; R.W.y = 3 * 480 + 6; R.W.vy = -10; });
await pg.waitForTimeout(1500);
await shot('10-stjarnresultat');
check('resultatrutan efter stjärnloppet', await kb(() => window.__kb.G.modal === 'fresult' && window.__kb.S.fstars[2] >= 1));

// 8. samlingen: ta murgrönsbladet på våning 2
await kb(() => { window.__kb.G.modal = null; window.__kb.G.queue = []; window.__kb.startClimb(1); }); await pg.waitForTimeout(400);
await kb(() => { const R = window.__kb.current(), I = window.__kb.MAIN.floor(1).item; R.W.ground = null; R.W.x = I.x; R.W.y = I.y - 5; R.W.vy = 0; });
await pg.waitForTimeout(300);
await shot('11-samla');
check('murgrönsbladet togs', await kb(() => Object.keys(window.__kb.S.saml.ivy || {}).length === 1));

// 9. vindkedjan: räknaren vid Wren
await kb(() => { const R = window.__kb.current(); R.chain = 5; R.W.ground = null; R.W.vy = 120; }); await pg.waitForTimeout(120);
await shot('12-vindkedja');

// 10. rekordlinjen i dagens torn
await kb(() => { const k = window.__kb; k.S.daily[k.today()] = { done: true, best: 22, stars: 0, tries: 1 }; k.G.modal = null; k.startDaily(); }); await pg.waitForTimeout(800);
await shot('13-rekordlinje');

// 11. ateljéguiden: Ateljé lyser, sedan Uppgradera
await kb(() => { const k = window.__kb; k.S.seen.atGuide = 0; k.S.parts.glid = 0; k.S.feathers = 200; k.G.modal = null; k.G.queue = []; k.goHome(); }); await pg.waitForTimeout(500);
await shot('14-atelje-guide-1');
await tapHit('(hs) => hs[0]');
check('guiden öppnar ateljén', await kb(() => window.__kb.G.modal === 'atelier' && window.__kb.G.atGuide === 2));
await pg.waitForTimeout(300); await shot('15-atelje-guide-2');
await tapHit('(hs) => hs[0]');
check('guiden köper längre vingar', await kb(() => window.__kb.S.parts.glid === 1 && window.__kb.S.seen.atGuide === 1));
await kb(() => { const k = window.__kb; k.G.atTab = 'look'; }); await pg.waitForTimeout(300); await shot('16-atelje-utseende');

console.log(ok.join('\n'));
console.log(fel.length ? fel.join('\n') : 'inga fel');
await b.close(); srv.close?.();
process.exit(fel.length ? 1 : 0);
