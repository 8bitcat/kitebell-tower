// Matchen: banan ovanifrån (boet överst, kastet nerifrån), sikte med drag bakåt, skruv med bågen, svepning genom
// att gnugga skärmen, motståndarens kast och poängräkningen efter varje omgång. Också dagens isutmaning.
import { V, PAL, rect, spr, disc, glow, snowfall, panel, rnd, icon, sprSize } from './gfx.js';
import { text, textW } from './font.js';
import { pointer, hit, button, iconButton, block } from './ui.js';
import { G, say, drawBubble } from './app.js';
import { L } from './i18n.js';
import { play, music, ambience, loopOn, loopOff } from './sound.js';
import { SHEET, makeIce, newStone, step, anyMoving, launch, settle, scoreEnd, dist, inHouse, predictPath, speedOf, DTS } from './fysik.js';
import { plan } from './ai.js';
import { PONDS, TEAMS, STONES, SAY } from './data.js';
import { S, stoneOf, sweeperOf, longAim, persist } from './state.js';

export const ENDS = 4, PER_END = 3;
const HUD = 38, BAR = 46;
let M = null;
export const currentMatch = () => M;

const mulberry = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const RIVER = STONES[0];

// ---------- start ----------
export function startMatch(pondIdx, opts = {}) {
  const pond = PONDS[pondIdx];
  const seed = (opts.seed ?? (Date.now() & 0xffff)) + pondIdx * 101;
  M = {
    kind: 'league', pondIdx, pond, opp: pond.team, seed, rand: mulberry(seed),
    ice: makeIce(pond.trap, 1000 + pondIdx * 37, 0), stones: [], end: 1, score: { me: 0, opp: 0 }, ends: [],
    hammer: 'me', turn: 'me', thrown: { me: 0, opp: 0 }, phase: 'intro', t0: G.t, spin: 0.6, aim: null, sweep: 0, sweepShow: 0,
    acc: 0, cur: null, ai: null, events: [], camY: 0, tutorial: !S.seen.tut1, flash: null, snap: null, firstThrow: true,
  };
  snapEnd();
  G.go('match');
  music('match'); ambience('amb_damm');
  say(pond.coach, V.W / 2, V.H / 2, 3);
}
export function startDaily(ch) {
  M = {
    kind: 'daily', ch, pondIdx: -1, pond: { name: ['Daily ice challenge', 'Dagens isutmaning'], team: 'mudhollow', trap: ch.trap }, opp: 'mudhollow',
    seed: ch.seed, rand: mulberry(ch.seed), ice: makeIce(ch.trap, ch.seed, 0), stones: ch.stones.map((p) => { const s = newStone('opp', RIVER, p.x, p.y); return s; }),
    end: 1, score: { me: 0, opp: 0 }, ends: [], hammer: 'me', turn: 'me', thrown: { me: 0, opp: 0 }, phase: 'intro', t0: G.t, spin: 0.6,
    aim: null, sweep: 0, sweepShow: 0, acc: 0, cur: null, ai: null, events: [], camY: 0, tutorial: false, flash: null, best: null, tries: [],
  };
  G.go('match');
  music('match'); ambience('amb_damm');
}
// ögonblicksbild i början av varje omgång (revanschbiljetten spelar om sista omgången)
function snapEnd() { M.snap = { end: M.end, score: { ...M.score }, ends: [...M.ends], hammer: M.hammer }; }
export function replayLastEnd() {
  if (!M?.snap) return false;
  Object.assign(M, { end: M.snap.end, score: { ...M.snap.score }, ends: [...M.snap.ends], hammer: M.snap.hammer, over: null });
  M.ice = makeIce(M.pond.trap, 1000 + M.pondIdx * 37, M.end - 1);
  newEnd(true);
  G.go('match');
  music('match');
  return true;
}
function newEnd(keepSnap = false) {
  M.stones = []; M.thrown = { me: 0, opp: 0 };
  M.ice = M.kind === 'daily' ? M.ice : makeIce(M.pond.trap, 1000 + M.pondIdx * 37, M.end - 1);
  M.turn = M.hammer === 'me' ? 'opp' : 'me';
  if (!keepSnap) snapEnd();
  nextThrow();
}
const stonesLeft = (team) => PER_END - M.thrown[team];

function nextThrow() {
  M.flash = null;
  if (M.kind === 'daily') {
    if (M.thrown.me >= 3) { finishDaily(); return; }
    M.turn = 'me';
  } else if (M.thrown.me >= PER_END && M.thrown.opp >= PER_END) { endOver(); return; }
  const team = M.turn;
  const type = team === 'me' ? stoneOf() : RIVER;
  M.cur = newStone(team, type, 0, SHEET.hack);
  M.stones.push(M.cur);
  M.camY = camRest();
  if (team === 'me') { M.phase = 'aim'; M.aim = null; }
  else { M.phase = 'ai'; M.aiT = G.t; const others = M.stones.filter((s) => s !== M.cur); M.ai = plan(others, M.ice, M.cur, 'opp', stonesLeft('opp'), M.pond.skill ?? 0.5, M.rand); M.aiRes = null; }
}
function throwStone(angle, speed, spin) {
  launch(M.cur, angle, speed, spin);
  M.thrown[M.turn]++;
  M.phase = 'roll'; M.acc = 0; M.sweep = 0; M.rollT = G.t; M.events = [];
  play('kast', 0.9); loopOn('amb_glid', 0.55);
}
function afterRoll() {
  loopOff('amb_glid');
  const before = M.stones.filter((s) => s.alive).length;
  settle(M.stones);
  const hogged = M.cur && M.cur.hogged;
  M.stones = M.stones.filter((s) => s.alive);
  const who = M.cur?.team;
  // en kommentar från en groda (spelarens lag eller motståndarens)
  if (M.kind !== 'daily' && who === 'me') {
    const d = M.cur.alive ? dist(M.cur) : 99;
    const knocked = M.outs > 0;
    const line = knocked ? SAY.takeout : d < 12 ? SAY.good : hogged || (M.cur.alive && M.cur.y > SHEET.tee + SHEET.R) ? SAY.short : !M.cur.alive ? SAY.long : null;
    if (line) { say(line[Math.floor(M.rand() * line.length)], V.W / 2 - 60, scrY(SHEET.hack) - 6); play(line === SAY.good || line === SAY.takeout ? 'kvack_glad' : 'kvack_ledsen', 0.8); }
  } else if (M.kind !== 'daily' && M.rand() < 0.35) { const line = SAY.opp; say(line[Math.floor(M.rand() * line.length)], V.W / 2 + 60, scrY(SHEET.hack) - 6); play('kvack_hm', 0.7); }
  if (M.kind === 'daily') M.tries.push(dailyScore());
  M.outs = 0;
  void before;
  M.turn = M.kind === 'daily' ? 'me' : M.turn === 'me' ? (stonesLeft('opp') > 0 ? 'opp' : 'me') : (stonesLeft('me') > 0 ? 'me' : 'opp');
  M.phase = 'pause'; M.pauseT = G.t;
}
function endOver() {
  const sc = scoreEnd(M.stones);
  M.lastScore = sc;
  if (sc.team) { M.score[sc.team] += sc.n; M.hammer = sc.team === 'me' ? 'opp' : 'me'; }
  M.ends.push(sc.team ? { team: sc.team, n: sc.n } : { team: null, n: 0 });
  M.phase = 'endScore'; M.endT = G.t;
  if (sc.team === 'me') { play('poang'); setTimeout(() => play('jubel', 0.8), 350); } else if (sc.team === 'opp') play('kvack_ledsen', 0.7);
}
function endScoreDone() {
  const last = M.end >= ENDS && M.score.me !== M.score.opp;
  if (last) { matchOver(); return; }
  M.end++;
  newEnd();
}
function matchOver() {
  M.phase = 'over';
  loopOff('amb_glid');
  const win = M.score.me > M.score.opp;
  play(win ? 'vinst' : 'forlust');
  if (win) setTimeout(() => play('jubel'), 500);
  M.over = { win, me: M.score.me, opp: M.score.opp, pondIdx: M.pondIdx, ends: M.ends };
  setTimeout(() => { if (M?.phase === 'over') G.onMatchOver?.(M.over); }, 1400);
}

// ---------- dagens isutmaning ----------
// bästa egna sten i boet (px från mitten), eller null
function dailyScore() {
  const mine = M.stones.filter((s) => s.alive && s.team === 'me' && inHouse(s)).map(dist);
  return mine.length ? Math.min(...mine) : null;
}
export const starsFor = (d) => (d == null ? 0 : d <= 7 ? 3 : d <= 17 ? 2 : 1);
function finishDaily() {
  const ds = M.tries.filter((d) => d != null);
  const best = ds.length ? Math.min(...ds) : null;
  M.phase = 'over';
  const stars = starsFor(best);
  play(stars ? 'vinst' : 'forlust');
  M.over = { daily: true, best, stars, tries: M.tries.length, ch: M.ch };
  setTimeout(() => { if (M?.phase === 'over') G.onMatchOver?.(M.over); }, 1200);
}

// ---------- kamera och koordinater ----------
let iceTop = 0, iceH = 0;
function layout() { iceTop = V.top + HUD; iceH = V.H - V.bot - BAR - iceTop; }
const camRest = () => (iceH >= SHEET.L + 6 ? -Math.floor((iceH - SHEET.L) / 2) : SHEET.L + 6 - iceH);
const scrY = (wy) => Math.round(iceTop + wy - M.camY);
const scrX = (wx) => Math.round(V.W / 2 + wx);

// ---------- ritning av isen (förrenderad per storlek och damm) ----------
let bg = null, bgKey = '';
function renderBg() {
  const key = V.W + 'x' + M.pondIdx + (M.kind === 'daily' ? 'd' + M.seed : '') + 'e' + M.end + 'h' + iceH;
  if (bg && bgKey === key) return bg;
  bgKey = key;
  const W = V.W, H = SHEET.L + 80, oy = 40;   // 40 px snö över och under banan
  bg = document.createElement('canvas'); bg.width = W; bg.height = H;
  const c = bg.getContext('2d'), cx = Math.floor(W / 2), h = SHEET.half;
  // snön runt omkring
  rect(c, 0, 0, W, H, PAL.snow);
  for (let i = 0; i < 260; i++) { const x = Math.floor(rnd(i * 3 + 1) * W), y = Math.floor(rnd(i * 5 + 2) * H); rect(c, x, y, 1, 1, rnd(i) > 0.5 ? PAL.ice1 : PAL.white); }
  // isen
  rect(c, cx - h - 1, oy - 2, 2 * h + 2, SHEET.L + 4, PAL.ice3);
  rect(c, cx - h, oy, 2 * h, SHEET.L, PAL.ice1);
  for (let i = 0; i < 520; i++) { const x = cx - h + Math.floor(rnd(i * 7 + 3) * 2 * h), y = oy + Math.floor(rnd(i * 11 + 4) * SHEET.L); rect(c, x, y, 1, 1, rnd(i * 13) > 0.6 ? PAL.white : PAL.ice2); }
  for (let i = 0; i < 14; i++) { const x = cx - h + rnd(i * 17) * 2 * h, y = oy + rnd(i * 19) * SHEET.L, w = 6 + rnd(i * 23) * 16; rect(c, x, y, w, 1, PAL.white); }
  // blankis: glänsande strimmor
  if (M.ice.glass) for (let i = 0; i < 40; i++) { const x = cx - h + rnd(i * 29 + 7) * 2 * h, y = oy + rnd(i * 31 + 7) * SHEET.L; for (let k = 0; k < 7; k++) rect(c, x + k, y + k, 1, 1, PAL.white); }
  // lutningen: skuggat band med pilar åt det håll stenen dras
  if (M.ice.tilt) {
    const t = M.ice.tilt, dir = Math.sign(t.ax);
    for (let y = t.y0; y < t.y1; y++) for (let x = -h; x < h; x++) { const f = (x * dir + h) / (2 * h); if (((x + y) & 1) === 0 && f > 0.45 + rnd(x * 977 + y) * 0.5) rect(c, cx + x, oy + y, 1, 1, PAL.ice2); }
    for (let k = 0; k < 3; k++) { const ay = oy + t.y0 + 18 + k * 32, ax = cx - dir * 20; for (let i = 0; i < 14; i++) rect(c, ax + dir * i, ay, 1, 1, PAL.ice4); rect(c, ax + dir * 13, ay - 2, 1, 5, PAL.ice4); rect(c, ax + dir * 12, ay - 1, 1, 3, PAL.ice4); }
  }
  // linjerna: mittlinje, hoglinje (bärsaft), tee- och baklinje, kastblocket
  for (let y = oy + 4; y < oy + SHEET.L - 4; y += 4) rect(c, cx, y, 1, 2, PAL.ice3);
  rect(c, cx - h, oy + SHEET.hog, 2 * h, 2, PAL.berry1);
  rect(c, cx - h, oy + SHEET.tee, 2 * h, 1, PAL.ice4);
  rect(c, cx - h, oy + SHEET.back, 2 * h, 1, PAL.ice4);
  // boet, målat med bärsaft (blåbär, snö, lingon)
  disc(c, cx, oy + SHEET.tee, SHEET.R + 1, PAL.blue2);
  disc(c, cx, oy + SHEET.tee, SHEET.R, PAL.blue1);
  disc(c, cx, oy + SHEET.tee, 20, PAL.ice1);
  disc(c, cx, oy + SHEET.tee, 19, PAL.white);
  disc(c, cx, oy + SHEET.tee, 10.5, PAL.berry2);
  disc(c, cx, oy + SHEET.tee, 10, PAL.berry1);
  disc(c, cx, oy + SHEET.tee, 3, PAL.white);
  for (let i = 0; i < 30; i++) { const a = rnd(i * 41) * 6.28, r = SHEET.R - 1 - rnd(i * 43) * 2; rect(c, cx + Math.cos(a) * r, oy + SHEET.tee + Math.sin(a) * r, 1, 1, PAL.blue0); }
  rect(c, cx - 1, oy + SHEET.tee, 3, 1, PAL.ice4); rect(c, cx, oy + SHEET.tee - 1, 1, 3, PAL.ice4);
  rect(c, cx - 7, oy + SHEET.hack + 9, 5, 3, PAL.ink1); rect(c, cx + 3, oy + SHEET.hack + 9, 5, 3, PAL.ink1);
  // snöfläckar
  for (const p of M.ice.snow) {
    for (let y = -p.ry; y <= p.ry; y++) for (let x = -p.rx; x <= p.rx; x++) {
      const d = (x / p.rx) ** 2 + (y / p.ry) ** 2, j = rnd((x + 99) * 131 + y * 7 + p.x);
      if (d < 0.75 || (d < 1 && j > 0.4)) rect(c, cx + p.x + x, oy + p.y + y, 1, 1, d > 0.6 ? PAL.ice1 : y < -p.ry * 0.3 ? PAL.white : PAL.snow);
    }
  }
  // sprickor
  for (const k of M.ice.cracks) {
    let y = oy + k.y;
    for (let x = cx + k.x1; x < cx + k.x2; x++) {
      const j = rnd(x * 7 + k.seed); if (j > 0.75) y += 1; else if (j < 0.25) y -= 1;
      y = Math.max(oy + k.y - 3, Math.min(oy + k.y + 3, y));
      rect(c, x, y, 1, 1, PAL.ice5); if (j > 0.9) rect(c, x, y + 1, 1, 2, PAL.ice4);
    }
    // en pil som visar åt vilket håll sprickan knuffar
    const ax = cx + (k.x1 + k.x2) / 2, ay = oy + k.y + 6, d = Math.sign(k.push);
    for (let i = 0; i < 5; i++) rect(c, ax + d * i, ay, 1, 1, PAL.ice4); rect(c, ax + d * 4, ay - 1, 1, 3, PAL.ice4);
  }
  // snövallar längs kanterna
  for (const side of [-1, 1]) {
    for (let y = 0; y < H; y++) {
      const wv = 3 + Math.round(2 * Math.sin(y * 0.21 + side) + rnd(y * 3 + side * 9) * 1.4);
      const x0 = side < 0 ? cx - h - 1 - wv : cx + h + 1;
      rect(c, x0, y, wv, 1, PAL.white); rect(c, side < 0 ? x0 + wv - 1 : x0, y, 1, 1, PAL.ice2);
    }
  }
  // vass och tallar utanför vallarna
  const room = (W - 2 * h) / 2;
  for (let i = 0; i < 12; i++) for (const side of [-1, 1]) {
    const y = 6 + i * 30 + Math.floor(rnd(i * 5 + side) * 10);
    const x = side < 0 ? cx - h - 18 - Math.floor(rnd(i * 7 + side) * Math.max(1, room - 30)) : cx + h + 6 + Math.floor(rnd(i * 9 + side) * Math.max(1, room - 30));
    if (x < -10 || x > W) continue;
    spr(c, rnd(i * 13 + side) > 0.72 && room > 40 ? 'pine' : 'reeds', x, y);
  }
  return bg;
}

// en sten: skugga, kropp i stenens färger, handtag i lagets färg vridet efter rotationen
export function drawStone(c, x, y, s, alpha = 1) {
  const type = STONES.find((t) => t.id === s.type) || RIVER;
  const team = s.team === 'me' ? TEAMS.reedbank : TEAMS[M?.opp || 'mudhollow'];
  if (alpha < 1) { c.save(); c.globalAlpha = alpha; }
  if (type.glow) glow(c, x, y, 12, '#c8d0ff', 1.4);
  disc(c, x + 1, y + 2, 5.2, 'rgba(31,45,68,0.35)');
  disc(c, x, y, 5.6, PAL.ink0);
  disc(c, x, y, 4.8, type.col[1]);
  disc(c, x - 0.5, y - 0.5, 3.9, type.col[0]);
  rect(c, x - 3, y - 3, 2, 1, type.col[2]); rect(c, x - 3, y - 2, 1, 1, type.col[2]);
  // handtaget
  const a = s.rot || 0, dx = Math.cos(a), dy = Math.sin(a);
  for (let k = -1; k <= 3; k++) rect(c, x + dx * k - 0.5, y + dy * k - 0.5, 2, 2, PAL.ink0);
  for (let k = 0; k <= 2; k++) rect(c, x + dx * k, y + dy * k, 1, 1, team.handle);
  rect(c, x, y, 1, 1, team.handle);
  if (alpha < 1) c.restore();
}

// grodorna: kastaren vid kastblocket och soparna framför stenen
function frogSwap(team) { const t = TEAMS[team]; return { h: t.h, H: t.H, s: t.s, S: t.S, ...(t.g ? { g: t.g, G: t.G, l: t.l } : {}) }; }

// ---------- ritning ----------
export function drawMatch(c, dt) {
  if (!M) return;
  layout();
  update(dt);
  const b = renderBg();
  // isen (förrenderad) med kameran
  rect(c, 0, 0, V.W, V.H, PAL.snow);
  c.drawImage(b, 0, Math.round(iceTop - 40 - M.camY));
  const t = G.t;
  // lyktor längs vallarna (flimmer) och flaggor som visar vinden
  for (const side of [-1, 1]) for (let i = 0; i < 4; i++) {
    const wy = 30 + i * 92, x = scrX(side * (SHEET.half + 9)) - 4, y = scrY(wy) - 16;
    spr(c, 'lantern', x, y, { f: Math.floor(t * 3 + i) % 2 });
    glow(c, x + 4, y + 6, 14 + Math.sin(t * 6 + i * 2) * 1.5, PAL.lamp, 1.2);
    if (M.ice.wind) spr(c, 'flag', x + 4, y - 11, { f: Math.floor(t * 6 + i) % 2, flip: M.ice.wind < 0 });
  }
  // stenarna
  for (const s of M.stones) if (s.alive && s !== M.cur) drawStone(c, scrX(s.x), scrY(s.y), s);
  const cur = M.cur;
  // soparna går framför stenen som glider
  if (cur?.alive && cur.moving && M.phase === 'roll') {
    const sw = cur.team === 'me' ? M.sweepShow : 0.4, fr = sw > 0.08 ? Math.floor(t * (6 + sw * 14)) % 2 : 0, sx = scrX(cur.x), sy = scrY(cur.y);
    spr(c, 'sweeper', sx - 15, sy - 22, { f: fr, swap: frogSwap(cur.team === 'me' ? 'reedbank' : M.opp) });
    spr(c, 'sweeper', sx + 3, sy - 22, { f: 1 - fr, swap: frogSwap(cur.team === 'me' ? 'reedbank' : M.opp) });
  }
  if (cur?.alive) drawStone(c, scrX(cur.x), scrY(cur.y), cur);
  // kastaren
  if (M.phase === 'aim' || M.phase === 'ai' || (M.phase === 'roll' && G.t - M.rollT < 0.8)) {
    const team = M.turn === 'me' ? 'reedbank' : M.opp;
    spr(c, 'frog', scrX(0) - 8, scrY(SHEET.hack) + 4, { f: M.phase === 'roll' ? 2 : Math.floor(t * 0.7) % 4 === 0 ? 1 : 0, swap: frogSwap(team) });
  }
  // snöfall (vind syns i snön)
  snowfall(c, 0, iceTop, V.W, iceH, t, M.ice.wind / 2, 0.75);
  if (M.phase === 'aim') drawAim(c);
  if (M.phase === 'endScore') drawEndScore(c);
  drawHud(c);
  drawBar(c);
  drawBubble(c);
  if (M.tutorial) drawTutorial(c);
  if (M.phase === 'over') drawOverBanner(c);
}

function drawHud(c) {
  const y = V.top + 3, w = Math.min(V.cw - 8, 248), x = Math.round(V.W / 2 - w / 2);
  panel(c, x, y, w, HUD - 6, 'wood');
  const me = TEAMS.reedbank, op = TEAMS[M.opp];
  if (M.kind === 'daily') {
    text(c, L(['DAILY ICE CHALLENGE', 'DAGENS ISUTMANING']), V.W / 2, y + 5, { align: 'c', color: PAL.snow, outline: PAL.wood4 });
    text(c, L(['Stones: {0}/3', 'Stenar: {0}/3'], M.thrown.me), x + 30, y + 18, { color: PAL.snow });
    const b = M.tries.filter((d) => d != null);
    text(c, b.length ? L(['Best: {0} cm', 'Bäst: {0} cm'], Math.round(Math.min(...b) * 6)) : L(['Best: –', 'Bäst: –']), x + w - 30, y + 18, { align: 'r', color: PAL.gold1 });
  } else {
    text(c, me.name.toUpperCase(), x + 30, y + 5, { color: PAL.snow, outline: PAL.wood4 });
    text(c, op.name.toUpperCase(), x + w - 30, y + 5, { align: 'r', color: PAL.snow, outline: PAL.wood4 });
    text(c, `${M.score.me} – ${M.score.opp}`, V.W / 2, y + 4, { align: 'c', color: PAL.gold1, outline: PAL.wood4, scale: 1 });
    text(c, L(['END {0}/{1}', 'OMG {0}/{1}'], Math.min(M.end, 99), ENDS), V.W / 2, y + 17, { align: 'c', color: PAL.ice1 });
    // kvarvarande stenar per lag
    for (let i = 0; i < PER_END; i++) { const on = i < stonesLeft('me'); disc(c, x + 33 + i * 9, y + 21, 3.5, PAL.ink0); disc(c, x + 33 + i * 9, y + 21, 2.6, on ? me.handle : PAL.wood2); }
    for (let i = 0; i < PER_END; i++) { const on = i < stonesLeft('opp'); disc(c, x + w - 33 - i * 9, y + 21, 3.5, PAL.ink0); disc(c, x + w - 33 - i * 9, y + 21, 2.6, on ? op.handle : PAL.wood2); }
    if (M.hammer === 'me') text(c, '●', x + 62, y + 17, { color: PAL.gold1 }); else text(c, '●', x + w - 68, y + 17, { color: PAL.gold1 });
  }
  iconButton(c, x + 5, y + 5, 'pause', () => G.show('pause'), { size: 20 });
}

// ---------- siktet och skruvbågen ----------
const P0 = { down: false, sx: 0, sy: 0, mode: null, lx: 0, ly: 0 };
function barRect() { const w = Math.min(V.cw - 16, 220); return { x: Math.round(V.W / 2 - w / 2), y: V.H - V.bot - BAR + 4, w, h: BAR - 8 }; }
function aimFromDrag(dx, dy) {
  const len = Math.hypot(dx, dy);
  if (dy < 4 || len < 8) return null;
  const angle = Math.max(-0.22, Math.min(0.22, Math.atan2(-dx, dy) * 0.5));
  return { angle, speed: speedOf(len), len };
}
function drawAim(c) {
  const a = M.aim, s = M.cur, sx = scrX(s.x), sy = scrY(s.y);
  if (!a) {
    // pulserande ring runt stenen tills man börjar dra
    const r = 9 + Math.sin(G.t * 5) * 1.5;
    for (let i = 0; i < 24; i++) { const an = i / 24 * 6.283 + G.t; if (i % 2) rect(c, sx + Math.cos(an) * r, sy + Math.sin(an) * r, 1, 1, PAL.red1); }
    return;
  }
  // gummisnodden från stenen till fingret
  const fx = sx - (a.dx || 0), fy = sy + (a.dy0 || 0);
  void fx; void fy;
  const pts = predictPath(s, M.ice, a.angle, a.speed, M.spin, longAim() ? 190 : 105);
  pts.forEach(([x, y], i) => { if (i % 2 === 0) { rect(c, scrX(x) - 1, scrY(y) - 1, 3, 3, PAL.ink0); rect(c, scrX(x), scrY(y), 1, 1, i > pts.length - 3 ? PAL.gold1 : PAL.snow); } });
  // kraftmätaren bredvid stenen
  const f = (a.speed - 92) / (196 - 92), mh = 50, mx = sx + 18, my = sy - mh + 6;
  rect(c, mx - 1, my - 1, 6, mh + 2, PAL.ink0); rect(c, mx, my, 4, mh, PAL.ice2);
  const col = f < 0.42 ? PAL.grn1 : f < 0.6 ? PAL.gold2 : PAL.red1;
  rect(c, mx, my + mh - Math.round(mh * f), 4, Math.round(mh * f), col);
  // markering för draw-tyngd (ungefär till boet) och knacka ut
  rect(c, mx - 2, my + mh - Math.round(mh * 0.37), 8, 1, PAL.ink0); rect(c, mx - 2, my + mh - Math.round(mh * 0.45), 8, 1, PAL.ink0);
  text(c, f > 0.58 ? L(['HIT', 'KNACK']) : L(['DRAW', 'LÄGG']), mx + 8, my + mh - 10, { color: PAL.ink1 });
}
function drawBar(c) {
  const r = barRect();
  panel(c, r.x, r.y, r.w, r.h, 'wood');
  if (M.phase === 'aim') {
    // skruvbågen: tryck eller dra längs bågen
    const cx = r.x + r.w / 2, bw = r.w - 60, by = r.y + r.h - 9;
    text(c, L(['CURL', 'SKRUV']), r.x + 8, r.y + 6, { color: PAL.snow, outline: PAL.wood4 });
    for (let i = 0; i <= 40; i++) { const u = i / 40 * 2 - 1, x = cx + u * bw / 2, y = by - (1 - u * u) * 10; rect(c, x, y, 2, 2, PAL.wood4); rect(c, x, y - 1, 2, 1, PAL.wood0); }
    const u = M.spin, kx = cx + u * bw / 2, ky = by - (1 - u * u) * 10;
    disc(c, kx, ky, 6, PAL.ink0); disc(c, kx, ky, 5, PAL.red1); disc(c, kx - 1, ky - 1, 2, PAL.red0);
    text(c, L(['L', 'V']), cx - bw / 2 - 12, by - 6, { color: PAL.snow }); text(c, L(['R', 'H']), cx + bw / 2 + 6, by - 6, { color: PAL.snow });
    text(c, u < -0.15 ? L(['left', 'vänster']) : u > 0.15 ? L(['right', 'höger']) : L(['straight', 'rak']), r.x + r.w - 8, r.y + 6, { align: 'r', color: PAL.gold1 });
  } else if (M.phase === 'roll' && M.cur?.team === 'me') {
    icon(c, 'broom', r.x + 6, r.y + 10);
    text(c, L(['RUB TO SWEEP', 'GNUGGA FÖR ATT SVEPA']), r.x + 26, r.y + 6, { color: PAL.snow, outline: PAL.wood4 });
    const w = r.w - 34, f = M.sweepShow;
    rect(c, r.x + 26, r.y + 19, w, 9, PAL.ink0); rect(c, r.x + 27, r.y + 20, w - 2, 7, PAL.wood3);
    rect(c, r.x + 27, r.y + 20, Math.round((w - 2) * f), 7, PAL.grn1); rect(c, r.x + 27, r.y + 20, Math.round((w - 2) * f), 1, PAL.grn0);
    for (let i = 0; i < 5; i++) text(c, '>', r.x + 32 + i * 12 + ((G.t * 30 * f) % 12), r.y + 19, { color: f > i / 5 ? PAL.snow : PAL.wood2 });
  } else if (M.phase === 'ai' || (M.phase === 'roll' && M.cur?.team === 'opp')) {
    text(c, L(['{0} throws …', '{0} kastar …'], TEAMS[M.opp].name), r.x + r.w / 2, r.y + 14, { align: 'c', color: PAL.snow, outline: PAL.wood4 });
  } else if (M.kind === 'daily') {
    text(c, L(['Get behind the guard!', 'Kom in bakom vakten!']), r.x + r.w / 2, r.y + 14, { align: 'c', color: PAL.snow, outline: PAL.wood4 });
  } else {
    text(c, L(M.pond.name), r.x + r.w / 2, r.y + 14, { align: 'c', color: PAL.snow, outline: PAL.wood4 });
  }
}

function drawEndScore(c) {
  // ringa in stenarna som räknas
  const sc = M.lastScore;
  const inside = M.stones.filter(inHouse).sort((a, b) => dist(a) - dist(b));
  inside.slice(0, sc.n).forEach((s, i) => {
    const r = 9 + Math.sin(G.t * 6) * 1;
    for (let k = 0; k < 20; k++) { const an = k / 20 * 6.283; rect(c, scrX(s.x) + Math.cos(an) * r, scrY(s.y) + Math.sin(an) * r, 1, 1, PAL.gold2); }
    text(c, String(i + 1), scrX(s.x) + 8, scrY(s.y) - 12, { color: PAL.ink0, outline: PAL.gold1 });
  });
  const w = 180, h = 44, x = Math.round(V.W / 2 - w / 2), y = Math.round(iceTop + iceH / 2 - h / 2 + 30);
  panel(c, x, y, w, h, 'wood');
  const msg = !sc.team ? L(['Blank end', 'Tom omgång']) : sc.team === 'me' ? L(['Reedbank score {0}!', 'Reedbank tar {0}!'], sc.n) : L(['{0} score {1}', '{0} tar {1}'], TEAMS[M.opp].name, sc.n);
  text(c, msg, V.W / 2, y + 9, { align: 'c', color: sc.team === 'me' ? PAL.gold1 : PAL.snow, outline: PAL.wood4 });
  text(c, `${M.score.me} – ${M.score.opp}`, V.W / 2, y + 23, { align: 'c', color: PAL.snow, scale: 1 });
  if (sc.team === 'me') for (let i = 0; i < 3; i++) spr(c, 'frog', x + 20 + i * 60, y - 14 - Math.abs(Math.sin(G.t * 8 + i)) * 4, { f: 4, swap: frogSwap('reedbank') });
}
function drawOverBanner(c) {
  const o = M.over; if (!o) return;
  const w = 190, h = 40, x = Math.round(V.W / 2 - w / 2), y = Math.round(iceTop + iceH / 2 - 20);
  panel(c, x, y, w, h, 'wood');
  const msg = o.daily ? (o.stars ? L(['Nice ice!', 'Fin is!']) : L(['Not this time', 'Inte den här gången'])) : o.win ? L(['REEDBANK WIN!', 'REEDBANK VINNER!']) : L(['{0} win', '{0} vinner'], TEAMS[M.opp].name);
  text(c, msg, V.W / 2, y + 15, { align: 'c', color: o.win || o.stars ? PAL.gold1 : PAL.snow, outline: PAL.wood4, scale: 1 });
}

// första matchen: tre korta tips
function drawTutorial(c) {
  let msg = null;
  if (M.phase === 'aim' && !M.aim && M.firstThrow) msg = L(['Drag down from anywhere to aim.\nLonger pull = harder throw.', 'Dra nedåt var som helst för att sikta.\nLängre drag = hårdare kast.']);
  else if (M.phase === 'aim' && !M.aim && M.thrown.me === 1) msg = L(['Tap the curl bow to bend the stone left or right.', 'Tryck på skruvbågen för att böja stenen åt vänster eller höger.']);
  else if (M.phase === 'roll' && M.cur?.team === 'me' && M.thrown.me <= 2 && M.sweepShow < 0.2) msg = L(['Rub the screen fast to sweep!\nThe stone goes further and straighter.', 'Gnugga skärmen snabbt för att svepa!\nStenen går längre och rakare.']);
  if (!msg) return;
  const lines = msg.split('\n'), w = Math.max(...lines.map((l) => textW(l))) + 14, h = lines.length * 11 + 8;
  const x = Math.round(V.W / 2 - w / 2), y = Math.round(iceTop + iceH * 0.42);
  panel(c, x, y, w, h, 'paper', false);
  lines.forEach((l, i) => text(c, l, V.W / 2, y + 5 + i * 11, { align: 'c', color: PAL.ink1 }));
  // tipsen går att hoppa över (och visas igen via Inställningar → Så spelar du)
  const sk = L(['Skip tips', 'Hoppa över tipsen']), sw = textW(sk) + 12, sx = Math.round(V.W / 2 - sw / 2), sy = y - 15;
  panel(c, sx, sy, sw, 12, 'dark', false);
  text(c, sk, V.W / 2, sy + 3, { align: 'c', color: PAL.snow });
  hit(sx - 4, sy - 4, sw + 8, 18, () => { M.tutorial = false; S.seen.tut1 = 1; persist(); play('klick'); });
  if (M.phase === 'aim') { const hy = y + h + 8 + ((G.t * 30) % 30); spr(c, 'i_play', V.W / 2 - 8, hy, { alpha: 0.85 }); }
}

// ---------- uppdatering ----------
function update(dt) {
  if (G.modal) return;   // pausad
  const P = pointer;
  // svepningen: hur fort fingret rör sig (gnugga fram och tillbaka var som helst)
  if (P.down && P0.down) {
    const mv = Math.abs(P.x - P0.lx) + Math.abs(P.y - P0.ly);
    if (M.phase === 'roll' && M.cur?.team === 'me') M.sweepRaw = (M.sweepRaw || 0) * 0.6 + (mv / Math.max(dt, 1 / 120)) * 0.4;
  } else M.sweepRaw = (M.sweepRaw || 0) * 0.85;
  const power = sweeperOf().power;
  const target = Math.min(1, (M.sweepRaw || 0) / (380 / power));
  M.sweepShow += (target - M.sweepShow) * Math.min(1, dt * 10);
  M.sweep = M.phase === 'roll' && M.cur?.team === 'me' ? M.sweepShow : 0;

  if (M.phase === 'intro') { if (G.t - M.t0 > (M.kind === 'daily' ? 0.4 : 1.2)) { if (M.kind === 'daily') nextThrow(); else newEnd(true); } }
  else if (M.phase === 'aim') aimInput();
  else if (M.phase === 'ai') {
    if (M.ai && !M.aiRes) { const t0 = performance.now(); while (performance.now() - t0 < 7) { const r = M.ai.next(); if (r.done) { M.aiRes = r.value; break; } } }
    if (M.aiRes && G.t - M.aiT > 1.0) { const r = M.aiRes; M.ai = null; throwStone(r.angle, Math.max(80, r.speed), r.spin); }
  } else if (M.phase === 'roll') {
    M.acc += Math.min(dt, 1);
    const ev = [];
    while (M.acc >= DTS) { step(M.stones, M.ice, M.sweep, ev); M.acc -= DTS; }
    for (const e of ev) {
      if (e.t === 'hit') play(e.f > 60 ? 'stot' : 'stot_mjuk', Math.min(1, 0.4 + e.f / 120));
      else if (e.t === 'out') { play('ut', 0.8); if (e.s.team === 'opp') M.outs = (M.outs || 0) + 1; }
      else if (e.t === 'crack') play('spricka', 0.7);
    }
    if (M.sweep > 0.15) { if (!M.sweepSnd || G.t - M.sweepSnd > 0.42) { M.sweepSnd = G.t; play('svep', 0.35 + M.sweep * 0.5, 0.9 + M.sweep * 0.3); } if (!S.seen.svep) { S.seen.svep = 1; persist(); G.st8('forsta_svep'); } }
    if (!anyMoving(M.stones)) afterRoll();
  } else if (M.phase === 'pause') {
    if (G.t - M.pauseT > 0.9) nextThrow();
  } else if (M.phase === 'endScore') {
    if (G.t - M.endT > 2.6) { endScoreDone(); }
  }
  P0.down = P.down; P0.lx = P.x; P0.ly = P.y;
}

function aimInput() {
  const P = pointer, r = barRect();
  block();   // isen tar alla tryck själv
  // pausknappen måste gå att trycka
  hit(r.x - 6, V.top, 34, HUD, null, { quiet: true });
  if (P.down && !P0.down) {
    if (P.y >= r.y - 4) P0.mode = 'spin';
    else if (P.y > V.top + HUD) P0.mode = 'aim';
    else P0.mode = null;
    P0.sx = P.x; P0.sy = P.y;
  }
  if (P.down && P0.mode === 'spin') {
    const bw = r.w - 60, u = (P.x - (r.x + r.w / 2)) / (bw / 2);
    const nu = Math.max(-1, Math.min(1, Math.round(u * 10) / 10));
    if (nu !== M.spin) { M.spin = nu; play('klick', 0.4, 1.4); }
  }
  if (P.down && P0.mode === 'aim') {
    const a = aimFromDrag(P.x - P0.sx, P.y - P0.sy);
    if (a && !M.aim) play('klick', 0.5);
    M.aim = a;
  }
  if (!P.down && P0.down && P0.mode === 'aim') {
    const a = M.aim; M.aim = null; P0.mode = null;
    if (a && a.len >= 12) {
      if (M.firstThrow) { M.firstThrow = false; G.st8('forsta_kast'); }
      throwStone(a.angle, a.speed, M.spin * 1);
      if (M.thrown.me >= 3 && M.tutorial) { M.tutorial = false; S.seen.tut1 = 1; persist(); }
    }
  }
  if (!P.down) P0.mode = null;
}
export const _match = () => M;
