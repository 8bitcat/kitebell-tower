// Delningsbilden för dagens torn: tornet med höjden och stjärnorna, utan att visa banan.
// I appen delas bilden med iOS delningsruta (Filesystem + Share) om de finns, annars texten via flerspel8.dela.
import { PAL, rect, spr, shadow, panel } from './gfx.js';
import { himmel, molnBild, landskap, hemVaning, takBild, HB } from './tornet.js';
import { text } from './font.js';
import { L } from './i18n.js';
import { streakNow, lookOf } from './state.js';
import { APP_STORE_ID } from './config.js';

// Allt som delas bär spelets RIKTIGA App Store-länk (aldrig vår webbplats): flerspel8.dela bygger den av APP_STORE_ID.
export const APP_LINK = `https://apps.apple.com/app/id${APP_STORE_ID}`;
export function shareText(r) {
  const st = '★'.repeat(r.stars || 0) + '☆'.repeat(3 - (r.stars || 0));
  return L(["Kitebell Tower – today's tower #{0}\n{1}  {2} m\nCan you climb higher?", 'Kitebell Tower – dagens torn #{0}\n{1}  {2} m\nKlättrar du högre?'], r.n, st, r.m);
}
const dela = (text) => window.flerspel8?.dela({ id: APP_STORE_ID, text, titel: 'Kitebell Tower' });
export function shareCanvas(r) {
  const W = 216, H = 216, k = document.createElement('canvas'); k.width = W; k.height = H;
  const c = k.getContext('2d'); c.imageSmoothingEnabled = false;
  himmel(c, W, H, 0); c.drawImage(molnBild(0, 1), 8, 40); c.drawImage(molnBild(0, 0), 168, 52); landskap(c, W, H, 184, 0, true);
  // tornet: fem våningar; de som ligger under höjden är väckta
  const tw = HB, base = 188, top = base - 4 * 34, frac = Math.min(1, r.m / 1000), hy = Math.round(base - (base - top) * frac);
  shadow(c, W / 2 + 4, base + 2, tw + 30, 7);
  c.drawImage(takBild(3, frac >= 1), W / 2 - 72, top - 47);
  for (let i = 0; i < 4; i++) { const y = base - (i + 1) * 34; c.drawImage(hemVaning(i, y >= hy - 17, y >= hy - 17), W / 2 - HB / 2 - 5, y); spr(c, 'bell', W / 2 - 7, y + 12, { swap: { Y: y >= hy - 17 ? PAL.gold1 : PAL.st3 } }); }
  rect(c, W / 2 - 66, hy, 132, 2, PAL.red1); rect(c, W / 2 - 66, hy, 132, 1, PAL.red0);
  spr(c, 'wren', W / 2 + 34, hy - 17, { f: 7 });
  spr(c, 'kite', W / 2 + 35, hy - 44, { swap: { X: lookOf().a, O: lookOf().b } });
  text(c, 'KITEBELL TOWER', W / 2, 6, { align: 'c', scale: 2, color: PAL.cream0, color2: PAL.gold1, outline: PAL.tra4 });
  text(c, L(["Today's tower #{0}", 'Dagens torn #{0}'], r.n), W / 2, 26, { align: 'c', color: PAL.cream0, outline: PAL.tra4 });
  const sn = streakNow(), rad = L(['Can you climb higher?', 'Klättrar du högre?']);
  panel(c, 6, 168, W - 12, 42, 'cream');
  text(c, `${r.m} m`, 14, 176, { scale: 2, color: PAL.red2 });
  for (let i = 0; i < 3; i++) text(c, i < r.stars ? '★' : '☆', 14 + i * 12, 196, { color: i < r.stars ? PAL.gold2 : PAL.st2 });
  if (sn > 1) text(c, L(['{0} days with bells', '{0} dagar med klockor'], sn), W - 14, 178, { align: 'r', color: PAL.red2 });
  text(c, rad, W - 14, 194, { align: 'r', color: PAL.ink1 });
  const big = document.createElement('canvas'); big.width = W * 5; big.height = H * 5;
  const b = big.getContext('2d'); b.imageSmoothingEnabled = false; b.drawImage(k, 0, 0, W * 5, H * 5);
  return big;
}
export async function shareResult(r) {
  const msg = shareText(r);
  try { window.stats8?.h('dela'); } catch { /* ok */ }
  const P = window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins : null;
  try {
    // i appen: bilden på tornet + texten + App Store-länken i iOS delningsruta
    if (P?.Filesystem && P?.Share) {
      const data = shareCanvas(r).toDataURL('image/png').split(',')[1];
      const f = await P.Filesystem.writeFile({ path: 'kitebell-torn.png', data, directory: 'CACHE' });
      await P.Share.share({ title: 'Kitebell Tower', text: msg, url: APP_LINK, files: [f.uri], dialogTitle: 'Kitebell Tower' });
      return true;
    }
  } catch (e) { if (/cancel|abort/i.test(String(e?.message || e?.name || e))) return false; }
  // annars (och om bilden inte gick): texten + länken via flerspel8 (delningsruta eller kopierad länk)
  try { return (await dela(msg)) !== 'avbruten'; } catch { return false; }
}
// «Bjud in en vän»: koden i texten, App Store-länken som länk (vännen skriver in koden under Kompisar)
export async function shareInvite(code) {
  const msg = L(['Climb with me in Kitebell Tower! My climber code: {0}', 'Klättra med mig i Kitebell Tower! Min klätterkod: {0}'], code);
  try { return (await dela(msg)) !== 'avbruten'; } catch { return false; }
}
