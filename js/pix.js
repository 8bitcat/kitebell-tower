// Pixelbufferten som all grafik ritas i (omritningen dec 2026, Opus 5.6). Samma tänk som Drömgårdens ark/kit.js:
// platta ytor med 3–5 toner, ljus uppifrån vänster och sel-out-kontur i brunlila. En bildpunkt = en spelpunkt.
export const n = (c) => (typeof c === 'number' ? c : parseInt(c.slice(1, 7), 16));
export const css = (c) => '#' + (c & 0xffffff).toString(16).padStart(6, '0');
export const mix = (a, b, t) => { a = n(a); b = n(b); const f = (s) => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * t); return (f(16) << 16) | (f(8) << 8) | f(0); };
const mul = (c, f) => (Math.min(255, ((c >> 16) & 255) * f) << 16) | (Math.min(255, ((c >> 8) & 255) * f) << 8) | Math.min(255, (c & 255) * f);
export const sel = (c) => mix(mul(n(c), 0.42), 0x2a1c1e, 0.4);
export const hash = (x, y, s = 0) => { let v = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s + 1, 974634777); v = Math.imul(v ^ (v >>> 13), 1274126177); return ((v ^ (v >>> 16)) >>> 0) / 4294967296; };
// en ramp på fem toner ur en grundfärg (ljusen drar åt gult, skuggorna åt brunlila)
export const ramp = (c) => [mix(c, 0xfff0b8, 0.5), mix(c, 0xfff0b8, 0.24), n(c), mix(c, 0x3a2030, 0.26), mix(c, 0x3a2030, 0.5)];

// ramperna (ljus → mörk)
export const R = {
  gras: [0xa8d65a, 0x86c04a, 0x67a63e, 0x4c8a36, 0x386c2e], jord: [0xd8a868, 0xb98450, 0x96643c, 0x74482c, 0x52301e],
  tra: [0xe8b878, 0xc98e52, 0xa46a3a, 0x7c4a2a, 0x56321e], tak: [0xff9a78, 0xe8705a, 0xc8503e, 0xa03a32, 0x762a2a],
  skiffer: [0xb4d0d8, 0x8cb0c0, 0x6a8ea4, 0x4e6e86, 0x364e68], sten: [0xe8e0d0, 0xd0c6b4, 0xb0a898, 0x8a8278, 0x645e58],
  vitt: [0xfffcf4, 0xfff4e0, 0xf0e4cc, 0xd8c8ac, 0xb8a68c], gul: [0xfff0a0, 0xf6d050, 0xe4b43c, 0xc08828, 0x8c5c20],
  rod: [0xffb09a, 0xf47c64, 0xe0523f, 0xb83a38, 0x842a36], bla: [0xb8d8ff, 0x86b4f0, 0x5a90dc, 0x3d6cb8, 0x284a88],
  lila: [0xe0b8f0, 0xc094e0, 0xa06cc8, 0x744a9c, 0x4e3070], hud: [0xffe0c0, 0xf8cca4, 0xeeb48a, 0xd08e68, 0xa86a50],
  har: [0xd88c4c, 0xb86c38, 0x94502c, 0x703a24, 0x50281c], jarn: [0xf0ece4, 0xc4c4c8, 0x9498a4, 0x686c7c, 0x464658],
  kraka: [0x9a8aa8, 0x6e6080, 0x4e425e, 0x382e46, 0x282032], koppar: [0xf8c088, 0xe0945c, 0xbc6c40, 0x8c4a30, 0x643224],
  orange: [0xffe08c, 0xffb858, 0xf08a3c, 0xc85e30, 0x8c3c2c], turkos: [0xc8f4e0, 0x8adcc4, 0x4cb8a0, 0x318c80, 0x23645f],
};

export function Pix(w, h) {
  const d = new Int32Array(w * h).fill(-1), a = new Float32Array(w * h).fill(1);
  const P = { w, h, d,
    px(x, y, c, al = 1) { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= w || y >= h || c == null) return P; c = n(c); const i = y * w + x; if (al >= 1) { d[i] = c; a[i] = 1; } else if (d[i] < 0) { d[i] = c; a[i] = al; } else d[i] = mix(d[i], c, al); return P; },
    get: (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? -1 : d[y * w + x]),
    del(x, y, rw = 1, rh = 1) { for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) if (x + i >= 0 && x + i < w && y + j >= 0 && y + j < h) d[(y + j) * w + x + i] = -1; return P; },
    rect(x, y, rw, rh, c, al) { x = Math.round(x); y = Math.round(y); for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) P.px(x + i, y + j, c, al); return P; },
    linje(x0, y0, x1, y1, c, al) { const m = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= m; i++) P.px(Math.round(x0 + (x1 - x0) * i / m), Math.round(y0 + (y1 - y0) * i / m), c, al); return P; },
    ell(cx, cy, rx, ry, c, al) { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1) P.px(x, y, c, al); return P; },
    // en rundad form i en ramp: ljuset uppifrån vänster delar ytan i platta toner
    boll(cx, cy, rx, ry, r, o = 0) { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3), q = u * u + v * v; if (q > 1) continue; const l = -(u * 0.55 + v * 0.8) + o; P.px(x, y, r[l > 0.72 ? 0 : l > 0.3 ? 1 : l > -0.28 ? 2 : l > -0.72 ? 3 : 4]); } return P; },
    // en låda: ljus över- och vänsterkant, mörk under- och högerkant
    box(x, y, rw, rh, r) { P.rect(x, y, rw, rh, r[2]); P.rect(x, y + rh - 1, rw, 1, r[3]); P.rect(x + rw - 1, y, 1, rh, r[3]); P.rect(x, y, rw, 1, r[0]); P.rect(x, y + 1, 1, rh - 2, r[1]); return P; },
    // en fylld månghörning, färg eller funktion (x, y) → färg
    poly(pts, c) { const ys = pts.map((p) => p[1]); for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) { const xs = []; for (let i = 0; i < pts.length; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length], yy = y + 0.5; if ((y0 <= yy && y1 > yy) || (y1 <= yy && y0 > yy)) xs.push(x0 + (yy - y0) / (y1 - y0) * (x1 - x0)); } xs.sort((p, q) => p - q); for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x < Math.round(xs[i + 1]); x++) P.px(x, y, typeof c === 'function' ? c(x, y) : c); } return P; },
    // teckenrader med en palett
    rader(x, y, rows, pal) { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (pal[r[i]] != null) P.px(x + i, y + j, pal[r[i]]); }); return P; },
    kontur(farg) { const s = d.slice(), sa = a.slice(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (s[y * w + x] >= 0) continue; for (const [dx, dy] of [[0, 1], [0, -1], [-1, 0], [1, 0]]) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue; const j = yy * w + xx; if (s[j] < 0 || sa[j] < 0.99) continue; d[y * w + x] = farg != null ? n(farg) : sel(s[j]); a[y * w + x] = 1; break; } } return P; },
    // lägg en annan buffert ovanpå (spegelvänd med flip)
    lagg(Q, x, y, flip) { for (let j = 0; j < Q.h; j++) for (let i = 0; i < Q.w; i++) { const v = Q.d[j * Q.w + (flip ? Q.w - 1 - i : i)]; if (v >= 0) P.px(x + i, y + j, v); } return P; },
    karta(f) { for (let i = 0; i < w * h; i++) if (d[i] >= 0) d[i] = f(d[i], i % w, (i / w) | 0); return P; },
    canvas(flip) { const k = document.createElement('canvas'); k.width = w; k.height = h; const g = k.getContext('2d'), im = g.createImageData(w, h), p = im.data; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, v = d[i]; if (v < 0) continue; const o = (y * w + (flip ? w - 1 - x : x)) * 4; p[o] = v >> 16; p[o + 1] = (v >> 8) & 255; p[o + 2] = v & 255; p[o + 3] = Math.round(a[i] * 255); } g.putImageData(im, 0, 0); return k; },
  };
  return P;
}
