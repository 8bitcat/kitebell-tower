// Dagens torn: en specialbana med samma layout för alla samma dag (fröet är datumet). Ett liv, inga
// kontrollpunkter – höjden räknas. Stjärnorna: 150, 400 och 800 m.
import { makeTower } from './world.js';
import { VINDAR } from './balans.js';

export const dayNo = (date) => Math.max(1, Math.round((new Date(date + 'T12:00:00') - new Date('2026-12-01T12:00:00')) / 864e5) + 1);
export const STARS = [150, 400, 800];
export const starsFor = (m) => STARS.filter((s) => m >= s).length;
// dagens vind: en regel som gäller just i dag, samma för alla. Fjorton olika i rad, sedan börjar de om
export const vindFor = (date) => VINDAR[dayNo(date) % VINDAR.length];
const cache = new Map();
export function dailyTower(date) {
  if (!cache.has(date)) cache.set(date, makeTower('dagens-' + date, { daily: true, vind: vindFor(date) }));
  return { date, n: dayNo(date), T: cache.get(date), vind: vindFor(date) };
}

// Veckans torn (s8, rapporten 18 dec): samma torn för alla hela ISO-veckan (fröet är veckan), ett liv, höjden räknas.
// Bästa höjden går till Game Centers topplista kb_veckan, som börjar om varje måndag.
export function weekKey(date) {
  const d = new Date(date + 'T12:00:00'), dag = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - dag + 3);   // torsdagen i veckan avgör året
  const y = d.getFullYear(), j4 = new Date(y, 0, 4, 12);
  const w = 1 + Math.round((d - j4) / 864e5 / 7 - 3 / 7 + ((j4.getDay() + 6) % 7) / 7);
  return `${y}-V${String(w).padStart(2, '0')}`;
}
const wcache = new Map();
export function weeklyTower(date) {
  const k = weekKey(date);
  if (!wcache.has(k)) wcache.set(k, makeTower('veckan-' + k, { daily: true }));
  return { date, week: k, n: +k.slice(-2), T: wcache.get(k) };
}
