// Ritytan och grafiken för Kitebell Tower. Canvas i heltalsskala, logisk bredd 216–264 px, stående.
// All grafik är handpixlad i koden (js/figurer.js, js/ikoner.js, js/tornet.js) – inga bildfiler behövs, så spelet startar direkt och utan nät.
// Formspråket följer Drömgården-stilen (D:\GamesProjects\grafikstilar\dromgarden\README.md): varm, grov pixelgrafik,
// ljus uppifrån vänster, sel-out-kontur i brunlila (aldrig svart), platta ytor med ljus kant och skuggkant,
// trä och pergament i gränssnittet, mjuka platta markskuggor.
import { text, textW } from './font.js';
import { Pix } from './pix.js';
import { FIG } from './figurer.js';
import { IKON } from './ikoner.js';

// Drömgårdens ramper (ljus → mörk). Namnen är kvar från förut, så resten av koden följer med.
export const PAL = {
  ink0: '#2a1c1e', ink1: '#3e2a26', ink2: '#56382e', ink3: '#74503c', ink4: '#9c7a5c',
  st0: '#d8d0c0', st1: '#c4bcac', st2: '#b0a898', st3: '#8a8278', st4: '#645e58', st5: '#443e3c',
  cream: '#fff4dc', cream0: '#fff8ec', cream2: '#f2e0b8', cream3: '#e0c890', cream4: '#c8a468',
  gold0: '#fff0a0', gold1: '#f6d050', gold2: '#d8a030', gold3: '#a87020', gold4: '#74482c',
  red0: '#ff9a84', red1: '#e8604c', red2: '#c23e3a', red3: '#8c2636',
  grn0: '#a8d65a', grn1: '#86c04a', grn2: '#67a63e', grn3: '#4c8a36', grn4: '#386c2e',
  tra0: '#e8b878', tra1: '#c98e52', tra2: '#a46a3a', tra3: '#7c4a2a', tra4: '#56321e',
  sky0: '#a8e4f0', sky1: '#6cc4e4', blu0: '#b8d8ff', blu1: '#5a90dc', blu2: '#3d6cb8',
  lamp: '#fff0a0', white: '#fff8ec', violet: '#a874d0',
};
// skuggan som allt på marken får, och slöjan bakom rutor (varma, aldrig grå eller svarta)
export const SHADE = 'rgba(30,26,20,0.26)';
export const VEIL = 'rgba(42,28,30,0.62)';

// sel-out: konturen är grannfärgen × 0,42, blandad 40 % mot #2a1c1e
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (a) => '#' + a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const K0 = rgb(PAL.ink0);
export const selout = (col) => hex(rgb(col).map((v, i) => v * 0.42 * 0.6 + K0[i] * 0.4));
export const lighten = (col, u = 0.22) => hex(rgb(col).map((v) => v + (255 - v) * u * 0.96));
export const darken = (col, u = 0.18) => hex(rgb(col).map((v, i) => v + (K0[i] - v) * u));
const lum = (col) => { const [r, g, b] = rgb(col); return r * 0.3 + g * 0.59 + b * 0.11; };

export const cv = document.getElementById('game');
export const ctx = cv.getContext('2d');
// V: logisk storlek, skala, säkra marginaler (notch/hemindikator) och innehållskolumnen (högst 264 bred)
export const V = { W: 216, H: 400, S: 5, top: 0, bot: 0, cx: 0, cw: 216 };

let probe = null;
function insets() {
  if (!probe) {
    probe = document.createElement('div');
    probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)';
    document.body.appendChild(probe);
  }
  const cs = getComputedStyle(probe);
  return { top: parseFloat(cs.paddingTop) || 0, bot: parseFloat(cs.paddingBottom) || 0 };
}
export function resize() {
  const dpr = window.devicePixelRatio || 1, iw = window.innerWidth, ih = window.innerHeight;
  const dw = Math.round(iw * dpr), dh = Math.round(ih * dpr);
  const S = Math.max(1, Math.min(Math.floor(dw / 216), Math.floor(dh / 400)));
  V.S = S; V.W = Math.ceil(dw / S); V.H = Math.ceil(dh / S);
  cv.width = V.W; cv.height = V.H;
  cv.style.width = (V.W * S / dpr) + 'px'; cv.style.height = (V.H * S / dpr) + 'px';
  ctx.imageSmoothingEnabled = false;
  const ins = insets();
  let top = ins.top, bot = ins.bot;
  const native = !!window.Capacitor?.isNativePlatform?.();
  if (native && top === 0 && ih / iw > 2) { top = 50; bot = 30; }
  const q = new URLSearchParams(location.search);
  if (q.has('notch')) { top = 59; bot = 34; }
  V.top = Math.ceil(top * dpr / S); V.bot = Math.ceil(bot * dpr / S);
  V.cw = Math.min(V.W, 264); V.cx = Math.floor((V.W - V.cw) / 2);
}

// ---------- små hjälpare ----------
export function rect(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
const hashStr = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
export const hash = hashStr;
export const rnd = (n) => { let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; return (x >>> 0) / 4294967296; };
export const mix = (a, b, u) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * u).toString(16).padStart(2, '0')).join(''); };

// ---------- figurer och ikoner: ritas en gång i en pixelbuffert (js/figurer.js, js/ikoner.js) och cachas ----------
const sprCache = new Map();
function build(name, fi, swap, flip) {
  const ik = name.startsWith('i_') ? IKON[name.slice(2)] : null, s = ik ? { w: 18, h: 18, n: 1, dx: -1, dy: -1 } : FIG[name];
  if (!s) return null;
  const P = Pix(s.w, s.h);
  if (ik) { const Q = Pix(16, 16); ik(Q); P.lagg(Q, 1, 1); } else s.rita(P, Math.max(0, Math.min(fi | 0, s.n - 1)), swap);
  P.kontur();
  const k = P.canvas(flip); k.dx = s.dx; k.dy = s.dy;
  return k;
}
// en pixelrak linje (Bresenham), utan utjämning – till drakens linor
export function line(c, x0, y0, x1, y1, col) {
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let e = dx + dy; c.fillStyle = col;
  for (let i = 0; i < 400; i++) { c.fillRect(x0, y0, 1, 1); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
}
// mjuk platt markskugga (ellips) under det som står på marken: cx = mitten, y = markens rad
const shadows = new Map();
export function shadow(c, cx, y, w, h = 0) {
  w = Math.max(4, Math.round(w)); h = h || Math.max(2, Math.round(w / 4));
  const key = w + 'x' + h;
  let k = shadows.get(key);
  if (!k) {
    k = document.createElement('canvas'); k.width = w; k.height = h;
    const g = k.getContext('2d'); g.fillStyle = SHADE;
    for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) if (((px + 0.5 - w / 2) / (w / 2)) ** 2 + ((py + 0.5 - h / 2) / (h / 2)) ** 2 <= 1) g.fillRect(px, py, 1, 1);
    shadows.set(key, k);
  }
  c.drawImage(k, Math.round(cx - w / 2), Math.round(y - h / 2));
}
export function sprite(name, fi = 0, swap = null, flip = false) {
  const key = name + '|' + fi + '|' + (swap ? JSON.stringify(swap) : '') + '|' + (flip ? 1 : 0);
  let k = sprCache.get(key);
  if (k === undefined) { k = build(name, fi, swap, flip); sprCache.set(key, k); }
  return k;
}
export const frames = (name) => FIG[name]?.n || 1;
export function spr(c, name, x, y, o = {}) {
  const k = sprite(name, o.f | 0, o.swap || null, !!o.flip);
  if (!k) return;
  if (o.alpha != null) { c.save(); c.globalAlpha = o.alpha; }
  // dx/dy: bilderna är större än de gamla, så de läggs kring samma fäste (fötter, mitt eller ögla)
  c.drawImage(k, Math.round(o.center ? x - k.width / 2 : x + k.dx), Math.round(o.center ? y - k.height / 2 : y + k.dy));
  if (o.alpha != null) c.restore();
}
export const sprSize = (name) => { const k = sprite(name); return k ? { w: k.width, h: k.height } : { w: 0, h: 0 }; };

// ---------- pixelcirklar (förrenderade masker) ----------
const discs = new Map();
export function disc(c, cx, cy, r, col) {
  const key = r + col;
  let k = discs.get(key);
  if (!k) {
    const d = Math.ceil(r * 2) + 1; k = document.createElement('canvas'); k.width = k.height = d;
    const g = k.getContext('2d'); g.fillStyle = col;
    const m = d / 2;
    for (let y = 0; y < d; y++) for (let x = 0; x < d; x++) if ((x + 0.5 - m) ** 2 + (y + 0.5 - m) ** 2 <= r * r) g.fillRect(x, y, 1, 1);
    discs.set(key, k);
  }
  c.drawImage(k, Math.round(cx - k.width / 2), Math.round(cy - k.height / 2));
}

// rastrerat ljussken (ingen mjuk gradient): cachas per radie och färg
const glows = new Map();
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export function glow(c, x, y, r, color = PAL.lamp, strength = 1) {
  r = Math.max(2, Math.round(r));
  const key = r + color;
  let g = glows.get(key);
  if (!g) {
    g = document.createElement('canvas'); g.width = g.height = r * 2;
    const k = g.getContext('2d'); k.fillStyle = color;
    for (let py = 0; py < r * 2; py++) for (let px = 0; px < r * 2; px++) {
      const d = Math.hypot(px - r + 0.5, py - r + 0.5) / r;
      if (d >= 1) continue;
      const v = (1 - d) * (1 - d) * 1.25;
      if (v * 16 > BAYER[(px & 3) + (py & 3) * 4] + 0.5) k.fillRect(px, py, 1, 1);
    }
    glows.set(key, g);
  }
  c.save(); c.globalAlpha = 0.22 * strength; c.globalCompositeOperation = 'lighter';
  c.drawImage(g, Math.round(x - r), Math.round(y - r)); c.restore();
}

// himmel i rastrerade band (tre färger uppifrån och ned), cachas per storlek
const skies = new Map();
export function sky(c, x, y, w, h, cols) {
  const key = w + 'x' + h + cols.join();
  let k = skies.get(key);
  if (!k) {
    k = document.createElement('canvas'); k.width = w; k.height = h;
    const g = k.getContext('2d');
    for (let py = 0; py < h; py++) {
      const u = py / Math.max(1, h - 1), seg = u < 0.5 ? 0 : 1, v = (u - seg * 0.5) * 2;
      for (let px = 0; px < w; px++) { const pick = v * 16 > BAYER[(px & 3) + (py & 3) * 4] + 0.5 ? cols[seg + 1] : cols[seg]; g.fillStyle = pick; g.fillRect(px, py, 1, 1); }
    }
    skies.set(key, k);
  }
  c.drawImage(k, Math.round(x), Math.round(y));
}

// vindstreck som drar förbi (spelets motsvarighet till snöfall)
const streaks = Array.from({ length: 26 }, (_, i) => ({ x: rnd(i * 7 + 1) * 400, y: rnd(i * 13 + 2) * 700, s: 0.5 + rnd(i * 3 + 5) * 1.2, l: 4 + Math.floor(rnd(i * 17) * 9) }));
export function wind(c, x, y, w, h, t, alpha = 0.5, col = PAL.cream0, up = 0) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.globalAlpha = alpha;
  for (const f of streaks) {
    const fx = x + ((((f.x + t * 46 * f.s) % (w + 20)) + w + 20) % (w + 20)) - 10;
    const fy = y + ((((f.y + up) % h) + h) % h);
    rect(c, fx, fy, f.l, 1, col);
  }
  c.restore();
}

// ---------- skyltar och rutor ----------
// kind: 'stone' (träram av brädor, som bokens pärm), 'brass' (mässingsplåt med nitar), 'cream' (pergament), 'dark' (mörkt trä), 'muted' (blekt pergament)
const PANEL = {
  stone: { a: PAL.tra2, b: PAL.tra3, edge: PAL.ink0, hi: PAL.tra1, lo: PAL.tra3, wood: true },
  brass: { a: PAL.gold2, b: PAL.gold3, edge: selout(PAL.gold3), hi: PAL.gold1, lo: PAL.gold3 },
  cream: { a: PAL.cream, b: PAL.cream2, edge: PAL.tra4, hi: PAL.cream0, lo: PAL.cream3 },
  dark: { a: PAL.tra3, b: PAL.tra4, edge: PAL.ink0, hi: PAL.tra2, lo: PAL.tra4, wood: true },
  muted: { a: '#e6dac0', b: '#d8c8ac', edge: PAL.st3, hi: '#f0e4cc', lo: '#d8c8ac' },   // låst eller redan tagen: blekt pergament
};
export function panel(c, x, y, w, h, kind = 'stone', deco = true) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  const K = PANEL[kind] || PANEL.stone;
  rect(c, x + 2, y + h, w - 3, 2, SHADE);
  rect(c, x + 2, y, w - 4, h, K.edge); rect(c, x + 1, y + 1, w - 2, h - 2, K.edge); rect(c, x, y + 2, w, h - 4, K.edge);
  rect(c, x + 2, y + 1, w - 4, h - 2, K.a); rect(c, x + 1, y + 2, w - 2, h - 4, K.a);
  if (K.wood) {   // brädor: ljus överkant, mörk fog, ådring och spik i skarvarna
    for (let py = y + 1, row = 0; py < y + h - 2; py += 11, row++) {
      const bh = Math.min(11, y + h - 2 - py), tone = row % 3 === 1 ? mix(K.a, K.hi, 0.18) : row % 3 === 2 ? mix(K.a, K.b, 0.14) : K.a;
      rect(c, x + 1, py, w - 2, bh, tone); rect(c, x + 2, py, w - 4, 1, K.hi); if (bh > 9) rect(c, x + 1, py + bh - 1, w - 2, 1, K.b);
      for (let i = 0; i < w / 34; i++) { const gx = x + 6 + Math.floor(rnd(row * 31 + i * 7 + w) * (w - 26)), gy = py + 3 + (i * 3 + row) % 5; if (gy < py + bh - 2) { rect(c, gx, gy, 9 + (i % 3) * 4, 1, mix(tone, K.b, 0.45)); if (i % 3 === 0) rect(c, gx + 3, gy + 1, 4, 1, mix(tone, K.b, 0.45)); } }
      for (let px = x + (row % 2 ? 26 : 62); px < x + w - 8 && bh > 6; px += 72) { rect(c, px, py, 1, bh, K.b); rect(c, px + 1, py + 1, 1, bh - 2, K.hi); rect(c, px - 3, py + 4, 1, 1, K.b); rect(c, px + 3, py + 4, 1, 1, K.b); }
    }
  }
  rect(c, x + 2, y + 1, w - 4, 1, K.hi); rect(c, x + 1, y + 2, 1, h - 4, K.hi);
  rect(c, x + 2, y + h - 2, w - 4, 1, K.lo); rect(c, x + w - 2, y + 2, 1, h - 4, K.lo);
  if (kind === 'cream' || kind === 'muted') { rect(c, x + 2, y + h - 3, w - 4, 1, mix(K.a, K.lo, 0.6)); }
  if (kind === 'brass') { rect(c, x + 3, y + h - 4, w - 6, 1, K.lo); rect(c, x + 3, y + 3, w - 6, 1, mix(K.a, K.lo, 0.45)); rect(c, x + 3, y + 3, 1, h - 6, mix(K.a, K.lo, 0.45)); rect(c, x + w - 4, y + 3, 1, h - 6, K.hi); rect(c, x + 3, y + h - 4, w - 6, 1, K.hi); }
  if (deco && K.wood) { const q = h < 60 ? 6 : 9; corner(c, x, y, 1, 1, q); corner(c, x + w, y, -1, 1, q); corner(c, x, y + h, 1, -1, q); corner(c, x + w, y + h, -1, -1, q); }
  else if (deco && kind === 'brass') { rivet(c, x + 5, y + 5); rivet(c, x + w - 7, y + 5); rivet(c, x + 5, y + h - 7); rivet(c, x + w - 7, y + h - 7); }
  else if (deco && (kind === 'cream' || kind === 'muted') && w > 30 && h > 20) for (const [px, py, sx, sy] of [[x + 3, y + 3, 1, 1], [x + w - 4, y + 3, -1, 1], [x + 3, y + h - 5, 1, -1], [x + w - 4, y + h - 5, -1, -1]]) { const e = kind === 'cream' ? PAL.cream4 : PAL.st1; rect(c, px, py, 1, 1, e); rect(c, px + (sx > 0 ? 1 : -2), py, 2, 1, e); rect(c, px, py + (sy > 0 ? 1 : -2), 1, 2, e); }
}
// guldbeslag i hörnen, som på bokens pärm (sx/sy = riktning in mot rutan)
function corner(c, x, y, sx, sy, q = 9) {
  const px = (dx, dy, col) => rect(c, sx > 0 ? x + dx : x - 1 - dx, sy > 0 ? y + dy : y - 1 - dy, 1, 1, col);
  for (let j = 0; j < q; j++) for (let i = 0; i < q; i++) {
    if (i + j > q || i + j < 1) continue;
    const kant = i + j === q || i === 0 || j === 0;
    px(i, j, kant ? PAL.gold4 : j === 1 || (i === 1 && sx > 0) ? PAL.gold0 : i + j > q - 3 ? PAL.gold2 : PAL.gold1);
  }
  if (q > 8) { px(3, 3, PAL.gold4); px(4, 3, PAL.gold3); }
}
export function rivet(c, x, y) { rect(c, x, y, 2, 2, PAL.gold3); rect(c, x, y, 1, 1, PAL.gold0); }
// en tygvimpel (som en drakes svans) med text, t.ex. rubriker
export function pennant(c, cx, y, label, col = PAL.red1) {
  const tw = textW(label) + 20, x = Math.round(cx - tw / 2), edge = selout(PAL.red2);
  rect(c, x + 2, y + 14, tw - 2, 2, SHADE);
  rect(c, x, y, tw, 14, edge);
  rect(c, x + 1, y + 1, tw - 2, 12, col);
  rect(c, x + 1, y + 1, tw - 2, 1, PAL.red0); rect(c, x + 1, y + 12, tw - 2, 1, PAL.red2);
  // urklippta ändar
  rect(c, x - 6, y + 3, 7, 10, edge); rect(c, x - 5, y + 4, 6, 8, PAL.red2); rect(c, x - 5, y + 4, 6, 1, PAL.red1); rect(c, x - 5, y + 7, 2, 2, edge);
  rect(c, x + tw - 1, y + 3, 7, 10, edge); rect(c, x + tw - 1, y + 4, 6, 8, PAL.red2); rect(c, x + tw - 1, y + 4, 6, 1, PAL.red1); rect(c, x + tw + 3, y + 7, 2, 2, edge);
  // stygn
  for (let i = x + 4; i < x + tw - 4; i += 4) rect(c, i, y + 10, 2, 1, PAL.red2);
  text(c, label, cx, y + 3, { align: 'c', color: PAL.cream0, outline: edge });
}

// en ikon ur sprite-arket (16×16)
export function icon(c, name, x, y, o = {}) {
  if (IKON[name]) { spr(c, 'i_' + name, x, y, o); return; }
  rect(c, x + 2, y + 2, 12, 12, PAL.ink3); text(c, name[0].toUpperCase(), x + 8, y + 4, { align: 'c', color: PAL.gold1 });
}
export { textW };
