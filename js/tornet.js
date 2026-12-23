// Tornets grafik (omritningen dec 2026): väggar, fönster, inredning, avsatser, golv, himmel och landskap för de sex
// världarna. Allt ritas en gång i pixelbuffertar och cachas som canvas, så klättringen ritar bara färdiga bilder.
// Varje våning finns i två lägen: vaken (färg) och sovande (dammig och dämpad).
import { Pix, R, ramp, mix, hash, sel, n } from './pix.js';
import { WORLDS } from './data.js';

export const PW = 208;
const cache = new Map();
const bild = (key, f) => { let k = cache.get(key); if (!k) { k = f(); cache.set(key, k); } return k; };
const lum = (c) => ((c >> 16) * 0.3 + ((c >> 8) & 255) * 0.59 + (c & 255) * 0.11) / 255;
// en sovande våning: färgerna dras mot damm och skymning
const sov = (c) => mix(mix(0x3c343c, 0xb4a698, lum(c)), c, 0.2);
const klar = (P, vaken) => (vaken ? P : P.karta(sov)).canvas();
const T = (c, d) => (d >= 0 ? mix(c, 0xfff2cc, d) : mix(c, 0x34202c, -d));   // ljusare/mörkare av en ton

// ---------- väggarna 208×160, sömlösa i höjdled ----------
const VH = 160;
const VAGG = [0xa89c88, 0xe2d2b4, 0xa85c48, 0x4a6074, 0x5e4870, 0x94603e];
function vagg(w) {
  const P = Pix(PW, VH), b = VAGG[w];
  if (w === 0) {   // huggen sten i olika bredd, med mossa i fogarna
    P.rect(0, 0, PW, VH, T(b, -0.24));
    for (let y = 0, r = 0; y < VH; y += 16, r++) for (let x = -Math.floor(hash(r, 1) * 20), k = 0; x < PW; k++) {
      const bw = 18 + Math.floor(hash(r, k, 2) * 18), t = hash(r, k, 3), c = T(b, t < 0.25 ? 0.1 : t < 0.6 ? 0.02 : t < 0.85 ? -0.05 : -0.1);
      P.rect(x, y, bw - 1, 15, c); P.rect(x + 1, y, bw - 3, 1, T(c, 0.2)); P.rect(x, y + 1, 1, 12, T(c, 0.12)); P.rect(x, y + 14, bw - 1, 1, T(c, -0.12)); P.rect(x + bw - 2, y + 1, 1, 13, T(c, -0.08));
      P.px(x, y, T(b, -0.24)); P.px(x + bw - 2, y, T(b, -0.24)); P.px(x, y + 14, T(b, -0.24)); P.px(x + bw - 2, y + 14, T(b, -0.24));
      if (t > 0.7) P.rect(x + 5 + (k % 3) * 3, y + 5 + (k % 4), 3, 1, T(c, -0.13));
      if (t < 0.16) { P.linje(x + 8, y + 3, x + 11, y + 8, T(c, -0.18)); P.linje(x + 11, y + 8, x + 9, y + 12, T(c, -0.18)); }
      if (hash(r, k, 5) < 0.3) for (let i = 0; i < 9; i++) P.rect(x + 2 + i, y + 14 - Math.floor(hash(i, r, k) * 3), 1, 2, hash(i, k) < 0.5 ? 0x7c9450 : 0x94a860);
      x += bw;
    }
  } else if (w === 1) {   // ljus puts med rutor av tegel där putsen släppt
    P.rect(0, 0, PW, VH, b);
    for (let i = 0; i < 150; i++) { const x = hash(i, 1) * PW, y = hash(i, 2) * VH; P.rect(x, y, 2 + Math.floor(hash(i, 3) * 4), 1, T(b, hash(i, 4) < 0.5 ? 0.3 : -0.07)); }
    for (const [cx, cy, rx, ry] of [[58, 34, 24, 13], [156, 74, 27, 15], [84, 122, 22, 12]]) for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
      const q = (x / rx) ** 2 + (y / ry) ** 2 + (hash((x + 90) >> 2, (y + 90) >> 1, cx) - 0.5) * 0.5; if (q > 1) continue;
      const rad = Math.floor((cy + y) / 6), fog = (cy + y) % 6 === 0 || (cx + x + (rad % 2) * 7) % 14 === 0, c = [0xd0a07c, 0xc8946e, 0xd8ac88][Math.floor(hash(rad, Math.floor((cx + x + (rad % 2) * 7) / 14)) * 3)];
      P.px(cx + x, cy + y, q > 0.84 ? T(b, -0.16) : fog ? 0xdcc09c : (cy + y) % 6 === 1 ? T(c, 0.2) : c);
    }
  } else if (w === 2) {   // tegel i löpförband, några mörkbrända stenar
    P.rect(0, 0, PW, VH, T(b, -0.28));
    for (let y = 0, r = 0; y < VH; y += 8, r++) for (let x = r % 2 ? -8 : 0, k = 0; x < PW; x += 16, k++) {
      const t = hash(r, k, 7), c = T(b, t < 0.2 ? 0.12 : t < 0.7 ? 0 : t < 0.92 ? -0.08 : -0.2);
      P.rect(x, y, 15, 7, c); P.rect(x, y, 15, 1, T(c, 0.16)); P.rect(x, y + 6, 15, 1, T(c, -0.12)); P.px(x, y, T(c, 0.26)); if (t > 0.5 && t < 0.62) P.rect(x + 5, y + 3, 4, 1, T(c, -0.12));
    }
  } else if (w === 3) {   // skifferspån i rader med rundad nederkant
    P.rect(0, 0, PW, VH, T(b, -0.3));
    for (let r = VH / 10; r >= -1; r--) for (let x = (r & 1) ? -8 : 0, k = 0; x < PW; x += 16, k++) {
      const y = r * 10, t = hash((r + 16) % 16, k, 9), c = T(b, t < 0.2 ? 0.14 : t < 0.65 ? 0.02 : t < 0.9 ? -0.07 : -0.16);
      P.rect(x, y, 15, 9, c); P.rect(x + 1, y + 9, 13, 1, c); P.rect(x + 3, y + 10, 9, 1, T(c, -0.1)); P.rect(x, y, 15, 2, T(c, -0.2)); P.rect(x, y + 2, 1, 6, T(c, 0.16)); P.rect(x + 14, y + 2, 1, 7, T(c, -0.14)); P.rect(x + 2, y + 9, 10, 1, T(c, 0.14));
    }
  } else if (w === 4) {   // stående brädor med kvistar och målade stjärnor
    for (let x = 0, k = 0; x < PW; x += 16, k++) {
      const c = T(b, [0.04, -0.05, 0, 0.07, -0.08][k % 5]); P.rect(x, 0, 16, VH, c); P.rect(x, 0, 1, VH, T(c, 0.16)); P.rect(x + 15, 0, 1, VH, T(b, -0.36));
      for (let i = 0; i < 6; i++) { const y = Math.floor(hash(k, i, 4) * VH), xx = x + 3 + Math.floor(hash(k, i, 5) * 9); P.rect(xx, y, 1, 9 + Math.floor(hash(k, i, 6) * 14), T(c, -0.1)); }
      const s = Math.floor(hash(k, 9) * VH); P.rect(x, s, 15, 1, T(b, -0.3)); P.rect(x, s + 1, 15, 1, T(c, 0.14)); P.px(x + 3, s + 3, T(c, -0.3)); P.px(x + 11, s + 3, T(c, -0.3));
      const yy = Math.floor(hash(k, 11) * VH), g = mix(b, 0xf6d050, 0.42); if (k % 2) { P.rect(x + 7, yy, 1, 5, g); P.rect(x + 5, yy + 2, 5, 1, g); } else P.px(x + 8, yy, g);
    }
  } else {   // kassetter i varmt trä med bronsnitar
    P.rect(0, 0, PW, VH, T(b, -0.26));
    for (let y = 0, r = 0; y < VH; y += 32, r++) for (let x = -10, k = 0; x < PW; x += 38, k++) {
      const c = T(b, hash(r, k, 8) < 0.5 ? 0.02 : -0.04); P.rect(x + 1, y + 1, 36, 30, c); P.rect(x + 1, y + 1, 36, 1, T(c, 0.2)); P.rect(x + 1, y + 1, 1, 30, T(c, 0.14)); P.rect(x + 36, y + 2, 1, 29, T(c, -0.18)); P.rect(x + 1, y + 30, 36, 1, T(c, -0.18));
      P.rect(x + 6, y + 6, 26, 20, T(c, -0.09)); P.rect(x + 6, y + 6, 26, 1, T(c, -0.26)); P.rect(x + 6, y + 6, 1, 20, T(c, -0.26)); P.rect(x + 7, y + 25, 25, 1, T(c, 0.14)); P.rect(x + 31, y + 7, 1, 19, T(c, 0.1));
      for (let i = 0; i < 3; i++) P.rect(x + 10 + i * 6, y + 11 + (i * 5) % 9, 7, 1, T(c, -0.15));
      P.rect(x - 1, y - 1, 3, 3, 0xb07c40); P.px(x - 1, y - 1, 0xe0b068);
    }
  }
  // hörnstenar längs kanterna: tornet blir ett rum med djup
  const h = [0xc4b8a4, 0xf6ead0, 0xd8a060, 0x7490a4, 0x84649a, 0xc48c54][w];
  for (let y = 0, r = 0; y < VH; y += 16, r++) for (const s of [0, 1]) {
    const bw = r % 2 ? 13 : 9, x = s ? PW - bw : 0, c = T(h, s ? -0.12 : 0);
    P.rect(x, y, bw, 16, T(h, -0.42)); P.rect(x, y, bw, 15, c); P.rect(x, y, bw, 1, T(c, 0.3)); P.rect(x, y + 14, bw, 1, T(c, -0.14)); P.rect(s ? x : bw - 1, y, 1, 15, s ? T(c, 0.2) : T(c, -0.2));
    if (w === 2 || w === 5) P.rect(x + 3, y + 6, 2, 2, T(c, -0.3));
  }
  // skuggan innanför vänster hörn och den mörkare högersidan
  for (let y = 0; y < VH; y++) { const bw = Math.floor(y / 16) % 2 ? 13 : 9; for (let i = 0; i < 4; i++) P.px(bw + i, y, 0x34202c, i < 2 ? 0.26 : 0.12); for (let x = PW - bw - 26; x < PW - bw; x++) P.px(x, y, 0x34202c, x > PW - bw - 9 ? 0.1 : 0.05); }
  return P;
}
export const vaggBild = (w, vaken) => bild(`v${w}${vaken ? 1 : 0}`, () => klar(vagg(w), vaken));
export const VAGGH = VH;

// ---------- vyn genom fönstret ----------
function vy(P, x, y, w, h, vad, vaken) {
  if (!vaken) { P.rect(x, y, w, h, 0x4a4450); P.rect(x, y, w, 5, 0x3a343e); P.linje(x + 3, y + h - 8, x + 10, y + 12, 0x6a6470); P.linje(x + 5, y + h - 8, x + 12, y + 12, 0x5a5460); return; }
  const band = (cs) => cs.forEach((c, i) => P.rect(x, y + Math.floor(i * h / cs.length), w, Math.ceil(h / cs.length), c));
  const kulle = (cy, rx, ry, c, l) => { for (let i = 0; i < w; i++) { const yy = Math.round(y + cy - Math.sqrt(Math.max(0, 1 - ((i - rx) / 18) ** 2)) * ry); if (yy < y + h) { P.rect(x + i, yy, 1, y + h - yy, c); P.px(x + i, yy, l); } } };
  const moln = (cx, cy, c = 0xffffff, d = 0xdceaf4) => { P.ell(x + cx, y + cy, 4, 2.4, c); P.ell(x + cx + 4, y + cy + 1, 3, 1.6, c); P.rect(x + cx - 3, y + cy + 2, 9, 1, d); };
  if (vad === 0) { band([0xffb88c, 0xffcc98, 0xffdca4, 0xffe8b8]); P.ell(x + 19, y + 19, 5, 5, 0xfff4c0); kulle(38, 5, 10, 0x9ab86a, 0xc0d48a); kulle(42, 24, 11, 0x6e9e50, 0x94c068); moln(7, 9, 0xfff0dc, 0xf8c8a4); }
  else if (vad === 1) { band([0x5cb4e4, 0x78c8ec, 0x98d8f4, 0xbce8f8]); moln(8, 9); moln(20, 21); moln(7, 32); P.ell(x + 15, y + h, 15, 7, 0xffffff); }
  else if (vad === 2) { band([0xe89454, 0xf4ac64, 0xfcc47c, 0xffdc9c]); P.rect(x + 3, y + 26, 7, 18, 0x9a5a48); P.rect(x + 5, y + 18, 3, 10, 0x9a5a48); P.rect(x + 14, y + 30, 10, 14, 0x854a42); P.rect(x + 18, y + 22, 3, 10, 0x854a42); P.ell(x + 8, y + 13, 3, 2, 0xf0dcc8); P.ell(x + 21, y + 16, 3.4, 2.4, 0xf8e8d4); P.rect(x + 16, y + 33, 2, 2, 0xffe48c); P.rect(x + 21, y + 35, 2, 2, 0xffe48c); }
  else if (vad === 3) { band([0x3c3250, 0x4c4064, 0x605478, 0x766a8c]); P.ell(x + 8, y + 9, 7, 4, 0x564a6c); P.ell(x + 20, y + 12, 7, 4, 0x64587c); for (const [a, b, q, d] of [[17, 14, 13, 22], [13, 22, 18, 22], [18, 22, 12, 34]]) P.linje(x + a, y + b, x + q, y + d, 0xfff4b0); for (let i = 0; i < 12; i++) P.linje(x + (i * 11) % 28, y + (i * 17) % 38, x + (i * 11) % 28 - 1, y + (i * 17) % 38 + 3, 0x9c94b8); }
  else if (vad === 4) { band([0x1e1840, 0x2a2252, 0x3a2e66, 0x4c3c78]); P.ell(x + 19, y + 13, 6, 6, 0xfff0b8); P.ell(x + 16, y + 11, 5, 5, 0x2a2252); for (let i = 0; i < 14; i++) P.px(x + (i * 13) % 29, y + (i * 19) % 36, i % 3 ? 0xfff8dc : 0xb8a8e8); kulle(42, 8, 7, 0x241c44, 0x3c3064); }
  else { band([0xd8644c, 0xf08858, 0xf8ac68, 0xffcc84]); P.ell(x + 14, y + 24, 7, 7, 0xfff0a8); P.rect(x, y + 31, w, 1, 0xffe4a4); moln(6, 12, 0xffd8b0, 0xe89470); moln(21, 34, 0xffe4c4, 0xf0a478); }
}
// ---------- fönstren 44×64: glaset ligger på (7, 8) 30×44 ----------
export const FON = { dx: -7, dy: -8 };
function fonster(w, vaken) {
  const P = Pix(46, 66), x = 8, y = 9, H = [0xc4b8a4, 0xffffff, 0xd8a060, 0x9cb8c4, 0xa06c48, 0xe0a864][w], ra = ramp(H);
  const innan = (i, j) => {   // glasets form per värld
    const u = i - 14.5; if (i < 0 || j < 0 || i >= 30 || j >= 44) return false;
    if (w === 0 || w === 5) return j >= 14 || (u / 15) ** 2 + ((j - 14) / 14) ** 2 <= 1;
    if (w === 1) return j >= 6 || Math.abs(u) < 15 - (6 - j) * (6 - j) * 0.3;
    if (w === 2) return (u / 15) ** 2 + ((j - 21) / 15) ** 2 <= 1;
    if (w === 3) return j >= 16 ? true : Math.abs(u) <= 15 * Math.sqrt(Math.max(0, j / 16));
    return j >= 4 || Math.abs(u) < 11 + j;
  };
  const Q = Pix(30, 44); vy(Q, 0, 0, 30, 44, w, vaken);
  for (let j = -4; j < 48; j++) for (let i = -4; i < 34; i++) {   // karmen: allt inom 4 punkter från glaset
    if (innan(i, j)) { P.px(x + i, y + j, Q.get(i, j)); continue; }
    let d = 9; for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) if (innan(i + a, j + b)) d = Math.min(d, Math.max(Math.abs(a), Math.abs(b)));
    if (d <= 3) { const over = j < 21 && (i < 15 || j < 6); P.px(x + i, y + j, d === 1 ? ra[4] : over ? ra[d === 3 ? 0 : 1] : ra[d === 3 ? 3 : 2]); }
  }
  // skuggan av karmen på glaset, spröjs i trä
  for (let j = 0; j < 44; j++) for (let i = 0; i < 30; i++) if (innan(i, j) && (!innan(i, j - 2) || !innan(i - 2, j))) P.px(x + i, y + j, 0x34202c, 0.35);
  const sp = (i, j, c) => { if (innan(i, j)) P.px(x + i, y + j, c); };
  const S = w === 2 ? R.gul : w === 5 ? R.koppar : R.tra;
  for (let j = 0; j < 44; j++) { sp(14, j, S[1]); sp(15, j, S[3]); } for (let i = 0; i < 30; i++) { sp(i, w === 2 ? 21 : 20, S[1]); sp(i, w === 2 ? 22 : 21, S[3]); }
  if (w === 2) { for (let v = 0; v < 12; v++) sp(Math.round(14.5 + Math.cos(v * 0.5236) * 12), Math.round(21 + Math.sin(v * 0.5236) * 12), S[2]); P.boll(x + 14.5, y + 21.5, 2, 2, R.gul); }
  if (w === 5) for (let j = 0; j < 20; j++) { sp(7, j, S[2]); sp(22, j, S[2]); }
  if (vaken) { for (const [a, b] of [[4, 30], [5, 29], [6, 28], [7, 27], [8, 26], [6, 31], [7, 30], [8, 29]]) if (innan(a, b)) P.px(x + a, y + b, 0xffffff, 0.45); }
  if (w === 2) { P.karta((c, px, py) => (py > y + 41 ? -1 : c)); return klar(P.kontur(), vaken); }
  // fönsterbräda
  P.box(x - 5, y + 45, 40, 4, ra); P.rect(x - 4, y + 49, 38, 1, ra[4]);
  // luckor, blommor och gardiner
  if (w === 1) for (const s of [0, 1]) { const a = s ? x + 32 : x - 8; P.box(a, y + 4, 7, 40, R.turkos); for (let j = 7; j < 42; j += 4) P.rect(a + 2, y + j, 3, 1, R.turkos[3]); }
  if (w === 4) for (let j = 0; j < 44; j++) { const b = Math.max(3, 9 - Math.floor(j / 6) + (j > 34 ? 2 : 0)); for (let i = 0; i < b; i++) { sp(i, j, R.rod[i % 3 === 0 ? 1 : i % 3 === 1 ? 2 : 3]); sp(29 - i, j, R.rod[i % 3 === 0 ? 4 : i % 3 === 1 ? 3 : 2]); } }
  if (w === 3) { P.linje(x + 2, y + 47, x + 2, y + 52, R.skiffer[0]); P.linje(x + 9, y + 47, x + 9, y + 50, R.skiffer[0]); P.linje(x + 25, y + 47, x + 25, y + 53, R.skiffer[0]); }
  if (w <= 1 && vaken) {
    P.box(x + 1, y + 39, 28, 6, R.tra);
    for (let i = 0; i < 28; i++) { const hh = 2 + Math.floor(hash(i, w, 6) * 4); P.rect(x + 1 + i, y + 39 - hh, 1, hh, R.gras[hash(i, 3) < 0.4 ? 1 : hash(i, 3) < 0.75 ? 2 : 3]); }
    for (let i = 0; i < 6; i++) { const fx = x + 3 + i * 4 + (i % 2), fy = y + 34 - (i * 3) % 4, c = [0xff8a7a, 0xffe07a, 0xffffff, 0xe0a0f0][(i + w) % 4]; P.px(fx, fy - 1, c); P.px(fx - 1, fy, c); P.px(fx + 1, fy, c); P.px(fx, fy + 1, c); P.px(fx, fy, 0xf0a030); }
  }
  return klar(P.kontur(), vaken);
}
export const fonsterBild = (w, vaken) => bild(`f${w}${vaken ? 1 : 0}`, () => fonster(w, vaken));

// ---------- inredningen på väggen 40×48 (tre saker per värld) ----------
const kugg = (P, cx, cy, r, ra, vrid = 0, tand = 8) => { for (let y = -r - 2; y <= r + 2; y++) for (let x = -r - 2; x <= r + 2; x++) { const d = Math.hypot(x, y), t = Math.cos((Math.atan2(y, x) - vrid) * tand) > -0.1 ? r + 1.6 : r - 1; if (d > t) continue; const l = -(x * 0.55 + y * 0.8) / r; P.px(cx + x, cy + y, d < r * 0.28 ? 0x4a2c20 : d < r * 0.42 ? ra[3] : d > r * 0.62 && d < r * 0.72 ? ra[l > 0 ? 3 : 1] : ra[l > 0.55 ? 0 : l > 0.1 ? 1 : l > -0.45 ? 2 : 3]); } };
const blomma = (P, x, y, c) => { P.px(x, y - 1, c); P.px(x - 1, y, c); P.px(x + 1, y, c); P.px(x, y + 1, c); P.px(x, y, 0xf6c040); };
const ranka = (P, x, y, l, s) => { let xx = x; for (let i = 0; i < l; i++) { if (hash(i, s) < 0.35) xx += hash(i, s, 2) < 0.5 ? -1 : 1; P.px(xx, y + i, R.gras[4]); if (i % 3 === 0) { const d = (i / 3) % 2 ? 1 : -1; P.ell(xx + d * 2, y + i, 1.4, 1.2, R.gras[2]); P.px(xx + d * 2 - 1, y + i - 1, R.gras[0]); P.px(xx + d * 2 + 1, y + i + 1, R.gras[3]); } } };
const SAKER = [
  [(P) => { for (let i = 0; i < 7; i++) ranka(P, 5 + i * 5, 2 + (i * 7) % 5, 16 + (i * 11) % 28, i); for (let i = 0; i < 30; i++) P.ell(4 + hash(i, 1) * 32, 2 + hash(i, 2) * 6, 2, 1.6, R.gras[hash(i, 3) < 0.3 ? 1 : 2]); },
    (P) => { P.rect(19, 14, 2, 18, R.tra[3]); P.box(14, 28, 12, 4, R.jarn); P.box(15, 12, 10, 14, R.jarn); P.rect(16, 14, 8, 10, 0xffc85c); P.rect(18, 16, 4, 7, 0xfff4b0); P.rect(19, 14, 1, 10, R.jarn[3]); P.poly([[13, 12], [27, 12], [22, 6], [18, 6]], R.jarn[2]); P.rect(18, 6, 4, 1, R.jarn[0]); },
    (P) => { P.box(5, 8, 30, 24, R.gul); P.rect(8, 11, 24, 18, 0x9cd4e8); P.rect(8, 23, 24, 6, 0x88b858); P.poly([[22, 12], [27, 17], [22, 23], [17, 17]], 0xe0604c); P.rect(22, 12, 1, 11, 0xfff0d8); P.linje(17, 22, 11, 26, 0xfff0d8); P.linje(20, 8, 20, 3, R.tra[4]); }],
  [(P) => { P.rect(20, 0, 1, 12, R.tra[3]); P.linje(20, 10, 9, 20, R.tra[3]); P.linje(20, 10, 31, 20, R.tra[3]); for (let i = 0; i < 40; i++) P.ell(8 + hash(i, 4) * 24, 14 + hash(i, 5) * 9, 2, 1.6, R.gras[1 + Math.floor(hash(i, 6) * 3)]); P.poly([[9, 22], [31, 22], [26, 31], [14, 31]], R.tra[2]); P.rect(9, 22, 22, 2, R.tra[0]); for (let i = 0; i < 9; i++) blomma(P, 10 + (i * 7) % 22, 14 + (i * 5) % 8, [0xff8a7a, 0xffffff, 0xf0b0f0][i % 3]); ranka(P, 9, 23, 14, 3); ranka(P, 31, 23, 18, 5); },
    (P) => { P.box(3, 28, 34, 4, R.tra); P.rect(7, 32, 2, 5, R.tra[3]); P.rect(31, 32, 2, 5, R.tra[3]); for (const [x, c, f] of [[6, R.rod, 0xffffff], [16, R.bla, 0xffe07a], [26, R.tak, 0xf0a0d8]]) { P.poly([[x, 20], [x + 9, 20], [x + 7, 28], [x + 2, 28]], c[2]); P.rect(x, 20, 9, 2, c[1]); P.rect(x + 6, 22, 1, 6, c[3]); for (let i = 0; i < 9; i++) P.linje(x + 4, 20, x + i, 11 + (i * 5) % 6, R.gras[1 + i % 3]); blomma(P, x + 2, 12, f); blomma(P, x + 7, 11, f); } },
    (P) => { for (let i = 0; i < 5; i++) P.rect(6 + i * 7, 2, 2, 42, R.vitt[1]); for (let j = 0; j < 6; j++) { P.rect(4, 4 + j * 7, 32, 2, R.vitt[2]); P.rect(4, 5 + j * 7, 32, 1, R.vitt[3]); } for (const [x, l] of [[9, 40], [21, 34], [31, 42]]) ranka(P, x, 4, l, x); for (let i = 0; i < 8; i++) blomma(P, 7 + (i * 11) % 28, 8 + (i * 13) % 32, [0xff8a9a, 0xffc0c8][i % 2]); }],
  [(P) => { P.rect(2, 0, 5, 48, R.koppar[2]); P.rect(2, 0, 1, 48, R.koppar[1]); P.rect(6, 0, 1, 48, R.koppar[3]); P.box(1, 8, 7, 4, R.koppar); P.box(1, 34, 7, 4, R.koppar); P.rect(7, 21, 9, 4, R.koppar[2]); P.rect(7, 21, 9, 1, R.koppar[0]); P.boll(24, 23, 9, 9, R.gul); P.ell(24, 23, 6.6, 6.6, 0xfff4dc); for (let i = 0; i < 9; i++) { const v = 2.4 + i * 0.58; P.px(24 + Math.round(Math.cos(v) * 5.4), 23 + Math.round(Math.sin(v) * 5.4), i > 6 ? 0xd04040 : 0x5a4038); } P.linje(24, 23, 28, 19, 0xc03c38); P.rect(23, 22, 2, 2, 0x4a3430); },
    (P) => { P.rect(0, 20, 40, 5, R.koppar[2]); P.rect(0, 20, 40, 1, R.koppar[0]); P.rect(0, 24, 40, 1, R.koppar[3]); P.box(17, 18, 6, 9, R.koppar); P.rect(19, 11, 2, 8, R.jarn[2]); P.boll(20, 9, 6, 6, R.rod); P.del(17, 7, 2, 2); P.del(21, 7, 2, 2); P.del(17, 11, 2, 2); P.del(21, 11, 2, 2); P.rect(19, 8, 3, 3, R.gul[1]); P.box(4, 18, 4, 9, R.koppar); P.box(32, 18, 4, 9, R.koppar); },
    (P) => { P.boll(20, 22, 17, 17, R.koppar); P.ell(20, 22, 14, 14, 0xfff0d0); for (let i = 0; i < 12; i++) { const v = i * 0.5236; P.rect(20 + Math.round(Math.cos(v) * 11.4), 22 + Math.round(Math.sin(v) * 11.4), i % 3 ? 1 : 2, i % 3 ? 1 : 2, 0x5a4038); } P.linje(20, 22, 20, 13, 0x4a3430); P.linje(21, 22, 21, 13, 0x4a3430); P.linje(20, 22, 27, 25, 0x4a3430); P.boll(20, 22, 1.6, 1.6, R.gul); }],
  [(P) => { for (let i = 0; i < 26; i++) P.linje(4 + hash(i, 1) * 10, 30 + hash(i, 2) * 9, 24 + hash(i, 3) * 13, 28 + hash(i, 4) * 11, R.tra[1 + i % 4]); P.boll(15, 27, 3, 4, [0xffffff, 0xe8f0ec, 0xc8dcd8, 0xa0bcc0, 0x7898a0]); P.boll(24, 27, 3, 4, [0xffffff, 0xe8f0ec, 0xc8dcd8, 0xa0bcc0, 0x7898a0]); P.box(6, 38, 28, 3, R.tra); P.rect(33, 21, 2, 1, R.gul[1]); },
    (P) => { P.rect(8, 4, 24, 2, R.tra[2]); P.poly([[10, 6], [30, 6], [30, 40], [25, 35], [20, 41], [15, 34], [10, 39]], R.bla[3]); P.rect(10, 6, 3, 30, R.bla[2]); P.rect(27, 6, 3, 30, R.bla[4]); P.poly([[22, 11], [15, 23], [19, 23], [17, 32], [26, 19], [21, 19], [25, 11]], R.gul[1]); P.boll(8, 5, 1.6, 1.6, R.gul); P.boll(32, 5, 1.6, 1.6, R.gul); },
    (P) => { P.box(18, 4, 4, 38, R.jarn); P.poly([[4, 14], [18, 12], [18, 16], [4, 17]], R.jarn[1]); P.poly([[22, 12], [36, 9], [33, 14], [36, 19], [22, 16]], R.rod[2]); P.boll(20, 5, 3, 3, R.gul); P.box(12, 40, 16, 4, R.sten); for (const [x, y] of [[12, 25], [26, 25]]) P.rect(x, y, 3, 3, 0xfff0d0); P.rect(14, 26, 12, 1, R.jarn[3]); }],
  [(P) => { for (let i = 0; i <= 38; i++) P.px(1 + i, 6 + Math.round(Math.sin(i / 38 * Math.PI) * 7), R.tra[4]); for (const [x, y, c] of [[7, 11, R.rod], [20, 15, R.gul], [33, 11, R.turkos]]) { P.rect(x, y - 1, 1, 3, R.tra[4]); P.rect(x - 2, y + 1, 5, 1, R.gul[2]); P.boll(x, y + 7, 4.4, 5, c); P.ell(x, y + 7, 1.8, 3, 0xfff4b0); P.rect(x - 2, y + 12, 5, 1, R.gul[2]); P.rect(x, y + 13, 1, 4, c[2]); } },
    (P) => { P.box(3, 4, 34, 38, R.tra); for (const y of [7, 19, 31]) { P.rect(6, y, 28, 9, 0x3a2430); for (let x = 6, k = 0; x < 32; k++) { const bw = 2 + Math.floor(hash(k, y) * 3), bh = 6 + Math.floor(hash(k, y, 2) * 3), c = [R.rod, R.bla, R.turkos, R.gul, R.lila][Math.floor(hash(k, y, 3) * 5)]; if (x + bw > 34) break; P.rect(x, y + 9 - bh, bw, bh, c[2]); P.rect(x, y + 9 - bh, 1, bh, c[1]); P.rect(x, y + 11 - bh, bw, 1, R.gul[1]); x += bw + (hash(k, y, 4) < 0.2 ? 2 : 0); } P.rect(5, y + 9, 30, 2, R.tra[1]); } },
    (P) => { P.box(4, 6, 32, 32, R.gul); P.rect(7, 9, 26, 26, 0x2c2656); for (const [a, b, c, d] of [[11, 14, 17, 12], [17, 12, 22, 18], [22, 18, 29, 16], [22, 18, 19, 27], [19, 27, 27, 30]]) { P.linje(a, b, c, d, 0x8478c0); } for (const [x, y] of [[11, 14], [17, 12], [22, 18], [29, 16], [19, 27], [27, 30]]) { P.px(x, y, 0xffffff); P.px(x + 1, y, 0xfff0a0); P.px(x, y + 1, 0xfff0a0); } P.ell(12, 28, 3, 3, 0xfff0b8); P.ell(13, 27, 2, 2, 0x2c2656); }],
  [(P) => { P.box(3, 5, 34, 4, R.tra); for (let i = 0; i < 6; i++) { const h = 12 + i * 4; P.rect(7 + i * 5, 9, 1, 3, R.tra[4]); P.rect(5 + i * 5, 12, 4, h, R.gul[2]); P.rect(5 + i * 5, 12, 1, h, R.gul[0]); P.rect(8 + i * 5, 12, 1, h, R.gul[3]); P.rect(5 + i * 5, 12, 4, 1, R.gul[4]); } },
    (P) => { P.rect(7, 4, 26, 2, R.tra[1]); P.rect(8, 6, 24, 32, 0xfff0cc); P.rect(31, 6, 1, 32, 0xd8bc88); P.rect(8, 37, 24, 1, 0xd8bc88); for (const y of [12, 22, 32]) for (let i = 0; i < 3; i++) P.rect(10, y + i * 2 - 2, 20, 1, 0xc8a878); for (const [x, y] of [[12, 13], [17, 11], [22, 14], [27, 10], [13, 23], [19, 21], [25, 24], [15, 31], [22, 33]]) { P.rect(x, y, 2, 2, 0x5a3430); P.rect(x + 2, y - 5, 1, 7, 0x5a3430); } P.boll(26, 38, 2.4, 2.4, R.rod); },
    (P) => { P.box(6, 4, 28, 3, R.tra); for (const [x, s] of [[13, 5], [27, 5], [20, 7]]) { const y = s === 7 ? 16 : 9; P.rect(x, 7, 1, y - 6, R.tra[4]); for (let j = 0; j < s * 2; j++) { const w = Math.round(1 + s * (0.35 + 0.65 * (j / (s * 2)) ** 1.6)); for (let i = -w; i <= w; i++) P.px(x + i, y + j, R.gul[i < -w * 0.4 ? 0 : i < w * 0.2 ? 1 : i < w * 0.7 ? 2 : 3]); } P.rect(x - s - 1, y + s * 2, s * 2 + 3, 1, R.gul[3]); P.rect(x, y + s * 2 + 1, 1, 2, R.koppar[2]); } }],
];
export const sakBild = (w, i, vaken) => bild(`s${w}.${i}${vaken ? 1 : 0}`, () => { const Q = Pix(40, 48); SAKER[w][i](Q); const P = Pix(42, 50); P.lagg(Q, 1, 1); P.kontur(); const v = VAGG[w]; P.karta((c) => mix(c, v, vaken ? 0.24 : 0.3)); return klar(P, vaken); });

// ---------- avsatserna: landningsytan ligger på rad 6 i bilden, bilden börjar 5 punkter till vänster ----------
export const AV = { dx: -5, dy: -6 };
const BR = { brass: [0xfff6c0, 0xf8dc70, 0xe8b840, 0xb88030, 0x7c4c24] };
const AVS = {
  stone(P, w) {   // stenhylla med gräs och murgröna
    P.box(5, 8, w, 6, R.sten); for (let x = 9 + (w % 5); x < w; x += 13) { P.rect(5 + x, 9, 1, 4, R.sten[4]); P.rect(6 + x, 9, 1, 4, R.sten[1]); }
    P.rect(8, 14, 7, 2, R.sten[3]); P.rect(9, 16, 4, 1, R.sten[4]); P.rect(w - 5, 14, 7, 2, R.sten[3]); P.rect(w - 3, 16, 4, 1, R.sten[4]);
    P.rect(4, 6, w + 2, 3, R.gras[2]); P.rect(4, 6, w + 2, 1, R.gras[0]); for (let x = 4; x < w + 6; x++) { const h = hash(x, w); if (h < 0.4) P.rect(x, 9, 1, 1 + Math.floor(h * 6), R.gras[3]); if (h > 0.86) P.px(x, 5, R.gras[0]); }
    if (w > 34) { ranka(P, 9, 12, 9, w); ranka(P, 13, 11, 6, w + 3); if (w > 56) ranka(P, w - 2, 12, 10, w + 1); blomma(P, w - 8, 9, 0xffffff); }
  },
  cloud(P, w) {   // molnbank: plan ovansida, bulligt under
    const W = [0xffffff, 0xffffff, 0xf4f4fa, 0xc8d8ee, 0x9cb4d8], m = Math.max(3, Math.round(w / 12));
    for (let i = 0; i <= m; i++) P.boll(8 + i * (w - 6) / m, 11 + (i % 2), i % 2 ? 5 : 4.4, i % 2 ? 5 : 4, W);
    P.rect(6, 7, w - 2, 5, 0xffffff); P.rect(5, 8, w, 3, 0xffffff); P.rect(7, 6, w - 4, 1, 0xffffff); for (let y = 0; y < 6; y++) for (let x = 0; x < P.w; x++) P.del(x, y);
    for (let i = 0; i < m; i++) P.rect(10 + i * 12, 10 + (i * 2) % 3, 5, 1, 0xdce6f4);
  },
  brass(P, w) {   // mässingsbalk med nitar och fackverk
    const G = BR.brass; P.box(5, 6, w, 4, G); P.rect(5, 10, w, 4, 0x70402c); for (let x = 0; x < w; x += 8) { P.linje(5 + x, 13, Math.min(w + 4, 9 + x), 10, G[3]); P.linje(Math.min(w + 4, 9 + x), 10, Math.min(w + 4, 13 + x), 13, G[3]); }
    P.rect(5, 14, w, 2, R.koppar[2]); P.rect(5, 14, w, 1, R.koppar[0]); for (let x = 3; x < w - 2; x += 9) { P.px(5 + x, 8, G[4]); P.px(5 + x, 7, G[0]); } P.rect(5, 10, 2, 5, G[2]); P.rect(w + 3, 10, 2, 5, G[3]);
  },
  slate(P, w) {   // taksprång: två rader ljus skiffer på en bjälke
    const S = [0xeef8f8, 0xbcd8e0, 0x98bccc, 0x5c8098, 0x3c5468]; for (let r = 0; r < 2; r++) for (let x = r ? 0 : -4; x < w; x += 9) { const a = Math.max(5, 5 + x), b = Math.min(5 + w, 13 + x); if (b <= a) continue; const c = S[1 + (Math.floor(hash(x, r, w) * 2))]; P.rect(a, 7 + r * 4, b - a, 4, c); P.rect(a, 7 + r * 4, 1, 4, S[0]); P.rect(a + 1, 11 + r * 4, Math.max(0, b - a - 2), 1, S[3]); }
    P.rect(4, 6, w + 2, 2, S[0]); P.rect(4, 7, w + 2, 1, S[1]); P.rect(7, 16, w - 4, 2, R.tra[3]); P.rect(7, 16, w - 4, 1, R.tra[1]);
  },
  lantern(P, w) {   // bräda med pappersbård
    P.box(5, 6, w, 5, R.tra); for (let x = 12; x < w - 4; x += 17) { P.rect(5 + x, 7, 1, 3, R.tra[4]); P.px(7 + x, 8, R.gul[0]); } for (let x = 0; x < w; x += 6) { const b = Math.min(6, w - x), c = (x / 6) % 2 ? R.gul : R.rod; P.rect(5 + x, 11, b, 3, c[2]); P.rect(5 + x, 11, b, 1, c[1]); if (b > 2) P.rect(6 + x, 14, b - 2, 1, c[3]); }
  },
  bronze(P, w) {   // snidad bronsbalk
    const G = [0xffdc9c, 0xf0b068, 0xd08844, 0x9c5c34, 0x683828]; P.box(5, 6, w, 7, G); P.rect(6, 9, w - 2, 2, G[3]); for (let x = 3; x < w - 3; x += 8) { P.rect(5 + x, 8, 3, 4, G[1]); P.rect(6 + x, 9, 1, 2, G[0]); } P.rect(7, 13, w - 4, 2, G[4]); P.rect(9, 15, 5, 1, G[4]); P.rect(w - 4, 15, 5, 1, G[4]);
  },
};
export const avsatsBild = (kind, w) => bild(`a${kind}${w}`, () => { const P = Pix(w + 10, 26); (AVS[kind] || AVS.stone)(P, w); return P.kontur().canvas(); });
// taggarna: järnspetsar på en röd skena. Skenan ligger på avsatsens ovansida (rad 7)
export const taggBild = (w) => bild('t' + w, () => { const P = Pix(w + 2, 10), m = Math.max(2, Math.floor(w / 5)), s = w / m; for (let i = 0; i < m; i++) { const x = 1 + Math.round(i * s), b = Math.round((i + 1) * s) - Math.round(i * s), c = x + (b >> 1); P.rect(x, 6, b, 2, R.jarn[2]); P.rect(c - 1, 4, 3, 2, R.jarn[2]); P.rect(c, 1, 1, 4, R.jarn[1]); P.rect(c - 1, 4, 1, 4, R.jarn[0]); P.px(c, 1, 0xffffff); P.rect(c + 1, 5, 1, 3, R.jarn[3]); } P.rect(1, 8, w, 1, R.rod[2]); P.rect(1, 8, w, 1, R.rod[2]); return P.kontur(0x3a2030).canvas(); });
// repen till en gungande avsats: tvinnat rep med ögla
export const repBild = () => bild('rep', () => { const P = Pix(5, 34); for (let y = 3; y < 34; y++) { P.px(1 + (y % 4 < 2 ? 0 : 1), y, R.jord[0]); P.px(2 + (y % 4 < 2 ? 0 : 1) - (y % 4 < 2 ? 0 : 2), y, R.jord[3]); P.px(2, y, R.jord[1]); } P.boll(2, 2, 1.6, 1.6, R.jarn); return P.canvas(); });

// ---------- våningsgolvet 268×24: gångytan på rad 0 ----------
const GOLV = [R.sten, R.vitt, BR.brass, R.skiffer, R.tra, [0xffdc9c, 0xf0b068, 0xd08844, 0x9c5c34, 0x683828]];
export const golvBild = (w, vaken) => bild(`g${w}${vaken ? 1 : 0}`, () => {
  const W = PW + 60, P = Pix(W, 24), G = GOLV[w];
  P.rect(0, 0, W, 11, G[2]); P.rect(0, 0, W, 1, sel(G[2])); P.rect(0, 1, W, 1, G[0]); P.rect(0, 2, W, 1, G[1]);
  for (let x = 0, k = 0; x < W; x += 24, k++) { const c = G[hash(k, w) < 0.3 ? 1 : 2]; P.rect(x, 3, 23, 5, c); P.rect(x + 23, 2, 1, 7, G[4]); P.rect(x, 2, 1, 6, G[0]); if (w === 2 || w === 5) { P.rect(x + 11, 4, 2, 2, G[4]); P.px(x + 11, 4, G[0]); } else if (hash(k, 4) < 0.5) P.rect(x + 7, 5, 4, 1, G[3]); }
  P.rect(0, 8, W, 2, G[3]); P.rect(0, 10, W, 1, G[4]); P.rect(0, 11, W, 1, sel(G[3]));
  for (let x = 4; x < W; x += 12) { P.rect(x, 12, 6, 3, G[3]); P.rect(x, 12, 1, 3, G[2]); P.rect(x + 1, 15, 4, 1, G[4]); P.rect(x + 6, 12, 1, 4, sel(G[4])); }
  for (let y = 12; y < 20; y++) for (let x = 0; x < W; x++) if (P.get(x, y) < 0) P.px(x, y, 0x34202c, y < 15 ? 0.34 : 0.18);
  if (w === 0 && vaken) for (let x = 0; x < W; x++) { const h = hash(x, 77); if (h < 0.5) P.rect(x, 1, 1, 1 + Math.floor(h * 5), R.gras[h < 0.2 ? 1 : 2]); }
  return klar(P, vaken);
});
// klockbjälken: 64×16, med snedsträvor. Klockan hänger mitt under
export const bjalkeBild = (w) => bild('b' + w, () => { const P = Pix(w + 8, 18), m = (w + 8) >> 1; P.box(4, 3, w, 6, R.tra); P.rect(8, 6, w - 10, 1, R.tra[3]); for (const x of [9, w - 3]) { P.rect(x, 2, 3, 8, R.jarn[2]); P.rect(x, 2, 1, 8, R.jarn[0]); } P.linje(4, 14, 9, 9, R.tra[2]); P.linje(5, 14, 10, 9, R.tra[3]); P.linje(w + 3, 14, w - 2, 9, R.tra[2]); P.linje(w + 2, 14, w - 3, 9, R.tra[3]); P.rect(m - 2, 9, 4, 2, R.jarn[2]); P.px(m - 2, 9, R.jarn[0]); return P.kontur().canvas(); });
// kugghjulet som fara, sex vridningar per kugg, med rött nav så att det skiljer sig från väggens
export const kuggBild = (r, a) => { const st = Math.PI / 4, f = Math.floor((((a % st) + st) % st) / st * 6); return bild(`k${r}.${f}`, () => { const P = Pix(r * 2 + 9, r * 2 + 9), c = r + 4; kugg(P, c, c, r + 1, R.gul, f / 6 * st, 8); P.boll(c, c, 2.4, 2.4, R.rod); P.px(c - 1, c - 1, 0xffffff); return P.kontur().canvas(); }); };
export const vaggKugg = (r, a, w, vaken) => { const st = Math.PI / 5, f = Math.floor((((a % st) + st) % st) / st * 5); return bild(`K${r}.${f}.${w}${vaken ? 1 : 0}`, () => { const P = Pix(r * 2 + 9, r * 2 + 9), c = r + 4; kugg(P, c, c, r, R.koppar, f / 5 * st, 10); P.kontur(); P.karta((x) => mix(x, VAGG[w], 0.42)); return klar(P, vaken); }); };
export const skyltBild = (w, vaken) => bild(`y${w}${vaken ? 1 : 0}`, () => { const P = Pix(w + 2, 18); P.box(1, 5, w, 12, R.tra); P.rect(3, 7, w - 4, 8, R.tra[1]); P.rect(3, 7, w - 4, 1, R.tra[2]); P.rect(4, 1, 1, 4, R.jarn[2]); P.rect(w - 3, 1, 1, 4, R.jarn[2]); return klar(P.kontur(), vaken); });

// ---------- himlen: åtta platta band med en rutad övergång, och moln i två lager ----------
export function himmel(c, w, h, world) {
  const cs = WORLDS[world].sky, k = bild(`h${world}.${w}x${h}`, () => { const P = Pix(w, h), N = 9; for (let y = 0; y < h; y++) { const u = y / h * N, i = Math.floor(u), f = u - i, tone = (j) => { const q = j / (N - 1) * 2; return q < 1 ? mix(cs[0], cs[1], q) : mix(cs[1], cs[2], Math.min(1, q - 1)); }; const nara = (1 - f) * h / N < 3; for (let x = 0; x < w; x++) P.px(x, y, tone(nara && i < N - 1 && (x + y) % 2 ? i + 1 : i)); } return P.canvas(); });
  c.drawImage(k, 0, 0);
}
const MOLNF = [[0xffffff, 0xfff8ec, 0xffeccc, 0xfcd0a8, 0xe8ac90], [0xffffff, 0xffffff, 0xf4f8fc, 0xccdff0, 0xa4c4e4], [0xfffbe8, 0xfff0cc, 0xffdca8, 0xf0b888, 0xd09070], [0xa49cb8, 0x8c84a4, 0x74688c, 0x5c5074, 0x483c5c], [0x8a78b0, 0x6e5c94, 0x5a4a80, 0x48386a, 0x382a54], [0xfff0c8, 0xffdca4, 0xffbc84, 0xec9468, 0xc87054]];
export const molnBild = (world, i) => bild(`m${world}.${i % 3}`, () => { const M = MOLNF[world], s = i % 3, P = Pix([38, 54, 30][s], 24), B = [[[9, 14, 7], [19, 11, 9], [29, 15, 6]], [[10, 15, 7], [21, 11, 10], [34, 12, 9], [44, 16, 6]], [[8, 15, 6], [16, 12, 8], [23, 16, 5]]][s]; for (const [x, y, r] of B) P.boll(x, y, r, r * 0.8, M); P.rect(6, 18, P.w - 12, 3, M[3]); P.rect(8, 21, P.w - 16, 1, M[4]); for (let x = 0; x < P.w; x++) for (let y = 22; y < 24; y++) P.del(x, y); return P.canvas(); });

// ---------- startskärmens landskap ----------
// marken med kullar, skog och by (bara när tornets fot syns); annars ett molnhav som tornet sticker upp ur
export function landskap(c, w, h, bas, world, mark) {
  const k = bild(`l${world}.${w}x${h}.${bas}.${mark ? 1 : 0}`, () => {
    const P = Pix(w, h), L = world >= 3 && world !== 5, dag = (x) => (L ? mix(x, 0x3a3260, 0.5) : world === 5 || world === 2 ? mix(x, 0xf0a060, 0.16) : x), cs = WORLDS[world].sky;
    if (mark) {
      const kulle = (y0, amp, per, fas, col, kant) => { for (let x = 0; x < w; x++) { const y = Math.round(bas - y0 - Math.sin(x / per + fas) * amp - Math.sin(x / per * 2.3 + fas) * amp * 0.3); P.rect(x, y, 1, h - y, dag(col)); P.px(x, y, dag(kant)); P.px(x, y + 1, dag(kant)); } };
      // fjärran berg, blånande
      for (let x = 0; x < w; x++) { const y = Math.round(bas - 74 + Math.abs(((x + 30) % 92) - 46) * 0.9 + Math.abs(((x + 8) % 34) - 17) * 0.5), c0 = mix(0x8fb0c4, n(cs[1]), 0.45); P.rect(x, y, 1, h - y, dag(c0)); if (y < bas - 58) P.rect(x, y, 1, 5 + (x % 3), dag(mix(0xffffff, c0, 0.2))); }
      kulle(34, 9, 23, 1, 0x9cc078, 0xbcd68c); kulle(20, 7, 31, 3.4, 0x82b05a, 0xa6cc6c);
      // skogsbryn och en by på kullen
      for (let i = 0; i < w / 5; i++) { const x = i * 5 + Math.floor(hash(i, 1) * 4), y = bas - 14 - Math.round(Math.sin(x / 31 + 3.4) * 6) + Math.floor(hash(i, 2) * 5); if (hash(i, 3) < 0.6) { P.boll(x, y - 5, 4, 5, R.gras.map((q) => dag(mix(q, 0x4c8a5a, 0.35)))); P.rect(x, y, 1, 3, dag(R.tra[4])); } }
      for (const [x, r] of [[12, R.tak], [27, R.skiffer], [w - 30, R.tak]]) { const y = bas - 13; P.rect(x, y, 11, 9, dag(0xfff0d4)); P.rect(x + 9, y, 2, 9, dag(0xdcc4a0)); P.poly([[x - 2, y], [x + 5.5, y - 7], [x + 13, y]], dag(r[2])); P.linje(x - 1, y - 1, x + 5, y - 7, dag(r[0])); P.rect(x + 2, y + 3, 3, 3, 0xffe07a); P.rect(x + 6, y + 4, 3, 5, dag(R.tra[3])); }
      // ängen
      P.rect(0, bas, w, h - bas, dag(R.gras[2])); P.rect(0, bas, w, 1, dag(R.gras[0])); P.rect(0, bas + 1, w, 2, dag(R.gras[1]));
      for (let i = 0; i < w * (h - bas) / 90; i++) { const x = Math.floor(hash(i, 7) * w), y = bas + 5 + Math.floor(hash(i, 8) * (h - bas - 6)), t = i % 6; if (t < 3) { P.rect(x, y, 1, 2, dag(R.gras[3])); P.rect(x + 2, y - 1, 1, 3, dag(R.gras[3])); P.px(x + 1, y + 1, dag(R.gras[4])); } else if (t < 5) { P.rect(x, y, 3, 1, dag(R.gras[1])); P.px(x + 1, y - 1, dag(R.gras[0])); } else blomma(P, x, y, dag([0xffffff, 0xff9a8a, 0xffe07a][i % 3])); }
      for (let y = bas + 2; y < h; y++) { const m = w / 2 + Math.sin((y - bas) / 16) * 7, b = 9 + (y - bas) * 0.16; for (let x = Math.round(m - b); x < m + b; x++) P.px(x, y, dag(x < m - b + 1.5 ? R.jord[2] : hash(x, y, 3) < 0.09 ? R.jord[2] : hash(x, y, 4) < 0.08 ? 0xf0cc90 : R.jord[0])); }
    } else {
      const M = MOLNF[world]; for (const [dy, r, o, t] of [[-26, 12, 0, 0.6], [-10, 17, 17, 0.3], [14, 24, 8, 0], [58, 30, 30, 0]]) { const m = M.map((q) => mix(q, cs[2], t)); for (let x = -o, k = 0; x < w + 30; k++) { const q = Math.round(r * (0.6 + hash(k, r) * 0.6)); P.ell(x, bas + dy + r - q, q, Math.round(q * 0.75), m[2]); P.ell(x - 2, bas + dy + r - q - 2, q - 3, Math.round(q * 0.75) - 3, m[1]); P.ell(x - 4, bas + dy + r - q - 4, Math.max(2, q - 8), Math.max(1, Math.round(q * 0.75) - 7), m[0]); x += Math.round(q * 1.25); } P.rect(0, bas + dy + r - 2, w, h, m[2]); for (let x = -o + 9, k = 0; x < w; x += 34, k++) P.rect(x, bas + dy + r + 1 + (k % 3) * 3, 14 + (k % 2) * 8, 1, m[3]); }
    }
    return P.canvas();
  });
  c.drawImage(k, 0, 0);
}
// en våning av tornet på startskärmen: 112×34, i samma material som i klättringen. Klockans valv i mitten
export const HB = 112;
export const hemVaning = (w, vaken, lyser) => bild(`H${w}${vaken ? 1 : 0}${lyser ? 1 : 0}`, () => {
  const P = Pix(HB + 10, 34), V = vagg(w), G = GOLV[w], x0 = 5;
  for (let y = 0; y < 30; y++) for (let x = 0; x < HB; x++) P.px(x0 + x, y, V.get(x < 56 ? x : PW - HB + x, y + 1));
  // fönster
  for (const fx of [x0 + 18, x0 + 76]) { const ra = ramp([0xc4b8a4, 0xffffff, 0xd8a060, 0x9cb8c4, 0xa06c48, 0xe0a864][w]); P.box(fx - 2, 4, 22, 22, ra); const g = lyser ? [0xfff4b0, 0xffd868, 0xf0a848] : vaken ? [0xffeca0, 0xf4c858, 0xdc9440] : [0x6a6470, 0x4a4450, 0x3a343e]; P.rect(fx, 6, 18, 18, g[1]); P.rect(fx, 6, 18, 1, ra[4]); P.rect(fx, 6, 1, 18, ra[4]); P.poly([[fx + 1, 7], [fx + 9, 7], [fx + 1, 17]], g[0]); P.rect(fx + 1, 20, 17, 4, g[2]); P.rect(fx + 8, 6, 2, 18, R.tra[2]); P.rect(fx, 14, 18, 2, R.tra[2]); P.rect(fx + 8, 6, 1, 18, R.tra[1]); P.rect(fx, 14, 18, 1, R.tra[1]); P.rect(fx - 3, 26, 24, 2, ra[1]); P.rect(fx - 3, 28, 24, 1, ra[4]); if (vaken && w < 2) for (let i = 0; i < 18; i++) { P.rect(fx + i, 24 - (i * 7) % 3, 1, 3, R.gras[1 + i % 3]); if (i % 4 === 1) P.px(fx + i, 22, [0xff8a7a, 0xffffff, 0xffe07a][i % 3]); } }
  // klockvalvet
  const m = x0 + 56; P.rect(m - 13, 8, 26, 22, G[3]); P.rect(m - 10, 4, 20, 4, G[1]); P.rect(m - 12, 6, 24, 2, G[1]); P.rect(m - 13, 8, 2, 22, G[1]); P.rect(m - 10, 9, 20, 21, 0x4a3038); P.rect(m - 8, 7, 16, 2, 0x4a3038); P.rect(m - 10, 9, 20, 2, 0x38242e);
  // golvlisten
  P.rect(0, 29, HB + 10, 5, G[2]); P.rect(0, 29, HB + 10, 1, G[0]); P.rect(0, 32, HB + 10, 1, G[3]); P.rect(0, 33, HB + 10, 1, sel(G[3])); P.rect(0, 29, 1, 5, sel(G[2])); P.rect(HB + 9, 29, 1, 5, sel(G[3])); for (let x = 6; x < HB + 8; x += 14) P.rect(x, 30, 1, 2, G[4]);
  for (let y = 0; y < 29; y++) { P.px(x0 - 1, y, sel(VAGG[w])); P.px(x0 + HB, y, sel(VAGG[w])); }
  for (let x = x0; x < x0 + HB; x++) { P.px(x, 0, 0x34202c, 0.34); P.px(x, 1, 0x34202c, 0.18); }
  return klar(P, vaken);
});
// taket med flagga: 140×46, tegel i rader
export const takBild = (w, vaken) => bild(`T${w}${vaken ? 1 : 0}`, () => { const P = Pix(144, 50), m = 72, r = [R.tak, R.turkos, R.tak, R.skiffer, R.lila, R.gul][w]; P.poly([[m, 8], [m + 64, 46], [m - 64, 46]], (x, y) => { const rad = Math.floor(y / 5), k = Math.floor((x + (rad % 2) * 4) / 8), t = hash(k, rad); if (y % 5 === 4) return r[4]; if ((x + (rad % 2) * 4) % 8 === 0) return r[3]; const l = x < m - 14 ? 1 : x < m + 16 ? 2 : 3; return r[Math.max(0, l - (y % 5 === 0 ? 1 : 0) - (t < 0.14 ? 1 : 0))]; }); P.rect(m - 66, 45, 132, 3, R.tra[2]); P.rect(m - 66, 45, 132, 1, R.tra[0]); P.boll(m, 7, 2.6, 2.6, R.gul); P.boll(m, 31, 8, 8, R.gul); P.ell(m, 31, 5.6, 5.6, 0xfff4dc); P.linje(m, 31, m, 27, 0x4a3430); P.linje(m, 31, m + 3, 32, 0x4a3430); return klar(P.kontur(), vaken); });
