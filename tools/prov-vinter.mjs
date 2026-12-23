// Prov för Vinterklockorna (s1): introrutan en gång per vinter, frostklockan och snön på våning 2, räknaren i HUD:en,
// att klockan tas, och Vinterdraken när alla tolv är tagna. Skärmbilder i shots/vinter-*.png.
//   PROV_PORT=8996 node tools/prov-vinter.mjs [lang]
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
  window.__vinter = 1; window.__prov = 1;
  if (!localStorage.getItem('kitebell.save')) localStorage.setItem('kitebell.save', JSON.stringify({ v: 1, feathers: 420, rung: 12, best: 700, seen: { tut: 1, first: 1, ny11: 1, ny12: 1, ny14: 1, atGuide: 1, kedja: 1 }, sessions: 4 }));
  localStorage.setItem('kitebell.notis', JSON.stringify({ asked: true }));
});
const check = (n, v) => { ok.push(`${v ? '✓' : '✗'} ${n}`); if (!v) fel.push('fel: ' + n); };
const kb = (f, a) => pg.evaluate(f, a);
await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&notch&prov`);
await pg.waitForFunction(() => window.__kb?.ready, null, { timeout: 20000 });
await pg.waitForTimeout(900);
await pg.screenshot({ path: 'shots/vinter-1-intro.png' });
check('introrutan visas', await kb(() => window.__kb.G.modal === 'reward' && Object.keys(window.__kb.S.seen).some((k) => /^vinter\d{4}$/.test(k))));
await kb(() => { window.__kb.G.close(); window.__kb.startClimb(1); });
await pg.waitForTimeout(900);
const fr = await kb(() => { const R = window.__kb.current(); const F = R.T.floor(1); return F.frost; });
check('frostklocka på våning 2', !!fr && fr.i === 0);
check('ingen frostklocka på våning 3', await kb(() => !window.__kb.current().T.floor(2).frost));
// kameran till klockan så att den syns på bilden
await kb((f) => { const W = window.__kb.current().W; W.x = f.x + 30; W.y = f.y - 30; W.vy = 0; W.ground = null; }, fr);
await pg.waitForTimeout(300);
await pg.screenshot({ path: 'shots/vinter-2-klocka.png' });
// ta klockan: Wren till klockan
await kb((f) => { const W = window.__kb.current().W; W.x = f.x; W.y = f.y - 8; W.vy = 0; W.ground = null; }, fr);
await pg.waitForTimeout(400);
check('klockan tas (1/12)', await kb(() => window.__kb.S.frost?.[0] === 1));
await pg.screenshot({ path: 'shots/vinter-3-tagen.png' });
// tolv: lägg in elva till och anropa belöningen som spelet gör vid den tolfte
await kb(() => { const S = window.__kb.S; for (let i = 1; i < 12; i++) S.frost[i] = 1; window.__kb.G.onFrost(); });
await pg.waitForTimeout(500);
await pg.screenshot({ path: 'shots/vinter-4-draken.png' });
check('Vinterdraken ges', await kb(() => window.__kb.S.looks.vinter === 1 && window.__kb.G.modal === 'reward'));
// dagens torn har inga frostklockor
check('inga frostklockor i dagens torn', await kb(() => { window.__kb.G.close(); window.__kb.startDaily(); const R = window.__kb.current(); for (let f = 0; f < 12; f++) if (R.T.floor(f)?.frost) return false; return true; }));
console.log(ok.join('\n'));
console.log(fel.length ? fel.join('\n') : 'inga fel');
await b.close(); srv.close();
process.exit(fel.length ? 1 : 0);
