// Motståndaren: provkastar i samma fysik som spelaren (ingen fusk-is, ingen extra kraft), väljer det kast som
// ger bäst läge och kastar det sedan med en miss som beror på lagets skicklighet. Svårigheten ökar i jämn takt
// mellan dammarna (data.js PONDS[i].skill 0 → 0,92), och den gäller bara precisionen, aldrig vad AI:n vet.
import { simulate, SHEET, dist, inHouse, scoreEnd } from './fysik.js';

// läget efter ett kast, sett från lag `me` (högre = bättre)
export function evaluate(stones, me, left) {
  const sc = scoreEnd(stones);
  let v = sc.team === me ? sc.n * 10 : sc.team ? -sc.n * 10 : 0;
  for (const s of stones) {
    if (!s.alive) continue;
    const mine = s.team === me;
    if (inHouse(s)) v += (mine ? 1 : -1) * (2.2 - dist(s) / 18);
    // vakter framför boet är värda något så länge det finns stenar kvar att kasta
    else if (left > 1 && s.y > SHEET.tee + SHEET.R && s.y < SHEET.hog + 20 && Math.abs(s.x) < 22) v += mine ? 0.7 : -0.5;
  }
  return v;
}

// Söker igenom kast i omgångar (generator, så att telefonen inte hackar): yield efter varje bit.
// → till slut { angle, speed, spin, value }
export function* plan(stones, ice, shooter, me, left, skill, rand) {
  const cands = [];
  const speeds = [];
  for (let v = 112; v <= 142; v += 2) speeds.push(v);
  for (const v of [152, 166, 182, 196]) speeds.push(v);
  const spins = [-1, 1];
  let n = 0;
  for (const spin of spins) for (const speed of speeds) {
    for (let a = -0.2; a <= 0.2001; a += 0.012) {
      const res = simulate(stones, ice, shooter, a, speed, spin);
      cands.push({ angle: a, speed, spin, value: evaluate(res, me, left) });
      if (++n % 40 === 0) yield null;
    }
  }
  cands.sort((x, y) => y.value - x.value);
  // svagare lag väljer ibland ett av de näst bästa kasten
  const k = Math.max(1, Math.round(1 + (1 - skill) * 7));
  const pick = cands[Math.min(cands.length - 1, Math.floor(rand() * rand() * k))];
  // och missar lite i kraft och riktning
  const g = () => { let s = 0; for (let i = 0; i < 4; i++) s += rand(); return (s - 2) / 0.58; };   // ~normalfördelad
  // första dammen (skill 0) är övningsdammen: extra slarvig
  const extra = skill < 0.05 ? 1.7 : 1;
  const sv = (7.5 * (1 - skill) + 1.1) * extra, sa = (0.026 * (1 - skill) + 0.0035) * extra;
  return { angle: pick.angle + g() * sa, speed: pick.speed + g() * sv, spin: pick.spin, value: pick.value };
}
