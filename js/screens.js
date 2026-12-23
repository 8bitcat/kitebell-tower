// Startskärmen (tornet med Wren och den stora KLÄTTRA-knappen) och alla rutor: paus, tornkartan, ateljén,
// dagens gåva, sviten, dagens torn med uppdragen, resultatet, butiken, kompisar, inställningar, guiden,
// fler spel, notisfrågan och belöningar. Allt nås inom två tryck från startskärmen.
import { V, PAL, rect, panel, spr, disc, glow, sky, wind, rnd, icon, mix, shadow, selout, lighten, darken, SHADE, line, pennant, VEIL } from './gfx.js';
import { text, para, textW, wrap, LINE } from './font.js';
import { hit, button, iconButton, modal, scroll, endScroll, dot, modalLift, block } from './ui.js';
import { drawItem, snow } from './items.js';
import { G, say1 } from './app.js';
import { L, LANG, LANGS, setLang, langName } from './i18n.js';
import { play, music, ambience, musicOn, soundOn, setMusic, setSfx } from './sound.js';
import { WORLDS, FOLK, PARTS, LOOKS, GIFTS, MORE, FLOOR_H, worldOf, worldIdx, PETS, ACH, NY, LANTERNS, SAML, FROST, vinter } from './data.js';
import {
  S, persist, today, checkpoint, floorsWoken, bestM, partCost, buyPart, hasLook, lookOf, streakNow, giftReady, takeGift,
  quests, takeQuest, questReady, nick, rollNick, owns, ORDER, PRODUCTS, meters, buyLook, hasPet, petOf, lanternCount,
  giftBonus, dropOffer, itemCount, starTimes, dorr, rumLista, buyRum, rumAntal, rumPynt, rumKlar,
} from './state.js';
import { gcVisa, gcFinns } from './gamecenter.js';
import { buy, restore, priceText, canBuy, offered, fjaderPris } from './shop.js';
import { RUM, MOBLER, DORRAR, RUMFOLK } from './balans.js';
import { mobelBild } from './mobler.js';
import { askOnce, declineAsk, notisOn, setNotis } from './notify.js';
import { vanner } from './vanner.js';
import { VERSION, WEB, APP_STORE_ID } from './config.js';
import { startClimb, startDaily, startFloor, startWeekly, fmtT, current, kiteTail } from './climb.js';
import { himmel, molnBild, landskap, hemVaning, takBild, HB, vaggBild, fonsterBild, FON, sakBild, golvBild, bjalkeBild, avsatsBild, AV } from './tornet.js';
import { dayNo, STARS, weeklyTower, vindFor } from './daily.js';
import { shareResult } from './share.js';

const openUrl = (u) => { try { window.open(u, '_blank'); } catch { /* ok */ } };
const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const FOLKS = ['ivy', 'cloud', 'clock', 'storm', 'lantern', 'chime'];
function bar(c, x, y, w, f, col = PAL.grn1) { rect(c, x, y, w, 7, PAL.tra4); rect(c, x + 1, y + 1, w - 2, 5, PAL.tra3); const fw = Math.round((w - 2) * Math.max(0, Math.min(1, f))); rect(c, x + 1, y + 1, fw, 5, col); rect(c, x + 1, y + 1, fw, 1, PAL.cream0); }
// «Nytt»-märket (1.1): en liten röd lapp
function nyTag(c, x, y) { const t = L(['NEW', 'NY']), w = textW(t) + 6; rect(c, x, y, w, 10, selout(PAL.red2)); rect(c, x + 1, y + 1, w - 2, 8, PAL.red1); text(c, t, x + w / 2, y + 2, { align: 'c', color: PAL.cream0 }); }
const nyOsedd = () => S.nySett !== NY;
function stars(c, n, x, y) { for (let i = 0; i < 3; i++) text(c, i < n ? '★' : '☆', x + i * 9, y, { color: i < n ? PAL.gold2 : PAL.st2 }); }
export const productName = (k) => L(PTEXT[k].name);
export function goHome() { G.go('home'); if (!rumLista().length && !PARTS.some((p) => partCost(p.id) != null) && !Object.keys(LOOKS).some((k) => LOOKS[k].cost && !hasLook(k))) window.balans8?.ingetAttKopa(); music('meny'); ambience('amb_torn'); }
export function playDaily() { G.show('dagens'); }

// ---------- startskärmen ----------
export function drawHome(c) {
  const t = G.t, cp = checkpoint(), w = worldOf(cp + 1), wi = WORLDS.indexOf(w);
  const fh = 34, baseY = V.H - V.bot - 112, tx = Math.round(V.W / 2 - HB / 2) - 5, lo = Math.max(0, cp - 3);
  himmel(c, V.W, V.H, wi);
  if (wi === 4) for (let i = 0; i < 46; i++) if (Math.floor(t * 2 + i) % 9) rect(c, Math.floor(rnd(i * 13 + 5) * V.W), Math.floor(rnd(i * 7 + 2) * V.H * 0.7), 1, 1, PAL.cream0);
  // solen (månen i Lyktloftet, dold i ovädret) och molnen som driver förbi
  if (wi !== 3) { const sx = V.W - 34, sy = V.top + 112; glow(c, sx, sy, 34, PAL.lamp, 1.2); disc(c, sx, sy, 13, wi === 4 ? '#e8dcb8' : PAL.gold1); disc(c, sx - 1, sy - 1, 11, wi === 4 ? '#fff4d0' : PAL.gold0); if (wi === 4) { disc(c, sx + 3, sy + 3, 2, '#e8dcb8'); disc(c, sx - 5, sy - 1, 1.5, '#e8dcb8'); } }
  for (let i = 0; i < 6; i++) { const k = molnBild(wi, i), x = ((rnd(i * 7 + 1) * (V.W + 70) + t * (2 + i)) % (V.W + 70)) - 54, y = V.top + 82 + Math.floor(rnd(i * 3 + 2) * Math.max(40, baseY - V.top - 190)); c.drawImage(k, Math.round(x), y); }
  wind(c, 0, 0, V.W, V.H, t, 0.35, PAL.cream0, t * 8);
  landskap(c, V.W, V.H, baseY, wi, lo === 0);

  // ---- tornet: våningarna runt kontrollpunkten i sina egna material, väckta lyser. Taket överst ----
  const antal = Math.max(3, Math.min(8, Math.floor((baseY - V.top - 74 - 62) / fh)));
  if (lo === 0) shadow(c, V.W / 2 + 6, baseY + 3, HB + 44, 9);
  const ty0 = baseY - antal * fh;
  c.drawImage(takBild(worldIdx(lo + antal), true), Math.round(V.W / 2) - 72, ty0 - 47);
  { const fx = Math.round(V.W / 2), fy = ty0 - 43, e = selout(PAL.red2); rect(c, fx, fy - 15, 1, 14, PAL.tra4); for (let i = 0; i < 13; i++) { const o = Math.round(Math.sin(t * 6 - i * 0.6) * Math.min(2, i * 0.3)), hh = 7 - Math.floor(i / 3); rect(c, fx + 1 + i, fy - 15 + o + Math.floor(i / 6), 1, hh, i > 11 ? e : i % 6 < 3 ? PAL.red1 : PAL.cream0); } }
  for (let i = antal - 1; i >= 0; i--) {
    const f = lo + i, y = baseY - (i + 1) * fh, wn = worldIdx(f + 1), awake = f <= S.rung;
    c.drawImage(hemVaning(wn, awake, awake && Math.floor(t * 0.7 + f * 3) % 7 !== 0), tx, y);
    if (awake) for (const gx of [tx + 32, tx + 90]) glow(c, gx, y + 15, 14, PAL.lamp, 0.45);
    // invånaren i fönstret på väckta våningar, beskuren av karmen
    if (awake && i % 2 === 0) { c.save(); c.beginPath(); c.rect(tx + 23, y + 6, 18, 18); c.clip(); spr(c, FOLK[FOLKS[wn]].spr, tx + 26, y + 15, { f: Math.floor(t * 1.2 + f) % 5 === 0 ? 1 : 0 }); c.restore(); }
    const next = f === cp;
    if (awake) glow(c, V.W / 2, y + 17, 16, PAL.lamp, 0.6);
    spr(c, 'bell', V.W / 2 - 7, y + 12, { swap: { Y: awake ? PAL.gold1 : PAL.st3 }, f: next ? [0, 1, 0, 2][Math.floor(t * 4) % 4] : 0 });
    if (next && Math.floor(t * 2) % 2) text(c, '!', V.W / 2 + 13, y + 10, { color: PAL.red1, outline: PAL.cream0 });
    text(c, String(f + 1), tx - 3, y + 12, { align: 'r', color: PAL.cream0, outline: PAL.tra4 });
  }
  // grunden: en trappa i huggen sten när tornets fot syns
  if (lo === 0) for (let k = 0; k < 2; k++) { const x = tx - 4 - k * 5, ww = HB + 18 + k * 10, y = baseY - 1 + k * 4; rect(c, x, y, ww, 5, selout(PAL.st3)); rect(c, x + 1, y, ww - 2, 4, PAL.st2); rect(c, x + 1, y, ww - 2, 1, PAL.st0); for (let q = x + 10 + k * 6; q < x + ww - 4; q += 16) rect(c, q, y + 1, 1, 3, PAL.st4); }
  // Wren med draken på balkongen vid kontrollpunktens våning
  const wy = baseY - (cp - lo) * fh - 5, look = lookOf(), hx = V.W / 2 + 25;
  const kx = Math.round(V.W / 2 + 46 + Math.sin(t * 0.8) * 4), ky = Math.round(wy - 58 + Math.sin(t * 1.7) * 3);
  kiteTail(c, kx + 6, ky + 13, -1, t * 6, look.tail);
  line(c, kx + 6, ky + 13, hx + 7, wy - 8, PAL.tra4);
  spr(c, 'kite', kx, ky, { swap: { X: look.a, O: look.b } });
  shadow(c, hx, wy, 14, 3);
  spr(c, 'wren', hx - 7, wy - 17, { f: Math.floor(t * 0.4) % 5 === 4 ? 7 : Math.floor(t * 4) % 13 === 0 ? 9 : 8 });
  const pet = petOf();
  if (pet) spr(c, pet, V.W / 2 + 2, wy - 30 + Math.round(Math.sin(t * 4) * 2), { f: Math.floor(t * 6) % 2 });

  // ---- toppen: loggan och de runda knapparna ----
  if (vinter()) snow(c, 0, V.W, V.H, t);   // Vinterklockorna (s1)
  const ty = V.top + 6;
  panel(c, V.cx + 4, ty, V.cw - 8, 46, 'stone');
  text(c, 'KITEBELL', V.W / 2, ty + 7, { align: 'c', color: PAL.cream0, color2: PAL.gold1, outline: PAL.tra4, scale: 2 });
  text(c, 'TOWER', V.W / 2, ty + 27, { align: 'c', color: PAL.gold1, outline: PAL.tra4 });
  // de runda knapparna har ett ord under sig (u3, rapporten 18 dec: ikonerna ensamma var svåra att förstå).
  // Ytterorden får gå ut mot kanten och de inre flyttar in mot loggan när grannen är bred (Vrienden, Arkadaşlar).
  const TB = [[V.cx + 10, 'streak', L(['Streak', 'Svit']), () => G.show('streak'), { size: 22, badge: streakNow() || null }],
    [V.cx + 41, 'settings', L(['Menu', 'Meny']), () => G.show('settings'), { size: 22 }],
    [V.cx + V.cw - 64, 'gift', L(['Gift', 'Gåva']), () => G.show('gift'), { size: 22, dot: giftReady(), on: giftReady() }],
    [V.cx + V.cw - 33, 'friends', L(['Friends', 'Vänner']), () => G.show('friends'), { size: 22 }]];
  const lab = TB.map(([x, , l], i) => { const t2 = fit(l, i % 3 === 0 ? 36 : 30), w2 = textW(t2); return { t2, w2, mx: x + 11 }; });
  lab[0].mx = Math.max(lab[0].mx, V.cx + 7 + lab[0].w2 / 2);
  lab[3].mx = Math.min(lab[3].mx, V.cx + V.cw - 7 - lab[3].w2 / 2);
  lab[1].mx = Math.max(lab[1].mx, lab[0].mx + lab[0].w2 / 2 + 4 + lab[1].w2 / 2);
  lab[2].mx = Math.min(lab[2].mx, lab[3].mx - lab[3].w2 / 2 - 4 - lab[2].w2 / 2);
  TB.forEach(([x, ic, , fn, o], i) => {
    iconButton(c, x, ty + 11, ic, fn, o);
    text(c, lab[i].t2, lab[i].mx, ty + 36, { align: 'c', color: PAL.cream0, outline: PAL.tra4 });
  });
  // fjädrar och bästa höjd; «Ateljé »» visar att raden öppnar ateljén
  const iy = ty + 52;
  panel(c, V.cx + 8, iy, V.cw - 16, 17, 'cream', false);
  icon(c, 'feather', V.cx + 10, iy);
  text(c, fmt(S.feathers), V.cx + 30, iy + 5, { color: PAL.ink1 });
  const best = L(['Best {0} m', 'Bäst {0} m'], fmt(bestM())), bestX = V.cx + V.cw - 12 - textW(best);
  text(c, best, V.cx + V.cw - 12, iy + 5, { align: 'r', color: PAL.red2 });
  const atX = V.cx + 30 + textW(fmt(S.feathers)) + 8, at = L(['Workshop »', 'Ateljé »']);
  text(c, atX + textW(at) < bestX - 6 ? at : '»', atX, iy + 5, { color: PAL.ink3 });
  hit(V.cx + 8, iy, Math.max(V.cw / 2, atX + textW(at) - V.cx - 4), 16, () => G.show('atelier'));

  // ---- KLÄTTRA ----
  const by = V.H - V.bot - 102, bx = V.cx + 8, bw = V.cw - 16;
  offerCard(c, bx, by - 38, bw);
  panel(c, bx, by, bw, 52, 'brass');
  const dr = dorr(cp);
  text(c, dr ? fit(L(['Door to {0}: {1}/{2} rooms', 'Dörren till {0}: {1}/{2} rum'], L(w.name), dr.har, dr.krav), bw - 8) : L(['{0} · floor {1}', '{0} · våning {1}'], L(w.name), cp + 1), bx + bw / 2, by + 6, { align: 'c', color: PAL.ink1 });
  button(c, bx + 8, by + 18, bw - 16, 28, L(['CLIMB', 'KLÄTTRA']), () => startClimb(), { kind: 'red', icon: 'kite' });
  // ---- flikraden: ateljén, kartan, dagens torn, butiken ----
  const ry = V.H - V.bot - 44, gw = Math.floor((V.cw - 12 - 9) / 4);
  const done = !!S.daily[today()]?.done;
  const canAfford = PARTS.some((p) => { const k = partCost(p.id); return k != null && S.feathers >= k; }) || S.feathers >= rumLista()[0]?.c;
  [['atelier', L(['Workshop', 'Ateljé']), () => { if (dr || (S.feathers >= rumLista()[0]?.c && !PARTS.some((p) => S.feathers >= (partCost(p.id) ?? 1e9)))) G.atTab = 'rum'; G.show('atelier'); }, canAfford],
    ['map', L(['Map', 'Karta']), () => G.show('map'), false],
    ['daily', L(['Daily', 'Dagens']), () => G.show('dagens'), !done || questReady()],
    ['shop', L(['Shop', 'Butik']), () => G.show('shop'), false]].forEach(([ic, lab, fn, d], i) => {
    const x = V.cx + 6 + i * (gw + 3);
    button(c, x, ry, gw, 38, '', fn, { kind: i === 2 ? 'sky' : 'stone', dot: d, noDeco: true });
    icon(c, ic, x + gw / 2 - 8, ry + 4);
    text(c, lab, x + gw / 2, ry + 24, { align: 'c', color: i === 2 ? PAL.ink1 : PAL.cream0, outline: i === 2 ? null : selout(PAL.tra3) });
    if (ic === 'map' && nyOsedd()) nyTag(c, x + gw - 18, ry - 4);
  });
  // ateljéguiden (m7): med 60 fjädrar tonas resten ned och Ateljé lyser; guiden går vidare först när spelaren trycker
  if (!G.modal && G.atGuide !== 2 && !S.seen.atGuide && S.seen.tut && (S.parts.glid | 0) === 0 && S.feathers >= (partCost('glid') ?? 1e9)) {
    const gx = V.cx + 4, gy = ry - 4, gww = gw + 4, ghh = 46;
    if (!G.atGuideSeen) { G.atGuideSeen = true; G.st8('guide_atelje_visad'); }
    dimAround(c, gx, gy, gww, ghh); block();
    hit(gx, gy, gww, ghh, () => { G.atGuide = 2; G.atTab = 'parts'; G.show('atelier'); G.st8('guide_atelje_1'); });
    guideFrame(c, gx, gy, gww, ghh);
    guideBubble(c, ry - 86, L(['You have enough feathers for longer wings! Tap the Workshop.', 'Du har fjädrar nog för längre vingar! Tryck på Ateljé.']), L(['Step {0} of {1}', 'Steg {0} av {1}'], 1, 2), () => { S.seen.atGuide = 1; persist(); G.st8('guide_atelje_hoppa'); });
    arrowDown(c, gx + gww / 2, ry - 14);
  }
}
// guiden: tona ned allt utom en ruta, en blinkande ram, en pratruta och en pil
function dimAround(c, x, y, w, h) { rect(c, 0, 0, V.W, y, VEIL); rect(c, 0, y + h, V.W, V.H - y - h, VEIL); rect(c, 0, y, x, h, VEIL); rect(c, x + w, y, V.W - x - w, h, VEIL); }
function guideFrame(c, x, y, w, h) { const col = Math.floor(G.t * 4) % 2 ? PAL.gold1 : PAL.cream0; rect(c, x - 1, y - 1, w + 2, 2, col); rect(c, x - 1, y + h - 1, w + 2, 2, col); rect(c, x - 1, y, 2, h, col); rect(c, x + w - 1, y, 2, h, col); }
function arrowDown(c, x, y) { const b = Math.round(Math.sin(G.t * 6) * 2); for (let i = 0; i < 5; i++) { rect(c, x - 5 + i, y + i + b - 1, 11 - i * 2, 1, PAL.ink0); rect(c, x - 4 + i, y + i + b, 9 - i * 2, 1, PAL.red1); } }
function guideBubble(c, y, msg, step, onSkip) {
  const x = V.cx + 10, w = V.cw - 20, lines = wrap(msg, w - 12).length, h = lines * LINE + 30;
  panel(c, x, y - h + 30, w, h, 'cream');
  para(c, msg, x + 6, y - h + 35, w - 12, { color: PAL.ink1, align: 'c' });
  text(c, step, x + 8, y + 17, { color: PAL.ink3 });
  button(c, x + w - 84, y + 13, 76, 14, L(['Skip guide', 'Hoppa över']), onSkip, { kind: 'cream' });
}

// ett ord som är för brett för sin plats kortas med en punkt (knappetiketter på långa språk)
function fit(s, w) { if (textW(s) <= w) return s; while (s.length > 2 && textW(s + '.') > w) s = s.slice(0, -1); return s + '.'; }

// ---------- erbjudandekortet (u4): ett erbjudande i taget, ovanför KLÄTTRA, efter klättringen ----------
// Texterna är desamma som när erbjudandet förut öppnade butiken mitt i klättringen.
const PITCH = {
  nyckel: ['The Clockwork! With the key you can start from any woken bell, and every feather counts double.', 'Urverket! Med nyckeln kan du börja från vilken väckt klocka som helst, och varje fjäder räknas dubbelt.'],
  norrsken: ['The night sky is yours: the Aurora kite and the Owlet companion.', 'Natthimlen är din: Norrskensdraken och följeslagaren Ugglungen.'],
  silke: ['A tricky floor! The Silk Kite glides 30 % longer.', 'En klurig våning! Silkesdraken glider 30 % längre.'],
  startpaket: ['600 feathers, the Sunrise kite and the Sparrow companion right away.', '600 fjädrar, Soluppgångsdraken och följeslagaren Sparven direkt.'],
};
function offerCard(c, x, y, w) {
  const now = Date.now();
  const o = S.offers.find((q) => !owns(q.k) && offered(q.k) && (!q.until || q.until > now));
  if (S.offers.length && S.offers.some((q) => owns(q.k) || (q.until && q.until <= now))) { S.offers = S.offers.filter((q) => !owns(q.k) && (!q.until || q.until > now)); persist(); }
  if (!o || !G.slot(o.k)) return;
  if (G.offerSeen !== o.k) { G.offerSeen = o.k; G.st8('erbj_kort_' + o.k); }
  const k = o.k, h = 32, pulse = Math.floor(G.t * 2) % 2;
  panel(c, x, y, w, h, 'cream');
  if (pulse) rect(c, x + 2, y + h - 3, w - 4, 1, PAL.gold1);
  icon(c, PRODUCTS[k].icon, x + 5, y + 8);
  text(c, fit(productName(k), w - 112), x + 25, y + 7, { color: PAL.red2 });
  text(c, priceText(k), x + 25, y + 18, { color: PAL.ink3 });
  button(c, x + w - 82, y + 6, 50, 20, L(['Show', 'Visa']), () => { dropOffer(k); G.st8('erbj_visa_' + k); G.show('shop', { mark: k, pitch: L(PITCH[k]) }); }, { kind: 'red' });
  iconButton(c, x + w - 26, y + 7, 'close', () => { dropOffer(k); G.st8('erbj_nej_' + k); say1(L(['You will find it in the Shop.', 'Du hittar det i Butiken.'])); }, { size: 18 });
}

// ---------- rutorna ----------
const M = {};
// En ruta som inte finns stängs direkt. Annars köas varje ny ruta bakom en osynlig ruta och spelet låser sig
// (1.1 tappade språkrutan så, rapporten 18 dec).
// En ny ruta glider upp (a6), och butiken räknas när den öppnas (p6).
let lastModal = null, lastData = null, openT = 0;
export function drawModal(c) {
  const f = M[G.modal]; if (!f) { G.close(); return; }
  if (G.modal !== lastModal || G.mdata !== lastData) { lastModal = G.modal; lastData = G.mdata; openT = G.t; if (G.modal === 'shop') G.st8('butik_oppnad'); }
  modalLift((G.t - openT) / 0.18);
  f(c, G.mdata || {});
  modalLift(1);
}
export function noModal() { lastModal = null; lastData = null; }
// klistra in kompisens kod (m12): körs i pointerup, så att webbvyn räknar det som spelarens eget tryck
export function initPaste(cv) {
  cv.addEventListener('pointerup', (e) => {
    const P = G._paste; if (G.modal !== 'friends' || !fr.entering || !P || !navigator.clipboard?.readText) return;
    const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * (V.W / r.width), y = (e.clientY - r.top) * (V.H / r.height);
    if (x < P.x || x >= P.x + P.w || y < P.y || y >= P.y + P.h) return;
    navigator.clipboard.readText().then((t) => {
      const m = vanner.kodUrLank(t) || (String(t).match(/(?:^|\D)(\d{3})[\s-]?(\d{3})(?!\d)/) || []).slice(1, 3).join('');
      if (m && m.length === 6) { fr.code = m; play('klick'); G.st8('kod_klistrad'); } else say1(L(['No code on the clipboard.', 'Ingen kod i urklipp.']));
    }).catch(() => say1(L(['Could not read the clipboard.', 'Kunde inte läsa urklipp.'])));
  });
}
export const modalFinns = (m) => !!M[m];

M.pause = (c) => {
  const R = current(), daily = R?.mode === 'daily' || R?.mode === 'floor';
  const r = modal(c, 190, daily ? 160 : 128, L(['Paused', 'Paus']), G.close);
  let y = r.y + 6;
  button(c, r.x + 4, y, r.w - 8, 24, L(['Continue', 'Fortsätt']), G.close, { kind: 'red', icon: 'play' }); y += 32;
  if (daily) { button(c, r.x + 4, y, r.w - 8, 24, L(['Start over', 'Börja om']), () => { G.close(); if (R.mode === 'floor') startFloor(R.floor0); else startDaily(); }, { kind: 'sky', icon: 'restore' }); y += 32; }
  button(c, r.x + 4, y, r.w - 8, 24, L(['Settings', 'Inställningar']), () => { G.modal = 'settings'; }, { icon: 'settings' }); y += 32;
  button(c, r.x + 4, y, r.w - 8, 24, L(['Back to the tower', 'Tillbaka till tornet']), () => { G.modal = null; G.queue = []; goHome(); }, { kind: 'stone', icon: 'back' });
};

// ---------- tornkartan: alla våningar i en lodrät rad ----------
M.map = (c) => {
  const r = modal(c, 236, 380, L(['Tower map', 'Tornkartan']), G.close);
  if (nyOsedd()) { S.nySett = NY; persist(); }
  const cp = checkpoint(), top = cp + 3, rowH = 26;
  const y0 = r.y + para(c, owns('nyckel') ? L(['Your bell key opens every woken floor. Tap one to start there.', 'Din klocknyckel öppnar varje väckt våning. Tryck på en för att börja där.']) : L(['Woken floors glow. Tap one to race it for three stars.', 'Väckta våningar lyser. Tryck på en för att klättra den på tid och ta tre stjärnor.']), r.x + 2, r.y, r.w - 4, { color: PAL.ink3, align: 'c' }) * LINE + 4;
  const rows = [];
  for (let f = top; f >= 0; f--) { if ((f + 1) % 10 === 9 || f === top) rows.push({ world: worldIdx(f + 1) }); rows.push({ f }); }
  const H = rows.reduce((s, x) => s + (x.f != null ? rowH : 16), 0);
  const off = scroll(c, 'map', r.x, y0, r.w, r.y + r.h - 26 - y0, H);
  let yy = y0 - off;
  if (!G.mapScrolled) { G.mapScrolled = true; }
  for (const row of rows) {
    if (row.f == null) {
      if (yy > y0 - 16 && yy < r.y + r.h) { const W2 = WORLDS[row.world]; rect(c, r.x, yy + 2, r.w - 4, 12, W2.wall); text(c, L(W2.name), r.x + (r.w - 4) / 2, yy + 4, { align: 'c', color: PAL.cream0, outline: PAL.ink1 }); if (W2.id === 'lantern' || SAML[W2.id]) { drawItem(c, W2.id, r.x + r.w - 40, yy + 3); text(c, `${W2.id === 'lantern' ? lanternCount() : itemCount(W2.id)}/${LANTERNS}`, r.x + r.w - 8, yy + 4, { align: 'r', color: PAL.gold0, outline: PAL.ink1 }); } if (W2.ny === NY) nyTag(c, r.x + 3, yy + 3); }
      yy += 16; continue;
    }
    const f = row.f, awake = f <= S.rung, here = f === cp, open = f <= cp;
    if (yy > y0 - rowH && yy < r.y + r.h) {
      panel(c, r.x, yy, r.w - 4, rowH - 3, here ? 'brass' : awake ? 'cream' : 'muted', false);
      spr(c, 'bell', r.x + 4, yy + 4, { swap: { Y: awake ? PAL.gold1 : PAL.st3, u: awake ? PAL.gold0 : PAL.st2, z: awake ? PAL.gold3 : PAL.st4 } });
      text(c, L(['Floor {0}', 'Våning {0}'], f + 1), r.x + 24, yy + 3, { color: awake || here ? PAL.ink1 : PAL.st4 });
      text(c, `${fmt(meters(f * FLOOR_H))} m`, r.x + 24, yy + 12, { color: awake || here ? PAL.ink3 : PAL.st3 });
      if (here) text(c, L(['You are here', 'Du är här']), r.x + r.w - 10, yy + 8, { align: 'r', color: PAL.red2 });
      else if (open) { icon(c, 'play', r.x + r.w - 26, yy + 2); }
      else icon(c, 'lock', r.x + r.w - 26, yy + 2, { alpha: 0.6 });
      // stjärnorna per våning (s2)
      if (awake) { const st = S.fstars[f] | 0; for (let k = 0; k < 3; k++) text(c, k < st ? '★' : '☆', r.x + r.w - 62 + k * 9, yy + 8, { color: k < st ? PAL.gold2 : PAL.st2 }); }
      // nyckeln: klättra vidare därifrån. Utan nyckel: stjärnloppet på våningen
      if (open) hit(r.x, yy, r.w - 4, rowH - 3, () => { G.close(); if (here) { const d = dorr(f); if (d) G.show('dorr', d); else startClimb(f); } else if (owns('nyckel')) startClimb(f); else startFloor(f); });
    }
    yy += rowH;
  }
  endScroll(c);
  button(c, r.x, r.y + r.h - 22, r.w, 20, L(['Achievements', 'Prestationer']), () => { G.modal = 'ach'; G.st8('prestationer'); }, { kind: 'brass', icon: 'trophy' });
};

// ---------- prestationerna (1.1), samma som i Game Center ----------
M.ach = (c) => {
  const r = modal(c, 236, 380, L(['Achievements', 'Prestationer']), G.close);
  const klara = ACH.filter((a) => S.ach[a.id]).length;
  text(c, L(['{0} of {1} done', '{0} av {1} klara'], klara, ACH.length), r.x + r.w / 2, r.y, { align: 'c', color: PAL.ink3 });
  // raderna är så höga som texten (beskrivningen radbryts; på tyska, franska … blir den ofta två rader)
  const y0 = r.y + 12, bot = r.y + r.h - (gcFinns() ? 26 : 0), tw = r.w - 48;
  const rader = ACH.map((a) => wrap(L(a.how), tw)), hojd = rader.map((ln) => 19 + ln.length * 9);
  const off = scroll(c, 'ach', r.x, y0, r.w, bot - y0, hojd.reduce((s2, h) => s2 + h, 0));
  let yy = y0 - off;
  ACH.forEach((a, i) => {
    const have = !!S.ach[a.id], rowH = hojd[i];
    if (yy >= y0 - rowH && yy <= bot) {
      panel(c, r.x, yy, r.w - 4, rowH - 3, have ? 'cream' : 'muted', false);
      icon(c, a.icon, r.x + 3, yy + 4, { alpha: have ? 1 : 0.5 });
      text(c, L(a.name), r.x + 22, yy + 3, { color: have ? PAL.red2 : PAL.st4 });
      rader[i].forEach((ln, j) => text(c, ln, r.x + 22, yy + 13 + j * 9, { color: have ? PAL.ink3 : PAL.st3 }));
      if (have) icon(c, 'check', r.x + r.w - 22, yy + 4); else icon(c, 'lock', r.x + r.w - 22, yy + 4, { alpha: 0.6 });
    }
    yy += rowH;
  });
  endScroll(c);
  if (gcFinns()) button(c, r.x, r.y + r.h - 22, r.w, 20, 'Game Center', () => gcVisa(), { kind: 'sky', icon: 'trophy' });
};

// ---------- ateljén: drakdelar och utseende ----------
M.atelier = (c) => {
  const r = modal(c, 240, 340, L(['Kite workshop', 'Drakateljén']), G.close);
  icon(c, 'feather', r.x + 2, r.y); text(c, fmt(S.feathers) + (owns('nyckel') ? '  ×2' : ''), r.x + 20, r.y + 4, { color: PAL.ink1 });
  // vad fjädrarna är värda i riktiga pengar (korgens pris)
  text(c, '100 = ' + fjaderPris(100), r.x + r.w - 4, r.y + 4, { align: 'r', color: PAL.ink3 });
  // draken i mitten snurrar och glittrar när en del sätts på (a9)
  { const u = (G.t - (G.kiteSpin ?? -9)) / 0.7, look = lookOf(), kx = r.x + r.w / 2 - 6, spin = u >= 0 && u < 1;
    const ky = r.y + 1 - (spin ? Math.round(Math.sin(u * Math.PI) * 5) : 0);
    spr(c, 'kite', kx, ky, { swap: { X: look.a, O: look.b }, flip: spin && Math.floor(u * 10) % 2 === 1 });
    if (spin) for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + u * 4, d = 6 + u * 12; rect(c, kx + 6 + Math.cos(a) * d, ky + 7 + Math.sin(a) * d, 1 + (i % 2), 1 + (i % 2), i % 2 ? PAL.gold1 : PAL.cream0); } }
  // två flikar (1.1): drakdelarna och utseendet (duk + följeslagare)
  const tab = G.atGuide === 2 ? 'parts' : G.atTab || 'parts', tw = Math.floor((r.w - 6) / 3);
  [['parts', L(['Parts', 'Delar'])], ['rum', L(['Rooms', 'Rum'])], ['look', L(['Looks', 'Utseende'])]].forEach(([id, t], i) =>
    button(c, r.x + i * (tw + 3), r.y + 18, tw, 18, fit(t, tw - 8), () => { G.atTab = id; }, { kind: tab === id ? 'red' : 'cream', noDeco: true, dot: id === 'rum' && tab !== 'rum' && S.feathers >= rumLista()[0]?.c }));
  if (tab === 'look') { atelierLooks(c, r); return; }
  if (tab === 'rum') { atelierRum(c, r); return; }
  let y = r.y + 42, short = null, up = null;
  for (const p of PARTS) {
    const lv = S.parts[p.id] | 0, max = p.cost.length, cost = partCost(p.id), h = 62;
    panel(c, r.x, y, r.w - 2, h, 'cream', false);
    icon(c, p.icon, r.x + 4, y + 4);
    text(c, L(p.name), r.x + 24, y + 4, { color: PAL.red2 });
    for (let k = 0; k < max; k++) { rect(c, r.x + r.w - 12 - (max - k) * 9, y + 5, 7, 7, PAL.ink0); rect(c, r.x + r.w - 11 - (max - k) * 9, y + 6, 5, 5, k < lv ? PAL.gold1 : PAL.cream2); }
    para(c, L(p.about), r.x + 24, y + 15, r.w - 30, { color: PAL.ink3 });
    if (cost == null) text(c, L(['Complete!', 'Klar!']), r.x + r.w / 2, y + h - 18, { align: 'c', color: PAL.grn3 });
    else {
      const can = S.feathers >= cost;
      if (!can && cost - S.feathers <= 800 && (!short || cost < short.cost)) short = { id: p.id, cost };
      const doUp = () => {
        if (!buyPart(p.id)) return false;
        play('del_ny'); G.st8('del_' + p.id + '_' + S.parts[p.id]); G.kiteSpin = G.t; G.buzz('success');
        say1(L(['{0} level {1}!', '{0} nivå {1}!'], L(p.name), S.parts[p.id]));
        if (partCost(p.id) == null) G.onPartFull?.(p.id);
        return true;
      };
      if (p.id === 'glid') up = { x: r.x + 24, y: y + h - 24, w: r.w - 32, h: 20, fn: doUp, can };
      button(c, r.x + 24, y + h - 24, r.w - 32, 20, L(['Upgrade · {0}', 'Uppgradera · {0}'], fmt(cost)), doUp, { kind: can ? 'red' : 'dark', icon: 'feather', disabled: !can, onDisabled: forFa });
    }
    y += h + 5;
  }
  y += 4;
  if (short) button(c, r.x, Math.min(y, r.y + r.h - 22), r.w, 20, L(['Feather Basket: 800 feathers · {0}', 'Fjäderkorg: 800 fjädrar · {0}'], priceText('fjaderkorg')), () => doBuy('fjaderkorg'), { kind: 'sky', icon: 'basket' });
  if (short && !G.basketSeen) { G.basketSeen = true; G.st8('fjaderkorg_visad'); }
  // ateljéguiden steg 2 (m7): bara Uppgradera på Längre vingar går att trycka på
  if (G.atGuide === 2) {
    if (!up || !up.can) { G.atGuide = 0; S.seen.atGuide = 1; persist(); return; }
    dimAround(c, up.x - 3, up.y - 4, up.w + 6, up.h + 8); block();
    hit(up.x - 3, up.y - 4, up.w + 6, up.h + 8, () => { if (up.fn()) { G.atGuide = 0; S.seen.atGuide = 1; persist(); G.st8('guide_atelje_klar'); say1(L(['Longer wings! The kite glides longer now.', 'Längre vingar! Nu glider draken längre.'])); } });
    guideFrame(c, up.x - 3, up.y - 4, up.w + 6, up.h + 8);
    guideBubble(c, up.y + 40, L(['Tap Upgrade to buy longer wings.', 'Tryck på Uppgradera för att köpa längre vingar.']), L(['Step {0} of {1}', 'Steg {0} av {1}'], 2, 2), () => { G.atGuide = 0; S.seen.atGuide = 1; persist(); G.st8('guide_atelje_hoppa'); });
  }
};

// räcker inte fjädrarna: en rad om det (och balansens händelse, första gången)
function forFa() { window.balans8?.valutaSlut(); say1(L(['Not enough feathers yet. Climb and collect more!', 'Inte tillräckligt med fjädrar än. Klättra och samla fler!'])); }

// ateljéns rum (1.4): invånarna på väckta våningar önskar sig en möbel och sedan pynt. Billigast först
function atelierRum(c, r) {
  let y = r.y + 42; const lista = rumLista(), w = S.fri ? 0 : DORRAR.findIndex((k, i) => rumAntal() < k && S.rung < (i + 1) * 10 - 1) + 1;
  panel(c, r.x, y, r.w - 2, 32, 'brass', false);
  if (w) { const k = DORRAR[w - 1]; text(c, fit(L(['Door to {0}', 'Dörren till {0}'], L(WORLDS[w].name)), r.w - 50), r.x + 6, y + 5, { color: PAL.red2 }); text(c, `${rumAntal()}/${k}`, r.x + r.w - 8, y + 5, { align: 'r', color: PAL.ink1 }); bar(c, r.x + 6, y + 18, r.w - 14, rumAntal() / k, PAL.grn1); }
  else { text(c, L(['{0} of {1} rooms furnished', '{0} av {1} rum inredda'], rumAntal(), RUM.n), r.x + 6, y + 5, { color: PAL.red2 }); bar(c, r.x + 6, y + 18, r.w - 14, (rumAntal() + rumPynt()) / (RUM.n * 2), PAL.grn1); }
  y += 37;
  if (!lista.length) { para(c, rumPynt() >= RUM.n ? L(['Every room in the tower is ready. What a home!', 'Alla rum i tornet är klara. Vilket hem!']) : L(['Every woken floor has its room. Ring the next bell to meet a new neighbour!', 'Varje väckt våning har sitt rum. Ring i nästa klocka och träffa en ny granne!']), r.x + 6, y + 20, r.w - 14, { color: PAL.ink1, align: 'c' }); return; }
  const rh = 40, bot = r.y + r.h, off = scroll(c, 'rum', r.x, y, r.w, bot - y, lista.length * rh); let yy = y - off;
  for (const o of lista) {
    if (yy > y - rh && yy < bot) {
      const wi = worldIdx(o.f + 1), can = S.feathers >= o.c;
      panel(c, r.x, yy, r.w - 4, rh - 3, 'cream', false);
      c.save(); if (o.lv === 1) c.globalAlpha = 0.55; c.drawImage(mobelBild(o.f, wi), r.x + 5, yy + 5); c.restore();
      const bw = 66, tb = r.w - 4 - 36 - bw - 8;
      text(c, fit(`${o.f + 1} · ${FOLK[FOLKS[wi]].name}`, tb), r.x + 36, yy + 7, { color: PAL.red2 });
      text(c, fit(o.lv === 1 ? L(MOBLER[o.f % 10].name) : L(['Bunting', 'Vimplar']), tb), r.x + 36, yy + 20, { color: PAL.ink3 });
      button(c, r.x + r.w - 10 - bw, yy + 8, bw, 20, fmt(o.c), () => kopRum(o), { kind: can ? 'red' : 'dark', icon: 'feather', disabled: !can, onDisabled: forFa });
    }
    yy += rh;
  }
  endScroll(c);
}
function kopRum(o) {
  const wi = worldIdx(o.f + 1), fore = dorr();
  if (!buyRum(o.f)) return;
  play('del_ny'); G.buzz('success'); G.st8('rum_' + (rumAntal() + rumPynt()));
  say1(o.lv === 1 ? L(['{0} loves the new furniture!', '{0} älskar den nya möbeln!'], FOLK[FOLKS[wi]].name) : L(['What a party! {0} hung up the bunting.', 'Vilken fest! {0} hängde upp vimplarna.'], FOLK[FOLKS[wi]].name));
  if (o.lv === 2 && rumKlar(wi)) { const k = RUMFOLK[wi]; S.pet = k; persist(); play('samling'); G.show('reward', { pet: k, title: FOLK[FOLKS[wi]].name, body: L(['Every room in {0} is ready. {1} flies with you now!', 'Alla rum i {0} är klara. Nu flyger {1} med dig!'], L(WORLDS[wi].name), FOLK[FOLKS[wi]].name) }); G.st8('pet_' + k); }
  if (fore && !dorr()) { play('varld'); G.close(); G.show('dorr', { w: fore.w, har: rumAntal(), krav: fore.krav, oppen: 1 }); G.st8('dorr_oppen_' + (fore.w + 1)); }
}

// dörren till nästa värld (1.4): stängd med vad som saknas och hur man får fjädrar, eller öppen
M.dorr = (c, d) => {
  const W2 = WORLDS[d.w], r = modal(c, 224, 236, null, G.close), wx = r.x, wy = r.y + 4, ww = r.w, wh = 78, dx = Math.round(wx + ww / 2 - 20), dy = wy + wh - 57;
  rect(c, wx - 1, wy - 1, ww + 2, wh + 2, selout(W2.wall));
  c.save(); c.beginPath(); c.rect(wx, wy, ww, wh); c.clip();
  c.drawImage(vaggBild(d.w, !!d.oppen), wx + Math.round((ww - 208) / 2), wy);
  // dörren: en rundad träport med mässingsband, och en springa ljus när den är öppen
  const e = selout(PAL.tra4), hojd = (i) => 5 - Math.round(Math.sqrt(400 - (i - 19.5) ** 2) / 4); for (let i = 0; i < 40; i++) rect(c, dx + i, dy + hojd(i) - 1, 1, 50 - hojd(i), e);
  for (let i = 1; i < 39; i++) rect(c, dx + i, dy + hojd(i), 1, 48 - hojd(i), d.oppen && i > 9 && i < 31 ? PAL.gold0 : i % 8 === 0 ? PAL.tra4 : i % 8 === 1 ? PAL.tra1 : PAL.tra2);
  if (!d.oppen) { rect(c, dx + 1, dy + 12, 38, 3, PAL.gold2); rect(c, dx + 1, dy + 12, 38, 1, PAL.gold0); rect(c, dx + 1, dy + 34, 38, 3, PAL.gold2); rect(c, dx + 1, dy + 34, 38, 1, PAL.gold0); icon(c, 'lock', dx + 12, dy + 16); } else glow(c, dx + 20, dy + 24, 34, PAL.lamp, 1.2);
  c.drawImage(golvBild(d.w, !!d.oppen), wx - 20, wy + wh - 11);
  shadow(c, wx + 44, wy + wh - 10, 16, 3); spr(c, FOLK[FOLKS[d.w - 1]].spr, wx + 38, wy + wh - 22, { f: Math.floor(G.t * 2) % 2 });
  c.restore();
  const py = wy + wh + 4; pennant(c, r.x + r.w / 2, py, L(W2.name));
  if (d.oppen) {
    para(c, L(['The door is open! A new world waits upstairs.', 'Dörren är öppen! En ny värld väntar där uppe.']), r.x + 4, py + 26, r.w - 8, { color: PAL.ink1, align: 'c' });
    button(c, r.x + 16, r.y + r.h - 26, r.w - 32, 24, L(['Climb on', 'Klättra vidare']), () => { G.close(); startClimb(); }, { kind: 'red', icon: 'kite' }); return;
  }
  bar(c, r.x + 30, py + 22, r.w - 60, rumAntal() / d.krav, PAL.grn1);
  para(c, L(['The tower folk open the door when {0} rooms are furnished. You have {1}. Collect feathers: climb again, race for stars or try today\'s tower.', 'Invånarna öppnar dörren när {0} rum är inredda. Du har {1}. Samla fjädrar: klättra igen, tävla om stjärnor eller prova dagens torn.'], d.krav, rumAntal()), r.x + 4, py + 33, r.w - 8, { color: PAL.ink1, align: 'c' });
  const bw = (r.w - 6) / 2, by = r.y + r.h - 26;
  button(c, r.x, by, bw, 24, L(['Rooms', 'Rum']), () => { G.atTab = 'rum'; G.modal = 'atelier'; G.mdata = null; }, { kind: 'red', icon: 'atelier' });
  button(c, r.x + bw + 6, by, bw, 24, L(['Climb', 'Klättra']), () => { G.close(); startClimb(); }, { kind: 'green', icon: 'kite' });
};

// ateljéns tredje flik: drakduken (sex dukar), följeslagarna och lyktsamlingen
function atelierLooks(c, r) {
  const LH = Math.ceil(Object.keys(LOOKS).length / 4) * 48 + 13 + 11 + 3 * 44 + 6 + 36, off = scroll(c, 'look', r.x, r.y + 42, r.w, r.h - 42, LH);
  let y = r.y + 42 - off;
  text(c, L(['Kite cloth', 'Drakduken']), r.x + 2, y, { color: PAL.red2 }); y += 11;
  const ks = Object.keys(LOOKS), per = 4, kw = Math.floor((r.w - 5 - (per - 1) * 4) / per);
  ks.forEach((k, i) => {
    const x = r.x + (i % per) * (kw + 4), yy = y + Math.floor(i / per) * 48, have = hasLook(k), sel = lookOf() === LOOKS[k], Lk = LOOKS[k];
    panel(c, x, yy, kw, 44, sel ? 'brass' : 'cream', false);
    spr(c, 'kite', x + kw / 2 - 6, yy + 4, { swap: { X: Lk.a, O: Lk.b }, alpha: have ? 1 : 0.4 });
    for (let j = 0; j < 4; j++) rect(c, x + kw / 2 - 1 - j * 2, yy + 18 + j * 2, 2, 2, Lk.tail[j % Lk.tail.length]);
    if (!have) icon(c, 'lock', x + kw - 16, yy + 2);
    if (!have && Lk.cost) { icon(c, 'feather', x + 1, yy + 1); text(c, String(Lk.cost), x + kw / 2 + 4, yy + 23, { color: PAL.ink1, outline: PAL.cream0 }); }
    text(c, L(Lk.short), x + kw / 2, yy + 33, { align: 'c', color: PAL.ink1 });
    hit(x, yy, kw, 44, () => {
      if (have) { S.look = k; persist(); play('klick'); return; }
      if (k === 'regnbage') { G.modal = 'shop'; G.mdata = { mark: 'silke' }; return; }
      if (k === 'norrsken') { G.modal = 'shop'; G.mdata = { mark: 'norrsken' }; return; }
      if (Lk.cost) { if (S.feathers < Lk.cost) window.balans8?.valutaSlut(); if (buyLook(k)) { play('del_ny'); G.st8('drake_' + k); say1(L(['The {0} is yours!', '{0} är din!'], L(Lk.name))); } else say1(L(['{0} feathers needed.', '{0} fjädrar behövs.'], Lk.cost)); return; }
      say1(Lk.slut ? L(ACH.find((a) => a.id === 'v60').how) : Lk.frost ? L(FROST.how) : Lk.saml ? L(SAML[Lk.saml].how) : k === 'lykta' ? L(['Find all ten lanterns in the Lantern Loft.', 'Hitta alla tio lyktor i Lyktloftet.']) : L(['Day 7 of the daily gift gives this kite.', 'Dag 7 i dagens gåva ger den här draken.']));
    });
  });
  y += Math.ceil(ks.length / per) * 48 + 2;
  // följeslagarna (1.1)
  text(c, L(['Companions', 'Följeslagare']), r.x + 2, y, { color: PAL.red2 }); y += 11;
  const ps = [...Object.keys(PETS), ''], pw = kw, y0 = y;
  ps.forEach((k, i) => {
    const x = r.x + (i % per) * (pw + 4), y = y0 + Math.floor(i / per) * 44, have = !k || hasPet(k), sel = (petOf() || '') === k;
    panel(c, x, y, pw, 40, sel ? 'brass' : 'cream', false);
    if (k) spr(c, k, x + pw / 2 - (PETS[k].w != null ? 6 : 5), y + (PETS[k].w != null ? 11 : 6), { f: Math.floor(G.t * 6) % 2, alpha: have ? 1 : 0.35 }); else icon(c, 'close', x + pw / 2 - 8, y + 4, { alpha: 0.5 });
    if (!have) icon(c, 'lock', x + pw - 16, y + 1);
    text(c, k ? L(PETS[k].name).split(' ').pop().replace(/^./, (s) => s.toUpperCase()) : L(['None', 'Ingen']), x + pw / 2, y + 28, { align: 'c', color: PAL.ink1 });
    hit(x, y, pw, 40, () => {
      if (have) { S.pet = k; persist(); play('klick'); return; }
      if (k === 'uggla') { G.modal = 'shop'; G.mdata = { mark: 'norrsken' }; return; }
      say1(PETS[k].w != null ? L(['Decorate every room in {0}.', 'Pynta alla rum i {0}.'], L(WORLDS[PETS[k].w].name)) : L(PETS[k].how));
    });
  });
  y += Math.ceil(ps.length / per) * 44 + 2;
  // samlingarna (s7): en ruta per värld med sak och antal, lyktorna sist. Ett tryck säger var de finns
  panel(c, r.x, y, r.w - 5, 34, 'dark', false);
  const ids = [...Object.keys(SAML), 'lantern'], cw = Math.floor((r.w - 6) / ids.length);
  ids.forEach((id, i) => {
    const n = id === 'lantern' ? lanternCount() : itemCount(id), x = r.x + 3 + i * cw, done = n >= LANTERNS;
    drawItem(c, id, x + cw / 2 - 4, y + 5, { alpha: n ? 1 : 0.5 });
    text(c, `${n}/10`, x + cw / 2, y + 20, { align: 'c', color: done ? PAL.grn1 : PAL.gold1 });
    hit(x, y, cw, 34, () => say1(id === 'lantern' ? L(['Find all ten lanterns in the Lantern Loft.', 'Hitta alla tio lyktor i Lyktloftet.']) : L(SAML[id].how)));
  });
  endScroll(c);
}

// ---------- sviten ----------
M.streak = (c) => {
  const r = modal(c, 214, 150, L(['Bell streak', 'Klocksviten']), G.close);
  icon(c, 'streak', r.x + 4, r.y + 6);
  text(c, L(['{0} days with bells', '{0} dagar med klockor'], streakNow()), r.x + 26, r.y + 10, { color: PAL.red2 });
  para(c, L(["Every day you ring a bell or climb today's tower counts. A missed day never takes anything away. More days make the daily gift bigger.", 'Varje dag du ringer i en klocka eller klättrar i dagens torn räknas. En missad dag tar aldrig bort något. Fler dagar gör dagens gåva större.']), r.x + 2, r.y + 30, r.w - 4, { color: PAL.ink1 });
  text(c, L(['Best: {0}', 'Bäst: {0}'], S.streak.best), r.x + 2, r.y + r.h - 12, { color: PAL.ink3 });
};

// ---------- dagens gåva: sju kort ----------
M.gift = (c) => {
  const r = modal(c, 236, 242, L(["Today's gift", 'Dagens gåva']), G.close);
  para(c, L(['One gift for every day you visit. Missing a day never takes anything away.', 'En gåva för varje dag du kommer. En missad dag tar aldrig bort något.']), r.x + 2, r.y, r.w - 4, { color: PAL.ink3, align: 'c' });
  const cw = Math.floor((r.w - 12) / 4), ch = 58, cur = S.gift.i % 7, bonus = giftBonus();
  GIFTS.forEach((g, i) => {
    const big = i === 6, col = big ? 2 : i % 4, row = big ? 1 : Math.floor(i / 4);
    const x = r.x + col * (cw + 4), y = r.y + 28 + row * (ch + 6), w = big ? cw * 2 + 4 : cw;
    const took = i < cur || (i === cur && !giftReady()), now = i === cur && giftReady();
    panel(c, x, y, w, ch, now ? 'brass' : took ? 'muted' : 'cream', now);
    text(c, L(['Day {0}', 'Dag {0}'], i + 1), x + w / 2, y + 4, { align: 'c', color: now ? PAL.ink1 : took ? PAL.st3 : PAL.ink3 });
    icon(c, g.part ? 'kite' : g.box ? 'chest' : 'feather', x + w / 2 - 8, y + 16);
    text(c, g.part ? L(['Kite part', 'Drakdel']) : g.box ? L(['Mystery', 'Mysterium']) : `+${g.f}`, x + w / 2, y + 36, { align: 'c', color: now ? PAL.ink1 : took ? PAL.st3 : PAL.ink1 });
    // sviten lägger till fjädrar på dagens kort, och det syns (u5)
    if (now && bonus > 0) text(c, L(['+{0} streak', '+{0} svit'], bonus), x + w / 2, y + 46, { align: 'c', color: PAL.grn3 });
    if (took) icon(c, 'check', x + w - 16, y + ch - 16);
  });
  if (giftReady()) button(c, r.x + 10, r.y + r.h - 28, r.w - 20, 26, L(['TAKE IT', 'TA EMOT']), () => {
    const g = takeGift(); if (!g) return;
    play('gava'); G.st8('gava'); G.close();
    const parts = [];
    if (g.f) parts.push(L(['{0} feathers', '{0} fjädrar'], g.f));
    if (g.part) parts.push(L(['{0} +1 level', '{0} +1 nivå'], L(PARTS.find((p) => p.id === g.part).name)));
    if (g.look) parts.push(L(['the Sunrise kite!', 'Soluppgångsdraken!']));
    G.show('reward', { icon: g.part ? 'kite' : 'feather', title: L(['Day {0}', 'Dag {0}'], g.day), body: parts.join(', ') });
  }, { kind: 'red', icon: 'gift' });
  else text(c, L(['Come back tomorrow!', 'Kom tillbaka i morgon!']), r.x + r.w / 2, r.y + r.h - 18, { align: 'c', color: PAL.ink3 });
};

// belöningsruta: { icon | world, title, body }
M.reward = (c, d) => {
  const r = modal(c, 204, 156, null, G.close);
  for (let i = 0; i < 14; i++) { const a = G.t * 2 + i * 0.45; rect(c, r.x + r.w / 2 + Math.cos(a) * (40 + (i % 3) * 6), r.y + 36 + Math.sin(a) * 26, 2, 2, [PAL.red1, PAL.gold1, PAL.grn1, PAL.sky0][i % 4]); }
  glow(c, r.x + r.w / 2, r.y + 34, 30, PAL.lamp, 1.2);
  if (d.world != null) spr(c, FOLK[FOLKS[d.world]].spr, r.x + r.w / 2 - 6, r.y + 26, { f: Math.floor(G.t * 2) % 2 });
  else if (d.pet) spr(c, d.pet, r.x + r.w / 2 - 5, r.y + 28, { f: Math.floor(G.t * 6) % 2 });
  else icon(c, d.icon || 'gift', r.x + r.w / 2 - 8, r.y + 26);
  text(c, d.title || '', r.x + r.w / 2, r.y + 62, { align: 'c', color: PAL.red2 });
  para(c, d.body || '', r.x + 4, r.y + 76, r.w - 8, { color: PAL.ink1, align: 'c' });
  button(c, r.x + 30, r.y + r.h - 26, r.w - 60, 22, 'OK', G.close, { kind: 'green' });
};

// ny värld (u6): en bit av den nya väggen med invånaren, namnet, vilka våningar och vad som är nytt
const WNEW = [
  ['Ivy and sleepy halls. The bells wait at the top of every floor.', 'Murgröna och sömniga salar. Klockorna väntar högst upp på varje våning.'],
  ['New: warm updrafts lift you. Glide into them!', 'Nytt: varma uppvindar lyfter dig. Glid in i dem!'],
  ['New: brass cogs move up and down. Time your jump.', 'Nytt: kugghjul i mässing går upp och ned. Hoppa i rätt stund.'],
  ['New: lightning and more crows. Hold on to your kite.', 'Nytt: blixtar och fler kråkor. Håll i draken.'],
  ['New: bats, swinging lanterns and ten lanterns to find.', 'Nytt: fladdermöss, gungande lyktor och tio lyktor att hitta.'],
  ['New: swinging bell beams, and everything you have met on the way up. The great carillon waits on floor 60!', 'Nytt: gungande klockbalkar och allt du mött på vägen upp. Det stora klockspelet väntar på våning 60!'],
];
M.world = (c, d) => {
  const w = WORLDS[d.world] || WORLDS[0], fl = d.fl | 0;
  const r = modal(c, 224, 238, null, G.close);
  // väggen: världens egen vägg, fönster och inredning, med invånaren framför
  const wx = r.x, wy = r.y + 4, ww = r.w, wh = 78, wi = d.world | 0;
  rect(c, wx - 1, wy - 1, ww + 2, wh + 2, selout(w.wall));
  c.save(); c.beginPath(); c.rect(wx, wy, ww, wh); c.clip();
  c.drawImage(vaggBild(wi, true), wx + Math.round((ww - 208) / 2), wy);
  c.drawImage(fonsterBild(wi, true), wx + ww - 60, wy + 1); c.drawImage(sakBild(wi, 1, true), wx + ww - 108, wy + 12);
  glow(c, wx + 44, wy + wh - 26, 30, PAL.lamp, 0.9);
  c.drawImage(golvBild(wi, true), wx - 20, wy + wh - 11);
  shadow(c, wx + 44, wy + wh - 10, 16, 3);
  spr(c, FOLK[FOLKS[wi]].spr, wx + 38, wy + wh - 22, { f: Math.floor(G.t * 2) % 4 === 0 ? 1 : 0 });
  c.restore();
  for (let i = 0; i < 10; i++) { const a = G.t * 2 + i * 0.63; rect(c, wx + 44 + Math.cos(a) * 30, wy + 34 + Math.sin(a) * 18, 2, 2, [PAL.red1, PAL.gold1, PAL.grn1, PAL.sky0][i % 4]); }
  const pennY = wy + wh + 4;
  pennant(c, r.x + r.w / 2, pennY, L(w.name));
  text(c, L(['Floors {0}–{1}', 'Våning {0}–{1}'], fl + 1, fl + 10), r.x + r.w / 2, pennY + 20, { align: 'c', color: PAL.ink3 });
  const n1 = para(c, L(w.about), r.x + 4, pennY + 33, r.w - 8, { color: PAL.ink1, align: 'c' });
  para(c, L(WNEW[d.world | 0]), r.x + 4, pennY + 37 + n1 * LINE, r.w - 8, { color: PAL.red2, align: 'c' });
  button(c, r.x + 16, r.y + r.h - 26, r.w - 32, 24, L(['Climb on', 'Klättra vidare']), G.close, { kind: 'red', icon: 'kite' });
};

// slutet (s6): det stora klockspelet på våning 60 ringer. En kort film: klockan svänger, alla sex invånare
// hoppar fram en i taget, texten tonar in och sist knappen. Ett tryck på bilden spolar fram.
M.slut = (c, d) => {
  const r = modal(c, 224, 312, null, null), el = G.t - (d.t0 ?? (d.t0 = G.t)), w = WORLDS[5];
  const sx = r.x, sy = r.y + 4, sw = r.w, sh = 150, cx = sx + sw / 2;
  rect(c, sx - 1, sy - 1, sw + 2, sh + 2, selout(w.wall)); c.drawImage(vaggBild(5, true), 0, 0, Math.min(208, sw), sh, sx + Math.max(0, (sw - 208) >> 1), sy, Math.min(208, sw), sh);
  // solstrålar bakom klockan
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + el * 0.25; for (let k = 18; k < 70; k += 3) { const px = Math.round(cx + Math.cos(a) * k), py = Math.round(sy + 58 + Math.sin(a) * k * 0.8); if (px > sx && px < sx + sw - 1 && py > sy && py < sy + sh - 1) rect(c, px, py, 1, 1, PAL.gold0); } }
  // bjälken och den stora klockan, som svänger när den ringer
  c.drawImage(bjalkeBild(120), Math.round(cx) - 64, sy + 8);
  const ring = el > 0.6, bf = ring ? [0, 1, 0, 2][Math.floor(el * 5) % 4] : 0;
  glow(c, cx, sy + 52, ring ? 46 : 30, PAL.lamp, ring ? 1.1 : 0.6);
  spr(c, 'bigbell', Math.round(cx - 12), sy + 20, { f: bf, swap: { Y: PAL.gold1, u: PAL.gold0, z: PAL.gold3 } });
  // ljudvågor
  if (ring) for (let k = 0; k < 3; k++) { const rr = ((el * 30 + k * 14) % 42) + 20; for (let a = -0.9; a <= 0.9; a += 0.15) { rect(c, Math.round(cx + Math.sin(a) * rr), Math.round(sy + 50 - Math.cos(a) * rr * 0.6), 1, 1, PAL.cream0); rect(c, Math.round(cx - Math.sin(a) * rr), Math.round(sy + 50 - Math.cos(a) * rr * 0.6), 1, 1, PAL.cream0); } }
  // golvet med invånarna, som hoppar fram en i taget
  rect(c, sx, sy + sh - 22, sw, 22, PAL.tra2); for (let k = 0; k < 3; k++) { rect(c, sx, sy + sh - 14 + k * 7, sw, 1, PAL.tra3); rect(c, sx, sy + sh - 13 + k * 7, sw, 1, PAL.tra1); }
  c.save(); c.beginPath(); c.rect(sx, sy, sw, sh); c.clip(); c.drawImage(golvBild(5, true), sx - 20, sy + sh - 22); c.restore();
  for (let i = 0; i < 6; i++) {
    const t = el - 1.2 - i * 0.45; if (t < 0) continue;
    const fx = sx + 14 + i * Math.floor((sw - 40) / 5), hop = t < 0.4 ? Math.round(Math.sin(t / 0.4 * Math.PI) * 8) : Math.max(0, Math.round(Math.sin(el * 5 + i) * 2));
    shadow(c, fx + 6, sy + sh - 22, 7, 2);
    spr(c, FOLK[FOLKS[i]].spr, fx, sy + sh - 34 - hop, { f: Math.floor(el * 2 + i) % 2 });
  }
  // Wren jublar framför
  if (el > 4) { shadow(c, cx, sy + sh - 6, 8, 2); spr(c, 'wren', cx - 7, sy + sh - 23 - Math.max(0, Math.round(Math.sin(el * 6) * 3)), { f: 7 }); }
  // konfetti
  if (ring) for (let i = 0; i < 26; i++) { const px = sx + Math.floor(rnd(i * 7 + 1) * sw), py = sy + Math.floor(((rnd(i * 3 + 2) * sh) + el * (14 + (i % 5) * 6)) % (sh - 22)); rect(c, px, py, 2, 2, [PAL.red1, PAL.gold1, PAL.grn1, PAL.sky0, PAL.cream0][i % 5]); }
  hit(sx, sy, sw, sh, () => { d.t0 -= 1.5; });
  // texten tonar in
  const ty = sy + sh + 6;
  if (el > 0.8) pennant(c, cx, ty, L(['The great carillon rings!', 'Det stora klockspelet ringer!']));
  let n = 0;
  if (el > 3) n = para(c, L(['The whole tower is awake again, from the ivy at the bottom to the bells at the top. Thank you, Wren!', 'Hela tornet är vaket igen, från murgrönan längst ned till klockorna i toppen. Tack, Wren!']), r.x + 6, ty + 22, r.w - 12, { color: PAL.ink1, align: 'c' });
  if (el > 5) para(c, L(['Carillon kite and 500 feathers are yours. The wind grows stronger and the climb goes on. How high can you go?', 'Klockspelsdraken och 500 fjädrar är dina. Vinden blir starkare och klättringen fortsätter. Hur högt kommer du?']), r.x + 6, ty + 26 + n * LINE, r.w - 12, { color: PAL.red2, align: 'c' });
  if (el > 6) button(c, r.x + 16, r.y + r.h - 28, r.w - 32, 24, L(['Climb on', 'Klättra vidare']), G.close, { kind: 'red', icon: 'kite' });
};

// ---------- dagens torn: banan, kompisarna och invånarnas uppdrag ----------
let lb = { list: null, t: -99, busy: false };
function friendsToday() {
  if (G.t - lb.t > 20 && !lb.busy) { lb.t = G.t; lb.busy = true; vanner.lista(today()).then((l) => { lb.list = l?.vanner || vanner.cachad?.()?.vanner || []; lb.busy = false; }).catch(() => { lb.busy = false; }); }
  return lb.list || vanner.cachad?.()?.vanner || [];
}
M.dagens = (c) => {
  const rec = S.daily[today()] || {}, n = dayNo(today());
  const r = modal(c, 240, 430, L(["Today's tower #{0}", 'Dagens torn #{0}'], n), G.close);
  let y = r.y;
  const vd = vindFor(today()), vh = para(c, L(vd.about), r.x + 28, -999, r.w - 38, {}) * LINE;   // dagens vind (1.4)
  panel(c, r.x, y, r.w - 2, 22 + vh, 'cream', false);
  icon(c, vd.icon, r.x + 6, y + 5); text(c, L(vd.name), r.x + 28, y + 5, { color: PAL.red2 }); para(c, L(vd.about), r.x + 28, y + 16, r.w - 38, { color: PAL.ink1 });
  y += 25 + vh;
  panel(c, r.x, y, r.w - 2, 76, 'brass', false);
  stars(c, rec.stars | 0, r.x + 8, y + 6);
  text(c, rec.done ? L(['Best today: {0} m', 'Bäst i dag: {0} m'], fmt(rec.best)) : L(['Not climbed yet today', 'Inte klättrat än i dag']), r.x + 40, y + 6, { color: PAL.ink1 });
  para(c, L(['Same tower for everyone. Stars at {0}, {1} and {2} m.', 'Samma torn för alla. Stjärnor vid {0}, {1} och {2} m.'], ...STARS), r.x + 8, y + 18, r.w - 18, { color: PAL.ink3 });
  const bw = rec.done ? (r.w - 22) / 2 : r.w - 18;
  button(c, r.x + 8, y + 44, bw, 26, rec.done ? L(['Climb again', 'Klättra igen']) : L(['CLIMB', 'KLÄTTRA']), () => { G.close(); startDaily(); }, { kind: 'red', icon: 'play' });
  if (rec.done) button(c, r.x + 14 + bw, y + 44, bw, 26, L(['Share', 'Dela']), () => shareResult({ n, stars: rec.stars | 0, m: rec.best }), { kind: 'sky', icon: 'share' });
  y += 82;
  // veckans torn (s8): ett eget torn hela veckan och en topplista i Game Center
  const wk = weeklyTower(today()), wr = S.veckan[wk.week];
  panel(c, r.x, y, r.w - 2, 30, 'cream', false);
  icon(c, 'trophy', r.x + 2, y + 7);
  // raderna får inte gå in under knappen: för långa (italienska, franska …) byts mot en kortare form
  const ledigt = r.w - 86, kort = (s, k) => (textW(s) <= ledigt ? s : k);
  text(c, kort(L(['Weekly tower · week {0}', 'Veckans torn · vecka {0}'], wk.n), L(['Weekly tower', 'Veckans torn'])), r.x + 20, y + 5, { color: PAL.red2 });
  text(c, wr ? kort(L(['Best this week: {0} m', 'Bäst i veckan: {0} m'], fmt(wr.best)), L(['Best: {0}', 'Bäst: {0}'], fmt(wr.best) + ' m')) : L(['A new tower every Monday', 'Ett nytt torn varje måndag']), r.x + 20, y + 16, { color: PAL.ink3 });
  button(c, r.x + r.w - 61, y + 4, 55, 22, L(['Climb', 'Klättra']), () => { G.close(); startWeekly(); }, { kind: 'green', icon: 'play' });
  y += 36;
  // uppdragen
  text(c, L(['Tasks from the tower folk', 'Uppdrag från tornets invånare']), r.x + 2, y, { color: PAL.red2 }); y += 12;
  for (const q of quests()) {
    const done = q.have >= q.n;
    panel(c, r.x, y, r.w - 2, 30, q.taken ? 'muted' : 'cream', false);
    text(c, L(q.t, fmt(q.n)), r.x + 6, y + 4, { color: q.taken ? PAL.st4 : PAL.ink1 });
    bar(c, r.x + 6, y + 16, 90, q.have / q.n, PAL.gold2);
    text(c, `${fmt(Math.min(q.have, q.n))}/${fmt(q.n)}`, r.x + 102, y + 16, { color: q.taken ? PAL.st3 : PAL.ink3 });
    if (q.taken) icon(c, 'check', r.x + r.w - 22, y + 7);
    else if (done) button(c, r.x + r.w - 62, y + 5, 56, 20, `+${q.f}`, () => { const f = takeQuest(q.id); if (f) { play('gava'); G.st8('uppdrag'); say1(L(['+{0} feathers!', '+{0} fjädrar!'], f)); } }, { kind: 'green', icon: 'feather' });
    else { icon(c, 'feather', r.x + r.w - 46, y + 7, { alpha: 0.6 }); text(c, `+${q.f}`, r.x + r.w - 28, y + 11, { color: PAL.ink3 }); }
    y += 34;
  }
  // kompisarna i dag
  y += 2;
  text(c, L(['Friends today', 'Kompisar i dag']), r.x + 2, y, { color: PAL.red2 }); y += 12;
  const list = [{ namn: nick() + ' ★', idag: rec.done ? { stjarnor: rec.stars, tips: rec.best } : null }, ...friendsToday()]
    .sort((a, b) => (b.idag ? b.idag.tips : -1) - (a.idag ? a.idag.tips : -1));
  list.slice(0, r.y + r.h - 24 - y > 52 ? 4 : r.y + r.h - 24 - y > 26 ? 2 : 1).forEach((f, i) => {
    const yy = y + i * 13;
    text(c, `${i + 1}. ${f.namn || '?'}`, r.x + 4, yy, { color: PAL.ink1 });
    if (f.idag) { stars(c, f.idag.stjarnor | 0, r.x + r.w - 84, yy); text(c, `${fmt(f.idag.tips | 0)} m`, r.x + r.w - 4, yy, { align: 'r', color: PAL.ink3 }); } else text(c, L(['not yet', 'inte än']), r.x + r.w - 4, yy, { align: 'r', color: PAL.ink4 });
  });
  if (list.length < 2 && r.y + r.h - 24 - y > 36) para(c, L(["Add friends with a code and compare today's tower.", 'Lägg till kompisar med en kod och jämför dagens torn.']), r.x + 2, y + 16, r.w - 4, { color: PAL.ink3, align: 'c' });
  button(c, r.x, r.y + r.h - 22, r.w, 20, L(['Friends', 'Vänner']), () => { G.modal = 'friends'; }, { kind: 'stone', icon: 'friends' });
};

// resultatet efter dagens torn
M.dresult = (c, d) => {
  const r = modal(c, 220, 196, d.record ? L(['New record!', 'Nytt rekord!']) : L(['Good climb!', 'Bra klättrat!']), null);
  glow(c, r.x + r.w / 2, r.y + 20, 26, PAL.lamp, 1);
  text(c, `${fmt(d.m)} m`, r.x + r.w / 2, r.y + 6, { align: 'c', color: PAL.red2, scale: 2 });
  stars(c, d.stars, r.x + r.w / 2 - 13, r.y + 28);
  const nxt = STARS.find((s) => s > d.m);
  text(c, nxt ? L(['Next star at {0} m', 'Nästa stjärna vid {0} m'], nxt) : L(['All three stars!', 'Alla tre stjärnorna!']), r.x + r.w / 2, r.y + 42, { align: 'c', color: PAL.ink3 });
  text(c, L(['{0} bells · {1} feathers', '{0} klockor · {1} fjädrar'], d.bells, d.feathers), r.x + r.w / 2, r.y + 56, { align: 'c', color: PAL.ink1 });
  if (d.best > d.m) text(c, L(['Best today: {0} m', 'Bäst i dag: {0} m'], fmt(d.best)), r.x + r.w / 2, r.y + 70, { align: 'c', color: PAL.ink3 });
  const bw = (r.w - 6) / 2, y = r.y + r.h - 58;
  button(c, r.x, y, bw, 24, L(['Again', 'Igen']), () => { G.close(); startDaily(); }, { kind: 'red', icon: 'restore' });
  button(c, r.x + bw + 6, y, bw, 24, L(['Share', 'Dela']), () => shareResult({ n: d.n, stars: d.bestStars, m: d.best }), { kind: 'sky', icon: 'share' });
  button(c, r.x, y + 30, r.w, 22, L(['Back to the tower', 'Tillbaka till tornet']), () => { G.close(); goHome(); }, { kind: 'stone', icon: 'back' });
};

// resultatet efter veckans torn (s8)
M.wresult = (c, d) => {
  const r = modal(c, 220, 150, d.record ? L(['New record!', 'Nytt rekord!']) : L(['Weekly tower · week {0}', 'Veckans torn · vecka {0}'], d.n), null);
  glow(c, r.x + r.w / 2, r.y + 20, 26, PAL.lamp, 1);
  text(c, `${fmt(d.m)} m`, r.x + r.w / 2, r.y + 6, { align: 'c', color: PAL.red2, scale: 2 });
  text(c, L(['Best this week: {0} m', 'Bäst i veckan: {0} m'], fmt(d.best)), r.x + r.w / 2, r.y + 30, { align: 'c', color: PAL.ink3 });
  text(c, L(['{0} bells · {1} feathers', '{0} klockor · {1} fjädrar'], d.bells, d.feathers), r.x + r.w / 2, r.y + 44, { align: 'c', color: PAL.ink1 });
  const gc = gcFinns(), bw = gc ? (r.w - 6) / 2 : r.w, y = r.y + r.h - 58;
  button(c, r.x, y, bw, 24, L(['Again', 'Igen']), () => { G.close(); startWeekly(); }, { kind: 'red', icon: 'restore' });
  if (gc) button(c, r.x + bw + 6, y, bw, 24, L(['Leaderboard', 'Topplista']), () => gcVisa(), { kind: 'sky', icon: 'trophy' });
  button(c, r.x, y + 30, r.w, 22, L(['Back to the tower', 'Tillbaka till tornet']), () => { G.close(); goHome(); }, { kind: 'stone', icon: 'back' });
};

// resultatet efter stjärnloppet (s2)
M.fresult = (c, d) => {
  const reklam = !owns('nyckel') && G.slot('nyckel'), r = modal(c, 220, reklam ? 214 : 150, L(['Floor {0}', 'Våning {0}'], (d.f | 0) + 1), G.close);
  glow(c, r.x + r.w / 2, r.y + 18, 26, PAL.lamp, 1);
  text(c, fmtT(d.t || 0), r.x + r.w / 2, r.y + 6, { align: 'c', color: PAL.red2, scale: 2 });
  for (let i = 0; i < 3; i++) text(c, i < d.stars ? '★' : '☆', r.x + r.w / 2 - 22 + i * 16, r.y + 28, { color: i < d.stars ? PAL.gold2 : PAL.st2, scale: 2 });
  const [t2, t3] = starTimes(d.f | 0);
  const nxt = d.stars < 2 ? L(['Two stars under {0}', 'Två stjärnor under {0}'], fmtT(t2)) : d.stars < 3 ? L(['Three stars under {0}', 'Tre stjärnor under {0}'], fmtT(t3)) : L(['All three stars!', 'Alla tre stjärnorna!']);
  text(c, d.newBest && d.prev != null ? L(['New best time!', 'Ny bästa tid!']) : L(['Best: {0}', 'Bäst: {0}'], fmtT(d.best ?? d.t)), r.x + r.w / 2, r.y + 50, { align: 'c', color: d.newBest && d.prev != null ? PAL.grn3 : PAL.ink3 });
  text(c, nxt, r.x + r.w / 2, r.y + 62, { align: 'c', color: PAL.ink1 });
  const bw = (r.w - 6) / 2; let y = r.y + 78;
  button(c, r.x, y, bw, 24, L(['Again', 'Igen']), () => { G.close(); startFloor(d.f | 0); }, { kind: 'red', icon: 'restore' });
  button(c, r.x + bw + 6, y, bw, 24, L(['Tower map', 'Tornkartan']), () => { G.modal = 'map'; G.mdata = null; }, { kind: 'stone', icon: 'map' });
  y += 32;
  if (reklam) {
    para(c, L(["With the Bell Ringer's Key you climb on from here instead.", 'Med Klockringarens nyckel klättrar du vidare härifrån i stället.']), r.x + 2, y, r.w - 4, { color: PAL.ink3, align: 'c' });
    button(c, r.x + 20, r.y + r.h - 24, r.w - 40, 22, productName('nyckel'), () => { G.modal = 'shop'; G.mdata = { mark: 'nyckel' }; G.st8('nyckel_fran_stjarna'); }, { kind: 'brass', icon: 'key' });
  }
};

// ---------- butiken ----------
const PTEXT = {
  nyckel: { name: ["Bell Ringer's Key", 'Klockringarens nyckel'], what: ['Start from any woken bell on the tower map, and get double feathers forever.', 'Börja från vilken väckt klocka som helst på tornkartan, och få dubbla fjädrar för alltid.'] },
  silke: { name: ['Silk Kite', 'Silkesdraken'], what: ['The kite glides 30 % longer, with its own rainbow tail.', 'Draken glider 30 % längre och får en egen regnbågssvans.'] },
  fjaderkorg: { name: ['Feather Basket', 'Fjäderkorg'], what: ['800 feathers for kite parts, rooms and kites.', '800 fjädrar till drakdelar, rum och drakar.'] },
  norrsken: { name: ['Aurora Pack', 'Norrskenspaketet'], what: ['The Aurora kite and the Owlet companion. Looks only, the climb stays the same.', 'Norrskensdraken och följeslagaren Ugglungen. Bara utseende, klättringen är densamma.'] },
  startpaket: { name: ["Climber's Starter Pack", 'Klätterpaketet'], what: ['600 feathers, the Sunrise kite and the Sparrow companion right away.', '600 fjädrar, Soluppgångsdraken och följeslagaren Sparven direkt.'] },
};
let busy = false;
async function doBuy(k) {
  if (busy) return;
  if (!canBuy()) { say1(L(['Purchases are made in the iPhone app.', 'Köp görs i iPhone-appen.'])); return; }
  busy = true;
  const res = await buy(k);
  busy = false;
  G.st8(res === 'ok' ? 'kop_' + k : res === 'cancel' ? 'kop_avbrutet' : res === 'error' ? 'kop_fel' : 'kop_' + res);   // p6
  if (res === 'ok') { play('kop'); if (G.modal === 'shop') G.close(); G.show('reward', { icon: PRODUCTS[k].icon, title: productName(k), body: L(['Thank you! Your purchase is ready.', 'Tack! Ditt köp är klart.']) }); }
  else if (res === 'pending') say1(L(['The purchase is waiting for approval.', 'Köpet väntar på godkännande.']));
  else if (res === 'error') say1(L(['Could not reach the App Store.', 'Kunde inte nå App Store.']), 'bad');
}
const restoreSay = (n) => say1(n === 'web' ? L(['Purchases are made in the iPhone app.', 'Köp görs i iPhone-appen.']) : n === 'error' ? L(['Could not reach the App Store.', 'Kunde inte nå App Store.']) : n > 0 ? L(['Purchases restored.', 'Köpen är återställda.']) : L(['Nothing to restore.', 'Inget att återställa.']));
M.shop = (c, d) => {
  const r = modal(c, 244, 360, L(['Shop', 'Butik']), G.close);
  let y = r.y;
  if (d.pitch) y += para(c, d.pitch, r.x + 2, y, r.w - 4, { color: PAL.red2, align: 'c' }) * LINE + 4;
  const lst = ORDER.filter((k) => offered(k)), h = 74, top = y, bot = r.y + r.h - 26;
  const off = scroll(c, 'shop', r.x, top, r.w, bot - top, lst.length * (h + 6) + 34);
  y = top - off;
  for (const k of lst) {
    const mark = d.mark === k, own = owns(k) && PRODUCTS[k].once;
    if (y > bot || y + h < top) { y += h + 6; continue; }
    panel(c, r.x, y, r.w - 2, h, mark ? 'brass' : 'cream', false);
    if (mark) { rect(c, r.x - 1, y - 1, r.w, 1, PAL.red1); rect(c, r.x - 1, y + h, r.w, 1, PAL.red1); }
    if (k === 'nyckel') { spr(c, 'bell', r.x + 8, y + 8, { swap: { Y: PAL.gold1 } }); icon(c, 'key', r.x + 14, y + 26); }
    else if (k === 'silke') { spr(c, 'kite', r.x + 10, y + 6, { swap: { X: LOOKS.regnbage.a, O: LOOKS.regnbage.b } }); for (let j = 0; j < 8; j++) rect(c, r.x + 15 - j, y + 20 + j * 2 + Math.round(Math.sin(G.t * 6 + j)), 2, 2, LOOKS.regnbage.tail[j % 5]); }
    else if (k === 'norrsken') { spr(c, 'kite', r.x + 10, y + 6, { swap: { X: LOOKS.norrsken.a, O: LOOKS.norrsken.b } }); spr(c, 'uggla', r.x + 12, y + 30, { f: Math.floor(G.t * 3) % 2 }); }
    else if (k === 'startpaket') { icon(c, 'gift', r.x + 8, y + 8); spr(c, 'sparv', r.x + 12, y + 30, { f: Math.floor(G.t * 6) % 2 }); }
    else { icon(c, 'basket', r.x + 8, y + 10); icon(c, 'feather', r.x + 16, y + 28); }
    if (PRODUCTS[k].ny && nyOsedd()) nyTag(c, r.x + r.w - 30, y + 4);
    text(c, productName(k), r.x + 36, y + 6, { color: PAL.red2 });
    para(c, L(PTEXT[k].what), r.x + 36, y + 18, r.w - 44, { color: PAL.ink1 });
    button(c, r.x + 36, y + h - 24, r.w - 44, 20, own ? L(['✓ Yours', '✓ Din']) : priceText(k), () => doBuy(k), { kind: own ? 'dark' : 'red', disabled: own, onDisabled: () => {} });
    y += h + 6;
  }
  para(c, L(['One-time purchases, no subscriptions. No ads, no tracking. Every floor can be climbed without paying.', 'Engångsköp, inga prenumerationer. Inga annonser, ingen spårning. Varje våning går att klättra utan att betala.']), r.x + 2, y, r.w - 4, { color: PAL.ink3, align: 'c' });
  endScroll(c);
  button(c, r.x + 30, r.y + r.h - 22, r.w - 60, 20, L(['Restore purchases', 'Återställ köp']), async () => restoreSay(await restore()), { kind: 'stone', icon: 'restore' });
};

// ---------- kompisar: sexsiffrig kod, smeknamn ur en fast lista, ingen inloggning ----------
let fr = { list: null, t: -99, code: '', busy: false, entering: false };
M.friends = (c) => {
  const r = modal(c, 240, 340, L(['Friends', 'Vänner']), () => { fr.entering = false; G.close(); });
  if (G.t - fr.t > 20 && !fr.busy) { fr.t = G.t; fr.busy = true; vanner.reg({ namn: nick(), sprak: LANG, rang: floorsWoken(), streak: streakNow() }).then(() => vanner.lista(today())).then((l) => { fr.list = l?.vanner || vanner.cachad?.()?.vanner || fr.list || []; fr.busy = false; }).catch(() => { fr.busy = false; }); }
  const kod = vanner.kod();
  let y = r.y;
  panel(c, r.x, y, r.w, 54, 'dark', false);
  text(c, L(['Your climber code', 'Din klätterkod']), r.x + 8, y + 5, { color: PAL.st2 });
  text(c, kod ? kod.slice(0, 3) + ' ' + kod.slice(3) : '· · ·', r.x + 8, y + 17, { scale: 2, color: PAL.gold1 });
  text(c, nick(), r.x + 8, y + 40, { color: PAL.cream0 });
  iconButton(c, r.x + r.w - 52, y + 28, 'restore', () => { rollNick(); fr.t = -99; }, { size: 20 });
  iconButton(c, r.x + r.w - 26, y + 28, 'share', () => G.invite?.(), { size: 20, on: true });
  y += 60;
  if (fr.entering) {
    text(c, L(["Enter a friend's code", 'Skriv en kompis kod']), r.x + r.w / 2, y + 2, { align: 'c', color: PAL.red2 });
    const shown = (fr.code + '------').slice(0, 6);
    text(c, shown.slice(0, 3) + ' ' + shown.slice(3), r.x + r.w / 2, y + 14, { align: 'c', scale: 2, color: PAL.ink1 });
    const kw = Math.floor((r.w - 8) / 3), kh = 24;
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '<', '0', 'OK'].forEach((k, i) => {
      const kx = r.x + (i % 3) * (kw + 4), ky = y + 40 + Math.floor(i / 3) * (kh + 4);
      button(c, kx, ky, kw, kh, k, async () => {
        if (k === '<') fr.code = fr.code.slice(0, -1);
        else if (k === 'OK') {
          if (fr.code.length !== 6) return;
          const res = await vanner.laggTill(fr.code);
          if (res?.ok) { fr.list = res.vanner || fr.list; fr.entering = false; fr.code = ''; play('gava'); say1(L(['Friend added!', 'Kompis tillagd!'])); G.st8('kompis'); } else { play('fel'); say1(res?.fel === 'kod' ? L(['No player has that code.', 'Ingen spelare har den koden.']) : res?.fel === 'egen' ? L(['That is your own code.', 'Det är din egen kod.']) : L(['Could not reach the server.', 'Kunde inte nå servern.']), 'bad'); }
        } else if (fr.code.length < 6) fr.code += k;
      }, { kind: k === 'OK' ? (fr.code.length === 6 ? 'red' : 'dark') : 'cream', noDeco: true });
    });
    // klistra in (m12): urklippet läses i själva trycket (initPaste), som iPhone kräver
    const py = y + 40 + 4 * (kh + 4) + 2, hw = (r.w - 6) / 2;
    G._paste = { x: r.x, y: py - 4, w: hw, h: 26 };
    button(c, r.x, py, hw, 20, L(['Paste', 'Klistra in']), () => { if (!navigator.clipboard?.readText) say1(L(['Could not read the clipboard.', 'Kunde inte läsa urklipp.'])); }, { kind: 'sky', icon: 'friends' });
    button(c, r.x + hw + 6, py, hw, 20, L(['Cancel', 'Avbryt']), () => { fr.entering = false; fr.code = ''; }, { kind: 'stone' });
    return;
  }
  button(c, r.x, y, r.w, 22, L(['Add a friend with a code', 'Lägg till kompis med kod']), () => { fr.entering = true; fr.code = ''; }, { kind: 'green', icon: 'friends' });
  y += 28;
  const list = fr.list || vanner.cachad?.()?.vanner || [];
  if (!list.length) { para(c, fr.busy && !fr.list ? L(['Looking for your friends …', 'Letar efter dina kompisar …']) : L(["No friends yet. Share your code, and you will see each other's daily tower and who is online.", 'Inga kompisar än. Dela din kod, så ser ni varandras dagliga torn och vem som är inne.']), r.x + 6, y + 8, r.w - 12, { color: PAL.ink3, align: 'c' }); return; }
  const rowH = 30, off = scroll(c, 'friends', r.x, y, r.w, r.y + r.h - y, list.length * rowH);
  list.forEach((f, i) => {
    const yy = y + i * rowH - off;
    panel(c, r.x, yy, r.w - 4, rowH - 3, 'cream', false);
    rect(c, r.x + 6, yy + 10, 6, 6, PAL.ink0); rect(c, r.x + 7, yy + 11, 4, 4, f.inne ? PAL.grn1 : PAL.st2);
    text(c, f.namn || '?', r.x + 18, yy + 5, { color: PAL.ink1 });
    text(c, L(['{0} bells', '{0} klockor'], f.rang | 0) + (f.streak ? ` · ${f.streak} ` + L(['days', 'dagar']) : ''), r.x + 18, yy + 15, { color: PAL.ink3 });
    if (f.idag) { stars(c, f.idag.stjarnor | 0, r.x + r.w - 38, yy + 5); text(c, `${fmt(f.idag.tips | 0)} m`, r.x + r.w - 10, yy + 15, { align: 'r', color: PAL.grn3 }); } else text(c, L(['not yet today', 'inte än i dag']), r.x + r.w - 10, yy + 10, { align: 'r', color: PAL.ink4 });
  });
  endScroll(c);
};

// ---------- inställningar ----------
function toggle(c, x, y, w, label, on, fn, ic) {
  icon(c, ic, x, y + 2);
  text(c, label, x + 20, y + 6, { color: PAL.ink1 });
  const bx = x + w - 30;
  hit(x, y - 3, w, 26, fn);
  rect(c, bx, y + 4, 30, 13, PAL.ink0); rect(c, bx + 1, y + 5, 28, 11, on ? PAL.grn1 : PAL.st2);
  rect(c, bx + (on ? 17 : 1), y + 5, 12, 11, PAL.ink0); rect(c, bx + (on ? 18 : 2), y + 6, 10, 9, PAL.cream0);
}
M.settings = (c) => {
  // vibrationen (a10) finns bara i binärer från 1.2, som har HapticsPlugin; i äldre syns raden inte
  const vib = !!window.Capacitor?.Plugins?.Haptics || !!window.__vibraProv, vibOn = () => localStorage.getItem('kitebell.vibra') !== '0';
  const r = modal(c, 232, vib ? 375 : 352, L(['Settings', 'Inställningar']), G.close);
  let y = r.y;
  toggle(c, r.x + 2, y, r.w - 4, L(['Music', 'Musik']), musicOn(), () => setMusic(!musicOn()), musicOn() ? 'music' : 'music_off'); y += 23;
  toggle(c, r.x + 2, y, r.w - 4, L(['Sound', 'Ljud']), soundOn(), () => setSfx(!soundOn()), soundOn() ? 'sound' : 'sound_off'); y += 23;
  toggle(c, r.x + 2, y, r.w - 4, L(['Reminders', 'Påminnelser']), notisOn(), () => setNotis(!notisOn()), notisOn() ? 'bell' : 'bell_off'); y += 23;
  if (vib) { toggle(c, r.x + 2, y, r.w - 4, L(['Vibration', 'Vibration']), vibOn(), () => { localStorage.setItem('kitebell.vibra', vibOn() ? '0' : '1'); G.buzz('medium'); }, vibOn() ? 'vibra' : 'vibra_off'); y += 23; }
  // språket (15 språk, 1.1): ikon, «Språk» och en knapp med det valda språket som öppnar listan
  icon(c, 'language', r.x + 2, y + 2); text(c, L(['Language', 'Språk']), r.x + 22, y + 6, { color: PAL.ink1 });
  button(c, r.x + r.w - 100, y + 1, 98, 19, langName(), () => { G.modal = 'lang'; }, { kind: 'cream', noDeco: true }); y += 28;
  const b = (label, ic, fn, kind = 'cream') => { button(c, r.x, y, r.w, 22, label, fn, { kind, icon: ic }); y += 27; };
  b(L(['More games from 8bitcat', 'Fler spel från 8bitcat']), 'more', () => { G.modal = 'more'; G.st8('fler_spel'); }, 'green');
  b(L(['How to play', 'Så spelar du']), 'info', () => { G.modal = 'guide'; G.guideStep = 0; }, 'sky');
  b(L(['Restore purchases', 'Återställ köp']), 'restore', async () => restoreSay(await restore()));
  b(L(['Rate the game', 'Betygsätt spelet']), 'rate', () => openUrl(`https://apps.apple.com/app/id${APP_STORE_ID}?action=write-review`));
  b(L(['Reset my climber code', 'Nollställ min klätterkod']), 'friends', async () => {
    if (G.resetAsk !== Math.floor(G.t / 8)) { G.resetAsk = Math.floor(G.t / 8); say1(L(['Tap again to erase your code and friends from the server.', 'Tryck igen för att radera din kod och dina vänner från servern.'])); return; }
    const q = await vanner.nollstall(); G.resetAsk = null;
    say1(q.ok ? L(['Erased. You have a new code.', 'Raderat. Du har fått en ny kod.']) : L(['Could not reach the server. Try again later.', 'Kunde inte nå servern. Försök igen senare.']), q.ok ? 'good' : 'bad');
  });
  const half = (r.w - 4) / 2;
  button(c, r.x, y, half, 22, L(['Privacy', 'Integritet']), () => openUrl(WEB + 'privacy.html'), { kind: 'cream', icon: 'info' });
  button(c, r.x + half + 4, y, half, 22, 'Support', () => openUrl(WEB + 'support.html'), { kind: 'cream', icon: 'info' });
  text(c, `Kitebell Tower ${VERSION}${G.appinfo ? ' · ' + G.appinfo : ''}`, r.x + r.w / 2, r.y + r.h - 10, { align: 'c', color: PAL.ink4 });
  text(c, '8bitcat', r.x + r.w / 2, r.y + r.h - 21, { align: 'c', color: PAL.ink4 });
};

// ---------- språket: 15 språk i två kolumner, det valda är grönt ----------
M.lang = (c) => {
  const r = modal(c, 232, 252, L(['Language', 'Språk']), () => { G.modal = 'settings'; });
  const w = Math.floor((r.w - 4) / 2);
  LANGS.forEach(([id, namn], i) => {
    const x = r.x + (i % 2) * (w + 4), y = r.y + 2 + Math.floor(i / 2) * 27;
    button(c, x, y, w, 22, namn, async () => { await setLang(id); G.modal = 'settings'; }, { kind: id === LANG ? 'green' : 'cream', noDeco: true });
  });
};

// ---------- så spelar du (öppnas från inställningarna; guiden på våning 1 visas första gången) ----------
const GUIDE = [
  ['play', ['Jump', 'Hoppa'], ['Wren runs by herself and turns at the walls. Tap anywhere to jump up to the next ledge.', 'Wren springer själv och vänder vid väggarna. Tryck var som helst för att hoppa upp till nästa avsats.']],
  ['kite', ['Glide', 'Glida'], ['Hold your finger down while falling. The kite opens and Wren glides across wide gaps. The bar under her shows how long the kite lasts.', 'Håll fingret nere när du faller. Draken öppnas och Wren glider över breda glipor. Mätaren under henne visar hur länge draken orkar.']],
  ['bell', ['Ring the bells', 'Ring i klockorna'], ['A sleeping bell waits at the top of every floor. Ring it and the floor wakes up. If you fall, you start again at the last bell.', 'En sovande klocka väntar högst upp på varje våning. Ring i den så vaknar våningen. Faller du börjar du om vid den senaste klockan.']],
  ['atelier', ['The workshop', 'Ateljén'], ['Feathers buy longer wings, a double jump and a wind magnet. Open the Workshop at the bottom of the tower screen.', 'Fjädrar köper längre vingar, dubbelhopp och vindmagnet. Öppna Ateljé längst ned på tornskärmen.']],
  ['lantern', ['Lanterns and companions', 'Lyktor och följeslagare'], ['High up in the Lantern Loft hang ten paper lanterns. Find them all for a new kite and a little moth that flies with you. Pick kites and companions under Looks in the Workshop.', 'Högt upp i Lyktloftet hänger tio papperslyktor. Hitta alla för en ny drake och en liten mal som flyger med dig. Välj drake och följeslagare under Utseende i Ateljén.']],
  ['daily', ['Every day', 'Varje dag'], ["Today's tower is the same for everyone: climb as high as you can and compare with friends. Take the daily gift and the tasks too.", 'Dagens torn är samma för alla: klättra så högt du kan och jämför med kompisar. Ta också dagens gåva och uppdragen.']],
];
// en liten scen ur tornet för varje steg i guiden
function guideBild(c, x, y, w, h, i) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w);
  panel(c, x - 2, y - 2, w + 4, h + 4, 'brass', false);
  c.save(); c.beginPath(); c.rect(x + 1, y + 1, w - 2, h - 2); c.clip();
  const v = i === 4 ? 4 : i === 2 ? 0 : i === 1 ? 1 : 0, by = y + h - 9, cx = x + (w >> 1), t = G.t;
  c.drawImage(vaggBild(v, i !== 2 || Math.floor(t / 1.6) % 2 === 1), x - 4, y - 60);
  const avs = (ax, ay, aw) => c.drawImage(avsatsBild(['stone', 'cloud', 'brass', 'slate', 'lantern'][v], aw), ax + AV.dx, ay + AV.dy);
  const wren = (fi, wx, wy, flip) => spr(c, 'wren', Math.round(wx) - 7, Math.round(wy) - 17, { f: fi, flip });
  if (i === 0) { const u = (t * 0.7) % 1; avs(x + 24, by, 60); avs(x + 104, by - 16, 60); const jx = x + 40 + u * 84, a = u < 0.3 ? 0 : u < 0.75 ? (u - 0.3) / 0.45 : 1; wren(a > 0 && a < 1 ? 4 : Math.floor(t * 10) % 4, jx, by - 16 * a - Math.sin(a * Math.PI) * 10); }
  if (i === 1) { const u = (t * 0.35) % 1, gx = x + 30 + u * (w - 70), gy = by - 6 + u * 6; avs(x + 2, by - 4, 34); avs(x + w - 40, by + 2, 36); const Lk = lookOf(); spr(c, 'kite', gx - 6, gy - 32, { swap: { X: Lk.a, O: Lk.b } }); wren(5, gx, gy); }
  if (i === 2) { avs(cx - 40, by, 80); spr(c, 'bigbell', cx + 4, by - 26); wren(7, cx - 18, by); }
  if (i === 3) { avs(cx - 60, by, 120); const Lk = lookOf(); icon(c, 'atelier', cx + 18, by - 17); icon(c, 'feather', cx + 38, by - 17); spr(c, 'kite', cx - 6, by - 22, { swap: { X: Lk.a, O: Lk.b } }); wren(8, cx - 28, by); }
  if (i === 4) { avs(cx - 60, by, 120); for (const d of [-44, 6, 38]) { glow(c, cx + d + 6, y + 14, 14); icon(c, 'lantern', cx + d - 2, y + 5); } spr(c, 'mal', cx - 2, by - 26 + Math.round(Math.sin(t * 4) * 2)); wren(8, cx - 18, by); }
  if (i === 5) { avs(cx - 60, by, 120); icon(c, 'daily', cx - 44, by - 17); wren(7, cx - 6, by); icon(c, 'gift', cx + 14, by - 17); icon(c, 'quest', cx + 34, by - 17); }
  c.restore();
}
M.guide = (c) => {
  const n = GUIDE.length, i = Math.max(0, Math.min(n - 1, G.guideStep | 0)), [, t, body] = GUIDE[i];
  const done = () => { G.close(); G.st8('guide_klar'); };
  const r = modal(c, 220, 236, L(['How to play', 'Så spelar du']), done);
  guideBild(c, r.x + 6, r.y, r.w - 12, 66, i);
  text(c, L(t), r.x + r.w / 2, r.y + 74, { align: 'c', color: PAL.red2 });
  para(c, L(body), r.x + 6, r.y + 88, r.w - 12, { color: PAL.ink1 });
  for (let k = 0; k < n; k++) { const dx = Math.round(r.x + r.w / 2 - (n - 1) * 5 + k * 10 - 3); rect(c, dx, r.y + r.h - 40, 6, 6, PAL.ink0); rect(c, dx + 1, r.y + r.h - 39, 4, 4, k === i ? PAL.red1 : PAL.cream2); }
  const bw = (r.w - 8) / 2, by = r.y + r.h - 26;
  if (i > 0) button(c, r.x, by, bw, 22, L(['Back', 'Tillbaka']), () => { G.guideStep = i - 1; }, { kind: 'cream' });
  else button(c, r.x, by, bw, 22, L(['Skip', 'Hoppa över']), done, { kind: 'cream' });
  button(c, r.x + bw + 8, by, bw, 22, i < n - 1 ? L(['Next', 'Nästa']) : L(['Done', 'Klar']), () => { if (i < n - 1) G.guideStep = i + 1; else done(); }, { kind: 'red' });
};

// ---------- fler spel ----------
const moreIcons = {};
// ikonen: Apples (mzstatic) när listan kom från appar.8bitcat.io, annars spelets egen img/more/<id>.jpg
function moreIcon(g) {
  const k = g.ikon || g.id;
  if (!(k in moreIcons)) {
    const i = new Image(); moreIcons[k] = null;
    i.onload = () => { moreIcons[k] = i; };
    i.onerror = () => { if (g.ikon) { delete moreIcons[k]; g.ikon = ''; } };
    i.src = g.ikon || `img/more/${g.id}.jpg`;
  }
  return moreIcons[k];
}
// «Fler spel från 8bitcat»: listan från appar.8bitcat.io via flerspel8 (sparad 12 h); utan nät MORE i data.js
const BUNDLE = 'io.eightbitcat.kitebelltower';
const reservMore = () => MORE.filter((g) => g.id !== APP_STORE_ID && (!g.bara || g.bara === LANG))
  .map((g) => ({ id: g.id, bundle: '', namn: g[LANG] || g.en || g.sv, ikon: '', url: `https://apps.apple.com/app/id${g.id}?pt=129555837&ct=kitebell-flerspel&mt=8` }));
const fler = { list: null, lang: null, busy: false };
function flerLista() {
  if ((!fler.list || fler.lang !== LANG) && !fler.busy) {
    fler.busy = true; fler.lang = LANG;
    const reserv = reservMore();
    const p = window.flerspel8?.hamta ? window.flerspel8.hamta({ app: 'kitebelltower', bundle: BUNDLE, reserv }) : Promise.resolve(reserv);
    p.then((l) => { fler.list = (l || []).filter((g) => g && g.id !== APP_STORE_ID && g.bundle !== BUNDLE); }, () => { fler.list = reserv; })
      .finally(() => { fler.busy = false; if (!fler.list?.length) fler.list = reserv; });
  }
  return fler.list || reservMore();
}
M.more = (c) => {
  const r = modal(c, 236, 340, L(['More games', 'Fler spel']), G.close);
  const list = flerLista();
  const y0 = r.y + para(c, L(['Other games and apps from 8bitcat. A tap opens the App Store.', 'Andra spel och appar från 8bitcat. Ett tryck öppnar App Store.']), r.x + 2, r.y, r.w - 4, { color: PAL.ink3 }) * LINE + 4;
  const rowH = 38, off = scroll(c, 'more', r.x, y0, r.w, r.y + r.h - y0, list.length * rowH);
  list.forEach((g, i) => {
    const yy = y0 + i * rowH - off;
    if (yy < y0 - rowH || yy > r.y + r.h) return;
    panel(c, r.x, yy, r.w - 4, rowH - 4, 'cream', false);
    const im = moreIcon(g);
    rect(c, r.x + 3, yy + 2, 30, 30, PAL.ink0);
    if (im) { c.save(); c.imageSmoothingEnabled = true; c.drawImage(im, r.x + 4, yy + 3, 28, 28); c.restore(); }
    para(c, g.namn, r.x + 38, yy + 6, r.w - 64, { color: PAL.ink1 });
    icon(c, 'play', r.x + r.w - 24, yy + 9);
    hit(r.x, yy, r.w - 4, rowH - 4, () => { G.st8('fler_spel_tryck'); openUrl(g.url || `https://apps.apple.com/app/id${g.id}`); });
  });
  endScroll(c);
};

// spelets egen ruta före Apples fråga om notiser (efter första ringda klockan)
M.notis = (c) => {
  const r = modal(c, 220, 192, L(['The tower is waking up', 'Tornet vaknar']), null);
  spr(c, 'pim', r.x + 4, r.y + 8, { f: Math.floor(G.t * 2) % 2 });
  para(c, L(["You rang your first bell! Today's tower gets a new course every day, and friends can beat your height. Shall I tell you when?", 'Du ringde din första klocka! Dagens torn får en ny bana varje dag, och kompisar kan slå din höjd. Ska jag säga till när?']), r.x + 24, r.y + 2, r.w - 26, { color: PAL.ink1 });
  para(c, L(['At most one reminder a day. Turn it off in the settings.', 'Högst en påminnelse om dagen. Stäng av i inställningarna.']), r.x + 2, r.y + 84, r.w - 4, { color: PAL.ink3, align: 'c' });
  button(c, r.x, r.y + r.h - 52, r.w, 24, L(['Yes, remind me', 'Ja, påminn mig']), () => { G.close(); askOnce(); }, { kind: 'red', icon: 'bell' });
  button(c, r.x + 30, r.y + r.h - 22, r.w - 60, 20, L(['Not now', 'Inte nu']), () => { declineAsk(); G.close(); }, { kind: 'cream' });
};
export { dot };
