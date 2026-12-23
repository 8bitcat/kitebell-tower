// Tornet: våningar, avsatser, faror, fjädrar och uppvindar. Ren JS utan canvas, så att provet (tools/balans.mjs)
// kan köra den i node. Upplägget kommer från Santa Surfers track.js (fröad generator + handgjorda block), vänt
// från en bana framåt till ett torn uppåt.
//
// Koordinater: x = 0..PW (tornets inre bredd i pixlar), y uppåt. Våning f (0 = första) går från y = f*FLOOR_H.
// Varje våning börjar på en hel avsats (förra våningens klockavsats) och slutar vid nästa, där klockan hänger.
import { FLOOR_H, WORLDS, vinter, frostFloor } from './data.js';
// dagens vind (balans.js VINDAR) följer med tornet: gen ändrar banan, mod fysiken och kite draken

export const PW = 208;              // tornets inre bredd
export const ROW_MIN = 46;          // lodrätt avstånd mellan raderna (växer med höjden)

export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const hashStr = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const KIND = ['stone', 'cloud', 'brass', 'slate', 'lantern', 'bronze'];

// svårigheten för våning f (0 = första). daily ger en brantare kurva (dagens torn är kort och intensivt)
export function difficulty(f, daily = false) {
  const d = daily ? f * 1.6 + 3 : f;
  const lap = Math.floor(f / (10 * WORLDS.length));
  return {
    row: Math.min(58, ROW_MIN + d * 0.35 + lap * 2),          // radavstånd
    wMax: Math.max(44, 76 - d * 1.1), wMin: Math.max(30, 48 - d * 0.7),
    gap: f < 1 && !daily ? 0 : Math.min(0.42, 0.14 + d * 0.012),   // andel rader där man måste glida
    spike: d < 1.5 ? 0 : Math.min(0.32, 0.08 + d * 0.01),
    crow: d < 2.5 ? 0 : Math.min(0.42, 0.1 + d * 0.012),
    gear: d < 5 ? 0 : Math.min(0.32, 0.06 + d * 0.009),
    wind: d < 1.5 ? 0 : 0.16,
    move: d < 7 ? 0 : Math.min(0.4, 0.1 + d * 0.01),
    crowV: Math.min(70, 34 + d * 1.2),
    block: d < 2 ? 0 : 0.28,
  };
}

// ett torn = en generator med eget frö. Huvudtornet har samma frö för alla; dagens torn har datumet som frö
export function makeTower(seedStr, o = {}) {
  const seed = hashStr(seedStr), daily = !!o.daily, cache = new Map(), v = o.vind || null;
  const floor = (f) => {
    if (f < 0) return null;
    let F = cache.get(f);
    if (!F) { F = genFloor(seed, f, daily, v?.gen); cache.set(f, F); if (cache.size > 12) cache.delete(cache.keys().next().value); }
    return F;
  };
  return { seed, daily, floor, vind: v, mod: v?.mod || null };
}

// Tre våningar gick inte att klara utan dubbelhopp (tools/klarbar.mjs, 23 dec): 51 och 59 har en uppvind mitt i enda vägen
// och 57 en glipa som är 4 px för bred. I andra varvet gällde det 61, 82 och 89. Våningsindex → avsats att flytta, eller uppvind/kråka att ta bort.
const RATTA = { 50: { vind: 0 }, 56: { avsats: 2, dx: 16 }, 58: { vind: 0 }, 60: { vind: 0 }, 81: { kraka: 1 }, 88: { avsats: 2, dx: -16 } };
const HUVUD = hashStr('kitebell');
// så långt i sidled ett hopp med grundglidet räcker när nästa avsats ligger h px högre (hoppets topp är 75 px)
const racker = (h) => 23 + 2.18 * Math.max(0, 75 - h);

function genFloor(seed, f, daily, gen = null) {
  const r = rng(seed ^ Math.imul(f + 1, 0x9E3779B1));
  const D = difficulty(f, daily);
  if (gen) for (const k of ['crow', 'gear', 'wind', 'move', 'spike', 'crowV']) if (gen[k] != null) D[k] = k === 'crowV' ? D[k] * gen[k] : Math.min(0.75, D[k] * gen[k]);
  const floor1 = f + 1, wIdx = gen?.varld ?? Math.floor(floor1 / 10) % WORLDS.length, kind = KIND[wIdx];
  const y0 = f * FLOOR_H, top = y0 + FLOOR_H;
  const F = { f, y0, top, world: wIdx, kind, ledges: [], crows: [], gears: [], bats: [], winds: [], feathers: [], spikesN: 0, folk: null, lantern: null, item: null, frost: null,
    // stormvåningen (s5): sista våningen i varje värld, där stormen stiger underifrån. Inte i dagens torn
    storm: (!daily && floor1 % 10 === 9) || !!gen?.storm, stormV: gen?.storm || 0 };
  const LYKT = wIdx === 4;             // Lyktloftet (1.1): fladdermöss, lyktgången och en lykta att samla per våning
  const KLOCK = wIdx === 5;            // Klockspelet (s6): klockbalkar som gungar, och allt man mött på vägen upp
  // golvet (förra våningens klockavsats) – hela bredden
  F.ledges.push({ x: 0, y: y0, w: PW, kind, base: true });
  let prev = { x: 0, y: y0, w: PW }, y = y0 + Math.round(D.row * 0.9), n = 0, fid = 0;
  const feather = (x, yy) => F.feathers.push({ x: Math.round(clamp(x, 8, PW - 8)), y: Math.round(yy), i: fid++ });
  const arc = (l, k = 3) => { const c = l.x + l.w / 2; for (let i = 0; i < k; i++) feather(c + (i - (k - 1) / 2) * 11, l.y + 16 + (i === Math.floor(k / 2) ? 6 : 0)); };

  // en vanlig rad: en avsats inom räckhåll (eller en glipa som kräver glid) och ibland en extra avsats vid sidan
  const row = (yy, opts = {}) => {
    const w = Math.round(D.wMin + r() * (D.wMax - D.wMin));
    const gap = opts.gap ?? (r() < D.gap);
    // räckvidden: hopp utan glid ~40 px från kanten, med grundglidet ~75 px. Glipor läggs 46–64 px ut.
    let reach = gap ? 46 + r() * 18 : -w * 0.4 + r() * (w * 0.4 + 34);
    if (daily || f >= 60) reach = Math.min(reach, racker(yy - prev.y));   // de sextio första våningarna ser ut som förut
    const right = prev.x + prev.w + reach, left = prev.x - reach - w;
    const canR = right + w <= PW - 6, canL = left >= 6;
    let x;
    if (canR && canL) x = r() < 0.5 ? right : left; else if (canR) x = right; else if (canL) x = left;
    else x = clamp(prev.x + prev.w / 2 - w / 2 + (r() - 0.5) * 60, 6, PW - 6 - w);   // smalt torn: nära mitten
    x = Math.round(clamp(x, 6, PW - 6 - w));
    const l = { x, y: Math.round(yy), w, kind };
    if (!opts.still && r() < D.move && w < 70) { const amp = Math.round(Math.min(26, x - 6, PW - 6 - x - w) * (0.6 + r() * 0.4)); if (amp >= 8) l.mv = { amp, per: 3 + r() * 2.5, ph: r() * 10 }; }
    if (!opts.safe && !l.mv && w >= 46 && r() < D.spike) { const sw = 12 + Math.round(r() * 8), left0 = r() < 0.5; l.spike = left0 ? [l.x, l.x + sw] : [l.x + l.w - sw, l.x + l.w]; F.spikesN++; }
    F.ledges.push(l);
    // fjädrar: en båge på avsatsen, och längs glidbanan i glipor
    if (gap) { const from = prev.x + prev.w / 2, to = l.x + l.w / 2; for (let i = 1; i <= 3; i++) feather(from + (to - from) * i / 4, yy - 10 + i * 6); }
    else if (r() < 0.62) arc(l, 2 + Math.floor(r() * 3));
    // en extra avsats på andra sidan (ett annat val, ofta med fjädrar)
    if (!opts.alone && r() < 0.32) {
      const w2 = Math.round(D.wMin * 0.9), x2 = l.x + l.w / 2 < PW / 2 ? PW - 10 - w2 - Math.round(r() * 30) : 10 + Math.round(r() * 30);
      const fromPrev = Math.max(0, prev.x - (x2 + w2), x2 - (prev.x + prev.w));   // nåbar från förra raden
      if ((x2 + w2 < l.x - 14 || x2 > l.x + l.w + 14) && fromPrev <= 48) { const l2 = { x: x2, y: Math.round(yy - r() * 6), w: w2, kind }; F.ledges.push(l2); if (r() < 0.7) arc(l2, 2); }
    }
    // faror mellan förra raden och den här
    if (!opts.safe && n > 0) {
      if (r() < D.crow) { const span = 50 + r() * 70, cx = (prev.x + prev.w / 2 + l.x + l.w / 2) / 2; F.crows.push({ y: Math.round(yy - D.row * (0.42 + r() * 0.16)), xa: Math.round(clamp(cx - span / 2, 8, PW - 8)), xb: Math.round(clamp(cx + span / 2, 8, PW - 8)), v: D.crowV * (0.8 + r() * 0.4), ph: r() * 10 }); }
      else if ((LYKT && r() < 0.55) || (KLOCK && r() < 0.25)) {
        // fladdermusen flyger en åtta mellan raderna
        const bx = (prev.x + prev.w / 2 + l.x + l.w / 2) / 2, ax = Math.round(Math.min(24 + r() * 26, bx - 10, PW - 10 - bx));
        F.bats.push({ x: Math.round(bx), y: Math.round(yy - D.row * 0.5), ax: Math.max(8, ax), ay: 6 + Math.round(r() * 6), per: 3 + r() * 1.8, ph: r() * 10 });
      } else if (r() < D.gear) { const gx = (prev.x + prev.w / 2 + l.x + l.w / 2) / 2 + (r() - 0.5) * 30; F.gears.push({ x: Math.round(clamp(gx, 14, PW - 14)), y: Math.round(yy - D.row * 0.5), r: 7 + Math.round(r() * 3), amp: 14 + Math.round(r() * 12), per: 2 + r() * 1.6, ph: r() * 10 }); }
    }
    if (r() < D.wind * (wIdx === 1 ? 2 : 1) && !opts.safe) { const wx = clamp(l.x + l.w / 2 - 12 + (r() - 0.5) * 20, 6, PW - 30); F.winds.push({ x: Math.round(wx), y: Math.round(yy + 4), w: 24, h: Math.round(D.row * 1.6) }); }
    prev = l; n++;
    return l;
  };

  // handgjorda block (Santa Surfer blandar på samma sätt in färdiga partier i den slumpade banan)
  const BLOCKS = {
    // trappan: smala avsatser i diagonal, fjädrar på varje steg
    trappa: () => {
      const dir = prev.x + prev.w / 2 < PW / 2 ? 1 : -1, w = Math.max(30, Math.round(D.wMin));
      for (let k = 0; k < 3 && y < top - D.row; k++) {
        const x = Math.round(clamp(prev.x + prev.w / 2 + dir * (28 + k * 4) - w / 2, 6, PW - 6 - w));
        const l = { x, y: Math.round(y), w, kind }; F.ledges.push(l); feather(x + w / 2, y + 16); prev = l; n++; y += D.row * 0.92;
      }
    },
    // skorstenen: en lång uppvind med fjädrar i, avsatser på båda sidor
    skorsten: () => {
      // vinden står precis vid förra avsatsens kant; avsatsen ovanför ligger på andra sidan vinden
      const toR = prev.x + prev.w / 2 < PW / 2, wL = 34;
      const cx = Math.round(clamp(toR ? prev.x + prev.w + 4 : prev.x - 28, 6, PW - 30)), h = Math.round(D.row * 2.2);
      const yb = Math.round(prev.y + Math.min(D.row * 1.3, 62));
      F.winds.push({ x: cx, y: Math.round(prev.y + 2), w: 24, h });
      for (let i = 0; i < 4; i++) feather(cx + 12, prev.y + 22 + i * 14);
      const b = { x: Math.round(clamp(toR ? cx + 28 : cx - 4 - wL, 6, PW - 6 - wL)), y: yb, w: wL, kind };
      F.ledges.push(b); arc(b, 2); prev = b; n++; y = yb + D.row;
    },
    // kråkkorridoren: två kråkor i olika takt över en bred avsats
    korridor: () => {
      const l = row(y, { safe: true, still: true, alone: true }); l.w = Math.max(l.w, 70); l.x = Math.round(clamp(l.x, 6, PW - 6 - l.w)); arc(l, 4);
      y += D.row;
      F.crows.push({ y: Math.round(y - D.row * 0.55), xa: 12, xb: PW - 12, v: D.crowV * 0.8, ph: r() * 10 }, { y: Math.round(y - D.row * 0.2), xa: 12, xb: PW - 12, v: D.crowV * 0.6, ph: r() * 10 + 3 });
      row(y, { safe: true, still: true }); y += D.row;
    },
    // kugghjulsporten: två kugghjul som går upp och ner i otakt kring passagen
    kuggport: () => {
      const l = row(y, { safe: true, still: true }); y += D.row;
      const cx = l.x + l.w / 2;
      F.gears.push({ x: Math.round(clamp(cx - 26, 14, PW - 14)), y: Math.round(y - D.row * 0.5), r: 9, amp: 18, per: 2.4, ph: 0 }, { x: Math.round(clamp(cx + 26, 14, PW - 14)), y: Math.round(y - D.row * 0.5), r: 9, amp: 18, per: 2.4, ph: 1.2 });
      row(y, { safe: true, still: true }); y += D.row;
    },
    // lyktgången (1.1): tre smala lyktbalkar som gungar i sidled, i sicksack uppåt, med en fladdermus i mitten
    // klockgången (s6): tre bronsbalkar med var sin liten klocka under, som gungar i otakt, och ett kugghjul emellan
    klockgang: () => {
      const w = 38;
      for (let k = 0; k < 3 && y < top - D.row; k++) {
        const side = k % 2 ? -1 : 1, x = Math.round(clamp(prev.x + prev.w / 2 + side * 32 - w / 2, 22, PW - 22 - w));
        const l = { x, y: Math.round(y), w, kind, chime: true, mv: { amp: 12, per: 2.8 + k * 0.5, ph: k * 1.7 } };
        F.ledges.push(l); feather(x + w / 2, y + 18);
        if (k === 1 && D.gear > 0) F.gears.push({ x: Math.round(clamp(PW - x - w / 2, 14, PW - 14)), y: Math.round(y + D.row * 0.45), r: 8, amp: 12, per: 2.6, ph: r() * 10 });
        prev = l; n++; y += D.row * 0.88;
      }
    },
    lyktgang: () => {
      const w = 36;
      for (let k = 0; k < 3 && y < top - D.row; k++) {
        const side = k % 2 ? -1 : 1, x = Math.round(clamp(prev.x + prev.w / 2 + side * 30 - w / 2, 26, PW - 26 - w));
        const l = { x, y: Math.round(y), w, kind, lamp: true, mv: { amp: 14, per: 3.4, ph: k * 1.3 } };
        F.ledges.push(l); feather(x + w / 2, y + 18);
        if (k === 1) F.bats.push({ x: Math.round(PW / 2), y: Math.round(y + D.row * 0.45), ax: 40, ay: 6, per: 4.2, ph: r() * 10 });
        prev = l; n++; y += D.row * 0.88;
      }
    },
  };
  const blockNames = KLOCK ? ['klockgang', 'kuggport', 'klockgang', 'korridor', 'skorsten'] : wIdx === 4 ? ['lyktgang', 'trappa', 'lyktgang', 'korridor'] : wIdx === 2 ? ['kuggport', 'trappa', 'kuggport', 'skorsten'] : wIdx === 1 ? ['skorsten', 'trappa', 'skorsten'] : wIdx === 3 ? ['korridor', 'trappa', 'korridor'] : ['trappa', 'skorsten', 'korridor'];

  while (y < top - D.row * 1.05) {
    if (n > 1 && y < top - D.row * 3.2 && r() < D.block) {
      const b = blockNames[Math.floor(r() * blockNames.length)];
      if ((b === 'korridor' && D.crow > 0) || (b === 'kuggport' && D.gear > 0) || b === 'trappa' || b === 'skorsten' || b === 'lyktgang' || b === 'klockgang') { BLOCKS[b](); continue; }
    }
    row(y, { gap: n === 0 ? false : undefined });
    y += D.row * (0.9 + r() * 0.2);
  }
  // sista raden ska nå klockavsatsen (hela bredden): fyll på med lugna rader tills avståndet är ett vanligt hopp
  while (top - prev.y > D.row * 1.12) row(prev.y + Math.min(D.row, (top - prev.y) / 2), { safe: true, gap: false });
  F.bellX = PW / 2;
  const ra = !daily && seed === HUVUD && RATTA[f];
  if (ra) { if (ra.vind != null) F.winds.splice(ra.vind, 1); if (ra.kraka != null) F.crows.splice(ra.kraka, 1); if (ra.avsats) { const l = F.ledges[ra.avsats], x0 = l.x; l.x += ra.dx; for (const fe of F.feathers) if (fe.y > l.y && fe.y < l.y + 26 && fe.x >= x0 && fe.x <= x0 + l.w) fe.x += ra.dx; } }
  // en invånare bor på våningen (syns när klockan har ringt)
  F.folk = { x: Math.round(20 + r() * (PW - 40)), say: Math.floor(r() * 8) };
  // lyktan (1.1): en per våning i Lyktloftet, på en avsats som står still, en bit upp i våningen. Inte i dagens torn
  if (LYKT && !daily) {
    const ls = F.ledges.filter((l) => !l.base && !l.mv && l.y > y0 + 100);
    const l = ls.length ? ls[Math.floor(r() * ls.length)] : F.ledges[F.ledges.length - 1];
    F.lantern = { x: Math.round(l.x + l.w / 2), y: l.y + 16, i: f % 10 };
  }
  // samlingarna (s7): en sak att hitta per våning i de fyra första världarna, som lyktorna. Dras sist ur fröet,
  // så att tornet ser ut precis som förut
  if (!LYKT && !daily && WORLDS[wIdx]?.saml) {
    const ls = F.ledges.filter((l) => !l.base && !l.mv && l.y > y0 + 100);
    const l = ls.length ? ls[Math.floor(r() * ls.length)] : F.ledges[F.ledges.length - 1];
    F.item = { x: Math.round(l.x + l.w / 2), y: l.y + 16, i: f % 10, w: WORLDS[wIdx].id };
  }
  // Vinterklockorna (s1): en frostklocka på var fjärde våning i december och januari. Dras allra sist ur fröet,
  // och aldrig på samma avsats som lyktan eller samlingens sak
  if (!daily && vinter() && frostFloor(f)) {
    const upp = (o) => o && ((l) => Math.round(l.x + l.w / 2) === o.x && l.y + 16 === o.y);
    const tagen = [upp(F.item), upp(F.lantern)].filter(Boolean);
    const ls = F.ledges.filter((l) => !l.base && !l.mv && l.y > y0 + 60 && !tagen.some((q) => q(l)));
    const l = ls.length ? ls[Math.floor(r() * ls.length)] : F.ledges[F.ledges.length - 1];
    F.frost = { x: Math.round(l.x + l.w / 2), y: l.y + 16, i: (f - 1) / 4 };
  }
  return F;
}

// var saker är vid tiden t (sekunder sedan försöket började)
export const ledgeX = (l, t) => (l.mv ? l.x + Math.sin((t + l.mv.ph) * 2 * Math.PI / l.mv.per) * l.mv.amp : l.x);
export const ledgeDX = (l, t, dt) => (l.mv ? ledgeX(l, t) - ledgeX(l, t - dt) : 0);
export function crowPos(c, t) {
  const L = c.xb - c.xa; if (L <= 0) return { x: c.xa, y: c.y, dir: 1 };
  const d = (t * c.v + c.ph * c.v) % (2 * L), dir = d < L ? 1 : -1;
  return { x: d < L ? c.xa + d : c.xb - (d - L), y: c.y + Math.sin(t * 5 + c.ph) * 2, dir };
}
// fladdermusen: en liggande åtta kring (x, y)
export const batPos = (b, t) => { const a = (t + b.ph) * 2 * Math.PI / b.per; return { x: b.x + Math.sin(a) * b.ax, y: b.y + Math.sin(a * 2) * b.ay, dir: Math.cos(a) >= 0 ? 1 : -1 }; };
export const gearPos = (g, t) => ({ x: g.x, y: g.y + Math.sin((t + g.ph) * 2 * Math.PI / g.per) * g.amp, a: (t + g.ph) * 2.4 });

// provet: avstånden mellan avsatserna på en våning ska gå att klara med grundglidet (inga köp behövs)
export function checkFloor(F, reachX = 78, reachY = 66) {
  const ls = F.ledges.slice().sort((a, b) => a.y - b.y), bad = [];
  for (let i = 1; i < ls.length; i++) {
    const l = ls[i];
    // finns någon avsats lägre (inom reachY) som når den här?
    const ok = ls.slice(0, i).some((p) => l.y - p.y > 0 && l.y - p.y <= reachY && (Math.max(0, p.x - (l.x + l.w + (l.mv?.amp || 0)), (l.x - (l.mv?.amp || 0)) - (p.x + p.w)) <= reachX));
    if (!ok) bad.push({ y: l.y, x: l.x, w: l.w });
  }
  // klockavsatsen
  const hi = Math.max(...ls.map((l) => l.y));
  if (F.top - hi > reachY) bad.push({ y: F.top, top: true });
  return bad;
}
