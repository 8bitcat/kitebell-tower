// Glidfysiken: friktion, skruv (curl), svepning, elastiska stötar och isfällorna. Ren logik utan ritning,
// så att samma kod kör matchen, AI:ns provkast och testerna (node).
//
// Koordinater i logiska pixlar: x = 0 är mittlinjen (positivt åt höger), y växer nedåt. Boet ligger överst
// (tee vid y = 50) och kastet görs nerifrån (y = 312) uppåt, alltså med negativ vy.
export const SHEET = { half: 48, L: 330, tee: 50, R: 30, back: 20, hog: 112, hack: 312, r: 5 };
const MU = 32;          // grundfriktion (px/s²): ett draw till tee kräver ~130 px/s
const CURL = 15;       // skruvens styrka
const DT = 1 / 120;

// Isen för en damm: friktion, snöfläckar, sprickor, vind och lutning. Samma frö ger samma is (dagens utmaning).
export function makeIce(trap = null, seed = 1, endNo = 0) {
  const R = (n) => { let x = Math.imul((seed + n * 7919) ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; return (x >>> 0) / 4294967296; };
  const ice = { mu: MU, snow: [], cracks: [], wind: 0, tilt: null, glass: false, trap: trap || {} };
  if (!trap) return ice;
  if (trap.glass) { ice.mu = MU * 0.78; ice.glass = true; }
  for (let i = 0; i < (trap.snow | 0); i++) ice.snow.push({ x: Math.round((R(i * 3 + 1) - 0.5) * 70), y: Math.round(130 + R(i * 3 + 2) * 150), rx: 9 + Math.round(R(i * 3 + 3) * 8), ry: 7 + Math.round(R(i * 3 + 4) * 6) });
  for (let i = 0; i < (trap.crack | 0); i++) {
    const y = Math.round(125 + (i + R(i * 5 + 9)) * (160 / Math.max(1, trap.crack))), x0 = Math.round((R(i * 5 + 10) - 0.5) * 50), w = 26 + Math.round(R(i * 5 + 11) * 26);
    ice.cracks.push({ x1: x0 - w / 2, x2: x0 + w / 2, y, push: (R(i * 5 + 12) < 0.5 ? -1 : 1) * (9 + R(i * 5 + 13) * 6), seed: seed + i });
  }
  // vinden byter riktning och styrka mellan omgångarna, men syns alltid på flaggorna
  if (trap.wind) { const w = R(100 + endNo); ice.wind = (w < 0.5 ? -1 : 1) * (1.6 + R(200 + endNo) * 1.6) * trap.wind; }
  if (trap.tilt) { const s = R(300) < 0.5 ? -1 : 1; ice.tilt = { y0: 150, y1: 250, ax: s * 4.2 * trap.tilt }; }
  return ice;
}

export function newStone(team, type, x = 0, y = SHEET.hack) {
  return { x, y, vx: 0, vy: 0, spin: 0, team, type: type.id, mass: type.mass, fric: type.fric, curl: type.curl, sweepK: type.sweep, rot: 0, moving: false, alive: true, hit: false, thrown: false, cracks: 0 };
}
const inSnow = (ice, x, y) => ice.snow.some((p) => ((x - p.x) / p.rx) ** 2 + ((y - p.y) / p.ry) ** 2 < 1);

// ett tidssteg för alla stenar. sweep: 0..1 för den kastade stenen (spelarens svepning). ev: händelser ut (ljud)
export function step(stones, ice, sweep = 0, ev = null) {
  const R = SHEET.r;
  for (const s of stones) {
    if (!s.alive || !s.moving) continue;
    let v = Math.hypot(s.vx, s.vy);
    if (v < 0.6) { s.vx = s.vy = 0; s.moving = false; continue; }
    const sw = s.thrown ? sweep * s.sweepK : 0;
    const snow = ice.snow.length && inSnow(ice, s.x, s.y);
    const a = ice.mu * s.fric * (snow ? 2.1 : 1) * (1 - 0.15 * Math.min(1, sw));
    const ux = s.vx / v, uy = s.vy / v;
    // skruven: böjer banan, mer ju långsammare stenen går; svepning rätar ut
    const lat = s.thrown ? CURL * s.spin * s.curl * (1 - 0.45 * Math.min(1, sw)) / (1 + v / 40) : 0;
    let ax = -uy * lat, ay = ux * lat;   // normalen (−uy, ux): +spin böjer åt höger när stenen går uppåt
    if (ice.wind) ax += ice.wind;
    if (ice.tilt && s.y > ice.tilt.y0 && s.y < ice.tilt.y1) ax += ice.tilt.ax;
    s.vx += ax * DT; s.vy += ay * DT;
    v = Math.hypot(s.vx, s.vy);
    const nv = Math.max(0, v - a * DT);
    if (v > 0) { s.vx *= nv / v; s.vy *= nv / v; }
    const ox = s.x, oy = s.y;
    s.x += s.vx * DT; s.y += s.vy * DT;
    s.rot += s.spin * 2.2 * DT * Math.min(1, v / 30);
    // sprickorna: en knuff i sidled när stenen korsar
    for (let i = 0; i < ice.cracks.length; i++) {
      const k = ice.cracks[i];
      if ((s.cracks >> i) & 1) continue;
      if ((oy - k.y) * (s.y - k.y) <= 0 && s.x > k.x1 - R && s.x < k.x2 + R) { s.vx += k.push * Math.min(1, v / 60 + 0.3); s.cracks |= 1 << i; ev?.push({ t: 'crack', s }); }
    }
    if (Math.abs(s.x) + R > SHEET.half || s.y + R < SHEET.back || s.y - R > SHEET.L) { s.alive = false; s.moving = false; ev?.push({ t: 'out', s }); }
  }
  // stötar
  for (let i = 0; i < stones.length; i++) {
    const a = stones[i]; if (!a.alive) continue;
    for (let j = i + 1; j < stones.length; j++) {
      const b = stones[j]; if (!b.alive) continue;
      const dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy, min = 2 * R;
      if (d2 >= min * min || d2 === 0) continue;
      const d = Math.sqrt(d2), nx = dx / d, ny = dy / d;
      const rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
      // isär så att de inte fastnar i varandra
      const over = (min - d) / 2 + 0.01; a.x -= nx * over; a.y -= ny * over; b.x += nx * over; b.y += ny * over;
      if (rel <= 0) continue;
      const J = (1 + 0.9) * rel / (1 / a.mass + 1 / b.mass);
      a.vx -= (J / a.mass) * nx; a.vy -= (J / a.mass) * ny;
      b.vx += (J / b.mass) * nx; b.vy += (J / b.mass) * ny;
      a.moving = b.moving = true; a.hit = b.hit = true;
      // skruven följer inte med efter en träff
      if (a.thrown) a.spin *= 0.3; if (b.thrown) b.spin *= 0.3;
      ev?.push({ t: 'hit', a, b, f: rel });
    }
  }
}
export const anyMoving = (stones) => stones.some((s) => s.alive && s.moving);

// kastet: vinkel (radianer, 0 = rakt upp, positivt åt höger), fart (px/s) och skruv (−1..1)
export function launch(s, angle, speed, spin) {
  s.vx = Math.sin(angle) * speed; s.vy = -Math.cos(angle) * speed; s.spin = spin; s.moving = true; s.thrown = true; s.hit = false;
}
// efter att allt stannat: hog-regeln (stenen måste helt passera bortre hoglinjen om den inte träffat något)
export function settle(stones) {
  for (const s of stones) {
    if (s.alive && s.thrown && !s.hit && s.y + SHEET.r > SHEET.hog) { s.alive = false; s.hogged = true; }
    s.thrown = false;
  }
}

// avstånd till mitten; i boet om någon del av stenen är innanför yttersta ringen
export const dist = (s) => Math.hypot(s.x, s.y - SHEET.tee);
export const inHouse = (s) => s.alive && dist(s) <= SHEET.R + SHEET.r;
// poängen för omgången: { team, n } (n = 0 → blank omgång)
export function scoreEnd(stones) {
  const inside = stones.filter(inHouse).sort((a, b) => dist(a) - dist(b));
  if (!inside.length) return { team: null, n: 0 };
  const lead = inside[0].team;
  let n = 0;
  for (const s of inside) { if (s.team !== lead) break; n++; }
  return { team: lead, n };
}

// simulera ett kast till slutet (AI och förhandsvisning). Kopierar stenarna, rör inte originalen.
export function simulate(stones, ice, shooter, angle, speed, spin, maxT = 14) {
  const cp = stones.map((s) => ({ ...s }));
  const me = { ...shooter }; cp.push(me);
  launch(me, angle, speed, spin);
  let t = 0;
  while (anyMoving(cp) && t < maxT) { step(cp, ice, 0, null); t += DT; }
  settle(cp);
  return cp;
}
// förhandsvisningen av siktlinjen: banan för en ensam sten, högst len px lång
export function predictPath(shooter, ice, angle, speed, spin, len) {
  const me = { ...shooter, cracks: 0 };
  launch(me, angle, speed, spin);
  const pts = [[me.x, me.y]];
  let run = 0, lx = me.x, ly = me.y, guard = 0;
  while (me.moving && me.alive && run < len && guard++ < 4000) {
    step([me], ice, 0, null);
    run += Math.hypot(me.x - lx, me.y - ly); lx = me.x; ly = me.y;
    if (guard % 6 === 0) pts.push([me.x, me.y]);
  }
  pts.push([me.x, me.y]);
  return pts;
}
export const DTS = DT;
// kraften: dragets längd (logiska px) → fart
export const POW = { min: 92, max: 196, drag0: 10, drag1: 120 };
export const speedOf = (drag) => POW.min + (POW.max - POW.min) * Math.max(0, Math.min(1, (drag - POW.drag0) / (POW.drag1 - POW.drag0)));
