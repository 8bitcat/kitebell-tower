// Skärmbilder till App Store ur riktigt spel (aldrig startbilden, APPLE-FEL B 2.3.3), stående.
// Från 1.2 (p2 i rapporten 18 dec) med en rubrikrad överst i spelets pixeltypsnitt (tools/storebilder-rubriker.json).
// Spelet renderas i en lägre vy under raden, så att inget skalas om (pixelstilen: bara heltal, ingen utjämning).
//   node tools/storebilder.mjs [en|sv|…] [iphone69|iphone65|ipad] [--utan-rubrik]
//   → app/store/skarmbilder/<en|sv>/iphone69-N.png (1320×2868), iphone65-N.png (1242×2688), ipad-N.png (2064×2752)
//   node tools/storebilder.mjs iap  → app/store/iap/granskning.jpg (butiken, 1242×2208)
// Bilderna: 1 glid med draken i Urverket, 2 hopp i Molnträdgården, 3 tornet på startskärmen, 4 kartan,
// 5 ateljén (drakdelarna), 6 dagens torn med kompisarnas höjder.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 20000 + Math.floor(Math.random() * 9000);
const ARG = process.argv.slice(2).filter((a) => !a.startsWith('--')), RUBRIK = !process.argv.includes('--utan-rubrik');
const RUB = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'storebilder-rubriker.json'), 'utf8'));
const IAP = ARG[0] === 'iap';
const SPRAK = IAP ? ['en'] : ARG[0] ? [ARG[0]] : ['en', 'sv'];
const ENHET = { iphone69: { vp: [440, 956], dpr: 3 }, iphone65: { vp: [414, 896], dpr: 3 }, ipad: { vp: [1032, 1376], dpr: 2 }, iap: { vp: [414, 736], dpr: 3 } };
const ENHETER = IAP ? ['iap'] : ARG[1] ? [ARG[1]] : ['iphone69', 'iphone65', 'ipad'];
const VANNER = { ok: true, kod: '482915', vanner: [
  { kod: '222333', namn: 'Breezy Owl', rang: 31, streak: 9, inne: true, idag: { stjarnor: 3, tips: 864 } },
  { kod: '555111', namn: 'Mossy Lantern', rang: 18, streak: 4, inne: false, idag: { stjarnor: 2, tips: 455 } },
  { kod: '777444', namn: 'Tiny Sparrow', rang: 7, streak: 0, inne: false, idag: null },
] };
const fel = [];
const srv = await startServer(PORT);
const br = await chromium.launch();
for (const lang of SPRAK) for (const enh of ENHETER) {
  const E = ENHET[enh];
  // rubrikraden: S = enhetspixlar per bildpunkt (heltal), raden lika hög på alla sex bilderna
  const rub = RUBRIK && !IAP ? (RUB[lang] || RUB.en) : null;
  const WD = E.vp[0] * E.dpr, HD = E.vp[1] * E.dpr, S = Math.floor(WD / 240);
  const vpH = rub ? Math.floor((HD - 58 * S) / E.dpr) : E.vp[1];
  const pg = await br.newPage({ viewport: { width: E.vp[0], height: vpH }, deviceScaleFactor: E.dpr, hasTouch: true });
  pg.on('pageerror', (e) => fel.push(`${lang} ${enh}: ${e.message}`));
  await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await pg.route('**/kitebell.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(VANNER) }));
  // en spelare en bit upp i tornet: 24 klockor ringda, några drakdelar, solgångsdraken, en svit och dagens torn klättrat
  await pg.addInitScript(() => {
    const d = new Date(), idag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    localStorage.setItem('kitebell.save', JSON.stringify({ v: 1, feathers: 640, rung: 23, parts: { glid: 2, dubbel: 1, magnet: 1 }, look: 'sol', looks: { lapp: 1, sol: 1 },
      best: 1490, gift: { i: 3, last: idag }, streak: { n: 6, last: idag, best: 6, freeze: '' }, daily: { [idag]: { done: true, best: 612, stars: 2, tries: 3 } },
      quests: { d: '', list: [] }, days: [idag], nick: 'Swift Wren', seen: { first: 1, tut: 1, offerNyckel: 1, offerSilke: 1, atGuide: 1, kedja: 1 }, sessions: 9,
      fstars: Object.fromEntries([3, 3, 2, 3, 1, 2, 3, 3, 2, 3, 2, 3, 1, 3, 2, 2, 3, 3, 1, 2, 3, 2, 3].map((v, i) => [i, v])), fallsAt: {}, falls: 4,
      // prestationerna är redan tagna, annars lägger sig deras ruta över rubrikerna
      ach: Object.fromEntries(['forsta', 'v10', 'v20', 'v30', 'v40', 'v50', 'v60', 'drake', 'glid300', 'svit7', 'dagens3', 'lyktor'].map((k) => [k, 1])),
      tot: { bells: 24, feathers: 1900, glide: 300 }, t0: Date.now() - 6 * 864e5 }));
    localStorage.setItem('kitebell.ljud', JSON.stringify({ music: false, sfx: false }));
  });
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}${(enh.startsWith('iphone') && !rub) || IAP ? '&notch' : ''}`);
  await pg.waitForFunction(() => window.__kb?.ready, null, { timeout: 20000 });
  await pg.waitForTimeout(800);
  const ev = (f, a) => pg.evaluate(f, a);
  const mapp = IAP ? path.join(ROOT, 'app', 'store', 'iap') : path.join(ROOT, 'app', 'store', 'skarmbilder', lang);
  fs.mkdirSync(mapp, { recursive: true });
  const modal = (m, data = null) => ev(([m, d]) => { const G = window.__kb.G; G.queue = []; G.modal = m; G.mdata = d; }, [m, data]);
  if (IAP) {
    await ev(() => window.__kb.goHome()); await modal('shop', {});
    await pg.waitForTimeout(4500);   // prestationsrutan vid start hinner försvinna
    // 1.1: rulla butiken så att de nya köpen (Norrskenspaketet, Klätterpaketet) syns i granskningsbilden
    if (process.argv[3] !== 'topp') { await pg.mouse.move(207, 560); await pg.mouse.down(); await pg.mouse.move(207, 330, { steps: 8 }); await pg.mouse.up(); await pg.waitForTimeout(500); }
    await pg.screenshot({ path: path.join(mapp, 'granskning.jpg'), type: 'jpeg', quality: 92 });
    console.log('✓ app/store/iap/granskning.jpg'); await pg.close(); continue;
  }
  let n = 0;
  const bild = async (vanta = 400) => {
    await pg.waitForTimeout(vanta);
    const fil = path.join(mapp, `${enh}-${++n}.png`);
    if (!rub) { await pg.screenshot({ path: fil }); return; }
    const png = (await pg.screenshot()).toString('base64');
    const ut = await ev(async ([png, txt, WD, HD, S]) => {
      const F = await import('/js/font.js'), { PAL } = await import('/js/gfx.js');
      const img = new Image(); img.src = 'data:image/png;base64,' + png; await img.decode();
      const cv = document.createElement('canvas'); cv.width = WD; cv.height = HD;
      const c = cv.getContext('2d'); c.imageSmoothingEnabled = false;
      const bandD = HD - img.height, LW = Math.floor(WD / S), LH = Math.ceil(bandD / S);
      // raden ritas i bildpunkter och förstoras S gånger utan utjämning
      const b = document.createElement('canvas'); b.width = LW; b.height = LH; const x = b.getContext('2d');
      x.fillStyle = PAL.ink1; x.fillRect(0, 0, LW, LH);
      x.fillStyle = PAL.ink2; for (let yy = 4; yy < LH - 4; yy += 8) for (let xx = (yy / 8) % 2 ? 0 : 8; xx < LW; xx += 16) x.fillRect(xx, yy, 15, 7);
      x.fillStyle = PAL.ink1; for (let yy = 4; yy < LH - 4; yy += 8) x.fillRect(0, yy + 7, LW, 1);
      x.fillStyle = PAL.gold2; x.fillRect(0, LH - 3, LW, 1); x.fillStyle = PAL.ink0; x.fillRect(0, LH - 2, LW, 2);
      let sc = 2, rader = F.wrap(txt, LW - 14, sc);
      if (rader.length > 2) { sc = 1; rader = F.wrap(txt, LW - 14, sc); }
      const lh = 12 * sc, y0 = Math.round((LH - 3 - rader.length * lh) / 2) + 2 * sc;
      rader.forEach((r, i) => F.text(x, r, LW / 2, y0 + i * lh, { align: 'c', scale: sc, color: PAL.cream0, outline: PAL.ink0 }));
      c.drawImage(b, 0, 0, LW * S, LH * S);
      c.drawImage(img, 0, bandD);
      return { url: cv.toDataURL('image/png'), saknas: [...txt].filter((ch) => ch !== ' ' && !F.known(ch)) };
    }, [png, rub[n - 1], WD, HD, S]);
    if (ut.saknas.length) fel.push(`${lang}: tecken saknas i typsnittet: ${ut.saknas.join('')}`);
    fs.writeFileSync(fil, Buffer.from(ut.url.split(',')[1], 'base64'));
  };
  const [cx, cy] = [E.vp[0] / 2, E.vp[1] * 0.6];
  const tap = async (hold = 60) => { await pg.mouse.move(cx, cy); await pg.mouse.down(); await pg.waitForTimeout(hold); await pg.mouse.up(); };

  // 1. Urverket: två hopp uppför, sedan ett hopp där draken bär henne (bilden tas mitt i glidet)
  // tiderna följer spelets egen klocka (R.t), inte datorns, så att en belastad dator ger samma bild. Träffas Wren tas bilden om
  const tid = (t) => pg.waitForFunction((t) => window.__kb.current().t >= t, t, { polling: 'raf', timeout: 60000 });
  const hel = () => ev(() => { const R = window.__kb.current(); return R.deadT == null && !R.W.ground; });
  const klattra = async (vaning, steg) => {
    for (let i = 0; ; i++) {
      await ev((v) => { window.__kb.G.modal = null; window.__kb.startClimb(v); }, vaning);
      await steg(); const fore = await hel(); if (fore) await bild(0);
      const efter = await hel(); await pg.mouse.up();
      if (fore && efter) return;
      if (fore) n--;
      if (i >= 9) throw new Error(`${lang} ${enh}: ingen hel hoppbild på tio försök`);
    }
  };
  await klattra(21, async () => { await tid(0.9); await tap(); await tid(1.66); await tap(); await tid(2.42); await pg.mouse.move(cx, cy); await pg.mouse.down(); await tid(3.07); });
  // 2. Lyktloftet (1.1): lyktavsatser, fladdermöss och Sparven som följer med, mitt i ett hopp
  await ev(() => { const S = window.__kb.S; S.rung = 44; S.pets = { sparv: 1 }; S.pet = 'sparv'; S.lyktor = { 0: 1, 1: 1, 2: 1 }; });
  await klattra(41, async () => { await tid(0.9); await tap(); await tid(1.76); await tap(); await tid(2.08); });
  await ev(() => { const S = window.__kb.S; S.rung = 23; S.pet = ''; S.pets = {}; S.lyktor = {}; });
  // 3. startskärmen med de väckta våningarna
  await ev(() => { window.__kb.goHome(); window.__kb.G.modal = null; window.__kb.G.queue = []; });
  await bild(900);
  // 4. kartan  5. ateljén  6. dagens torn med kompisarna
  await modal('map'); await bild(500);
  await modal('atelier'); await bild(500);
  await modal('dagens'); await bild(1200);
  console.log(`✓ ${lang} ${enh}: ${n} bilder`);
  await pg.close();
}
await br.close(); srv.close();
// App Store godtar inte alfakanal i 6,5"-platsen (18 dec: SPEC_MISMATCH på alla iphone65-bilder), och canvas och
// Playwright sparar RGBA: gör om allt till RGB
try {
  const { execFileSync } = await import('node:child_process');
  execFileSync('python', ['-c', "import glob,sys\nfrom PIL import Image\nfor f in glob.glob(sys.argv[1]+'/**/'+sys.argv[2]+'-*.png',recursive=True):\n  im=Image.open(f)\n  if im.mode!='RGB': im.convert('RGB').save(f,compress_level=7)", path.join(ROOT, 'app', 'store', 'skarmbilder', IAP ? 'en' : SPRAK.length === 1 ? SPRAK[0] : ''), ENHETER.length === 1 ? ENHETER[0] : '*'], { stdio: 'inherit' });
} catch (e) { fel.push('kunde inte ta bort alfakanalen: ' + e.message); }
console.log(fel.length ? fel.join('\n') : 'inga fel');
