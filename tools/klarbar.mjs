// Provar att varje våning GÅR att klara med den riktiga fysiken (sim.js): bästa-först-sökning över avsats, läge och tid.
// tools/balans.mjs mäter bara avstånd; det här hittar en hel väg från golvet till klockan, med kråkor, kugghjul och storm i rörelse.
//   node tools/klarbar.mjs [från=1] [till=60] [glid=0]      node tools/klarbar.mjs dagens <datum> [dagar=14] [våningar=6]   (dagens torn med dagens vind)
import { makeTower } from '../js/world.js';
import { newWren, step } from '../js/sim.js';
import { dailyTower } from '../js/daily.js';
import { pathToFileURL } from 'node:url';
import { writeSync } from 'node:fs';

const DT = 1 / 60, GL = [0, 0.12, 0.25, 0.4, 0.6, 0.85, 1.2, 9];
// samma torn utan fjädrar och saker (snabbare, ändrar inte hoppen)
export function naket(T) { const c = new Map(); return { ...T, floor: (f) => { if (!c.has(f)) { const F = T.floor(f); c.set(f, F && { ...F, feathers: [], item: null, lantern: null, frost: null }); } return c.get(f); } }; }
const kopia = (W) => ({ ...W, winds: new Set(), got: W.got });
// ett hopp: glid g sekunder (och dubbelhopp vid tiden d). → läget efter landningen, eller null vid träff
export function hopp(W0, g, d = 0, dt = DT) {
  const W = kopia(W0); let first = true, gt = 0, t = 0, klocka = null;
  for (let i = 0; i < 9 / dt; i++) {
    const hold = W.vy < 0 && gt < g; if (hold) gt += dt;
    const dj = d > 0 && t < d && t + dt >= d; t += dt;
    for (const e of step(W, { press: first || dj, hold }, dt)) { if (e.t === 'traff') return null; if (e.t === 'klocka') klocka = e.floor; if (e.t === 'landa') { W.klocka = klocka; if (W.klocka == null) { /* klockan kommer efter landningen i samma steg */ } W._l = 1; } }
    if (W._l) { W._l = 0; W.klocka = klocka; return W; }
    first = false;
  }
  return null;
}
// → { ok, hopp, sek, noder }
export function klara(T, f, kite = { glide: 0, dubbel: 0, magnet: 0 }, max = 1500, start = null) {
  const N = naket(T), W0 = start ? { ...kopia(start), T: N } : newWren(N, f, kite), ko = [{ W: W0, n: 0, b: null }], sett = new Set(); let noder = 0;
  const las = (W) => `${W.ground?.x}|${W.ground?.y}|${Math.round(W.x / 6)}|${W.dir}|${Math.round(W.t * 3)}`;
  while (ko.length && noder < max) {
    let bi = 0; for (let i = 1; i < ko.length; i++) if (ko[i].v > ko[bi].v) bi = i;
    const [k] = ko.splice(bi, 1); noder++;
    let W = kopia(k.W);
    for (let v = 0; v <= 24; v++) {                      // vänta 0–2,4 s på avsatsen
      if (v) { let dod = false; for (let i = 0; i < 6; i++) for (const e of step(W, { press: false, hold: false }, DT)) if (e.t === 'traff') dod = true; if (dod) break; }
      for (const g of GL) for (const d of kite.dubbel ? [0, 0.3, 0.5, 0.75] : [0]) {
        const R = hopp(W, g, d); if (!R) continue;
        const nod = { W: R, n: k.n + 1, b: k, plan: { v: v * 0.1, g, d } };
        if (R.klocka != null && R.klocka >= f) { const vag = []; for (let q = nod; q.plan; q = q.b) vag.unshift(q.plan); return { ok: true, hopp: nod.n, sek: +(R.t - W0.t).toFixed(1), noder, vag }; }
        if (R.y < f * 480 - 1) continue;
        const s = las(R); if (sett.has(s)) continue; sett.add(s);
        nod.v = R.y - (R.t - W0.t) * 4; ko.push(nod);
      }
    }
  }
  return { ok: false, noder, hogst: Math.max(...[...sett].map((s) => +s.split('|')[1]), 0) - f * 480 };
}
const skriv = (s) => writeSync(1, s + '\n');
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const a = process.argv.slice(2); let fel = 0;
  const kor = (T, f0, f1, namn, kite) => { for (let f = f0; f < f1; f++) { const r = klara(T, f, kite); if (!r.ok) { fel++; skriv(`${namn} våning ${f + 1}: INGEN VÄG (${r.noder} lägen, högst ${r.hogst} av 480)`); } else skriv(`${namn} våning ${f + 1}: ${r.hopp} hopp, ${r.sek} s, ${r.noder} lägen`); } };
  if (a[0] === 'dagens') for (let i = 0; i < (+a[2] || 14); i++) { const D = dailyTower(new Date(Date.parse(a[1] + 'T12:00:00Z') + i * 864e5).toISOString().slice(0, 10)); kor(D.T, 0, +a[3] || 6, `dagens ${D.date} ${D.vind.id}`, { glide: 0, dubbel: 0, magnet: 0, ...D.vind.kite }); }
  else kor(makeTower('kitebell'), (+a[0] || 1) - 1, +a[1] || 60, 'tornet', { glide: +a[2] || 0, dubbel: +a[3] || 0, magnet: 0 });
  skriv(fel ? `FEL: ${fel} våningar utan väg` : 'OK: alla våningar har en väg'); process.exit(fel ? 1 : 0);
}
