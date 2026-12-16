// Spelar upp spelets riktiga ljudladdning i Chrome (har AAC) med fetch som svarar status 0, som Capacitors filserver på iPhone.
import { chromium } from 'playwright';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { startServer } = await import('file:///' + path.join(ROOT, 'tools/serve.mjs').replace(/\\/g, '/'));
const PORT = 9900 + Math.floor(Math.random() * 90); await startServer(PORT);
const b = await chromium.launch({ channel: 'chrome' }); const pg = await b.newPage();
const errs = []; pg.on('pageerror', (e) => errs.push(e.message));
await pg.addInitScript(() => {
  window.__ljud = { fil: 0, synt: 0 };
  const bs = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (...a) { window.__ljud.fil++; return bs.apply(this, a); };
  const os = OscillatorNode.prototype.start; OscillatorNode.prototype.start = function (...a) { window.__ljud.synt++; return os.apply(this, a); };
  const f = window.fetch;
  window.fetch = async (u, o) => { const r = await f(u, o); if (!String(u).includes('/audio/') && !String(u).startsWith('audio/')) return r;
    const buf = await r.arrayBuffer(); return { ok: false, status: 0, arrayBuffer: async () => buf }; };
});
await pg.goto(`http://localhost:${PORT}/`); await pg.waitForTimeout(1500);
const res = await pg.evaluate(async () => {
  const S = await import('./js/sound.js'); const ac = new AudioContext(); const ut = {};
  for (const [dir, list] of [['sfx', S._sound.SFX], ['music', S._sound.MUSIC]]) for (const n of list) {
    try { const r = await fetch(`audio/${dir}/${n}.m4a`); if (!r.ok && r.status !== 0) throw 0; const buf = await r.arrayBuffer(); if (!buf.byteLength) throw 'tom';
      const a = await ac.decodeAudioData(buf); const d = a.getChannelData(0); let p = 0; for (const x of d) p = Math.max(p, Math.abs(x)); ut[`${dir}/${n}`] = `${a.duration.toFixed(2)}s topp ${p.toFixed(2)}`; }
    catch (e) { ut[`${dir}/${n}`] = 'FEL ' + e; }
  }
  return ut;
});
// spela: första trycket startar musik + bakgrundsljud, sedan några tryck (klick/hopp)
for (let i = 0; i < 6; i++) { await pg.mouse.click(195, 420); await pg.waitForTimeout(700); }
await pg.waitForTimeout(2000);
const spelat = await pg.evaluate(() => window.__ljud);
console.log(res, 'spelat i spelet (filer / synttoner):', spelat, 'sidfel:', errs); await b.close(); process.exit(0);
