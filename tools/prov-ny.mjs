// En ny spelare från första starten i den riktiga appen, i verklig tid: hoppar med samma fysik, köper det billigaste och går vidare.
//   PROV_PORT=8995 node tools/prov-ny.mjs [minuter=6]     bilder i shots/ny-*.png
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const MIN = +process.argv[2] || 6, PORT = +(process.env.PROV_PORT || 8995), srv = await startServer(PORT), b = await chromium.launch(), fel = [];
const pg = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true });
pg.on('pageerror', (e) => fel.push(e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')));
pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load/.test(m.text())) fel.push(m.text()); });
await pg.route('**/*.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }));
await pg.goto(`http://127.0.0.1:${PORT}/?lang=sv&notch&prov`); await pg.waitForFunction(() => window.__kb?.ready);
await pg.evaluate(async () => {
  const K = window.__kb, ST = await import('/js/state.js'), { step } = await import('/js/sim.js'), cv = document.getElementById('game'), L = (window.__logg = []), GL = [0, 0.15, 0.3, 0.5, 0.8, 1.2, 9], t0 = performance.now();
  const s = () => +((performance.now() - t0) / 1000).toFixed(1), h = (x) => L.push([s(), x, K.S.feathers]), ev = (t) => cv.dispatchEvent(new PointerEvent(t, { clientX: 195, clientY: 560, pointerId: 1, bubbles: true }));
  let f0 = K.S.feathers, rung = K.S.rung, ner = false, till = 0, hem = 0, modal = null, still = 0, dod = 0, kopte = 0; const sedd = new Set();
  const prova = (W, g) => { const C = { ...W, winds: new Set(W.winds), got: new Set(W.got) }; let forst = true, gt = 0; for (let i = 0; i < 480; i++) { const hold = C.vy < 0 && gt < g; if (hold) gt += 1 / 60; for (const e of step(C, { press: forst, hold }, 1 / 60)) { if (e.t === 'traff') return null; if (e.t === 'landa') return C.y; } forst = false; } return null; };
  const slinga = () => {
    const S = K.S, G = K.G, R = K.current();
    if (S.feathers > f0 && !sedd.has('fj')) { sedd.add('fj'); h('första fjädern'); }
    if (S.rung > rung) { rung = S.rung; if (rung < 3 || rung % 5 === 4 || rung % 10 === 9) h('klocka ' + (rung + 1)); }
    if (G.modal) { if (G.modal !== modal) { modal = G.modal; h('ruta ' + G.modal); still = performance.now(); } else if (performance.now() - still > 1800) { modal = null; G.close(); if (G.modal === undefined) G.modal = null; } return; } modal = null;
    if (G.screen !== 'climb') {
      if (performance.now() - hem < 1500) return; hem = performance.now(); let n = 0;
      if (G.atGuide) { G.atGuide = 0; }
      for (;;) { const l = [...['glid', 'dubbel', 'magnet'].map((i) => [ST.partCost(i), () => ST.buyPart(i), 'del ' + i]).filter((x) => x[0] != null), ...ST.rumLista().map((o) => [o.c, () => ST.buyRum(o.f), 'rum ' + (o.f + 1) + '.' + o.lv])].sort((a, c) => a[0] - c[0]); if (!l.length || S.feathers < l[0][0] || n > 5) break; l[0][1](); n++; kopte++; h('köp ' + l[0][2] + ' ' + l[0][0]); }
      const d = K.dorr(); if (d) h(`dörren stängd ${d.har}/${d.krav}`); K.startClimb(); return;
    }
    if (!R || R.deadT != null || R.done) { if (ner) { ev('pointerup'); ner = false; } if (R?.deadT != null && dod !== R) { dod = R; } return; }
    const W = R.W;
    const bil = Math.min(...[ST.partCost('glid'), ST.partCost('magnet'), ST.rumLista()[0]?.c].filter((x) => x != null));
    if (W.ground && S.rung >= 1 && S.feathers >= bil && performance.now() - hem > 75000) { h('går hem för att köpa'); hem = performance.now() - 1400; K.goHome(); return; }
    if (W.ground) { if (ner && W.t > till + 0.05) { ev('pointerup'); ner = false; return; } if (ner) return;
      // ett hopp duger om det också går bra några hundradelar senare. Utan nytt rekord på tolv sekunder provar hon något annat, som en människa
      if (W.best > (R._topp || 0) + 20) { R._topp = W.best; R._nar = W.t; } const vilse = W.t - (R._nar || 0) > 12 && Math.random() < 0.5, sen = { ...W, winds: new Set(), got: new Set(W.got) }; for (let i = 0; i < 4; i++) step(sen, { press: false, hold: false }, 1 / 60);
      let best = null; const val = []; for (const g of GL) { const y = prova(W, g); if (y == null || prova(sen, g) == null) continue; val.push(g); if (y > W.y + 4 && (!best || y > best.y + 2)) best = { y, g }; }
      if (vilse || (!best && W.t - (W._sist || 0) > 3)) best = val.length ? { g: val[Math.floor(Math.random() * val.length)] } : null;
      if (best) { W._sist = W.t; W._g = best.g; W._gt = 0; W._lt = W.t; ev('pointerdown'); ner = true; till = W.t; setTimeout(() => { if (W._g < 9) { ev('pointerup'); ner = false; } }, 70); } }
    else if (W.vy < 0) { W._gt = (W._gt || 0) + (W.t - (W._lt || W.t)); if (!ner && W._gt < W._g) { ev('pointerdown'); ner = true; } else if (ner && W._gt >= W._g) { ev('pointerup'); ner = false; } }
    W._lt = W.t;
  };
  setInterval(slinga, 16);
});
for (let i = 1; i <= MIN * 2; i++) { await pg.waitForTimeout(30000); await pg.screenshot({ path: `shots/ny-${String(i).padStart(2, '0')}.png` }); }
const r = await pg.evaluate(() => ({ l: window.__logg, rung: window.__kb.S.rung, f: window.__kb.S.feathers, falls: window.__kb.S.falls }));
for (const [t, x, f] of r.l) console.log(String(t).padStart(6), x, `(${f} fjädrar)`); console.log('klockor', r.rung + 1, 'fjädrar', r.f, 'fall', r.falls);
await b.close(); srv.close(); console.log(fel.length ? 'FEL:\n' + [...new Set(fel)].join('\n') : 'inga fel'); process.exit(fel.length ? 1 : 0);
