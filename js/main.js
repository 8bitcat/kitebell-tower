// Kitebell Tower – start och huvudloop. Krokarna från klättringen (klocka, fall, dagens torn slut) delar ut
// belöningar, erbjudanden, notisfrågan och betygsfrågan i tur och ordning.
import { cv, ctx, V, resize } from './gfx.js';
import { initInput, begin, end } from './ui.js';
import { G, drawToast, say1 } from './app.js';
import { L } from './i18n.js';
import { S, isNew, persist, markDay, bumpStreak, owns, today, streakNow, questAdd, floorsWoken, newAchievements, givePet, queueOffer, checkpoint, dorr } from './state.js';
import { WORLDS, worldIdx, PETS, SAML, LOOKS, FROST, vinter, vinterNyckel } from './data.js';
import { gcStart, gcPoang, gcPrestation } from './gamecenter.js';
import { drawHome, drawModal, noModal, goHome, productName, initPaste } from './screens.js';
import { startClimb, startDaily, startFloor, initClimbInput, updateClimb, drawClimb, current, MAIN } from './climb.js';
import { starsFor, dailyTower } from './daily.js';
import { unlock, music, ambience, play } from './sound.js';
import { startShop } from './shop.js';
import { startNotify, canAsk } from './notify.js';
import { happyMoment } from './rate.js';
import { startaAppuppdatering, appinfo, vidAppinfo } from './appupdate.js';
import { shareInvite } from './share.js';
import { vanner } from './vanner.js';
import { VERSION, STATS_APP } from './config.js';

S.sessions = (S.sessions | 0) + 1; persist();
try { window.stats8?.start(STATS_APP, { version: VERSION, befintlig: false }); } catch { /* ingen statistik */ }
startaAppuppdatering();
const visaInfo = () => appinfo().then((i) => { G.appinfo = [i.app && `app ${i.app}`, i.vantar && `→ ${i.vantar}`].filter(Boolean).join(' '); }).catch(() => {});
visaInfo(); vidAppinfo(visaInfo);

G.invite = () => { const k = vanner.kod(); if (!k) { say1(L(['No connection to the server right now.', 'Ingen kontakt med servern just nu.']), 'bad'); return; } shareInvite(k); G.st8('bjud_in'); };
const MILES = new Set([1, 2, 3, 5, 10, 15, 20, 30, 40, 50, 75, 100]);
// prestationer (1.1): nya visas som en kort rad och skickas till Game Center
const ach = () => { for (const a of newAchievements()) { gcPrestation(a.id); play('del_ny', 0.7); say1(L(['Achievement: {0}', 'Prestation: {0}'], L(a.name))); G.st8('prest_' + a.id); } };
const questDone = (Q) => { if (Q) { play('del_ny', 0.6); say1(L(['Task done! Collect it in Daily.', 'Uppdrag klart! Hämta det under Dagens.'])); } };

// en klocka ringde i huvudtornet (k = våningsindex; våning k+1 är nu väckt)
G.onBell = (k) => {
  markDay();
  const st = bumpStreak(), fl = k + 1;
  questDone(questAdd('klockor', 1));
  if (MILES.has(fl)) { G.st8('vaning_' + fl); window.balans8?.niva(fl); }
  if (S.tot.bells === 1) { G.st8('forsta_vinst'); if (canAsk()) G.show('notis'); }
  // slutet (s6): klockan högst upp i Klockspelet (våningsindex 58, sedan står man på våning 60) ringer det stora klockspelet. Klockspelsdraken + 500 fjädrar
  if (fl === 59) {
    S.looks.klockspel = 1; S.feathers += 500; persist();
    play('varld'); setTimeout(() => play('klocka'), 700); setTimeout(() => play('samling', 0.8), 1600);
    G.show('slut', {});
    G.st8('slutet'); happyMoment('varld', S.days.length);
  } else if (fl % 10 === 0) {
  // ny värld var tionde våning: en större ruta med en bit av den nya väggen (u6)
    const wi = worldIdx(fl + 1);
    play('varld');
    G.show('world', { world: wi, fl });
    G.st8('varld_' + fl);
    happyMoment('varld', S.days.length);
  }
  // erbjudandena läggs som ett kort på startskärmen och avbryter aldrig klättringen (u4, rapporten 18 dec)
  // Klätterpaketet erbjuds en gång när våning 10 är väckt; kortet ligger kvar i 72 timmar (p4)
  if (fl === 10 && !owns('startpaket') && !S.seen.offerStart) { S.seen.offerStart = 1; queueOffer('startpaket', 72 * 3600e3); G.st8('erbj_startpaket'); }
  // Klockringarens nyckel erbjuds när Urverket nås (våning 20)
  if (fl === 20 && !owns('nyckel') && !S.seen.offerNyckel) { S.seen.offerNyckel = 1; queueOffer('nyckel'); G.st8('erbj_nyckel'); }
  if (st.milestone) { play('streak'); G.show('reward', { icon: 'streak', title: L(['{0} days with bells!', '{0} dagar med klockor!'], st.milestone), body: L(['The bells ring for you. See you another day!', 'Klockorna ringer för dig. Vi ses en annan dag!']) }); }
  // 1.1: Lyktloftet ger sparven, och Norrskenspaketet erbjuds en gång lite längre upp
  if (fl === 40 && givePet('sparv')) { G.show('reward', { pet: 'sparv', title: L(PETS.sparv.name), body: L(['A new companion flies with you! Change it under Looks in the Workshop.', 'En ny följeslagare flyger med dig! Byt under Utseende i Ateljén.']) }); G.st8('pet_sparv'); }
  if (fl === 43 && !owns('norrsken') && !S.seen.offerNorrsken) { S.seen.offerNorrsken = 1; queueOffer('norrsken'); G.st8('erbj_norrsken'); }
  gcPoang('vaningar', fl);
  ach();
};
// en klocka som redan är väckt (man klättrar om medan dörren är stängd): dagen och uppdragen räknas ändå
G.onOldBell = () => { markDay(); bumpStreak(); questDone(questAdd('klockor', 1)); };
// dörren till nästa värld är stängd (1.4): klättringen slutar vid klockan och rutan säger vad som saknas
G.onDoor = (d) => { const m = [G.modal, G.mdata]; goHome(); if (m[0]) G.show(...m); G.show('dorr', d); G.st8('dorr_' + (d.w + 1)); };
// en lykta i Lyktloftet (1.1); alla tio = lyktdraken, lilla malen och 300 fjädrar
G.onLantern = (alla) => {
  G.st8('lykta');
  if (!alla) return;
  S.looks.lykta = 1; givePet('mal'); S.feathers += 300; persist();
  play('samling');
  G.show('reward', { pet: 'mal', title: L(['All ten lanterns!', 'Alla tio lyktor!']), body: L(['The Lantern kite, the Little moth and 300 feathers are yours.', 'Lyktdraken, Lilla malen och 300 fjädrar är dina.']) });
  G.st8('lyktor_alla'); happyMoment('lyktor', S.days.length); ach();
};
// Wren föll (f = våningsindex, n = antal fall där). Silkesdraken erbjuds efter tre fall på samma våning, tidigast session 3
G.onFall = (f, n) => {
  if (n === 1 && f < 60) G.st8('fall_v' + (f + 1));   // första fallet på varje våning (p6): var spelarna fastnar
  if (n >= 3 && S.sessions >= 3 && !owns('silke') && !S.seen.offerSilke) {
    S.seen.offerSilke = 1; queueOffer('silke');
    G.st8('erbj_silke');
  }
};
// en samling är komplett (s7): världens drake och 200 fjädrar
G.onCollection = (w) => {
  const sm = SAML[w]; if (!sm) return;
  S.looks[sm.look] = 1; S.feathers += 200; persist();
  play('samling');
  G.show('reward', { icon: 'kite', title: L(sm.name) + ' 10/10!', body: L(['The {0} and 200 feathers are yours. Pick it under Looks in the Workshop.', '{0} och 200 fjädrar är dina. Välj den under Utseende i Ateljén.'], L(LOOKS[sm.look].name)) });
  G.st8('samling_' + w); happyMoment('samling', S.days.length); ach();
};
// Vinterklockorna (s1): alla tolv frostklockor
G.onFrost = () => {
  S.looks[FROST.look] = 1; S.feathers += 300; persist();
  play('samling');
  G.show('reward', { icon: 'kite', title: L(FROST.name) + ' 12/12!', body: L(['The {0} and 300 feathers are yours. Pick it under Looks in the Workshop.', '{0} och 300 fjädrar är dina. Välj den under Utseende i Ateljén.'], L(LOOKS[FROST.look].name)) });
  G.st8('frost_klar'); happyMoment('frost', S.days.length); ach();
};
// stjärnloppet klart (s2): tillbaka till tornet och resultatrutan
G.onFloorDone = (o) => {
  markDay(); bumpStreak(); questDone(questAdd('klockor', 1));
  goHome(); G.show('fresult', o);
  G.st8('stjarna_' + o.stars);
};
G.onPartFull = () => { happyMoment('del', S.days.length); ach(); };
// dagens torn slut: spara bästa höjden, rapportera till kompisarna, uppdrag, svit och resultatrutan
G.onDailyOver = (o) => {
  markDay();
  const st = bumpStreak(), t = today(), prev = S.daily[t];
  const best = Math.max(prev?.best | 0, o.m), record = !prev?.done || o.m > (prev.best | 0);
  S.daily[t] = { done: true, best, stars: starsFor(best), tries: (prev?.tries || 0) + 1 };
  persist();
  questDone(questAdd('dagens', 1)); questDone(questAdd('hojd', best));
  G.st8(prev?.done ? 'dagens_igen' : 'dagens_klar');
  if (record) vanner.rapportera({ dag: t, stjarnor: S.daily[t].stars, tips: best, ledtradar: S.daily[t].tries, streak: streakNow(), rang: floorsWoken() });
  goHome();
  G.show('dresult', { ...o, best, record: record && !!prev?.done, bestStars: S.daily[t].stars });
  if (st.milestone) { play('streak'); G.show('reward', { icon: 'streak', title: L(['{0} days with bells!', '{0} dagar med klockor!'], st.milestone), body: L(['The bells ring for you. See you another day!', 'Klockorna ringer för dig. Vi ses en annan dag!']) }); }
  if (record && prev?.done) { play('rekord'); happyMoment('rekord', S.days.length); }
  if (o.stars === 3) G.st8('dagens_3');
  gcPoang('dagens', best);
  ach();
};
// veckans torn klart (s8)
G.onWeeklyOver = (o) => {
  markDay();
  const prev = S.veckan[o.week], best = Math.max(prev?.best | 0, o.m), record = !!prev && o.m > (prev.best | 0);
  S.veckan[o.week] = { best, tries: (prev?.tries || 0) + 1 };
  persist();
  G.st8(prev ? 'veckan_igen' : 'veckan_klar');
  goHome();
  G.show('wresult', { ...o, best, record });
  if (record) { play('rekord'); happyMoment('rekord', S.days.length); }
  gcPoang('veckan', best);
  ach();
};
G.onScreen = () => {};

// ---------- start ----------
let ready = false;
resize(); initInput(cv); initClimbInput(cv); initPaste(cv);
window.addEventListener('resize', resize); window.addEventListener('orientationchange', () => setTimeout(resize, 200));
const firstTouch = () => { unlock(); if (ready) music(G.screen === 'climb' ? 'klattra' : 'meny'); window.removeEventListener('pointerdown', firstTouch); };
window.addEventListener('pointerdown', firstTouch);

function boot() {
  ready = true;
  markDay();
  startShop((k) => { if (k) G.show('reward', { icon: 'check', title: productName(k), body: L(['Thank you! Your purchase is ready.', 'Tack! Ditt köp är klart.']) }); });
  startNotify((djup) => { if (G.screen !== 'climb') { if (djup === 'dagens') G.show('dagens'); } });
  ambience('amb_torn'); music('meny');
  // p6: när en session slutar (appen läggs undan)
  let borta = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) { borta = Date.now(); G.st8('session_slut'); } else if (borta && Date.now() - borta > 18e5) G._slot = null; });
  gcStart().then(ach).catch(() => {});
  // 1.1: berätta om det nya för den som spelat förut (en gång). Nya spelare hittar det själva
  // s6: Klockspelet, den sjätte världen. Den som redan klättrat förbi våning 60 får slutet direkt (och draken)
  if (!S.seen.ny12) {
    S.seen.ny12 = 1; S.seen.ny11 = 1; persist();
    if (!isNew && S.sessions > 1) {
      if (S.rung >= 58) { S.looks.klockspel = 1; S.feathers += 500; persist(); G.show('slut', {}); G.st8('slutet_efterhand'); }
      else G.show('reward', { world: 5, title: L(['New: the Carillon', 'Nytt: Klockspelet']), body: L(['A sixth world at the very top (floors 50–59) and an ending when the great carillon rings on floor 60.', 'En sjätte värld allra högst upp (våning 50–59) och ett slut när det stora klockspelet ringer på våning 60.']) });
      G.st8('nytt_12');
    }
  }
  if (!S.seen.ny11) { S.seen.ny11 = 1; persist(); if (!isNew && S.sessions > 1) { G.show('reward', { icon: 'lantern', title: L(['New: the Lantern Loft', 'Nytt: Lyktloftet']), body: L(['A fifth world at the top of the tower, ten lanterns to find, companions, new kites and achievements.', 'En femte värld högst upp i tornet, tio lyktor att hitta, följeslagare, nya drakar och prestationer.']) }); G.st8('nytt_11'); } }
  // 1.4: rummen, åtta drakar och dagens vind. Den som spelat förut har alla dörrar öppna (S.fri)
  if (!S.seen.ny14) { S.seen.ny14 = 1; persist(); if (S.fri) { G.show('reward', { icon: 'atelier', title: L(['New: the rooms', 'Nytt: rummen']), body: L(["Furnish the tower folk's rooms in the Workshop, find eight new kites, and meet a new wind in today's tower every day.", 'Inred invånarnas rum i Ateljén, hitta åtta nya drakar och möt en ny vind i dagens torn varje dag.']) }); G.st8('nytt_14'); } }
  // Vinterklockorna (s1): en gång per vinter, inte vid allra första starten (då går spelet rakt in i guiden)
  const vk = vinterNyckel();
  if (vinter() && !S.seen[vk] && !isNew) { S.seen[vk] = 1; persist(); G.show('reward', { icon: 'bell', title: L(['Winter Bells', 'Vinterklockorna']), body: L(['Snow has reached the tower! Find the twelve frost bells on floors 2, 6, 10 … 46 before February to earn the Winter kite.', 'Snön har nått tornet! Hitta de tolv frostklockorna på våning 2, 6, 10 … 46 före februari och få Vinterdraken.']) }); G.st8('vinter_start'); }
  // första starten går rakt in på våning 1 med guiden (ingen inloggning, inga frågor)
  if (isNew && !S.seen.first) { S.seen.first = 1; persist(); G.st8('intro_start'); startClimb(0); }
  // djuplänk kitebell://v/<kod> lägger till en kompis
  try {
    const App = window.Capacitor?.Plugins?.App;
    App?.addListener?.('appUrlOpen', async (e) => { const k = vanner.kodUrLank?.(e?.url || ''); if (!k) return; const res = await vanner.laggTill(k); if (res?.ok) { say1(L(['Friend added!', 'Kompis tillagd!'])); G.show('friends'); } });
  } catch { /* ok */ }
}
boot();

let last = performance.now();
// ?fart=4 snabbar upp tiden (bara för proven)
const FART = (() => { try { const f = Number(new URLSearchParams(location.search).get('fart')); return f > 0 && f <= 10 ? f : 1; } catch { return 1; } })();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000) * FART; last = now; G.t += dt; if (!document.hidden) window.balans8?.tick(dt / FART);
  ctx.imageSmoothingEnabled = false;
  begin();
  if (G.screen === 'climb') { updateClimb(dt); drawClimb(ctx); } else drawHome(ctx);
  if (G.modal) drawModal(ctx); else noModal();
  if (!window.__utanHud) drawToast(ctx);
  end();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
// för proven (tools/*.mjs)
window.__kb = { G, S, V, current, startClimb, startDaily, startFloor, goHome, persist, MAIN, dailyTower, today, checkpoint, dorr, get ready() { return ready; } };
