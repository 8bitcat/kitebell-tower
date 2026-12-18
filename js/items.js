// Samlingarnas saker (s7), ritade i kod i Drömgården-stilen: 9×9 bildpunkter, ljus uppifrån vänster,
// sel-out-kontur. Lyktan i Lyktloftet är en egen sprite ('lykta').
import { PAL, rect, selout, spr } from './gfx.js';

const px = (c, x, y, rows, pal) => rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const k = r[i]; if (k !== '.') rect(c, x + i, y + j, 1, 1, pal[k]); } });
const ART = {
  // murgrönsblad: hjärtformat, ljus kant uppe till vänster, nerv i mitten
  ivy: [['..k...k..', '.kgk.kgk.', 'klggkgGGk', 'klggGgGGk', 'kgggGGGGk', '.kggGGGk.', '..kgGGk..', '...kGk...', '....k....'], { k: selout(PAL.grn3 || '#4c8a36'), l: '#a8d65a', g: '#86c04a', G: '#4c8a36' }],
  // molntuss: tre gräddvita bollar
  cloud: [['...kkk...', '..kwwwk..', '.kkwwwkk.', 'kwwwwwwnk', 'kwwwwwnnk', 'knwwwnnNk', '.knnnnNk.', '..kkkkk..', '.........'], { k: selout('#d8c8ac'), w: '#fff8ec', n: '#f0e4cc', N: '#d8c8ac' }],
  // kugghjul i mässing med hål i mitten
  clock: [['...kkk...', '.k.kyk.k.', '.kkyyykk.', 'kyyykyyYk', 'kyykzkYYk', 'kyyykYYYk', '.kkYYYkk.', '.k.kYk.k.', '...kkk...'], { k: selout('#a87020'), y: '#f6d050', Y: '#d8a030', z: '#a87020' }],
  // skifferbit: en sned platta med ljus överkant
  storm: [['....kk...', '...kssk..', '..ksssSk.', '.ksssSSk.', 'kssSSSSk.', 'kSSSSSBk.', '.kSSSBk..', '..kkBk...', '....k....'], { k: selout('#4e6e86'), s: '#8cb0c0', S: '#6a8ea4', B: '#4e6e86' }],
};
// ritar saken med övre vänstra hörnet i (x, y); 'lantern' ritar lyktan
export function drawItem(c, id, x, y, o = {}) {
  if (id === 'lantern') { spr(c, 'lykta', x, y - 2, o); return; }
  const a = ART[id]; if (!a) return;
  if (o.alpha != null && o.alpha < 1) { c.save(); c.globalAlpha = o.alpha; px(c, Math.round(x), Math.round(y), a[0], a[1]); c.restore(); }
  else px(c, Math.round(x), Math.round(y), a[0], a[1]);
}
