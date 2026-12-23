// Före- och efterbilder till omritningen: node tools/omritning.mjs fore|efter [bara,dessa]
// 390×844, samma sparfil och samma lägen varje gång → tools/out/omritning/<scen>-<fore|efter>.png
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import fs from 'fs';
const typ = process.argv[2] || 'efter', bara = (process.argv[3] || '').split(',').filter(Boolean);
const UT = 'tools/out/omritning'; fs.mkdirSync(UT, { recursive: true });
const PORT = 8700 + Math.floor(Math.random() * 200), srv = await startServer(PORT);
const b = await chromium.launch(); const fel = [];
const vill = (n) => !bara.length || bara.some((x) => n.startsWith(x));
async function sida() {
  const pg = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true });
  pg.on('pageerror', (e) => fel.push(e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join('|')));
  await pg.route('**/kitebell.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"482915","vanner":[{"kod":"222333","namn":"Breezy Owl","rang":14,"streak":4,"inne":true,"idag":{"stjarnor":2,"tips":512}}]}' }));
  await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=sv&notch&prov`);
  await pg.waitForFunction(() => window.__kb?.S, null, { timeout: 15000 }); await pg.waitForTimeout(700);
  await pg.evaluate(() => { const S = window.__kb.S; window.__prov = 1; S.feathers = 1420; S.rung = 58; S.seen.tut = 1; S.seen.kedja = 1; S.seen.spoke = 1; S.seen.atGuide = 1; S.pets = { sparv: 1 }; S.pet = 'sparv'; S.lyktor = { 0: 1, 1: 1, 2: 1 }; });
  return pg;
}
// klättringen: bara våningarna upp till "vaken" är väckta, Wren läggs på ett läge en bit upp
const KL = [['start', 0, -1], ['ivy', 3, 5], ['ivy-sover', 4, 3], ['moln', 13, 15], ['urverk', 23, 25], ['storm', 33, 35], ['storm-sover', 34, 33], ['lykta', 43, 45], ['klockspel', 53, 55], ['stora-klockan', 58, 59], ['stormvaning', 28, 27]];
async function klattring() {
  const pg = await sida();
  for (const [n, f, rung] of KL) {
    if (!vill('k-' + n)) continue;
    await pg.evaluate(([f, rung]) => { const k = window.__kb; k.G.queue = []; k.G.modal = null; k.S.rung = rung; k.startClimb(f); }, [f, rung]);
    await pg.waitForTimeout(250); await pg.mouse.move(195, 500); await pg.mouse.down(); await pg.waitForTimeout(260);
    await pg.evaluate(() => { const G = window.__kb.G; G.queue = []; G.modal = null; });
    await pg.screenshot({ path: `${UT}/k-${n}-${typ}.png` }); await pg.mouse.up(); await pg.waitForTimeout(100);
  }
  await pg.close();
}
async function hem() {
  const pg = await sida();
  for (const [n, rung] of [['start', -1], ['ivy', 4], ['moln', 13], ['urverk', 24], ['storm', 34], ['lykta', 44], ['klockspel', 55]]) {
    if (!vill('h-' + n)) continue;
    await pg.evaluate((r) => { const k = window.__kb; k.S.rung = r; k.G.queue = []; k.G.modal = null; k.goHome(); }, rung);
    await pg.waitForTimeout(350); await pg.screenshot({ path: `${UT}/h-${n}-${typ}.png` });
  }
  await pg.close();
}
async function rutor(lista) {
  const pg = await sida();
  await pg.evaluate(() => { window.__kb.S.rung = 13; window.__kb.goHome(); }); await pg.waitForTimeout(3800);
  for (const [n, d, x] of lista) {
    if (!vill('r-' + n + (x || ''))) continue;
    await pg.evaluate(([m, d, x]) => { const G = window.__kb.G; G.queue = []; G.modal = m; G.mdata = d; G.guideStep = 1; if (x) G.atTab = x; }, [n, d || {}, x]);
    await pg.waitForTimeout(450); await pg.screenshot({ path: `${UT}/r-${n}${x ? '-' + x : ''}-${typ}.png` });
  }
  await pg.close();
}
await Promise.all([klattring(), hem(),
  rutor([['pause'], ['map'], ['atelier', null, 'parts'], ['atelier', null, 'look'], ['gift'], ['streak'], ['dagens'], ['shop'], ['friends']]),
  rutor([['settings'], ['lang'], ['guide'], ['more'], ['notis'], ['ach'], ['reward', { world: 2, title: 'Urverket', body: 'Kugghjul i mässing som aldrig slutade snurra.' }], ['dresult', { m: 437, stars: 2, n: 14, bells: 6, feathers: 31, best: 512, record: false, bestStars: 2 }], ['slut']])]);
console.log(fel.length ? 'FEL ' + [...new Set(fel)].join('\n') : 'inga fel', fs.readdirSync(UT).filter((f) => f.endsWith(typ + '.png')).length, 'bilder');
await b.close(); srv.close?.(); process.exit(0);
