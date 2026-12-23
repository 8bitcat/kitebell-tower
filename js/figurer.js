// Figurerna och föremålen i spelet, ritade i kod (omritningen dec 2026). Varje post: { w, h, n: antal ramar,
// dx, dy: var bilden läggs jämfört med den gamla sprites övre vänstra hörn (så att klättringen träffar likadant),
// rita(P, ram, swap) }. Konturen läggs på sist av gfx.js om inte utan: 1.
import { Pix, R, ramp, mix, sel, n } from './pix.js';

const C = { u: R.gul[0], y: R.gul[1], Y: R.gul[2], z: R.gul[3], q: R.rod[1], r: R.rod[2], R: R.rod[3], m: R.rod[4], w: 0xfff8ec, n: 0xf0e4cc, N: 0xd8c8ac,
  b: 0x33222c, j: R.vatten?.[1] ?? 0x8fd8f0, J: 0x4a9ccc, p: R.hud[1], P: R.hud[3], o: R.hud[0], k: 0xf49a86, h: R.har[1], H: R.har[3], g: R.har[0],
  d: R.tra[1], D: R.tra[2], e: R.tra[3], E: R.tra[4], B: R.bla[3], V: R.bla[4], v: R.bla[2], s: R.jarn[1], S: R.jarn[2], t: R.turkos[1], T: R.turkos[2], U: R.turkos[3] };

// ---------- Wren: flygarmössa med glasögon, brunrött hår, turkos halsduk som fladdrar, röd rock ----------
const HUVUD = ['...uuyyy.....', '..uuyyyyYY...', '.uuyyyyyyYz..', '.uyyyyyyyYz..', '.eDwjDDwjDz..', '.EejJeejJeE..', '.gHhhppppph..', '.hHpwbpwbpp..', '..Hpbbpbbpp..', '..Hkpppppkp..', '...PpppppP...'];
const BLUND = HUVUD.map((r, i) => (i === 7 ? '.hHpppppppp..' : i === 8 ? '..HpEEpEEpp..' : r));
const GLAD = HUVUD.map((r, i) => (i === 9 ? '..HkpRRRpkp..' : i === 10 ? '...PpqqppP...' : r));
const YR = HUVUD.map((r, i) => (i === 7 ? '.hHppbppbpb..' : i === 8 ? '..HpbpbpbP...' : i === 9 ? '..HpkpRRpkp..' : r));
const KROPP = ['..tttTTU..', '.rqrrrrR..', '.rrrwnrR..', '.rrrwnrR..', '.RrrrrrR..', '.EEEyyEE..'];
const BEN = [
  ['..vB..BV..', '.vB....BV.', '.De....eDd'],     // steg: benen isär
  ['..vBBBV...', '..vB.BV...', '..De.eD...'],     // passerar
  ['..BV..vB..', '.BV....vB.', '.eE....Ded'],
  ['..vBBBV...', '..BV.vB...', '..eE.Ded..'],
];
const HOPP = ['..vBBBV...', '.vB..BV...', '.De.eD....'], GLID = ['..vB.vB...', '..vB.vB...', '..De.De...'], STA = ['..vB.BV...', '..vB.BV...', '..Dd.Dd...'];
function wren(P, f) {
  // 0–3 springer, 4 hoppar, 5 glider, 6 yr (träffad), 7 jublar, 8 står, 9 blundar
  const run = f < 4, upp = f === 4 || f === 5 || f === 7, guppa = run && (f === 1 || f === 3) ? 1 : 0, x = 4, y = 1 + guppa;
  // halsduken bakom
  const hy = y + 11, fl = run ? f : f === 5 ? 1 : f === 4 ? 3 : 0;
  if (f === 8 || f === 9) { P.rect(x, hy + 1, 2, 5, C.T); P.px(x, hy + 1, C.t); P.px(x, hy + 5, C.U); }
  else if (f === 4) { P.rect(x - 1, hy + 1, 3, 2, C.T); P.rect(x - 2, hy + 3, 2, 3, C.T); P.rect(x - 2, hy + 6, 1, 2, C.U); P.px(x - 1, hy + 1, C.t); }
  else { P.rect(x - 1, hy, 3, 2, C.T); P.rect(x - 4, hy + (fl % 2 ? -1 : 1), 3, 2, C.T); P.rect(x - 4, hy + (fl % 2 ? -1 : 1), 3, 1, C.t); P.px(x - 4, hy + (fl % 2 ? 0 : 2), C.U); }
  // benen
  P.rader(x + 1, 18, run ? BEN[f] : f === 4 ? HOPP : f === 5 || f === 6 ? GLID : STA, C);
  // bakre armen
  if (!upp && f !== 6) { const s = run ? [2, 0, -2, 0][f] : 0; P.rect(x + 8 + (s > 0 ? 1 : 0), y + 13, 2, 3, C.R); P.px(x + 8 + (s > 0 ? 2 : 0), y + 16, C.P); }
  P.rader(x + 1, y + 11, KROPP, C);
  P.rader(x, y, f === 9 ? BLUND : f === 7 || f === 5 ? GLAD : f === 6 ? YR : HUVUD, C);
  if (upp) {   // båda armarna rakt upp i drakens linor
    for (const [ax, c1, c2] of [[x - 1, C.q, C.r], [x + 13, C.r, C.R]]) { P.rect(ax, y + 4, 1, 9, c1); P.rect(ax + 1, y + 4, 1, 9, c2); P.rect(ax, y + 1, 2, 3, C.p); P.px(ax, y + 1, C.o); P.px(ax + 1, y + 3, C.P); }
    P.rect(x + 1, y + 12, 2, 2, C.r); P.rect(x + 10, y + 12, 3, 2, C.R);
  } else if (f === 6) { P.rect(x - 2, y + 12, 4, 2, C.r); P.rect(x - 3, y + 11, 2, 2, C.p); P.rect(x + 9, y + 12, 4, 2, C.R); P.rect(x + 12, y + 11, 2, 2, C.p); }
  else { const s = run ? [-1, 0, 2, 0][f] : 0; P.rect(x + 2 + s, y + 13, 2, 3, C.q); P.rect(x + 3 + s, y + 13, 1, 3, C.r); P.rect(x + 2 + s, y + 16, 2, 1, C.p); }
}
// ---------- draken ----------
function kite(P, f, s) {
  const A = ramp(s?.X || '#e8604c'), B = ramp(s?.O || '#fff4dc'), cx = 9, cy = 8;
  for (let y = 0; y < 18; y++) { const hw = y <= 7 ? y + 0.6 : (18 - y) * 0.76; for (let x = 0; x < 19; x++) { const dx = x - cx; if (Math.abs(dx) > hw) continue; const v = dx < 0, o = y + 1 < cy; const ra = v === o ? A : B; const t = o ? (v ? 1 : 2) : (v ? 2 : 3); P.px(x, y + 1, ra[t]); } }
  // ljus kant uppe till vänster, sömmar och spröt
  for (let i = 0; i < 8; i++) P.px(cx - 7 + i, 8 - i, (i + 1 ? A : B)[0]);
  P.linje(cx, 2, cx, 17, R.tra[3]); P.linje(2, cy, 16, cy, R.tra[3]); P.linje(cx, 2, cx, 5, R.tra[1]);
  P.px(cx + 2, cy + 3, B[0]); P.px(cx - 3, cy - 2, A[0]); P.rect(cx - 4, cy + 2, 2, 2, A[2]); P.px(cx - 4, cy + 2, A[0]);
  P.rect(cx - 1, cy - 1, 2, 2, R.gul[2]); P.px(cx - 1, cy - 1, R.gul[0]);
}
function kitepack(P, f, s) {
  const A = ramp(s?.X || '#e8604c'), B = ramp(s?.O || '#fff4dc');
  for (let y = 0; y < 13; y++) { const hw = y < 5 ? y * 0.8 + 0.3 : (13 - y) * 0.46; for (let x = 0; x < 9; x++) { const u = x - 4; if (Math.abs(u) > hw) continue; const v = u < 0, o = y < 5; P.px(x, y + 1, (v === o ? A : B)[(o ? 1 : 2) + (v ? 0 : 1)]); } }
  P.linje(4, 1, 4, 12, R.tra[3]); P.rect(1, 6, 7, 1, R.tra[3]);
}
// ---------- faror ----------
function crow(P, f) {
  const K = R.kraka, up = f === 0, mid = f === 1 || f === 3;
  // stjärten och bortre vingen
  P.poly([[1, 9], [5, 8], [5, 12], [0, 12]], K[3]); P.px(1, 9, K[2]);
  if (up) P.poly([[10, 1], [13, 0], [12, 8], [8, 8]], K[3]);
  P.boll(9, 10, 5, 3.4, K); P.boll(14, 8, 3, 3, K);
  // hjälmen i rött, ögat och näbben
  P.rect(12, 4, 5, 2, R.rod[2]); P.rect(13, 3, 3, 1, R.rod[1]); P.rect(11, 6, 7, 1, R.rod[3]); P.px(13, 4, R.rod[0]);
  P.rect(15, 7, 2, 2, 0xfff8ec); P.px(16, 8, 0x33222c); P.px(14, 7, K[4]);
  P.rect(17, 8, 3, 1, R.gul[1]); P.rect(17, 9, 2, 1, R.gul[3]);
  // hitre vingen
  if (up) { P.poly([[5, 0], [9, 2], [11, 9], [6, 10]], K[2]); P.linje(5, 0, 7, 8, K[1]); P.px(5, 1, K[0]); }
  else if (mid) { P.poly([[2, 6], [9, 7], [11, 11], [5, 11]], K[2]); P.linje(2, 6, 8, 7, K[0]); P.linje(3, 8, 8, 10, K[3]); }
  else { P.poly([[5, 9], [11, 9], [9, 15], [5, 16]], K[2]); P.linje(5, 9, 10, 9, K[0]); P.linje(7, 11, 6, 15, K[3]); }
  P.px(8, 13, R.gul[2]); P.px(11, 13, R.gul[2]);
}
function bat(P, f) {
  const V = R.lila, uy = f === 0 ? -3 : f === 1 || f === 3 ? 0 : 3;
  for (const s of [-1, 1]) { const x = (d) => 9 + s * d; for (let d = 2; d <= 9; d++) { const top = 7 + Math.round(uy * d / 9 * 1.3) - (d < 6 ? 1 : 0), h = d > 7 ? 2 : d % 3 === 0 ? 5 : 4; P.rect(x(d), top, 1, h, V[s < 0 ? 2 : 3]); P.px(x(d), top, V[s < 0 ? 0 : 1]); if (d % 3 === 0) P.rect(x(d), top + 1, 1, h - 1, V[4]); } }
  P.boll(9, 8, 2.6, 3.4, V); P.px(7, 3, V[1]); P.px(11, 3, V[2]); P.rect(7, 4, 1, 1, V[1]); P.rect(11, 4, 1, 1, V[2]);
  P.px(8, 7, R.gul[0]); P.px(10, 7, R.gul[0]); P.px(8, 10, 0xfff8ec); P.px(10, 10, 0xfff8ec);
}
// ---------- fjädern ----------
const fjader = (P, f) => { const A = f ? [R.gul[0], R.gul[1], R.gul[2], R.gul[3]] : [0xffffff, 0xfff4e0, 0xe4d8cc, 0xb8a8a8];
  const rows = ['.....ab', '...aabb', '..aabcb', '..abcb.', '.abcbb.', '.acbb..', '.cbb...', 'd......', 'd......']; P.rader(1, 1, rows, { a: A[0], b: A[1], c: A[3], d: A[3] }); P.px(3, 5, A[2]); P.px(5, 3, A[2]); };
// ---------- klockorna: metallen kan sova (grå) eller vara vaken (mässing) ----------
function klocka(P, f, s, z) {
  const sov = s && n(s.Y) === 0x8a8278, M = sov ? [0xd0c6b4, 0xb0a898, 0x8f877c, 0x6e6660, 0x514a48] : R.gul, W = P.w, H = P.h, cx = (W - 1) / 2, sk = f === 1 ? -1 : f === 2 ? 1 : 0;
  const top = z === 2 ? 5 : 4, bot = H - (z === 2 ? 7 : 5), hw = z === 2 ? [4, 6, 7, 7, 8, 8, 8, 9, 9, 9, 9, 10, 10, 10, 11, 11, 12, 13] : [2, 4, 4, 5, 5, 5, 5, 6, 7];
  const off = (y) => Math.round(sk * (y - top) / (bot - top) * (z === 2 ? 4 : 2.4));
  // kläppen
  P.boll(cx + off(H) * 1.3, bot + (z === 2 ? 4 : 2), z === 2 ? 2 : 1, z === 2 ? 2 : 1, sov ? M : R.koppar);
  for (let y = 0; y <= bot - top; y++) { const w = hw[Math.min(hw.length - 1, Math.round(y / (bot - top) * (hw.length - 1)))], o = off(top + y); for (let x = -w; x <= w; x++) { const u = x / w; P.px(cx + x + o, top + y, M[u < -0.72 ? 2 : u < -0.38 ? 0 : u < 0.1 ? 1 : u < 0.62 ? 2 : 3]); } }
  // band och läpp
  const lw = hw[hw.length - 1], o2 = off(bot); P.rect(cx - lw + o2, bot, lw * 2 + 1, z === 2 ? 2 : 1, M[3]); P.rect(cx - lw + o2, bot - 1, lw * 2 + 1, 1, M[1]); P.px(cx - lw + 2 + o2, bot - 1, M[0]);
  const by = top + Math.round((bot - top) * 0.62), bw = hw[Math.round(0.62 * (hw.length - 1))]; for (let x = -bw; x <= bw; x++) P.px(cx + x + off(by), by, M[x < -bw * 0.3 ? 1 : 4]);
  if (z === 2) { for (let x = -5; x <= 5; x += 5) P.rect(cx + x - 1 + off(by), by - 5, 2, 3, M[3]); P.rect(cx - 5 + off(top + 4), top + 3, 2, 6, sov ? M[0] : 0xfffbe0); }
  // ögla
  P.rect(cx - 1, top - 3, 3, 1, M[1]); P.px(cx - 1, top - 2, M[1]); P.px(cx + 1, top - 2, M[3]); P.rect(cx - 2, top - 1, 5, 1, M[2]);
}
// ---------- invånarna 18×18 (står på rad 17) ----------
const ogon = (P, x, y, d, blink, c = 0x33222c) => { for (const ex of [x, x + d]) { if (blink) P.rect(ex, y + 1, 2, 1, c); else { P.rect(ex, y, 2, 2, c); P.px(ex, y, 0xfff8ec); } } };
function pim(P, f) {   // klockmusen med röd luva och liten klocka om halsen
  const G = [0xf0e4d8, 0xd8c8bc, 0xb8a8a0, 0x948480, 0x706064];
  P.linje(14, 16, 17, 13, 0xe89a8c); P.linje(17, 13, 16, 10 + f, 0xe89a8c);
  P.boll(8, 13, 5, 4, G); P.ell(8, 14, 3, 2.4, 0xfff4e4);
  P.boll(3, 4, 3, 3, G); P.ell(3, 4, 1.4, 1.4, 0xf4a498); P.boll(13, 4, 3, 3, G); P.ell(13, 4, 1.4, 1.4, 0xf4a498);
  P.boll(8, 7, 5.4, 4.4, G); P.poly([[4, 4], [6, 0], [10, 0], [13, 4]], R.rod[2]); P.rect(4, 4, 9, 1, R.rod[3]); P.px(6, 1, R.rod[0]); P.px(6, 2, R.rod[1]); P.rect(9, 0, 2, 1, 0xfff4e4);
  ogon(P, 5, 6, 5, f); P.rect(8, 8, 1, 1, 0xe0685c); P.px(4, 9, 0xf4b4a4); P.px(12, 9, 0xf4b4a4);
  P.rect(6, 11, 5, 1, R.rod[3]); P.rect(7, 12, 3, 2, R.gul[1]); P.px(7, 12, R.gul[0]); P.px(8, 14, R.gul[3]);
  P.rect(4, 17, 3, 1, 0xe89a8c); P.rect(10, 17, 3, 1, 0xe89a8c);
}
function nimbus(P, f) {   // molnfåret
  const M = [0x7a6470, 0x5e4a58, 0x483844, 0x362a36, 0x2a2030], W = [0xffffff, 0xfff8ec, 0xf0e8e0, 0xd0cce0, 0xaaa8c8];
  P.rect(5, 14, 2, 4, M[2]); P.rect(11, 14, 2, 4, M[3]);
  for (const [x, y, r] of [[4, 10, 3.6], [13, 10, 3.6], [9, 12, 4.4], [5, 6, 3.2], [12, 6, 3.2], [9, 4, 3.6]]) P.boll(x, y, r, r - 0.4, W);
  P.boll(9, 9, 3.6, 3.6, M); P.rect(4, 8, 2, 2, M[2]); P.rect(13, 8, 2, 2, M[3]); P.rect(8, 5, 3, 1, W[1]);
  ogon(P, 7, 8, 3, f, 0xfff8ec); if (!f) { P.px(8, 9, 0x2a2030); P.px(11, 9, 0x2a2030); } P.px(9, 11, 0xf4a498);
}
function kuggis(P, f) {   // urverksbaggen: mässingsskal med kugghjul och nyckel i ryggen
  const G = R.gul; P.linje(6, 3, 4, f ? 1 : 0, G[4]); P.linje(12, 3, 14, f ? 0 : 1, G[4]); P.px(4, f ? 1 : 0, R.rod[1]); P.px(14, f ? 0 : 1, R.rod[1]);
  for (const [x, y] of [[1, 9], [1, 13], [16, 9], [16, 13]]) P.rect(x, y + (f && y > 10 ? 1 : 0), 2, 1, G[4]);
  P.boll(9, 11, 6.4, 6, G); P.boll(9, 5, 4.4, 3, R.koppar); P.linje(9, 8, 9, 16, G[4]);
  P.boll(9, 12, 2.4, 2.4, R.koppar); for (const [x, y] of [[9, 9], [9, 15], [6, 12], [12, 12]]) P.px(x, y, R.koppar[1]); P.px(9, 12, 0x33222c);
  ogon(P, 6, 4, 4, f); P.px(5, 8, G[0]); P.rect(4, 9, 1, 2, G[0]); P.rect(5, 17, 2, 1, G[4]); P.rect(12, 17, 2, 1, G[4]);
}
function tova(P, f) {   // stormugglan
  const S = R.skiffer; P.poly([[2, 0], [6, 4], [2, 6]], S[2]); P.poly([[16, 0], [12, 4], [16, 6]], S[3]); P.px(2, 1, S[0]);
  P.boll(9, 10, 7, 7, S); P.ell(9, 13, 4, 3.4, 0xe8e4dc); for (const [x, y] of [[7, 12], [10, 12], [8, 14], [11, 14]]) P.px(x, y, S[2]);
  P.poly([[2, 8], [5, 9], [5, 15], [2, 13]], S[3]); P.poly([[16, 8], [13, 9], [13, 15], [16, 13]], S[4]);
  for (const x of [6, 12]) { P.ell(x, 7, 2.6, 2.6, 0xf6eedc); if (f) P.rect(x - 1, 7, 3, 1, 0x33222c); else { P.ell(x, 7, 1.4, 1.4, R.gul[1]); P.rect(x, 7, 1, 1, 0x33222c); P.px(x, 6, 0x33222c); } }
  P.rect(8, 9, 2, 1, R.orange[1]); P.px(9, 10, R.orange[3]); P.rect(6, 17, 2, 1, R.orange[2]); P.rect(10, 17, 2, 1, R.orange[2]);
}
function lumi(P, f) {   // lyktmalen med en liten lykta
  const W = [0xfff8ec, 0xf8e4d8, 0xe8c4d0, 0xc898b8, 0x986c94], H = R.har;
  P.linje(7, 4, 4, 0, H[3]); P.linje(10, 4, 13, 0, H[3]); P.px(4, 0, R.gul[1]); P.px(13, 0, R.gul[1]);
  const d = f ? 1 : 0; P.boll(3 + d, 6, 3 - d, 3.4, W); P.boll(14 - d, 6, 3 - d, 3.4, W); P.boll(4 + d, 13, 2.2 - d, 2.2, W); P.boll(13 - d, 13, 2.2 - d, 2.2, W); for (const x of [3 + d, 14 - d]) { P.rect(x, 6, 1, 2, R.lila[3]); P.px(x, 6, R.gul[1]); }
  P.boll(8.5, 11, 2.6, 5.4, H); P.boll(8.5, 6, 3, 2.8, H); P.rect(6, 9, 6, 1, 0xfff4e0); ogon(P, 6, 5, 3, f); for (const y of [12, 14]) P.rect(7, y, 4, 1, H[0]);
  P.rect(15, 11, 1, 2, H[3]); P.boll(15, 15, 1.6, 2, R.orange); P.px(15, 15, R.gul[0]);
}
function tilda(P, f) {   // klocksvalan med klockhammaren
  const B = R.bla; P.poly([[5, 11], [0, 17], [3, 17], [8, 14]], B[4]); P.boll(8, 11, 4.6, 5, B); P.ell(10, 12, 2.8, 3.6, 0xfff4e0); P.boll(9, 5, 4, 3.8, B);
  P.rect(9, 6, 4, 2, 0xfff4e0); P.rect(9, 8, 4, 1, R.rod[2]); P.poly([[3, 9], [7, 9], [6, 15], [2, 14]], B[3]); P.linje(3, 9, 6, 9, B[1]);
  P.rect(10, 4, 2, 2, 0x33222c); if (f) { P.rect(10, 4, 2, 1, B[2]); } else P.px(10, 4, 0xfff8ec); P.rect(13, 5, 2, 1, R.gul[1]); P.px(13, 6, R.gul[3]);
  P.rect(8, 17, 2, 1, R.orange[2]); P.rect(11, 17, 2, 1, R.orange[2]);
  const hy = f ? 9 : 11; P.linje(12, 13, 16, hy + 2, R.tra[2]); P.box(14, hy, 4, 3, R.gul);
}
// ---------- följeslagarna 13×11 ----------
function sparv(P, f) { const S = R.har, dn = f ? 1 : 0; P.poly([[0, 5], [4, 5], [4, 8], [0, 7]], S[3]); P.boll(6, 6, 3.6, 2.8, S); P.ell(7, 8, 2.4, 1.2, 0xfff0dc); P.boll(9, 4, 2.2, 2.2, S); P.px(10, 4, 0x33222c); P.rect(9, 5, 2, 1, 0xfff0dc); P.rect(12, 4, 1, 1, R.gul[1]); if (dn) P.poly([[3, 5], [8, 5], [5, 10]], S[2]); else P.poly([[2, 0], [6, 1], [8, 6], [4, 6]], S[2]); P.linje(dn ? 3 : 2, dn ? 5 : 0, 7, 5, S[0]); }
function mal(P, f) { const W = [0xfff8ec, 0xf8e4d8, 0xe8c4d0, 0xc898b8, 0x986c94], d = f ? 1 : 0; P.px(4, 0, R.gul[1]); P.px(8, 0, R.gul[1]); P.px(5, 1, R.har[3]); P.px(7, 1, R.har[3]); P.boll(2 + d, 3, 2 - d, 2.4, W); P.boll(10 - d, 3, 2 - d, 2.4, W); P.boll(3 + d, 8, 1.2, 1.4, W); P.boll(9 - d, 8, 1.2, 1.4, W); P.px(2 + d, 3, R.gul[1]); P.px(10 - d, 3, R.gul[1]); P.rect(5, 2, 3, 7, R.har[2]); P.rect(5, 2, 1, 7, R.har[1]); P.px(5, 4, 0x33222c); P.px(7, 4, 0x33222c); P.rect(5, 6, 3, 1, 0xfff0dc); }
function uggla(P, f) { const S = R.skiffer; P.px(2, 0, S[1]); P.px(10, 0, S[2]); P.rect(2, 1, 2, 1, S[1]); P.rect(9, 1, 2, 1, S[2]); P.boll(6, 5, 4.6, 4.4, S); P.ell(6, 8, 2.4, 1.6, 0xe8e4dc); for (const x of [4, 8]) { P.ell(x, 4, 1.4, 1.4, 0xf6eedc); P.px(x, 4, 0x33222c); } P.px(6, 6, R.orange[1]); if (f) { P.rect(0, 3, 2, 3, S[2]); P.rect(11, 3, 2, 3, S[3]); } else { P.rect(0, 6, 2, 3, S[2]); P.rect(11, 6, 2, 3, S[3]); } }
// ---------- lyktan ----------
function lykta(P, f, s) { const L = s?.L ? ramp(s.L) : R.rod; P.rect(5, 0, 1, 2, R.tra[3]); P.rect(3, 2, 5, 1, R.gul[2]); P.boll(5, 7, 4.4, 4.4, L); P.ell(5, 7, 2.2, 3, R.orange[1]); P.ell(5, 7, 1.2, 2, R.gul[0]); P.linje(2, 4, 2, 10, L[1]); P.linje(8, 4, 8, 10, L[4]); P.rect(3, 12, 5, 1, R.gul[2]); P.rect(5, 13, 1, 2, R.rod[2]); P.px(5, 15, R.gul[1]); }
// ---------- samlingarnas saker 11×11 ----------
const saker = {
  ivy(P) { const G = R.gras; P.poly([[5, 2], [8, 0], [10, 3], [9, 6], [5, 10], [1, 6], [0, 3], [2, 0]], G[2]); P.ell(3, 3, 1.6, 1.6, G[0]); P.rect(7, 4, 2, 2, G[3]); P.linje(5, 2, 5, 10, G[4]); P.px(3, 5, G[4]); P.px(4, 6, G[4]); P.px(7, 5, G[4]); P.px(6, 6, G[4]); },
  cloud(P) { const W = [0xffffff, 0xffffff, 0xf4f0f4, 0xc8d8ec, 0x9cb8dc]; P.boll(3, 6, 2.6, 2.4, W); P.boll(8, 6, 2.4, 2.4, W); P.boll(5, 4, 3.2, 3, W); P.rect(2, 8, 7, 1, W[3]); },
  clock(P) { for (const [x, y] of [[5, 0], [5, 10], [0, 5], [10, 5], [1, 1], [9, 1], [1, 9], [9, 9]]) P.rect(x - (x > 8 ? 1 : 0), y - (y > 8 ? 1 : 0), x === 5 ? 1 : 2, y === 5 ? 1 : 2, R.gul[2]); P.boll(5, 5, 3.6, 3.6, R.gul); P.ell(5, 5, 1.2, 1.2, 0x5a3420); },
  storm(P) { const S = R.skiffer; P.poly([[4, 0], [8, 1], [10, 6], [6, 10], [1, 8], [0, 4]], S[2]); P.poly([[4, 0], [8, 1], [5, 5], [0, 4]], S[1]); P.linje(4, 0, 0, 4, S[0]); P.poly([[5, 5], [10, 6], [6, 10]], S[3]); P.px(3, 2, 0xe8f4f4); },
  frost(P) { const F = [0xffffff, 0xe0f0ff, 0xb0d4f8, 0x78acdc, 0x5080b8]; P.rect(4, 0, 3, 1, F[2]); P.rect(3, 1, 5, 2, F[1]); P.rect(2, 3, 7, 3, F[2]); P.rect(1, 6, 9, 2, F[2]); P.rect(3, 2, 1, 5, F[0]); P.rect(7, 2, 2, 6, F[3]); P.rect(0, 8, 11, 1, F[1]); P.rect(5, 9, 1, 2, F[4]); P.px(5, 4, F[0]); P.px(4, 5, F[0]); P.px(6, 5, F[0]); P.px(5, 6, F[0]); },
};
const LV = (a, b) => ({ w: 20, h: 20, n: 2, dx: -4, dy: -7, rita: (P, f) => { const Q = Pix(18, 18); a(Q, f); P.lagg(Q, 1, 1); } });
const PET = (r) => ({ w: 15, h: 13, n: 2, dx: -3, dy: -2, rita: (P, f) => { const Q = Pix(13, 11); r(Q, f); P.lagg(Q, 1, 1); } });
const SAK = (r) => ({ w: 13, h: 13, n: 1, dx: -2, dy: -2, rita: (P) => { const Q = Pix(11, 11); r(Q); P.lagg(Q, 1, 1); } });
export const FIG = {
  wren: { w: 21, h: 22, n: 10, dx: -3, dy: -5, rita: wren },
  kite: { w: 19, h: 20, n: 1, dx: -3, dy: -6, rita: kite }, kitepack: { w: 9, h: 15, n: 1, dx: -1, dy: -4, rita: kitepack },
  crow: { w: 21, h: 18, n: 4, dx: -4, dy: -5, rita: crow }, bat: { w: 20, h: 16, n: 4, dx: -4, dy: -4, rita: bat },
  feather: { w: 9, h: 11, n: 2, dx: -1, dy: -1, rita: fjader },
  bell: { w: 21, h: 19, n: 3, dx: -3, dy: -1, rita: (P, f, s) => klocka(P, f, s, 1) }, bigbell: { w: 37, h: 33, n: 3, dx: -6, dy: -3, rita: (P, f, s) => klocka(P, f, s, 2) },
  pim: LV(pim), nimbus: LV(nimbus), kuggis: LV(kuggis), tova: LV(tova), lumi: LV(lumi), tilda: LV(tilda),
  sparv: PET(sparv), mal: PET(mal), uggla: PET(uggla),
  lykta: { w: 13, h: 18, n: 1, dx: -2, dy: -3, rita: (P, f, s) => { const Q = Pix(11, 16); lykta(Q, f, s); P.lagg(Q, 1, 1); } },
  s_ivy: SAK(saker.ivy), s_cloud: SAK(saker.cloud), s_clock: SAK(saker.clock), s_storm: SAK(saker.storm), s_frost: SAK(saker.frost),
};
