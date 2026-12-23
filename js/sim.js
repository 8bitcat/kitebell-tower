// Wrens fysik: springa fram och tillbaka på avsatsen, hoppa, dubbelhoppa, glidflyga, uppvindar, faror och fjädrar.
// Ren JS utan canvas (provet tools/balans.mjs kör den i node). Spelet ritar bara det som står här.
import { PW, ledgeX, ledgeDX, crowPos, gearPos, batPos } from './world.js';
import { FLOOR_H } from './data.js';

export const K = {
  RUN: 56, GLIDE_RUN: 74, GRAV: 640, JUMP: 310, JUMP2: 285, GLIDE_FALL: 34, WIND_ACC: 1500, WIND_MAX: 230,
  W: 8, H: 11,                       // Wrens kropp (fötterna i x,y)
  STORM_V: 18, STORM_START: 90,      // stormvåningen (s5): stormen stiger 18 px/s och börjar 90 px under golvet
};
// kite = { glide: 0..5, dubbel: 0|1, magnet: 0..3, silk: bool }
export const glideTime = (k) => (1.0 + 0.3 * (k.glide || 0)) * (k.silk ? 1.3 : 1) * (k.stam || 1);
export const magnetR = (k) => [0, 26, 40, 56][k.magnet || 0];

export function newWren(T, floor, kite) {
  const F = T.floor(floor);
  return { T, kite, x: PW / 2 - 30, y: F.y0, vx: 0, vy: 0, dir: 1, ground: F.ledges[0], gf: floor, stam: glideTime(kite), gliding: false,
    jumps: 0, t: 0, dead: false, hitBy: null, glideT: 0, winds: new Set(), got: new Set(), best: F.y0, top: floor, landT: 0 };
}

// ledges i våningarna runt Wren (golv + avsatser)
function near(W) {
  const f = Math.max(0, Math.floor(W.y / FLOOR_H)), out = [];
  for (let k = f - 1; k <= f + 1; k++) { const F = W.T.floor(k); if (F) out.push(F); }
  return out;
}

// ett steg. inp = { press: bool (nytt tryck), hold: bool }. → lista med händelser
export function step(W, inp, dt) {
  const ev = [];
  if (W.dead) return ev;
  W.t += dt;
  const M = W.T.mod, RUN = K.RUN * (M?.run || 1), GRAV = K.GRAV * (M?.grav || 1);   // dagens vind
  const t = W.t, floors = near(W);
  if (W.ground) {
    const l = W.ground, lx = ledgeX(l, t);
    W.x += ledgeDX(l, t, dt);
    W.x += W.dir * RUN * dt;
    // vänd vid kanten (och vid spikar: Wren är försiktig när hon springer)
    let a = lx + 3, b = lx + l.w - 3;
    if (l.spike) { const s0 = l.spike[0] + (lx - l.x), s1 = l.spike[1] + (lx - l.x); if (W.x < s0) b = Math.min(b, s0 - 4); else a = Math.max(a, s1 + 4); }
    // tornväggen räknas som kant (annars fastnar hon mot väggen på golvavsatsen, som är hela bredden)
    a = Math.max(a, 4); b = Math.min(b, PW - 4);
    if (W.x > b) { W.x = b; W.dir = -1; } else if (W.x < a) { W.x = a; W.dir = 1; }
    W.y = l.y;
    if (inp.press) { W.vy = K.JUMP; W.ground = null; W.jumps = 1; ev.push({ t: 'hopp' }); }
  } else {
    if (inp.press && W.jumps < 1 + (W.kite.dubbel ? 1 : 0)) { W.vy = K.JUMP2; W.jumps++; ev.push({ t: 'dubbelhopp' }); }
    W.vy -= GRAV * dt;
    W.gliding = !!(inp.hold && W.vy < 0 && W.stam > 0);
    if (W.gliding) { W.vy = Math.max(W.vy, -K.GLIDE_FALL); W.stam = Math.max(0, W.stam - dt); W.glideT += dt; }
    // uppvindar
    for (const F of floors) for (let i = 0; i < F.winds.length; i++) {
      const z = F.winds[i];
      if (W.x > z.x && W.x < z.x + z.w && W.y > z.y - 4 && W.y < z.y + z.h) {
        W.vy = Math.min(K.WIND_MAX * (W.gliding ? 1 : 0.75), W.vy + K.WIND_ACC * (W.gliding ? 1 : 0.6) * dt);
        const key = F.f + ':' + i; if (!W.winds.has(key)) { W.winds.add(key); ev.push({ t: 'vind' }); }
      }
    }
    const sp = W.gliding ? K.GLIDE_RUN * (M?.run || 1) : RUN;
    W.x += W.dir * sp * dt;
    if (W.x > PW - 5) { W.x = PW - 5; W.dir = -1; } else if (W.x < 5) { W.x = 5; W.dir = 1; }
    const py = W.y;
    W.y += W.vy * dt;
    // landa (genom avsatser underifrån, på dem ovanifrån)
    if (W.vy <= 0) {
      for (const F of floors) for (const l of F.ledges) {
        if (py >= l.y - 0.01 && W.y <= l.y) {
          const lx = ledgeX(l, t);
          if (W.x >= lx - 3 && W.x <= lx + l.w + 3) {
            W.y = l.y; W.vy = 0; W.ground = l; W.gliding = false; W.jumps = 0; W.stam = glideTime(W.kite); W.landT = t;
            if (l.spike) { const s0 = l.spike[0] + (lx - l.x), s1 = l.spike[1] + (lx - l.x); if (W.x > s0 - 3 && W.x < s1 + 3) { hit(W, 'spike', ev); return ev; } }
            ev.push({ t: 'landa', l });
            if (l.base && F.f >= 1 && l.y === F.y0) ev.push({ t: 'klocka', floor: F.f - 1 });   // klockavsatsen = nästa våningens golv
            break;
          }
        }
      }
    }
  }
  W.best = Math.max(W.best, W.y);
  W.top = Math.max(W.top, Math.floor((W.y + 1) / FLOOR_H));
  // stormvåningen (s5): stormen stiger från golvet medan Wren är på våningen och tar henne om den hinner ikapp
  const sf = Math.floor(W.y / FLOOR_H), SF = W.T.floor(sf);
  if (SF?.storm) {
    if (W.stormF !== sf) { W.stormF = sf; W.stormY = SF.y0 - K.STORM_START; ev.push({ t: 'storm' }); }
    else W.stormY = Math.min(SF.top - 20, W.stormY + (SF.stormV || K.STORM_V) * dt);
    if (W.y < W.stormY) { hit(W, 'storm', ev); return ev; }
  } else if (W.stormF != null && sf > W.stormF) { W.stormF = null; W.stormY = null; }
  // faror: kråkor och kugghjul
  const cx = W.x, cy = W.y + K.H / 2;
  for (const F of floors) {
    for (const c of F.crows) { const p = crowPos(c, t); if (Math.abs(p.x - cx) < 8 && Math.abs(p.y - cy) < 8) { hit(W, 'kra', ev); return ev; } }
    for (const g of F.gears) { const p = gearPos(g, t); if ((p.x - cx) ** 2 + (p.y - cy) ** 2 < (g.r + 4) ** 2) { hit(W, 'kugge', ev); return ev; } }
    for (const b of F.bats || []) { const p = batPos(b, t); if (Math.abs(p.x - cx) < 7 && Math.abs(p.y - cy) < 6) { hit(W, 'fladder', ev); return ev; } }
  }
  // lyktan i Lyktloftet (1.1)
  for (const F of floors) {
    const L = F.lantern, key = 'L' + F.f;
    if (L && !W.got.has(key) && (L.x - cx) ** 2 + (L.y - cy) ** 2 < 12 * 12) { W.got.add(key); ev.push({ t: 'lykta', i: L.i, x: L.x, y: L.y }); }
    const I = F.item, ik = 'I' + F.f;
    if (I && !W.got.has(ik) && (I.x - cx) ** 2 + (I.y - cy) ** 2 < 12 * 12) { W.got.add(ik); ev.push({ t: 'samla', w: I.w, i: I.i, x: I.x, y: I.y }); }
    const Fr = F.frost, fk = 'R' + F.f;   // frostklockan (s1)
    if (Fr && !W.got.has(fk) && (Fr.x - cx) ** 2 + (Fr.y - cy) ** 2 < 12 * 12) { W.got.add(fk); ev.push({ t: 'frost', i: Fr.i, x: Fr.x, y: Fr.y }); }
  }
  // fjädrar (magneten gör räckvidden större)
  const R = 9 + magnetR(W.kite);
  for (const F of floors) for (const fe of F.feathers) {
    const key = F.f + ':' + fe.i;
    if (W.got.has(key)) continue;
    if ((fe.x - cx) ** 2 + (fe.y - cy) ** 2 < R * R) { W.got.add(key); ev.push({ t: 'fjader', x: fe.x, y: fe.y }); }
  }
  return ev;
}
function hit(W, by, ev) { W.dead = true; W.hitBy = by; W.ground = null; ev.push({ t: 'traff', by }); }
