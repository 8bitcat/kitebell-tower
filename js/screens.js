// Startskärmen (ligakartan över Vassmyren) och alla rutor: dammen, ligatabellen, dagens gåva, butiken, stenarna,
// kompisar, inställningar, fler spel, notisfrågan, belöningar, resultatet, kistan, dagens isutmaning och pausen.
import { V, PAL, rect, panel, spr, disc, glow, snowfall, icon, rnd, snowCap } from './gfx.js';
import { text, para, wrap, textW, LINE } from './font.js';
import { hit, button, iconButton, modal, scroll, endScroll, dot } from './ui.js';
import { G, say1 } from './app.js';
import { L, LANG, setLang } from './i18n.js';
import { play, music, ambience, musicOn, soundOn, setMusic, setSfx } from './sound.js';
import { PONDS, TEAMS, STONES, SWEEPERS, MORE } from './data.js';
import {
  S, persist, today, nextPond, unlocked, wins, table, place, hasStone, hasSweeper, stoneOf, sweeperOf, champion,
  streakNow, giftReady, takeGift, GIFTS, nick, rollNick, owns, ORDER, PRODUCTS, kop, passOn, passDays, offerLeft, openChest,
} from './state.js';
import { buy, restore, priceText, canBuy } from './shop.js';
import { askOnce, declineAsk, notisOn, setNotis } from './notify.js';
import { vanner } from './vanner.js';
import { VERSION, WEB, APP_STORE_ID } from './config.js';
import { startMatch, startDaily, replayLastEnd, drawStone, currentMatch } from './match.js';
import { dailyChallenge } from './daily.js';
import { shareResult } from './share.js';

const openUrl = (u) => { try { window.open(u, '_blank'); } catch { /* ok */ } };
const frogSwap = (team) => { const t = TEAMS[team]; return { h: t.h, H: t.H, s: t.s, S: t.S, ...(t.g ? { g: t.g, G: t.G, l: t.l } : {}) }; };
const tStr = (ms) => { const s = Math.floor(ms / 1000), p = (n) => String(n).padStart(2, '0'); return `${Math.floor(s / 3600)}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}`; };
function bar(c, x, y, w, f, col = PAL.grn1) { rect(c, x, y, w, 7, PAL.ink0); rect(c, x + 1, y + 1, w - 2, 5, PAL.wood3); const fw = Math.round((w - 2) * Math.max(0, Math.min(1, f))); rect(c, x + 1, y + 1, fw, 5, col); rect(c, x + 1, y + 1, fw, 1, PAL.snow); }
function stars(c, n, x, y, dark = true) { for (let i = 0; i < 3; i++) text(c, i < n ? '★' : '☆', x + i * 9, y, { color: i < n ? PAL.gold2 : dark ? PAL.ice3 : PAL.wood2 }); }
export const pondName = (i) => L(PONDS[i].name);
export const productName = (k) => L(PTEXT[k].name);

export function playNext() { startMatch(nextPond()); }
export function playDaily() {
  const ch = dailyChallenge(today());
  const rec = S.daily[today()];
  if (rec?.done) { G.show('daily', { ch, rec }); return; }
  startDaily(ch);
}

// ---------- startskärmen: ligakartan ----------
const MAP = [[0.3, 0.92], [0.7, 0.8], [0.32, 0.67], [0.7, 0.54], [0.3, 0.42], [0.68, 0.3], [0.34, 0.18], [0.56, 0.06]];
export function drawHome(c) {
  const t = G.t;
  // natthimmel med stjärnor och måne, snöiga kullar
  rect(c, 0, 0, V.W, V.H, PAL.ink1);
  rect(c, 0, 0, V.W, Math.round(V.H * 0.12), PAL.ink0);
  for (let i = 0; i < 70; i++) { const x = Math.floor(rnd(i * 3 + 1) * V.W), y = Math.floor(rnd(i * 5 + 2) * V.H * 0.5); rect(c, x, y, 1, 1, (Math.floor(t * 2 + i) % 9) ? PAL.ice2 : PAL.white); }
  spr(c, 'moon', V.W - 40, V.top + 34);
  glow(c, V.W - 35, V.top + 39, 22, '#c8d0ff', 0.9);
  const mapTop = V.top + 58, mapBot = V.H - V.bot - 128, mh = mapBot - mapTop, mx = V.cx + 10, mw = V.cw - 20;
  // kullarna
  for (let x = 0; x < V.W; x++) { const y = Math.round(mapTop + 14 + Math.sin(x * 0.05) * 6 + Math.sin(x * 0.013) * 10); rect(c, x, y, 1, V.H - y, PAL.ice2); }
  for (let x = 0; x < V.W; x++) { const y = Math.round(mapTop + 34 + Math.sin(x * 0.04 + 2) * 5 + Math.sin(x * 0.011 + 1) * 8); rect(c, x, y, 1, V.H - y, PAL.ice1); }
  for (let x = 0; x < V.W; x++) { const y = Math.round(mapTop + 60 + Math.sin(x * 0.03 + 4) * 4); rect(c, x, y, 1, V.H - y, PAL.snow); }
  // tallar och vass
  for (let i = 0; i < 14; i++) { const x = Math.floor(rnd(i * 11 + 3) * (V.W - 10)), y = Math.floor(mapTop + 20 + rnd(i * 13 + 5) * (mh - 20)); spr(c, i % 3 ? 'reeds' : 'pine', x, y); }
  const pos = (i) => [Math.round(mx + MAP[i][0] * mw), Math.round(mapTop + 30 + MAP[i][1] * (mh - 58))];
  // stigen mellan dammarna
  for (let i = 0; i < PONDS.length - 1; i++) {
    const [x1, y1] = pos(i), [x2, y2] = pos(i + 1), n = Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 5);
    for (let k = 1; k < n; k++) { const u = k / n, x = x1 + (x2 - x1) * u + Math.sin(u * 3.14) * 10 * (i % 2 ? 1 : -1), y = y1 + (y2 - y1) * u; if (k % 2) rect(c, x, y, 2, 2, unlocked(i + 1) ? PAL.wood2 : PAL.ice3); }
  }
  const nx = nextPond();
  PONDS.forEach((p, i) => {
    const [x, y] = pos(i), open = unlocked(i), won = !!S.wins[i], cur = i === nx && !champion();
    // dammen: is med snökant
    for (let yy = -9; yy <= 9; yy++) for (let xx = -20; xx <= 20; xx++) { const d = (xx / 20) ** 2 + (yy / 9) ** 2; if (d <= 1) rect(c, x + xx, y + yy, 1, 1, d > 0.78 ? PAL.white : open ? (d < 0.3 && (xx + yy) % 5 === 0 ? PAL.white : PAL.ice3) : PAL.ice2); }
    if (open) { disc(c, x, y, 5, PAL.blue1); disc(c, x, y, 3.3, PAL.white); disc(c, x, y, 1.6, PAL.berry1); }
    if (won) spr(c, 'flag', x + 10, y - 18, { f: Math.floor(t * 4 + i) % 2 });
    if (!open) icon(c, 'lock', x - 8, y - 9);
    if (cur) { const b = Math.abs(Math.sin(t * 3)) * 3; spr(c, 'frog', x - 8, y - 26 - b, { f: Math.floor(t * 0.7) % 4 === 0 ? 1 : 0, swap: frogSwap('reedbank') }); glow(c, x, y, 26, PAL.lamp, 0.8); }
    // namnskylt
    const nm = pondName(i), w = textW(nm) + 8, lx = Math.max(V.cx + 2, Math.min(V.cx + V.cw - w - 2, x - w / 2)), ly = y + 11;
    rect(c, lx, ly, w, 11, open ? PAL.wood3 : PAL.ink2); rect(c, lx, ly, w, 1, open ? PAL.wood1 : PAL.ink3);
    text(c, nm, lx + 4, ly + 2, { color: open ? PAL.snow : PAL.ink4 });
    hit(x - 24, y - 14, 48, 34, () => G.show('pond', { i }));
  });
  // Vinterpokalen-skylten (säsongspasset) uppe vid Månisen
  if (!passOn()) { const sx = V.cx + 6, sy = mapTop + 6; button(c, sx, sy, 92, 20, L(['Winter Cup', 'Vinterpokalen']), () => G.show('shop', { mark: 'vinterpokalen' }), { kind: 'gold', icon: 'trophy' }); }
  else text(c, L(['Winter Cup: {0} d', 'Vinterpokalen: {0} d'], passDays()), V.cx + 8, mapTop + 10, { color: PAL.gold1, outline: PAL.ink0 });
  snowfall(c, 0, 0, V.W, V.H, t, 0.2, 0.6);

  // ---- toppen: sviten, loggan, gåvan, inställningarna ----
  const ty = V.top + 6;
  panel(c, V.cx + 4, ty, V.cw - 8, 44, 'wood');
  text(c, 'PEBBLEPOND', V.W / 2, ty + 6, { align: 'c', color: PAL.snow, outline: PAL.wood4, scale: 2 });
  text(c, 'CURL', V.W / 2, ty + 25, { align: 'c', color: PAL.red0, outline: PAL.wood4 });
  const sn = streakNow();
  iconButton(c, V.cx + 10, ty + 12, 'flame', () => G.show('streak'), { size: 22, badge: sn || null });
  iconButton(c, V.cx + 36, ty + 12, 'settings', () => G.show('settings'), { size: 22 });
  iconButton(c, V.cx + V.cw - 58, ty + 12, 'gift', () => G.show('gift'), { size: 22, dot: giftReady(), on: giftReady() });
  iconButton(c, V.cx + V.cw - 32, ty + 12, 'league', () => G.show('table'), { size: 22 });
  // ligaraden
  const pl = place();
  text(c, L(['League: Reedbank {0} of 9 · {1} trophies', 'Ligan: Reedbank {0}:a av 9 · {1} pokaler'], pl, wins()), V.W / 2, mapTop - 6, { align: 'c', color: PAL.ice1, outline: PAL.ink0 });
  hit(V.cx, mapTop - 9, V.cw, 12, () => G.show('table'));

  // ---- nästa match ----
  const by = V.H - V.bot - 122, bx = V.cx + 6, bw = V.cw - 12;
  panel(c, bx, by, bw, 72, 'wood');
  if (champion()) {
    spr(c, 'cup', bx + 6, by + 8);
    text(c, L(["Champions of the Moonice!", 'Mästare på Månisen!']), bx + 36, by + 8, { color: PAL.gold1, outline: PAL.wood4 });
    para(c, L(['Replay any pond from the map, or take on the daily ice.', 'Spela om valfri damm på kartan, eller ta dagens is.']), bx + 36, by + 20, bw - 44, { color: PAL.snow });
    button(c, bx + 8, by + 46, bw - 16, 22, L(['PLAY THE FINAL AGAIN', 'SPELA FINALEN IGEN']), () => startMatch(PONDS.length - 1), { kind: 'berry', icon: 'play' });
  } else {
    const p = PONDS[nx];
    spr(c, 'frog', bx + 8, by + 8, { f: Math.floor(t * 0.8) % 5 === 0 ? 1 : 0, swap: frogSwap(p.team) });
    text(c, L(['Next: {0}', 'Nästa: {0}'], TEAMS[p.team].name), bx + 30, by + 7, { color: PAL.gold1, outline: PAL.wood4 });
    text(c, pondName(nx) + ' · ' + L(['pond {0}/8', 'damm {0}/8'], nx + 1), bx + 30, by + 18, { color: PAL.snow });
    // kistan: tre matcher öppnar den
    icon(c, 'chest', bx + bw - 64, by + 6);
    if (S.chest.ready > 0) { button(c, bx + bw - 46, by + 6, 40, 18, L(['Open', 'Öppna']), () => G.show('chest'), { kind: 'moss', dot: true }); }
    else { bar(c, bx + bw - 46, by + 11, 40, S.chest.n / 3, PAL.gold2); text(c, `${S.chest.n}/3`, bx + bw - 26, by + 20, { align: 'c', color: PAL.snow }); }
    button(c, bx + 8, by + 34, bw - 16, 30, L(['PLAY', 'SPELA']), playNext, { kind: 'berry', icon: 'play' });
  }
  // ---- flikraden: dagens is, stenar, butik, kompisar ----
  const ry = V.H - V.bot - 42, gw = Math.floor((V.cw - 12 - 9) / 4);
  const done = !!S.daily[today()]?.done;
  [['daily', L(['Daily', 'Dagens']), () => playDaily(), !done],
    ['stone', L(['Stones', 'Stenar']), () => G.show('stones'), false],
    ['shop', L(['Shop', 'Butik']), () => G.show('shop'), offerLeft() > 0 && !owns('klubbstart')],
    ['friends', L(['Friends', 'Vänner']), () => G.show('friends'), false]].forEach(([ic, lab, fn, d], i) => {
    const x = V.cx + 6 + i * (gw + 3);
    button(c, x, ry, gw, 36, '', fn, { kind: i === 0 ? 'moss' : 'wood', dot: d });
    icon(c, ic, x + gw / 2 - 8, ry + 4);
    text(c, lab, x + gw / 2, ry + 22, { align: 'c', color: PAL.ink0 });
  });
}

// ---------- rutorna ----------
const M = {};
export function drawModal(c) { M[G.modal]?.(c, G.mdata || {}); }

M.pause = (c) => {
  const r = modal(c, 180, 128, L(['Paused', 'Paus']), G.close);
  button(c, r.x + 4, r.y + 6, r.w - 8, 24, L(['Continue', 'Fortsätt']), G.close, { kind: 'berry', icon: 'play' });
  button(c, r.x + 4, r.y + 38, r.w - 8, 24, L(['Settings', 'Inställningar']), () => { G.modal = 'settings'; }, { icon: 'settings' });
  button(c, r.x + 4, r.y + 70, r.w - 8, 24, L(['Leave the match', 'Lämna matchen']), () => { G.modal = null; G.queue = []; goHome(); }, { kind: 'ice', icon: 'back' });
};
export function goHome() { G.go('home'); music('meny'); ambience('amb_damm'); }

M.pond = (c, d) => {
  const i = d.i, p = PONDS[i], open = unlocked(i), team = TEAMS[p.team];
  const r = modal(c, 230, 214, pondName(i), G.close);
  spr(c, 'frog', r.x + 4, r.y + 6, { f: Math.floor(G.t * 0.8) % 5 === 0 ? 1 : 0, swap: frogSwap(p.team) });
  text(c, team.name, r.x + 26, r.y + 6, { color: PAL.red2 });
  text(c, L(['Pond {0} of 8', 'Damm {0} av 8'], i + 1) + (S.wins[i] ? ' · ✓' : ''), r.x + 26, r.y + 16, { color: PAL.ink3 });
  let y = r.y + 34;
  y += para(c, L(p.about), r.x + 2, y, r.w - 4, { color: PAL.ink1 }) * LINE + 6;
  y += para(c, '«' + L(p.coach) + '»', r.x + 2, y, r.w - 4, { color: PAL.ink3 }) * LINE + 6;
  const prize = STONES.find((s) => s.from === 'pond:' + i || s.alt === 'pond:' + i) || SWEEPERS.find((s) => s.from === 'pond:' + i || s.alt === 'pond:' + i);
  if (prize && !S.wins[i]) text(c, L(['Win to get: {0}', 'Vinn och få: {0}'], L(prize.name)), r.x + 2, y, { color: PAL.grn3 });
  if (open) button(c, r.x + 10, r.y + r.h - 30, r.w - 20, 26, L(['PLAY', 'SPELA']), () => { G.close(); startMatch(i); }, { kind: 'berry', icon: 'play' });
  else { icon(c, 'lock', r.x + 4, r.y + r.h - 28); para(c, L(['Beat {0} to open this pond.', 'Slå {0} för att öppna dammen.'], TEAMS[PONDS[i - 1].team].name), r.x + 24, r.y + r.h - 26, r.w - 26, { color: PAL.ink3 }); }
};

M.table = (c) => {
  const r = modal(c, 220, 240, L(['The Pond League', 'Damm-ligan']), G.close);
  const rows = table();
  text(c, L(['Team', 'Lag']), r.x + 22, r.y + 2, { color: PAL.ink3 }); text(c, L(['Pts', 'P']), r.x + r.w - 6, r.y + 2, { align: 'r', color: PAL.ink3 });
  rows.forEach((row, i) => {
    const y = r.y + 14 + i * 20, me = row.id === 'reedbank';
    if (me) rect(c, r.x, y - 2, r.w, 18, PAL.gold1);
    text(c, String(i + 1), r.x + 6, y + 4, { align: 'c', color: PAL.ink1 });
    disc(c, r.x + 16, y + 7, 5, PAL.ink0); disc(c, r.x + 16, y + 7, 4, TEAMS[row.id].handle);
    text(c, row.name, r.x + 26, y + 4, { color: me ? PAL.red2 : PAL.ink1 });
    text(c, String(row.p), r.x + r.w - 6, y + 4, { align: 'r', color: PAL.ink1 });
  });
  para(c, L(['3 points for each pond won. Win all eight for the Moonice Cup.', '3 poäng för varje vunnen damm. Vinn alla åtta för Månisens pokal.']), r.x + 2, r.y + r.h - 24, r.w - 4, { color: PAL.ink3, align: 'c' });
};

M.streak = (c) => {
  const r = modal(c, 210, 150, L(['Lantern streak', 'Lyktsviten']), G.close);
  icon(c, 'flame', r.x + 4, r.y + 6);
  text(c, L(['{0} days in a row', '{0} dagar i rad'], streakNow()), r.x + 26, r.y + 10, { color: PAL.red2, scale: 1 });
  para(c, L(['Play a match or the daily ice each day to keep the lantern lit. Missing one day a week is forgiven. From day 3 the daily gift gives an extra ticket.', 'Spela en match eller dagens is varje dag så hålls lyktan tänd. En missad dag i veckan förlåts. Från dag 3 ger dagens gåva en extra biljett.']), r.x + 2, r.y + 30, r.w - 4, { color: PAL.ink1 });
  text(c, L(['Best: {0}', 'Bäst: {0}'], S.streak.best), r.x + 2, r.y + r.h - 12, { color: PAL.ink3 });
};

// dagens gåva: sju kort
M.gift = (c) => {
  const r = modal(c, 236, 236, L(["Today's gift", 'Dagens gåva']), G.close);
  para(c, L(['One gift for every day you visit. Missing a day never takes anything away.', 'En gåva för varje dag du kommer. En missad dag tar aldrig bort något.']), r.x + 2, r.y, r.w - 4, { color: PAL.ink3, align: 'c' });
  const cw = Math.floor((r.w - 12) / 4), ch = 52, cur = S.gift.i % 7;
  GIFTS.forEach((g, i) => {
    const big = i === 6, col = big ? 2 : i % 4, row = big ? 1 : Math.floor(i / 4);
    const x = r.x + col * (cw + 4), y = r.y + 28 + row * (ch + 6), w = big ? cw * 2 + 4 : cw;
    const took = i < cur || (i === cur && !giftReady()), now = i === cur && giftReady();
    panel(c, x, y, w, ch, now ? 'wood' : took ? 'ice' : 'paper', now);
    text(c, L(['Day {0}', 'Dag {0}'], i + 1), x + w / 2, y + 4, { align: 'c', color: now ? PAL.snow : PAL.ink3 });
    const ic = g.chest ? 'chest' : g.tickets ? 'ticket' : 'chest';
    icon(c, ic, x + w / 2 - 8, y + 16, { alpha: g.key ? 0.55 : 1 });
    text(c, g.chest ? L(['Chest', 'Kista']) : g.tickets ? `+${g.tickets}` : L(['+{0} key', '+{0} nyckel'], g.key), x + w / 2, y + 36, { align: 'c', color: now ? PAL.snow : PAL.ink1 });
    if (took) icon(c, 'check', x + w - 16, y + ch - 16);
  });
  if (giftReady()) button(c, r.x + 10, r.y + r.h - 28, r.w - 20, 26, L(['TAKE IT', 'TA EMOT']), () => {
    const g = takeGift(); if (!g) return;
    play('gava'); G.st8('gava');
    G.close();
    const parts = [];
    if (g.tickets || g.bonus) parts.push(L(['{0} revenge tickets', '{0} revanschbiljetter'], (g.tickets || 0) + g.bonus));
    if (g.key) parts.push(L(['{0}/3 towards the chest', '{0}/3 mot kistan'], S.chest.n));
    if (g.chest || g.opened) parts.push(L(['a chest to open!', 'en kista att öppna!']));
    G.show('reward', { icon: g.chest ? 'chest' : g.tickets ? 'ticket' : 'chest', title: L(['Day {0}', 'Dag {0}'], g.day), body: parts.join(', ') });
  }, { kind: 'berry', icon: 'gift' });
  else text(c, L(['Come back tomorrow!', 'Kom tillbaka i morgon!']), r.x + r.w / 2, r.y + r.h - 18, { align: 'c', color: PAL.ink3 });
};

// belöningsruta: { icon | stone | sweeper | cup, title, body }
M.reward = (c, d) => {
  const r = modal(c, 200, 150, null, G.close);
  for (let i = 0; i < 14; i++) { const a = G.t * 2 + i * 0.45; rect(c, r.x + r.w / 2 + Math.cos(a) * (40 + (i % 3) * 6), r.y + 36 + Math.sin(a) * 26, 2, 2, [PAL.red1, PAL.gold1, PAL.grn1, PAL.ice4][i % 4]); }
  glow(c, r.x + r.w / 2, r.y + 34, 30, PAL.lamp, 1.2);
  if (d.cup) spr(c, 'cup', r.x + r.w / 2 - 12, r.y + 20);
  else if (d.stone) drawStone(c, r.x + r.w / 2, r.y + 34, { type: d.stone, team: 'me', rot: G.t });
  else if (d.sweeper) spr(c, 'frog', r.x + r.w / 2 - 8, r.y + 24, { f: 2 + (Math.floor(G.t * 6) % 2), swap: frogSwap('reedbank') });
  else icon(c, d.icon || 'gift', r.x + r.w / 2 - 8, r.y + 26);
  text(c, d.title || '', r.x + r.w / 2, r.y + 62, { align: 'c', color: PAL.red2 });
  para(c, d.body || '', r.x + 4, r.y + 76, r.w - 8, { color: PAL.ink1, align: 'c' });
  button(c, r.x + 30, r.y + r.h - 26, r.w - 60, 22, 'OK', G.close, { kind: 'moss' });
};

M.chest = (c) => {
  const r = modal(c, 200, 150, L(['The chest', 'Kistan']), G.close);
  spr(c, 'chest', r.x + r.w / 2 - 8, r.y + 20, { f: 0 });
  glow(c, r.x + r.w / 2, r.y + 26, 24, PAL.lamp, 1);
  para(c, L(['Every three matches fill a chest. Inside: a new stone, a sweeper frog or revenge tickets.', 'Tre matcher fyller en kista. I den: en ny sten, en sopargroda eller revanschbiljetter.']) + (passOn() ? ' ' + L(['Winter Cup: double!', 'Vinterpokalen: dubbelt!']) : ''), r.x + 2, r.y + 44, r.w - 4, { color: PAL.ink1, align: 'c' });
  if (S.chest.ready > 0) button(c, r.x + 20, r.y + r.h - 28, r.w - 40, 24, L(['OPEN', 'ÖPPNA']), () => {
    const got = openChest(); if (!got) return;
    play('kista'); G.st8('kista'); G.close();
    for (const g of got) {
      if (g.kind === 'stone') G.show('reward', { stone: g.item.id, title: L(g.item.name), body: L(g.item.about) });
      else if (g.kind === 'sweeper') G.show('reward', { sweeper: g.item.id, title: L(g.item.name), body: L(['A new sweeper frog joins Reedbank!', 'En ny sopargroda börjar i Reedbank!']) + ' ' + L(g.item.about) });
      else G.show('reward', { icon: 'ticket', title: L(['{0} revenge tickets', '{0} revanschbiljetter'], g.n), body: L(['Replay the last end of a lost match.', 'Spela om sista omgången i en förlorad match.']) });
    }
  }, { kind: 'berry', icon: 'chest' });
  else text(c, `${S.chest.n}/3`, r.x + r.w / 2, r.y + r.h - 18, { align: 'c', color: PAL.ink3 });
};

// ---------- stenarna och sopargrodorna ----------
let stab = 'stones';
M.stones = (c) => {
  const r = modal(c, 244, 360, L(['Stones & sweepers', 'Stenar och sopare']), G.close);
  button(c, r.x, r.y, r.w / 2 - 2, 20, L(['Stones', 'Stenar']), () => { stab = 'stones'; }, { kind: stab === 'stones' ? 'berry' : 'wood', noSnow: true });
  button(c, r.x + r.w / 2 + 2, r.y, r.w / 2 - 2, 20, L(['Sweepers', 'Sopare']), () => { stab = 'sweepers'; }, { kind: stab === 'sweepers' ? 'berry' : 'wood', noSnow: true });
  const list = stab === 'stones' ? STONES : SWEEPERS, rowH = 44, y0 = r.y + 26;
  const off = scroll(c, 'stones-' + stab, r.x, y0, r.w, r.y + r.h - y0, list.length * rowH + 4);
  list.forEach((it, i) => {
    const yy = y0 + i * rowH - off;
    const have = stab === 'stones' ? hasStone(it.id) : hasSweeper(it.id), sel = stab === 'stones' ? stoneOf().id === it.id : sweeperOf().id === it.id;
    panel(c, r.x, yy, r.w - 4, rowH - 4, sel ? 'wood' : have ? 'ice' : 'paper', false);
    if (stab === 'stones') drawStone(c, r.x + 16, yy + 18, { type: it.id, team: 'me', rot: sel ? G.t : 0.4 });
    else spr(c, 'frog', r.x + 8, yy + 10, { f: sel ? 2 + (Math.floor(G.t * 5) % 2) : 0, swap: frogSwap('reedbank'), alpha: have ? 1 : 0.5 });
    text(c, L(it.name), r.x + 32, yy + 5, { color: sel ? PAL.snow : PAL.ink1 });
    para(c, L(it.about), r.x + 32, yy + 16, r.w - 80, { color: sel ? PAL.ice1 : PAL.ink3 });
    if (have) {
      if (sel) icon(c, 'check', r.x + r.w - 24, yy + 11);
      hit(r.x, yy, r.w - 4, rowH - 4, () => { if (stab === 'stones') S.stone = it.id; else S.sweeper = it.id; persist(); play('sten_ny', 0.5); });
    } else {
      const how = it.from === 'start' ? '' : it.from === 'chest' ? L(['Chest', 'Kistan']) : it.from === 'pass' ? L(['Winter Cup', 'Vinterpokalen']) : it.from === 'klubbstart' ? L(['Starter / pond {0}', 'Startpaket / damm {0}'], Number((it.alt || ':0').split(':')[1]) + 1) : L(['Win pond {0}', 'Vinn damm {0}'], Number(it.from.split(':')[1]) + 1);
      icon(c, 'lock', r.x + r.w - 24, yy + 4);
      text(c, how, r.x + r.w - 28, yy + 5, { align: 'r', color: PAL.red2 });
      hit(r.x, yy, r.w - 4, rowH - 4, () => { if (['pass', 'klubbstart'].includes(it.from)) G.modal = 'shop', G.mdata = { mark: it.from === 'pass' ? 'vinterpokalen' : 'klubbstart' }; else if (it.from === 'chest') G.show('chest'); else say1(how); });
    }
  });
  endScroll(c);
};

// ---------- butiken ----------
const PTEXT = {
  klubbhuset: { name: ['The Whole Clubhouse', 'Hela klubbhuset'], what: ['Every stone and sweeper frog, for good, and a longer aim line.', 'Alla stenar och sopargrodor för alltid, och en längre siktlinje.'] },
  vinterpokalen: { name: ['Winter Cup (30 days)', 'Vinterpokalen (30 dagar)'], what: ['Double rewards from chests and the daily ice for 30 days, and the Moonstone to keep.', 'Dubbla belöningar från kistor och dagens is i 30 dagar, och Månstenen för alltid.'] },
  klubbstart: { name: ['Club Starter Pack', 'Klubbstartpaket'], what: ['The Curling Quartz, Dash the fast sweeper and 3 revenge tickets.', 'Skruvkvartsen, sopargrodan Kvick och 3 revanschbiljetter.'] },
};
let busy = false;
async function doBuy(k) {
  if (busy) return;
  if (!canBuy()) { say1(L(['Purchases are made in the iPhone app.', 'Köp görs i iPhone-appen.'])); return; }
  busy = true;
  const res = await buy(k);
  busy = false;
  if (res === 'ok') { play('kop'); G.close(); G.show('reward', { icon: PRODUCTS[k].icon, title: productName(k), body: L(['Thank you! Your purchase is ready.', 'Tack! Ditt köp är klart.']) }); }
  else if (res === 'pending') say1(L(['The purchase is waiting for approval.', 'Köpet väntar på godkännande.']));
  else if (res === 'error') say1(L(['Could not reach the App Store.', 'Kunde inte nå App Store.']), 'bad');
}
M.shop = (c, d) => {
  const r = modal(c, 244, 372, L(['Shop', 'Butik']), G.close);
  let y = r.y;
  if (d.pitch) y += para(c, d.pitch, r.x + 2, y, r.w - 4, { color: PAL.red2, align: 'c' }) * LINE + 4;
  for (const k of ORDER) {
    const big = k === 'klubbhuset', h = big ? 92 : 78, mark = d.mark === k, own = owns(k);
    panel(c, r.x, y, r.w - 2, h, mark || big ? 'wood' : 'ice', false);
    if (mark) { rect(c, r.x - 1, y - 1, r.w, 1, PAL.red1); rect(c, r.x - 1, y + h, r.w, 1, PAL.red1); }
    const ink = mark || big ? PAL.snow : PAL.ink1;
    if (k === 'klubbhuset') { drawStone(c, r.x + 14, y + 16, { type: 'granite', team: 'me', rot: 0.3 }); drawStone(c, r.x + 24, y + 22, { type: 'quartz', team: 'me', rot: 1 }); spr(c, 'frog', r.x + 6, y + 30, { swap: frogSwap('reedbank') }); }
    else if (k === 'vinterpokalen') { spr(c, 'cup', r.x + 4, y + 6); drawStone(c, r.x + 26, y + 30, { type: 'moonstone', team: 'me', rot: G.t }); }
    else { drawStone(c, r.x + 14, y + 16, { type: 'quartz', team: 'me', rot: G.t }); spr(c, 'frog', r.x + 6, y + 28, { f: 2 + (Math.floor(G.t * 5) % 2), swap: frogSwap('reedbank') }); }
    text(c, productName(k), r.x + 40, y + 6, { color: mark || big ? PAL.gold1 : PAL.red2 });
    para(c, L(PTEXT[k].what), r.x + 40, y + 18, r.w - 48, { color: ink });
    if (k === 'klubbstart' && offerLeft() > 0 && !own) text(c, L(['Offer: {0} left', 'Erbjudande: {0} kvar'], tStr(offerLeft())), r.x + 40, y + h - 36, { color: mark || big ? PAL.gold1 : PAL.red2 });
    if (k === 'vinterpokalen' && passOn()) text(c, L(['Active: {0} days left', 'Aktiv: {0} dagar kvar'], passDays()), r.x + 40, y + h - 36, { color: PAL.grn3 });
    const bl = own && k !== 'vinterpokalen' ? L(['✓ Unlocked', '✓ Upplåst']) : priceText(k);
    button(c, r.x + 40, y + h - 26, r.w - 48, 22, bl, () => doBuy(k), { kind: own && k !== 'vinterpokalen' ? 'ice' : 'berry', disabled: own && k !== 'vinterpokalen', onDisabled: () => {} });
    y += h + 6;
  }
  para(c, L(['No ads, no tracking. Every pond and trophy can be won without paying. The Winter Cup lasts 30 days and does not renew.', 'Inga annonser, ingen spårning. Alla dammar och pokaler går att vinna utan att betala. Vinterpokalen gäller i 30 dagar och förnyas inte.']), r.x + 2, y, r.w - 4, { color: PAL.ink3, align: 'c' });
  button(c, r.x + 30, r.y + r.h - 22, r.w - 60, 20, L(['Restore purchases', 'Återställ köp']), async () => { const n = await restore(); say1(n === 'web' ? L(['Purchases are made in the iPhone app.', 'Köp görs i iPhone-appen.']) : n === 'error' ? L(['Could not reach the App Store.', 'Kunde inte nå App Store.']) : n > 0 ? L(['Purchases restored.', 'Köpen är återställda.']) : L(['Nothing to restore.', 'Inget att återställa.'])); }, { kind: 'ice', icon: 'restore', noSnow: true });
};
// Klubbstartpaketet efter tredje matchen (spelets egen ruta, 72 timmar)
M.offer = (c) => {
  const r = modal(c, 220, 200, productName('klubbstart'), G.close);
  drawStone(c, r.x + 30, r.y + 26, { type: 'quartz', team: 'me', rot: G.t * 1.5 });
  spr(c, 'frog', r.x + 50, r.y + 14, { f: 2 + (Math.floor(G.t * 6) % 2), swap: frogSwap('reedbank') });
  icon(c, 'ticket', r.x + 76, r.y + 16); text(c, '×3', r.x + 94, r.y + 20, { color: PAL.ink1 });
  para(c, L(['Tough opponent? The Curling Quartz bends around guards, and Dash sweeps faster than anyone in the marsh.', 'Svår motståndare? Skruvkvartsen böjer runt vakterna, och Kvick sveper snabbare än någon i träsket.']), r.x + 2, r.y + 44, r.w - 4, { color: PAL.ink1, align: 'c' });
  text(c, L(['Offer ends in {0}', 'Erbjudandet slutar om {0}'], tStr(offerLeft())), r.x + r.w / 2, r.y + r.h - 50, { align: 'c', color: PAL.red2 });
  button(c, r.x + 10, r.y + r.h - 34, r.w - 20, 24, priceText('klubbstart'), () => doBuy('klubbstart'), { kind: 'berry' });
};

// ---------- matchens resultat ----------
M.result = (c, d) => {
  const r = modal(c, 236, 200, d.win ? L(['Victory!', 'Seger!']) : L(['Defeat', 'Förlust']), null);
  const p = PONDS[d.pondIdx];
  // poäng per omgång
  const cw = Math.min(28, Math.floor((r.w - 70) / Math.max(4, d.ends.length)));
  text(c, 'Reedbank', r.x + 2, r.y + 16, { color: PAL.red2 }); text(c, TEAMS[p.team].name.split(' ')[0], r.x + 2, r.y + 30, { color: PAL.ink3 });
  d.ends.forEach((e, i) => {
    const x = r.x + 62 + i * cw;
    text(c, String(i + 1), x + cw / 2, r.y + 2, { align: 'c', color: PAL.ink4 });
    text(c, e.team === 'me' ? String(e.n) : '·', x + cw / 2, r.y + 16, { align: 'c', color: PAL.ink1 });
    text(c, e.team === 'opp' ? String(e.n) : '·', x + cw / 2, r.y + 30, { align: 'c', color: PAL.ink1 });
  });
  text(c, `${d.me} – ${d.opp}`, r.x + r.w - 4, r.y + 20, { align: 'r', color: PAL.red2, scale: 1 });
  let y = r.y + 50;
  if (d.win) {
    spr(c, 'frog', r.x + 4, y - 4 - Math.abs(Math.sin(G.t * 6)) * 3, { f: 4, swap: frogSwap('reedbank') });
    para(c, d.first ? L(['Reedbank climb the table! +3 points.', 'Reedbank klättrar i tabellen! +3 poäng.']) : L(['A fine rematch win.', 'En fin seger i returmatchen.']), r.x + 24, y, r.w - 26, { color: PAL.ink1 });
  } else para(c, L(['So close. Change stone, sweep harder, or use the curl to go around the guards.', 'Så nära. Byt sten, svep hårdare eller använd skruven för att gå runt vakterna.']), r.x + 2, y, r.w - 4, { color: PAL.ink1 });
  y += 34;
  icon(c, 'chest', r.x + 2, y); bar(c, r.x + 22, y + 5, 80, S.chest.n / 3, PAL.gold2); text(c, S.chest.ready ? L(['Chest ready!', 'Kistan är klar!']) : `${S.chest.n}/3`, r.x + 108, y + 4, { color: PAL.ink1 });
  y += 24;
  const bw = r.w;
  if (d.win) {
    const nx = nextPond();
    if (!champion()) button(c, r.x, y, bw, 26, L(['NEXT: {0}', 'NÄSTA: {0}'], TEAMS[PONDS[nx].team].name), () => { G.close(); startMatch(nx); }, { kind: 'berry', icon: 'play' });
    y += 32;
  } else {
    button(c, r.x, y, bw / 2 - 3, 26, L(['Try again', 'Försök igen']), () => { G.close(); startMatch(d.pondIdx); }, { kind: 'berry', icon: 'play' });
    button(c, r.x + bw / 2 + 3, y, bw / 2 - 3, 26, L(['Last end ({0})', 'Sista omg. ({0})'], S.tickets), () => {
      if (S.tickets < 1) { G.modal = 'shop'; G.mdata = { mark: 'klubbstart', pitch: L(['Revenge tickets replay the last end. You get them from the daily gift, chests and the starter pack.', 'Revanschbiljetter spelar om sista omgången. Du får dem i dagens gåva, kistor och startpaketet.']) }; return; }
      S.tickets--; persist(); G.close(); G.st8('revansch'); replayLastEnd();
    }, { kind: 'wood', icon: 'ticket' });
    y += 32;
  }
  button(c, r.x, y, bw, 22, L(['League map', 'Ligakartan']), () => { G.close(); goHome(); }, { kind: 'ice', icon: 'back' });
};

// ---------- dagens isutmaning ----------
let lb = { list: null, t: -99, busy: false };
function friendsToday() {
  if (G.t - lb.t > 20 && !lb.busy) { lb.t = G.t; lb.busy = true; vanner.lista(today()).then((l) => { lb.list = l?.vanner || vanner.cachad?.()?.vanner || []; lb.busy = false; }).catch(() => { lb.busy = false; }); }
  return lb.list || vanner.cachad?.()?.vanner || [];
}
M.daily = (c, d) => {
  const rec = S.daily[today()] || d.rec || {};
  const r = modal(c, 236, 300, L(['Daily ice #{0}', 'Dagens is #{0}'], d.ch?.n || ''), () => { G.close(); goHome(); });
  stars(c, rec.stars | 0, r.x + r.w / 2 - 13, r.y + 4);
  text(c, rec.best == null ? L(['No stone in the house today.', 'Ingen sten i boet i dag.']) : L(['{0} cm from the button', '{0} cm från mitten'], Math.round(rec.best * 6)), r.x + r.w / 2, r.y + 18, { align: 'c', color: PAL.red2 });
  text(c, L(['Same ice for everyone. New ice tomorrow.', 'Samma is för alla. Ny is i morgon.']), r.x + r.w / 2, r.y + 32, { align: 'c', color: PAL.ink3 });
  button(c, r.x, r.y + 46, r.w, 22, L(['Share', 'Dela']), () => shareResult({ n: d.ch?.n, stars: rec.stars | 0, best: rec.best }), { kind: 'moss', icon: 'share' });
  // kompisarnas resultat i dag
  const y0 = r.y + 76;
  text(c, L(['Friends today', 'Kompisar i dag']), r.x + 2, y0, { color: PAL.red2 });
  const list = [{ namn: nick() + ' ★', idag: rec.done ? { stjarnor: rec.stars, tips: rec.best == null ? 99 : Math.round(rec.best) } : null }, ...friendsToday()]
    .sort((a, b) => (a.idag ? a.idag.tips : 999) - (b.idag ? b.idag.tips : 999));
  list.slice(0, 8).forEach((f, i) => {
    const y = y0 + 14 + i * 16;
    text(c, `${i + 1}. ${f.namn || '?'}`, r.x + 4, y, { color: PAL.ink1 });
    if (f.idag) { stars(c, f.idag.stjarnor | 0, r.x + r.w - 82, y); text(c, f.idag.tips >= 99 ? '–' : `${Math.round(f.idag.tips * 6)} cm`, r.x + r.w - 4, y, { align: 'r', color: PAL.ink3 }); } else text(c, L(['not yet', 'inte än']), r.x + r.w - 4, y, { align: 'r', color: PAL.ink4 });
  });
  if (list.length < 2) para(c, L(['Add friends with a code and compare your daily ice.', 'Lägg till kompisar med en kod och jämför dagens is.']), r.x + 2, y0 + 34, r.w - 4, { color: PAL.ink3, align: 'c' });
  button(c, r.x, r.y + r.h - 24, r.w, 22, L(['Friends', 'Vänner']), () => { G.modal = 'friends'; }, { kind: 'wood', icon: 'friends' });
};

// ---------- kompisar: sexsiffrig kod, smeknamn ur en fast lista, ingen inloggning ----------
let fr = { list: null, t: -99, code: '', busy: false, entering: false };
M.friends = (c) => {
  const r = modal(c, 240, 340, L(['Friends', 'Vänner']), () => { fr.entering = false; G.close(); });
  if (G.t - fr.t > 20 && !fr.busy) { fr.t = G.t; fr.busy = true; vanner.reg({ namn: nick(), sprak: LANG, rang: wins(), streak: streakNow() }).then(() => vanner.lista(today())).then((l) => { fr.list = l?.vanner || vanner.cachad?.()?.vanner || fr.list || []; fr.busy = false; }).catch(() => { fr.busy = false; }); }
  const kod = vanner.kod();
  let y = r.y;
  panel(c, r.x, y, r.w, 54, 'dark', false);
  text(c, L(['Your club code', 'Din klubbkod']), r.x + 8, y + 5, { color: PAL.ice3 });
  text(c, kod ? kod.slice(0, 3) + ' ' + kod.slice(3) : '· · ·', r.x + 8, y + 17, { scale: 2, color: PAL.gold1 });
  text(c, nick(), r.x + 8, y + 40, { color: PAL.snow });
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
      }, { kind: k === 'OK' ? (fr.code.length === 6 ? 'berry' : 'dark') : 'ice', noSnow: true });
    });
    button(c, r.x + 40, y + 40 + 4 * (kh + 4) + 2, r.w - 80, 20, L(['Cancel', 'Avbryt']), () => { fr.entering = false; fr.code = ''; }, { kind: 'wood' });
    return;
  }
  button(c, r.x, y, r.w, 22, L(['Add a friend with a code', 'Lägg till kompis med kod']), () => { fr.entering = true; fr.code = ''; }, { kind: 'moss', icon: 'friends' });
  y += 28;
  const list = fr.list || vanner.cachad?.()?.vanner || [];
  if (!list.length) { para(c, fr.busy && !fr.list ? L(['Looking for your friends …', 'Letar efter dina kompisar …']) : L(["No friends yet. Share your code, and you will see each other's daily ice and who is online.", 'Inga kompisar än. Dela din kod, så ser ni varandras dagliga is och vem som är inne.']), r.x + 6, y + 8, r.w - 12, { color: PAL.ink3, align: 'c' }); return; }
  const rowH = 30, off = scroll(c, 'friends', r.x, y, r.w, r.y + r.h - y, list.length * rowH);
  list.forEach((f, i) => {
    const yy = y + i * rowH - off;
    panel(c, r.x, yy, r.w - 4, rowH - 3, 'ice', false);
    rect(c, r.x + 6, yy + 10, 6, 6, PAL.ink0); rect(c, r.x + 7, yy + 11, 4, 4, f.inne ? PAL.grn1 : PAL.ice3);
    text(c, f.namn || '?', r.x + 18, yy + 5, { color: PAL.ink1 });
    text(c, L(['{0} ponds won', '{0} dammar vunna'], f.rang | 0) + (f.streak ? ` · ${f.streak} ` + L(['days', 'dagar']) : ''), r.x + 18, yy + 15, { color: PAL.ink3 });
    if (f.idag) { stars(c, f.idag.stjarnor | 0, r.x + r.w - 38, yy + 5); text(c, f.idag.tips >= 99 ? '–' : `${Math.round(f.idag.tips * 6)} cm`, r.x + r.w - 10, yy + 15, { align: 'r', color: PAL.grn3 }); } else text(c, L(['not yet today', 'inte än i dag']), r.x + r.w - 10, yy + 10, { align: 'r', color: PAL.ink4 });
  });
  endScroll(c);
};

// ---------- inställningar ----------
function toggle(c, x, y, w, label, on, fn, ic) {
  icon(c, ic, x, y + 2);
  text(c, label, x + 20, y + 6, { color: PAL.ink1 });
  const bx = x + w - 30;
  hit(x, y, w, 20, fn);
  rect(c, bx, y + 4, 30, 13, PAL.ink0); rect(c, bx + 1, y + 5, 28, 11, on ? PAL.grn1 : PAL.ice2);
  rect(c, bx + (on ? 17 : 1), y + 5, 12, 11, PAL.ink0); rect(c, bx + (on ? 18 : 2), y + 6, 10, 9, PAL.snow);
}
M.settings = (c) => {
  const r = modal(c, 232, 350, L(['Settings', 'Inställningar']), G.close);
  let y = r.y;
  toggle(c, r.x + 2, y, r.w - 4, L(['Music', 'Musik']), musicOn(), () => setMusic(!musicOn()), musicOn() ? 'music' : 'music_off'); y += 23;
  toggle(c, r.x + 2, y, r.w - 4, L(['Sound', 'Ljud']), soundOn(), () => setSfx(!soundOn()), soundOn() ? 'sound' : 'sound_off'); y += 23;
  toggle(c, r.x + 2, y, r.w - 4, L(['Reminders', 'Påminnelser']), notisOn(), () => setNotis(!notisOn()), notisOn() ? 'bell' : 'bell_off'); y += 23;
  toggle(c, r.x + 2, y, r.w - 4, 'Svenska', LANG === 'sv', () => setLang(LANG === 'sv' ? 'en' : 'sv'), 'language'); y += 28;
  const b = (label, ic, fn, kind = 'ice') => { button(c, r.x, y, r.w, 22, label, fn, { kind, icon: ic }); y += 27; };
  b(L(['More games from 8bitcat', 'Fler spel från 8bitcat']), 'more', () => { G.modal = 'more'; G.st8('fler_spel'); }, 'moss');
  b(L(['Restore purchases', 'Återställ köp']), 'restore', async () => { const n = await restore(); say1(n === 'web' ? L(['Purchases are made in the iPhone app.', 'Köp görs i iPhone-appen.']) : n === 'error' ? L(['Could not reach the App Store.', 'Kunde inte nå App Store.']) : n > 0 ? L(['Purchases restored.', 'Köpen är återställda.']) : L(['Nothing to restore.', 'Inget att återställa.'])); });
  b(L(['Rate the game', 'Betygsätt spelet']), 'rate', () => openUrl(`https://apps.apple.com/app/id${APP_STORE_ID}?action=write-review`));
  b(L(['Reset my club code', 'Nollställ min klubbkod']), 'friends', async () => {
    if (G.resetAsk !== Math.floor(G.t / 8)) { G.resetAsk = Math.floor(G.t / 8); say1(L(['Tap again to erase your club code and friends from the server.', 'Tryck igen för att radera din klubbkod och dina vänner från servern.'])); return; }
    const q = await vanner.nollstall(); G.resetAsk = null;
    say1(q.ok ? L(['Erased. You have a new code.', 'Raderat. Du har fått en ny kod.']) : L(['Could not reach the server. Try again later.', 'Kunde inte nå servern. Försök igen senare.']), q.ok ? 'good' : 'bad');
  });
  b(L(['How to play', 'Så spelar du']), 'info', () => { G.modal = 'guide'; G.guideStep = 0; }, 'wood');
  b(L(['Privacy', 'Integritet']), 'info', () => openUrl(WEB + 'privacy.html'));
  b(L(['Support', 'Support']), 'info', () => openUrl(WEB + 'support.html'));
  text(c, `Pebblepond Curl ${VERSION}${G.appinfo ? ' · ' + G.appinfo : ''}`, r.x + r.w / 2, r.y + r.h - 10, { align: 'c', color: PAL.ink4 });
  text(c, '8bitcat', r.x + r.w / 2, r.y + r.h - 21, { align: 'c', color: PAL.ink4 });
};

// ---------- så spelar du (guiden, öppnas från inställningarna; tipsen i matchen visas också igen) ----------
const GUIDE = [
  ['play', ['Aim', 'Sikta'], ['Drag down from anywhere on the ice. The longer you pull, the harder the stone slides. Let go to throw.', 'Dra nedåt var som helst på isen. Ju längre drag, desto hårdare glider stenen. Släpp för att kasta.']],
  ['stone', ['Curl', 'Skruv'], ['Tap the curl bow at the bottom of the screen (L or R). The stone bends that way as it slows down.', 'Tryck på skruvbågen längst ner (V eller H). Stenen böjer av åt det hållet när den saktar in.']],
  ['broom', ['Sweep', 'Svepa'], ['While your stone slides, rub the screen fast. Your frogs sweep, and the stone goes further and straighter.', 'Medan din sten glider: gnugga skärmen snabbt. Grodorna sveper och stenen går längre och rakare.']],
  ['trophy', ['Score', 'Poäng'], ['After each end, every stone closer to the button than the rival\'s best scores a point. Four ends make a match.', 'Efter varje omgång får du en poäng för varje sten som ligger närmare mitten än rivalens bästa. Fyra omgångar är en match.']],
  ['daily', ['Every day', 'Varje dag'], ['Win ponds to climb the league. Play today\'s ice, keep your lantern streak lit and open chests for new stones.', 'Vinn dammar för att klättra i ligan. Spela dagens is, håll lyktan tänd och öppna kistor för nya stenar.']],
];
M.guide = (c) => {
  const n = GUIDE.length, i = Math.max(0, Math.min(n - 1, G.guideStep | 0)), [ic, t, body] = GUIDE[i];
  const done = () => { G.close(); S.seen.tut1 = 0; persist(); };
  const r = modal(c, 220, 206, L(['How to play', 'Så spelar du']), done);
  panel(c, r.x + r.w / 2 - 22, r.y + 2, 44, 36, 'ice', false);
  icon(c, ic, r.x + r.w / 2 - 8, r.y + 12);
  text(c, L(t), r.x + r.w / 2, r.y + 46, { align: 'c', color: PAL.red2, scale: 1 });
  para(c, L(body), r.x + 6, r.y + 66, r.w - 12, { color: PAL.ink1 });
  for (let k = 0; k < n; k++) { const dx = Math.round(r.x + r.w / 2 - (n - 1) * 5 + k * 10 - 3); rect(c, dx, r.y + r.h - 40, 6, 6, PAL.ink0); rect(c, dx + 1, r.y + r.h - 39, 4, 4, k === i ? PAL.red1 : PAL.ice3); }
  const bw = (r.w - 8) / 2, by = r.y + r.h - 26;
  if (i > 0) button(c, r.x, by, bw, 22, L(['Back', 'Tillbaka']), () => { G.guideStep = i - 1; }, { kind: 'ice' });
  else button(c, r.x, by, bw, 22, L(['Skip', 'Hoppa över']), done, { kind: 'ice' });
  button(c, r.x + bw + 8, by, bw, 22, i < n - 1 ? L(['Next', 'Nästa']) : L(['Done', 'Klar']), () => { if (i < n - 1) G.guideStep = i + 1; else done(); }, { kind: 'berry' });
};

// ---------- fler spel ----------
const moreIcons = {};
function moreIcon(id) { if (!(id in moreIcons)) { const i = new Image(); moreIcons[id] = null; i.onload = () => { moreIcons[id] = i; }; i.src = `img/more/${id}.jpg`; } return moreIcons[id]; }
M.more = (c) => {
  const r = modal(c, 236, 340, L(['More games', 'Fler spel']), G.close);
  const list = MORE.filter((g) => g.id !== APP_STORE_ID && (!g.bara || g.bara === LANG));
  const y0 = r.y + para(c, L(['Other games and apps from 8bitcat. A tap opens the App Store.', 'Andra spel och appar från 8bitcat. Ett tryck öppnar App Store.']), r.x + 2, r.y, r.w - 4, { color: PAL.ink3 }) * LINE + 4;
  const rowH = 38, off = scroll(c, 'more', r.x, y0, r.w, r.y + r.h - y0, list.length * rowH);
  list.forEach((g, i) => {
    const yy = y0 + i * rowH - off;
    if (yy < y0 - rowH || yy > r.y + r.h) return;
    panel(c, r.x, yy, r.w - 4, rowH - 4, 'ice', false);
    const im = moreIcon(g.id);
    rect(c, r.x + 3, yy + 2, 30, 30, PAL.ink0);
    if (im) { c.save(); c.imageSmoothingEnabled = true; c.drawImage(im, r.x + 4, yy + 3, 28, 28); c.restore(); }
    para(c, g[LANG] || g.en || g.sv, r.x + 38, yy + 6, r.w - 64, { color: PAL.ink1 });
    icon(c, 'play', r.x + r.w - 24, yy + 9);
    hit(r.x, yy, r.w - 4, rowH - 4, () => { G.st8('fler_spel_tryck'); openUrl(`https://apps.apple.com/app/id${g.id}?pt=129555837&ct=pebblepond-flerspel&mt=8`); });
  });
  endScroll(c);
};

// spelets egen ruta före Apples fråga om notiser (efter första vinsten)
M.notis = (c) => {
  const r = modal(c, 220, 190, L(['The ice is calling', 'Isen ropar']), null);
  spr(c, 'frog', r.x + 4, r.y + 6, { f: 4, swap: frogSwap('reedbank') });
  para(c, L(['What a win! A new daily ice freezes every morning, and your friends can challenge you. Shall I tell you when?', 'Vilken seger! Ny is fryser till varje morgon, och dina kompisar kan utmana dig. Ska jag säga till när?']), r.x + 26, r.y + 2, r.w - 28, { color: PAL.ink1 });
  para(c, L(['At most one reminder a day. Turn it off in the settings.', 'Högst en påminnelse om dagen. Stäng av i inställningarna.']), r.x + 2, r.y + 82, r.w - 4, { color: PAL.ink3, align: 'c' });
  button(c, r.x, r.y + r.h - 52, r.w, 24, L(['Yes, remind me', 'Ja, påminn mig']), () => { G.close(); askOnce(); }, { kind: 'berry', icon: 'bell' });
  button(c, r.x + 30, r.y + r.h - 22, r.w - 60, 20, L(['Not now', 'Inte nu']), () => { declineAsk(); G.close(); }, { kind: 'ice', noSnow: true });
};
export { currentMatch };
