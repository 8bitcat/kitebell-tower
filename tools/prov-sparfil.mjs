// Gamla sparfiler (1.0, 1.2.0 och 1.3) i den nya versionen: inget försvinner och ingen värld låses.
//   PROV_PORT=8996 node tools/prov-sparfil.mjs
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const PORT = +(process.env.PROV_PORT || 8996), srv = await startServer(PORT), b = await chromium.launch(); let fel = 0;
const bas = { v: 1, feathers: 0, rung: -1, parts: { glid: 0, dubbel: 0, magnet: 0 }, look: 'lapp', looks: { lapp: 1 }, best: 0, gift: { i: 0, last: '' }, streak: { n: 0, last: '', best: 0, freeze: '' }, daily: {}, quests: { d: '', list: [] }, days: [], nick: 'Merry Cog', seen: { first: 1, tut: 1 }, sessions: 3, fallsAt: {}, falls: 2, tot: { bells: 0, feathers: 0, glide: 0 }, t0: 1765000000000 };
const v11 = { lyktor: {}, pets: {}, pet: '', ach: {}, nySett: '', offers: [], saml: {}, fstars: {}, ftime: {}, frost: {}, veckan: {} };
const FALL = {
  'ny i 1.0 (tre klockor)': [{ ...bas, rung: 2, feathers: 55, best: 170 }, null],
  'mitt i världen i 1.2.0, bruten svit': [{ ...bas, ...v11, rung: 18, feathers: 730, parts: { glid: 3, dubbel: 1, magnet: 1 }, streak: { n: 9, last: '2026-11-02', best: 9, freeze: '' }, looks: { lapp: 1, murgrona: 1 }, offers: [{ k: 'startpaket', t: 1, until: 2 }] }, null],
  'vid dörren till Stormtaket i 1.3 med nyckel': [{ ...bas, ...v11, rung: 28, feathers: 2400, parts: { glid: 5, dubbel: 1, magnet: 2 }, looks: { lapp: 1, natt: 1 }, look: 'natt', pets: { sparv: 1 }, pet: 'sparv' }, { own: { nyckel: 1, startpaket: 1 } }],
  'färdig i 1.3 med alla köp': [{ ...bas, ...v11, rung: 143, feathers: 23800, best: 8640, parts: { glid: 5, dubbel: 1, magnet: 3 }, looks: { lapp: 1, natt: 1, klockspel: 1, lykta: 1 }, look: 'klockspel', pets: { sparv: 1, mal: 1 }, pet: 'mal', lyktor: { 0: 1, 1: 1 }, fstars: { 0: 3, 5: 2 }, streak: { n: 21, last: '2026-12-22', best: 21, freeze: '' } }, { own: { nyckel: 1, silke: 1, norrsken: 1, startpaket: 1 } }],
};
for (const [namn, [spar, kop]] of Object.entries(FALL)) {
  const pg = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true }), sid = []; pg.on('pageerror', (e) => sid.push(e.message));
  await pg.route('**/*.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }));
  await pg.addInitScript(([s, k]) => { if (!localStorage.getItem('kitebell.save')) { localStorage.setItem('kitebell.save', JSON.stringify(s)); if (k) localStorage.setItem('kitebell.kop', JSON.stringify(k)); } }, [spar, kop]);
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=sv&notch&prov`); await pg.waitForFunction(() => window.__kb?.ready); await pg.waitForTimeout(700);
  const kolla = async (nar) => {
    const r = await pg.evaluate(() => { const K = window.__kb, S = K.S; return { S: JSON.parse(JSON.stringify(S)), kop: JSON.parse(localStorage.getItem('kitebell.kop') || 'null'), dorrar: [9, 19, 29, 39, 49].filter((f) => K.dorr(f)).length, d: !!K.dorr() }; }), brist = [];
    if (r.S.fri !== 1) brist.push('fri saknas'); if (r.dorrar || r.d) brist.push('en dörr är stängd');
    if (r.S.rung < spar.rung) brist.push('klockor'); if (r.S.feathers < spar.feathers) brist.push(`fjädrar ${r.S.feathers}`); if (r.S.best < spar.best) brist.push('rekord');
    for (const k in spar.parts) if (r.S.parts[k] < spar.parts[k]) brist.push('del ' + k); for (const f of ['looks', 'pets', 'lyktor', 'fstars']) for (const k in spar[f] || {}) if (!r.S[f][k]) brist.push(f + ' ' + k);
    if (r.S.look !== spar.look || (spar.pet && r.S.pet !== spar.pet)) brist.push('vald drake eller följeslagare'); if (r.S.streak.n < spar.streak.n) brist.push('sviten'); for (const k in kop?.own || {}) if (!r.kop?.own?.[k]) brist.push('köpet ' + k);
    if (sid.length) brist.push(sid.join(' | ')); if (brist.length) fel++; console.log(brist.length ? 'FEL' : 'ok ', namn, nar, brist.join(', '));
  };
  await kolla('vid start'); await pg.evaluate(() => { const K = window.__kb; K.G.queue = []; K.G.modal = null; K.startClimb(); }); await pg.waitForTimeout(600);
  const vaning = await pg.evaluate(() => Math.floor(window.__kb.current().W.y / 480)); if (vaning !== spar.rung + 1) { fel++; console.log('FEL', namn, 'börjar på våning', vaning); }
  await pg.reload(); await pg.waitForFunction(() => window.__kb?.ready); await pg.waitForTimeout(500); await kolla('efter omstart'); await pg.close();
}
await b.close(); srv.close(); console.log(fel ? fel + ' fel' : 'inga fel'); process.exit(fel ? 1 : 0);
