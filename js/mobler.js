// Möblerna och pyntet i invånarnas rum (1.4), ritade i samma pixelbuffert som allt annat: en bildpunkt = en spelpunkt,
// ramper med platta toner, ljus uppifrån vänster och sel-out-kontur. Tyget har världens färg.
import { Pix, R } from './pix.js';
import { MOBLER } from './balans.js';

const TYG = [R.gras, R.bla, R.rod, R.lila, R.orange, R.turkos], TRA = R.tra, G = R.gul;
export const MW = 26, MH = 28;       // bilden med kontur; möbeln står på rad 26
const RITA = {
  matta(P, T) { P.rect(1, 23, 22, 2, T[2]); P.rect(1, 23, 22, 1, T[1]); for (let x = 3; x < 22; x += 4) P.rect(x, 24, 2, 1, T[0]); P.rect(0, 23, 1, 2, 0xfff4e0); P.rect(23, 23, 1, 2, 0xfff4e0); P.box(7, 14, 11, 3, T); P.rect(8, 17, 2, 6, TRA[2]); P.rect(15, 17, 2, 6, TRA[3]); P.rect(10, 19, 5, 1, TRA[3]); },
  sang(P, T) { P.box(0, 8, 3, 17, TRA); P.box(21, 13, 3, 12, TRA); P.rect(3, 20, 18, 3, TRA[2]); P.rect(3, 22, 18, 1, TRA[3]); P.rect(3, 15, 18, 5, T[2]); P.rect(3, 15, 18, 1, T[0]); for (let x = 9; x < 21; x += 4) P.rect(x, 16, 1, 4, T[3]); P.boll(5.5, 14, 2.6, 2, R.vitt); P.boll(1, 7, 1.4, 1.4, G); P.boll(22, 12, 1.4, 1.4, G); },
  bord(P, T) { P.box(1, 14, 22, 3, TRA); P.rect(3, 17, 2, 8, TRA[2]); P.rect(19, 17, 2, 8, TRA[3]); P.rect(6, 14, 12, 4, T[2]); P.rect(6, 14, 12, 1, T[0]); P.rect(6, 17, 12, 1, T[3]); P.boll(10, 10.5, 3, 2.8, R.turkos); P.rect(13, 10, 2, 1, R.turkos[3]); P.rect(9, 6, 2, 1, R.turkos[3]); P.rect(16, 11, 4, 3, 0xfff8ec); P.rect(19, 11, 1, 3, 0xd8c8ac); P.px(17, 8, 0xfff8ec); P.px(18, 6, 0xfff8ec); },
  hylla(P, T) { P.box(2, 2, 20, 23, TRA); P.rect(4, 4, 16, 19, TRA[4]); for (const y of [9, 16]) { P.rect(4, y, 16, 2, TRA[2]); P.rect(4, y, 16, 1, TRA[1]); } const F = [T, R.rod, G, R.bla, T, R.gras]; [[4, 4], [11, 5], [18, 5]].forEach(([y, h], j) => { for (let i = 0, x = 5; x < 19; i++, x += 3) if ((i + j * 2) % 5 !== 4) { const c = F[(i + j) % 6], d = (i * 3 + j) % 2; P.rect(x, y + d, 2, h + (j ? 0 : 1) - d, c[2]); P.rect(x, y + d, 1, h + (j ? 0 : 1) - d, c[1]); } }); },
  fatolj(P, T) { P.boll(12, 10, 8, 7, T); P.rect(4, 11, 16, 10, T[2]); P.rect(7, 16, 10, 3, T[1]); P.rect(7, 16, 10, 1, T[0]); P.boll(4, 17, 3, 3.4, T); P.boll(20, 17, 3, 3.4, T); P.rect(3, 19, 18, 4, T[3]); P.rect(5, 23, 2, 2, TRA[3]); P.rect(17, 23, 2, 2, TRA[3]); for (const x of [9, 12, 15]) P.px(x, 9, T[3]); },
  kamin(P) { const J = R.jarn; P.rect(15, 0, 4, 9, J[3]); P.rect(15, 0, 1, 9, J[1]); P.box(3, 8, 18, 14, J); P.rect(2, 7, 20, 2, J[2]); P.rect(2, 7, 20, 1, J[0]); P.rect(6, 12, 10, 7, 0x2a1c1e); P.boll(11, 16.5, 3.4, 2.4, R.orange); P.px(10, 13, R.orange[1]); P.px(12, 14, G[0]); P.rect(10, 16, 2, 2, G[0]); P.rect(18, 13, 1, 4, G[1]); P.rect(5, 22, 2, 3, J[4]); P.rect(17, 22, 2, 3, J[4]); },
  vaxt(P, T) { const L = R.gras; P.poly([[6, 17], [18, 17], [16, 25], [8, 25]], T[2]); P.rect(6, 16, 12, 2, T[1]); P.rect(15, 18, 1, 6, T[3]); P.linje(12, 16, 12, 6, L[4]); for (const [x, y, rx, ry] of [[6, 11, 4.4, 2], [18, 10, 4.4, 2], [8, 6, 3.6, 2], [16, 5, 3.6, 2], [12, 3, 2.2, 3]]) P.boll(x, y, rx, ry, L); P.boll(12, 9, 1.6, 1.6, R.rod); P.px(12, 9, G[0]); },
  kista(P) { P.box(2, 14, 20, 11, TRA); P.poly([[2, 14], [4, 8], [20, 8], [22, 14]], TRA[1]); P.rect(5, 8, 14, 1, TRA[0]); for (const x of [5, 17]) { P.rect(x, 8, 2, 17, G[2]); P.rect(x, 8, 1, 17, G[1]); } P.rect(2, 14, 20, 1, G[3]); P.box(10, 13, 4, 5, G); P.rect(11, 15, 2, 1, 0x33222c); },
  ur(P) { P.box(6, 0, 12, 10, TRA); P.boll(12, 5, 3.8, 3.8, R.vitt); P.linje(12, 5, 12, 2, 0x33222c); P.linje(12, 5, 14, 6, 0x33222c); P.box(7, 10, 10, 12, TRA); P.rect(9, 12, 6, 9, TRA[4]); P.rect(12, 12, 1, 5, G[2]); P.boll(12, 18, 1.7, 1.7, G); P.box(5, 22, 14, 3, TRA); },
  staffli(P, T) { P.linje(8, 14, 3, 25, TRA[2]); P.linje(9, 14, 4, 25, TRA[3]); P.linje(16, 14, 21, 25, TRA[3]); P.linje(12, 0, 12, 3, TRA[1]); P.rect(3, 3, 18, 13, 0xfff8ec); P.rect(4, 4, 16, 7, R.bla[0]); P.rect(4, 11, 16, 4, R.gras[1]); P.boll(16, 6.5, 1.6, 1.6, G); P.rect(8, 7, 3, 6, T[2]); P.rect(8, 7, 1, 6, T[1]); P.rect(7, 6, 5, 1, T[3]); P.rect(2, 16, 20, 2, TRA[1]); P.rect(2, 17, 20, 1, TRA[3]); },
};
const minne = new Map();
// möbeln för våningsindex f i världens färg (0–5)
export function mobelBild(f, w) {
  const id = MOBLER[f % 10].id, k = id + w; let b = minne.get(k);
  if (!b) { const Q = Pix(24, 26); RITA[id](Q, TYG[w % 6]); const P = Pix(MW, MH); P.lagg(Q, 1, 2); P.kontur(); b = P.canvas(); minne.set(k, b); }
  return b;
}
// pyntet: en vimpelrad som hänger mellan väggen och klockans bjälke, bredd b
export function vimpelBild(b, w) {
  const k = 'v' + b + '.' + w; let c = minne.get(k);
  if (!c) {
    const P = Pix(b, 20), T = TYG[w % 6], F = [T, R.vitt, G], y = (x) => Math.round(1 + 7 * (1 - (2 * x / (b - 1) - 1) ** 2));
    for (let i = 0, x = 4; x < b - 8; i++, x += 9) { const r = F[i % 3], t = y(x + 2) + 1; for (let j = 0; j < 6; j++) P.rect(x + (j >> 1), t + j, 6 - (j >> 1) * 2, 1, r[j ? 2 : 1]); P.rect(x, t, 1, 2, r[0]); }
    P.kontur(); for (let x = 0; x < b; x++) P.px(x, y(x), TRA[4]);
    c = P.canvas(); minne.set(k, c);
  }
  return c;
}
