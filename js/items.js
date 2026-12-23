// Samlingarnas saker (s7), ritade i kod i Drömgården-stilen: 11×11 bildpunkter (js/figurer.js), ljus uppifrån vänster,
// sel-out-kontur. Lyktan i Lyktloftet är en egen sprite ('lykta').
import { PAL, rect, spr } from './gfx.js';

// ritar saken med övre vänstra hörnet i (x, y); 'lantern' ritar lyktan
export function drawItem(c, id, x, y, o = {}) {
  if (id === 'lantern') spr(c, 'lykta', x, y - 2, o); else spr(c, 's_' + id, x, y, o);
}

// snön i december och januari (s1): flingor i skärmens bildpunkter, deterministiska i tiden så att de faller jämnt
export function snow(c, x0, w, h, t, n = 34) {
  for (let i = 0; i < n; i++) {
    const sp = 10 + (i * 7) % 11, y = (i * 53 + t * sp) % (h + 8) - 4;
    const x = x0 + ((i * 97 + t * 4 + Math.sin(t * 0.8 + i) * 6) % w + w) % w;
    rect(c, Math.round(x), Math.round(y), i % 5 === 0 ? 2 : 1, i % 5 === 0 ? 2 : 1, i % 3 ? PAL.cream0 : '#d8ecff');
  }
}
