// Dagens isutmaning: samma läge för alla spelare samma dag (fröet är datumet). En vaktsten framför boet,
// ibland motståndarstenar i boet och en isfälla. Tre stenar: närmast mitten räknas.
import { hash } from './gfx.js';
import { SHEET } from './fysik.js';

const TRAPS = [null, { snow: 2 }, { crack: 2 }, { wind: 1 }, { tilt: 1 }, { glass: 1 }, { snow: 1, crack: 1 }];
const R = (seed, n) => { let x = Math.imul((seed + n * 7919) ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; return (x >>> 0) / 4294967296; };
// dag nummer n (1 = 1 dec 2026)
export const dayNo = (date) => Math.max(1, Math.round((new Date(date + 'T12:00:00') - new Date('2026-12-01T12:00:00')) / 864e5) + 1);
export function dailyChallenge(date) {
  const seed = hash('pebblepond-' + date) & 0x7fffffff;
  const stones = [];
  // vakten: framför boet, nära mittlinjen
  const gx = Math.round((R(seed, 1) - 0.5) * 22), gy = SHEET.tee + SHEET.R + 18 + Math.round(R(seed, 2) * 16);
  stones.push({ x: gx, y: gy });
  // ibland en vakt till och 0–2 stenar i boet
  if (R(seed, 3) < 0.35) stones.push({ x: gx + (R(seed, 4) < 0.5 ? -13 : 13), y: gy + 10 + Math.round(R(seed, 5) * 12) });
  const inside = Math.floor(R(seed, 6) * 3);
  for (let i = 0; i < inside; i++) { const a = R(seed, 10 + i) * Math.PI * 2, r = 12 + R(seed, 20 + i) * 16; stones.push({ x: Math.round(Math.cos(a) * r), y: Math.round(SHEET.tee + Math.sin(a) * r * 0.8) }); }
  return { date, n: dayNo(date), seed, stones, trap: TRAPS[Math.floor(R(seed, 30) * TRAPS.length)] };
}
