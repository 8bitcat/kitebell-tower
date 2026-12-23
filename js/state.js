// Sparläget (kitebell.save) och köpen (kitebell.kop, för sig så att inget i spelet kan ta bort ett köp).
import { PARTS, LOOKS, GIFTS, QUESTS, NICK_A, NICK_B, FLOOR_H, PX_PER_M, LANTERNS, ACH } from './data.js';
import { rng, hashStr } from './world.js';
import { RUM, rumPris, DORRAR, RUMFOLK } from './balans.js';

const KEY = 'kitebell.save', KOP_KEY = 'kitebell.kop';
const fresh = () => ({
  v: 1, feathers: 0, rung: -1, parts: { glid: 0, dubbel: 0, magnet: 0 }, look: 'lapp', looks: { lapp: 1 },
  best: 0, gift: { i: 0, last: '' }, streak: { n: 0, last: '', best: 0, freeze: '' }, daily: {}, quests: { d: '', list: [] },
  days: [], nick: '', seen: {}, sessions: 0, fallsAt: {}, falls: 0, tot: { bells: 0, feathers: 0, glide: 0 }, t0: Date.now(),
  // 1.1: lyktorna (index 0–9), följeslagarna, vald följeslagare, prestationerna (id → tid) och senast sedda «Nytt»
  lyktor: {}, pets: {}, pet: '', ach: {}, nySett: '',
  // 1.1.3: erbjudanden som väntar på startskärmen (u4) i stället för att avbryta klättringen
  offers: [],
  // 1.1.4: samlingarna (s7, världens id → index → 1) och stjärnorna per våning (s2: våningsindex → stjärnor / bästa tid)
  saml: {}, fstars: {}, ftime: {}, frost: {}, veckan: {},
  // 1.4 (balansen 23 dec): rummen (våningsindex → 1 inrett, 2 pyntat). fri = den som spelade före dörrarna har alla världar öppna
  rum: {}, fri: 0,
});
function read() {
  try { const f = fresh(), g = JSON.parse(localStorage.getItem(KEY) || 'null'), s = { ...f, ...(g || {}) }; if (g && !g.rum) s.fri = 1; s.parts = { ...f.parts, ...s.parts }; s.tot = { ...f.tot, ...s.tot }; for (const k of ['lyktor', 'pets', 'ach', 'seen', 'looks', 'saml', 'fstars', 'ftime', 'frost', 'veckan', 'rum']) s[k] = s[k] || {}; if (!Array.isArray(s.offers)) s.offers = []; return s; } catch { return fresh(); }
}
export const S = read();
export const isNew = !localStorage.getItem(KEY);
export function persist() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* ingen lagring */ } }

const pad = (n) => String(n).padStart(2, '0');
export const dateStr = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
let fake = null;
try { const q = new URLSearchParams(location.search).get('dag'); if (/^\d{4}-\d\d-\d\d$/.test(q || '')) fake = q; } catch { /* ok */ }
export const today = () => fake || dateStr();
export const addDays = (date, n) => { const d = new Date(date + 'T12:00:00'); d.setDate(d.getDate() + n); return dateStr(d); };
export function weekOf(date) { const d = new Date(date + 'T12:00:00'); const day = (d.getDay() + 6) % 7; d.setDate(d.getDate() - day + 3); const w1 = new Date(d.getFullYear(), 0, 4); return `${d.getFullYear()}-W${pad(1 + Math.round(((d - w1) / 864e5 - 3 + ((w1.getDay() + 6) % 7)) / 7))}`; }
export function markDay() { const t = today(); if (!S.days.includes(t)) { S.days.push(t); if (S.days.length > 400) S.days.shift(); persist(); } }
export const meters = (y) => Math.max(0, Math.floor(y / PX_PER_M));

// ---------- tornet ----------
export const checkpoint = () => S.rung + 1;                 // våningsindex man börjar på (golvet ovanför senaste klockan)
export const floorsWoken = () => S.rung + 1;
export const bestM = () => Math.max(S.best, meters(checkpoint() * FLOOR_H));

// ---------- draken ----------
export const kite = () => ({ glide: S.parts.glid, dubbel: S.parts.dubbel, magnet: S.parts.magnet, silk: !!kop.own.silke });
export const partCost = (id) => { const p = PARTS.find((x) => x.id === id), lv = S.parts[id] | 0; return lv < p.cost.length ? p.cost[lv] : null; };
export function buyPart(id) { const c = partCost(id); if (c == null || S.feathers < c) return false; S.feathers -= c; S.parts[id]++; persist(); return true; }
// den billigaste delen som inte är full (dag 7-gåvan och mysterielådan ger en nivå av den)
export function cheapestPart() { let best = null; for (const p of PARTS) { const c = partCost(p.id); if (c != null && (!best || c < best.c)) best = { id: p.id, c }; } return best?.id || null; }
export const hasLook = (k) => !!S.looks[k] || (k === 'regnbage' && !!kop.own.silke) || (k === 'norrsken' && !!kop.own.norrsken);
// nattdraken köps för fjädrar i ateljén
export function buyLook(k) { const c = LOOKS[k]?.cost; if (!c || hasLook(k) || S.feathers < c) return false; S.feathers -= c; S.looks[k] = 1; S.look = k; persist(); return true; }
// följeslagarna (1.1)
export const hasPet = (k) => !!S.pets[k] || (k === 'uggla' && !!kop.own.norrsken) || (k === 'sparv' && !!kop.own.startpaket) || (RUMFOLK.includes(k) && rumKlar(RUMFOLK.indexOf(k)));
export const petOf = () => (S.pet && hasPet(S.pet) ? S.pet : null);
export function givePet(k) { if (S.pets[k]) return false; S.pets[k] = 1; if (!S.pet) S.pet = k; persist(); return true; }
// lyktsamlingen (1.1)
export const lanternCount = () => Object.keys(S.lyktor).length;
export function takeLantern(i) { if (S.lyktor[i]) return 0; S.lyktor[i] = 1; persist(); return lanternCount() >= LANTERNS ? 2 : 1; }
export const lookOf = () => LOOKS[hasLook(S.look) ? S.look : 'lapp'];
// samlingarna (s7). → 0 redan tagen, 1 ny, 2 samlingen är komplett
// Vinterklockorna (s1): 2 = alla tolv
export const frostCount = () => Object.keys(S.frost || {}).length;
export function takeFrost(i) { S.frost = S.frost || {}; if (S.frost[i]) return 0; S.frost[i] = 1; persist(); return frostCount() >= 12 ? 2 : 1; }
export const itemCount = (w) => Object.keys(S.saml[w] || {}).length;
export function takeItem(w, i) { const s = (S.saml[w] = S.saml[w] || {}); if (s[i]) return 0; s[i] = 1; persist(); return Object.keys(s).length >= 10 ? 2 : 1; }
// stjärnor per våning (s2): tre stjärnor under t3 sekunder, två under t3 + 8, en för att ringa klockan
export const starTimes = (f) => { const t3 = Math.round((13 + Math.min(6, f * 0.12)) * 2) / 2; return [t3 + 8, t3]; };
export const starsForTime = (f, t) => { const [t2, t3] = starTimes(f); return t <= t3 ? 3 : t <= t2 ? 2 : 1; };
export function floorTime(f, t) {
  const stars = starsForTime(f, t), prev = S.ftime[f], newBest = prev == null || t < prev;
  if (newBest) S.ftime[f] = Math.round(t * 10) / 10;
  S.fstars[f] = Math.max(S.fstars[f] | 0, stars); persist();
  return { stars, best: S.ftime[f], newBest, prev };
}
export const featherMul = () => (kop.own.nyckel ? 2 : 1);

// prestationerna (1.1): räknas fram ur sparläget. → de som är nya sedan förra gången
export function newAchievements() {
  const fl = S.rung + 1, full = PARTS.some((p) => (S.parts[p.id] | 0) >= p.cost.length);
  const have = { forsta: S.tot.bells >= 1, v10: fl >= 10, v20: fl >= 20, v30: fl >= 30, v40: fl >= 40, v50: fl >= 50, v60: fl >= 59, lyktor: lanternCount() >= LANTERNS,
    glid300: S.tot.glide >= 300, svit7: S.streak.best >= 7, dagens3: Object.values(S.daily).some((d) => d.stars >= 3), drake: full };
  const out = [];
  for (const a of ACH) if (have[a.id] && !S.ach[a.id]) { S.ach[a.id] = Date.now(); out.push(a); }
  if (out.length) persist();
  return out;
}

// ---------- rummen (1.4): invånaren på varje väckt våning vill ha en möbel (nivå 1) och pynt (nivå 2) ----------
export const rumLv = (f) => S.rum[f] | 0;
export const rumKost = (f) => (f < RUM.n && rumLv(f) < 2 ? rumPris(f, rumLv(f) + 1) : null);
// de rum som går att inreda nu (väckta våningar), billigast först
export function rumLista() { const l = []; for (let f = 0; f <= Math.min(S.rung, RUM.n - 1); f++) { const c = rumKost(f); if (c != null) l.push({ f, lv: rumLv(f) + 1, c }); } return l.sort((a, b) => a.c - b.c || a.f - b.f); }
export function buyRum(f) { const c = rumKost(f); if (c == null || f > S.rung || S.feathers < c) return false; S.feathers -= c; S.rum[f] = rumLv(f) + 1; persist(); return true; }
export const rumAntal = () => Object.keys(S.rum).length;
export const rumPynt = () => Object.values(S.rum).filter((v) => v > 1).length;
// våningarna i värld w (0–5) som har rum
const rumVan = (w) => Array.from({ length: RUM.n }, (_, f) => f).filter((f) => Math.floor((f + 1) / 10) === w);
export const rumKlar = (w) => rumVan(w).every((f) => (S.rum[f] | 0) >= 2);
// dörren till nästa värld: öppnas när så många rum är inredda. → { w, har, krav } när den är stängd framför våning f, annars null
export function dorr(f = checkpoint()) {
  if (S.fri || f <= S.rung || (f + 1) % 10 !== 0) return null;
  const w = (f + 1) / 10, krav = DORRAR[w - 1];
  return krav == null || rumAntal() >= krav ? null : { w, har: rumAntal(), krav };
}
// här börjar KLÄTTRA: vid klockan, eller från världens första våning när dörren ovanför är stängd
export const startVaning = () => { const f = checkpoint(), d = dorr(f); return d ? Math.max(0, d.w * 10 - 11) : f; };

// ---------- sviten: antal dagar med minst en ringd klocka eller dagens torn. En missad dag tar aldrig bort något (1.4) ----------
export const streakNow = () => (S.streak.last ? S.streak.n : 0);
export const playedToday = () => S.streak.last === today();
export function bumpStreak() {
  const t = today(), s = S.streak;
  if (s.last === t) return { n: s.n };
  s.n++;
  s.last = t; s.best = Math.max(s.best, s.n); persist();
  return { n: s.n, milestone: [3, 7, 14, 30, 50, 100].includes(s.n) ? s.n : 0 };
}

// ---------- dagens gåva: sju kort, ett per dag man kommer. En missad dag tar inte bort något ----------
export const giftReady = () => S.gift.last !== today();
// sviten ger 10 % mer per dag i rad, högst dubbelt. → hur många fjädrar sviten lägger till på dagens kort (u5)
const giftMul = () => 1 + Math.min(1, Math.max(0, streakNow() - 1) * 0.1);
export function giftBonus() { const g = GIFTS[S.gift.i % 7]; return g.f ? Math.round(g.f * giftMul()) - g.f : 0; }
export function takeGift() {
  if (!giftReady()) return null;
  const g = GIFTS[S.gift.i % 7], day = (S.gift.i % 7) + 1, out = { day, f: 0 };
  const mul = giftMul();
  if (g.f) out.f += Math.round(g.f * mul);
  if (g.box) { const r = rng(hashStr('box' + today()))(); if (r < 0.3 && cheapestPart()) { out.part = cheapestPart(); S.parts[out.part]++; } else out.f += 60 + Math.round(r * 120); }
  if (g.part) { const p = cheapestPart(); if (p) { out.part = p; S.parts[p]++; } else out.f += 300; if (!S.looks.sol) { S.looks.sol = 1; out.look = 'sol'; } }
  S.feathers += out.f;
  S.gift.i++; S.gift.last = today();
  persist();
  return out;
}

// ---------- invånarnas uppdrag: tre om dagen, samma för alla samma dag ----------
export function quests() {
  const t = today();
  if (S.quests.d !== t) {
    const r = rng(hashStr('uppdrag-' + t)), pool = QUESTS.slice(), list = [], keys = new Set();
    while (list.length < 3 && pool.length) {
      const q = pool.splice(Math.floor(r() * pool.length), 1)[0], k = q.key || q.id;
      if (keys.has(k)) continue;
      keys.add(k); list.push({ id: q.id, have: 0, taken: false });
    }
    S.quests = { d: t, list }; persist();
  }
  return S.quests.list.map((q) => ({ ...QUESTS.find((x) => x.id === q.id), ...q }));
}
// räkna upp ett uppdrag: kind = 'klockor' | 'fjadrar' | 'glid' | 'vind' | 'dagens' | 'hojd' (hojd: sätt i stället för att lägga till)
export function questAdd(kind, n = 1) {
  quests();
  let done = null;
  for (const q of S.quests.list) {
    const Q = QUESTS.find((x) => x.id === q.id), k = Q.key || Q.id;
    if (k !== kind) continue;
    const before = q.have;
    q.have = kind === 'hojd' ? Math.max(q.have, n) : q.have + n;
    if (before < Q.n && q.have >= Q.n) done = Q;
  }
  persist();
  return done;
}
export function takeQuest(id) {
  const q = S.quests.list.find((x) => x.id === id), Q = QUESTS.find((x) => x.id === id);
  if (!q || q.taken || q.have < Q.n) return 0;
  q.taken = true; S.feathers += Q.f; persist();
  return Q.f;
}
export const questReady = () => quests().some((q) => !q.taken && q.have >= q.n);

// ---------- smeknamn ----------
export function nick() { if (!S.nick) rollNick(); return S.nick; }
export function rollNick() { S.nick = NICK_A[Math.floor(Math.random() * NICK_A.length)] + ' ' + NICK_B[Math.floor(Math.random() * NICK_B.length)]; persist(); return S.nick; }

// ---------- erbjudanden på startskärmen (u4): ett kort ovanför KLÄTTRA, med Visa och Inte nu ----------
// ms = hur länge kortet ligger kvar (0 = tills spelaren svarar). Köpet finns alltid kvar i butiken.
export function queueOffer(k, ms = 0) { if (S.offers.some((o) => o.k === k)) return false; S.offers.push({ k, t: Date.now(), until: ms ? Date.now() + ms : 0 }); persist(); return true; }
export function dropOffer(k) { S.offers = S.offers.filter((o) => o.k !== k); persist(); }

// ---------- köpen ----------
// usd = reservpriset som visas tills StoreKit har svarat (StoreKit visar spelarens egen valuta)
export const PRODUCTS = {
  nyckel: { once: true, usd: '$3.99', icon: 'key' },
  silke: { once: true, usd: '$1.99', icon: 'kite' },
  fjaderkorg: { once: false, usd: '$1.49', icon: 'basket' },
  // 1.1
  norrsken: { once: true, usd: '$1.99', icon: 'kite', ny: true },
  startpaket: { once: true, usd: '$0.99', icon: 'gift', ny: true },
};
export const ORDER = ['startpaket', 'nyckel', 'silke', 'norrsken', 'fjaderkorg'];   // startpaket, permanent, valuta
function readKop() { try { const k = JSON.parse(localStorage.getItem(KOP_KEY) || '{}'); return { own: k.own || {}, tx: k.tx || [] }; } catch { return { own: {}, tx: [] }; } }
export const kop = readKop();
export function persistKop() { try { localStorage.setItem(KOP_KEY, JSON.stringify(kop)); } catch { /* ok */ } }
let unlockAll = false;
try { unlockAll = !window.Capacitor?.isNativePlatform?.() && new URLSearchParams(location.search).has('allt'); } catch { /* ok */ }
if (unlockAll) { kop.own.nyckel = true; kop.own.silke = true; }
export const owns = (k) => !!kop.own[k];
export function grantProduct(k) {
  const p = PRODUCTS[k];
  if (!p) return false;
  if (p.once && kop.own[k]) return false;
  if (p.once) kop.own[k] = true;
  if (k === 'fjaderkorg') { S.feathers += 800; persist(); }
  if (k === 'silke') { S.look = 'regnbage'; persist(); }
  if (k === 'norrsken') { S.look = 'norrsken'; S.pet = 'uggla'; persist(); }
  // startpaketet: 600 fjädrar en gång, soluppgångsdraken och sparven direkt
  if (k === 'startpaket') { if (!S.seen.startFjadrar) { S.seen.startFjadrar = 1; S.feathers += 600; } S.looks.sol = 1; if (!S.pet) S.pet = 'sparv'; persist(); }
  persistKop();
  return true;
}
export function revokeProduct(k) { if (kop.own[k]) { delete kop.own[k]; persistKop(); } }
