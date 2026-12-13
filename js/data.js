// Speldata: Damm-ligans åtta dammar och lag, stenarna, sopargrodorna och «Fler spel».
// All text är par [engelska, svenska].

// lagfärger: h/H = mössan, s/S = halsduken, g/G/l = huden (byts i grodsprite)
export const TEAMS = {
  reedbank: { name: 'Reedbank', h: '#d94f3d', H: '#a8352b', s: '#eef4fa', S: '#b3cde4', handle: '#d94f3d' },
  mudhollow: { name: 'Mudhollow', h: '#8a5a32', H: '#5e3b22', s: '#e0ab70', S: '#bb8048', handle: '#8a5a32', g: '#8fae5a', G: '#5f7d3a', l: '#c4d99a' },
  lilyfen: { name: 'Lilyfen', h: '#ef8fae', H: '#c23a62', s: '#eef4fa', S: '#d6a7c0', handle: '#c23a62', g: '#6fc48a', G: '#3f8f5a', l: '#b6ecc4' },
  cattail: { name: 'Cattail Creek', h: '#e2c27a', H: '#b8924a', s: '#7d6130', S: '#5e4a22', handle: '#b8924a', g: '#9cc45a', G: '#6a8f3a', l: '#d2ec9c' },
  mistmere: { name: 'Mistmere', h: '#a3acba', H: '#69738a', s: '#5b63b8', S: '#3a3f83', handle: '#69738a', g: '#7cb8a8', G: '#4a8676', l: '#bfe5da' },
  tiltwater: { name: 'Tiltwater', h: '#5b63b8', H: '#3a3f83', s: '#ffd66e', S: '#f2a93a', handle: '#3a3f83', g: '#9bc96a', G: '#5e8f3a', l: '#d4f0a6' },
  glassbrook: { name: 'Glassbrook', h: '#8fd6e6', H: '#4f9fb5', s: '#eef4fa', S: '#9fc9d8', handle: '#4f9fb5', g: '#7fc9a0', G: '#4a9070', l: '#c3f0d6' },
  frostholm: { name: 'Frostholm', h: '#eef4fa', H: '#b3cde4', s: '#2e5c2b', S: '#1d3d1b', handle: '#2e7a6b', g: '#6aa86a', G: '#3e7040', l: '#b2dcae' },
  moonice: { name: 'Moonice', h: '#3a3f83', H: '#262a5c', s: '#ffd66e', S: '#b8721f', handle: '#262a5c', g: '#8a9ed0', G: '#5a6aa0', l: '#c8d4f2' },
};

// Isfällor (fysik.js): snow = snöfläckar (trögt), crack = sprickor (knuff i sidled), wind = vind (kraft i sidled),
// tilt = lutning (kraft i sidled i ett band), glass = blankis (mindre friktion).
// skill: AI:ns precision (0 = nybörjare, 1 = mästare). Motståndet ökar i jämn takt.
export const PONDS = [
  { id: 'mudhollow', team: 'mudhollow', name: ['Mudhollow Puddle', 'Gyttjepölen'], trap: null, skill: 0.0,
    about: ['Smooth, kind ice. A good place to learn the weight of a stone.', 'Slät och snäll is. Ett bra ställe att lära sig stenens tyngd.'],
    coach: ['Mudhollow throw hard and hope for the best.', 'Mudhollow kastar hårt och hoppas på det bästa.'] },
  { id: 'lilyfen', team: 'lilyfen', name: ['Lilyfen Pond', 'Näckrosdammen'], trap: { snow: 3 }, skill: 0.16,
    about: ['Snow patches slow a stone down. Sweep across them!', 'Snöfläckar bromsar stenen. Svep över dem!'],
    coach: ['Lilyfen love to hide behind a snowy guard.', 'Lilyfen gillar att gömma sig bakom en snöig vakt.'] },
  { id: 'cattail', team: 'cattail', name: ['Cattail Creek', 'Kaveldunsbäcken'], trap: { crack: 3 }, skill: 0.3,
    about: ['Cracks in the ice nudge a stone sideways when it crosses them.', 'Sprickor i isen knuffar stenen i sidled när den passerar.'],
    coach: ['Cattail Creek know every crack by heart.', 'Kaveldunsbäcken kan varenda spricka utantill.'] },
  { id: 'mistmere', team: 'mistmere', name: ['Mistmere', 'Dimdammen'], trap: { wind: 1 }, skill: 0.44,
    about: ['The wind pushes every stone. Watch the flags.', 'Vinden knuffar varje sten. Titta på flaggorna.'],
    coach: ['Mistmere throw with the wind, never against it.', 'Dimdammen kastar med vinden, aldrig mot den.'] },
  { id: 'tiltwater', team: 'tiltwater', name: ['Tiltwater', 'Lutvattnet'], trap: { tilt: 1 }, skill: 0.56,
    about: ['The ice leans. Stones drift downhill in the shaded band.', 'Isen lutar. Stenarna glider nedför i det skuggade bandet.'],
    coach: ['Tiltwater are patient. They wait for your mistake.', 'Lutvattnet är tålmodiga. De väntar på ditt misstag.'] },
  { id: 'glassbrook', team: 'glassbrook', name: ['Glassbrook', 'Glasbäcken'], trap: { glass: 1, crack: 2 }, skill: 0.68,
    about: ['Glassy ice: stones glide much further. Throw softer.', 'Blankis: stenarna glider mycket längre. Kasta mjukare.'],
    coach: ['Glassbrook barely touch the stone. It just glides.', 'Glasbäcken nuddar knappt stenen. Den bara glider.'] },
  { id: 'frostholm', team: 'frostholm', name: ['Frostholm', 'Frostholmen'], trap: { snow: 2, wind: 1 }, skill: 0.8,
    about: ['Snow and wind together. Read the ice before you throw.', 'Snö och vind på en gång. Läs isen innan du kastar.'],
    coach: ['Frostholm have won the cup four winters in a row.', 'Frostholmen har vunnit pokalen fyra vintrar i rad.'] },
  { id: 'moonice', team: 'moonice', name: ['The Moonice', 'Månisen'], trap: { tilt: 1, crack: 2, wind: 1 }, skill: 0.92,
    about: ['The final. Tilt, cracks and wind under the moon.', 'Finalen. Lutning, sprickor och vind under månen.'],
    coach: ['Moonice have never lost on their own ice. Until tonight?', 'Månisen har aldrig förlorat på egen is. Förrän i kväll?'] },
];

// Stenarna: mass (tyngd i stötar), fric (friktion ×), curl (skruv ×), sweep (svepningens verkan ×)
// from: 'start' | 'pond:<n>' (vinst mot damm n) | 'chest' | 'klubbstart' | 'pass' (Vinterpokalen) – och klubbhuset ger alla utom 'pass'
export const STONES = [
  { id: 'river', name: ['River Pebble', 'Flodsten'], col: ['#a3acba', '#69738a', '#d6dde6'], mass: 1, fric: 1, curl: 1, sweep: 1, from: 'start',
    about: ['Smooth and honest. Does what you ask.', 'Slät och ärlig. Gör det du ber om.'] },
  { id: 'slate', name: ['Light Slate', 'Lätt skiffer'], col: ['#6c7c8c', '#46525f', '#93a3b0'], mass: 0.85, fric: 0.94, curl: 1, sweep: 1.05, from: 'pond:0',
    about: ['Light: glides far, but gets pushed around.', 'Lätt: glider långt, men knuffas lätt undan.'] },
  { id: 'granite', name: ['Heavy Granite', 'Tung granit'], col: ['#c2a0a0', '#8a6464', '#e3cccc'], mass: 1.3, fric: 1.05, curl: 0.95, sweep: 0.95, from: 'pond:1',
    about: ['Heavy: knocks others out and stays put.', 'Tung: knuffar ut andra och står kvar.'] },
  { id: 'basalt', name: ['Straight Basalt', 'Rak basalt'], col: ['#4a4f5c', '#2b2f39', '#6e7482'], mass: 1.1, fric: 1, curl: 0.6, sweep: 1, from: 'pond:2',
    about: ['Hardly curls at all. Great for takeouts.', 'Skruvar knappt alls. Perfekt för att knacka ut.'] },
  { id: 'quartz', name: ['Curling Quartz', 'Skruvkvarts'], col: ['#f0dce6', '#c8a2b6', '#ffffff'], mass: 1, fric: 1, curl: 1.45, sweep: 1, from: 'klubbstart', alt: 'pond:4',
    about: ['Curls much more. Bend around any guard.', 'Skruvar mycket mer. Böj runt vilken vakt som helst.'] },
  { id: 'agate', name: ['Frost Agate', 'Frostagat'], col: ['#9fcbe6', '#5f8fb5', '#e0f2ff'], mass: 1, fric: 1, curl: 1.05, sweep: 1.35, from: 'chest',
    about: ['Listens to the brooms: sweeping counts more.', 'Lyssnar på borstarna: svepningen räknas mer.'] },
  { id: 'amber', name: ['Amber Ember', 'Bärnsten'], col: ['#f2a93a', '#b8721f', '#ffd66e'], mass: 1.05, fric: 0.97, curl: 1.15, sweep: 1.1, from: 'pond:5',
    about: ['A little of everything, warm as a lantern.', 'Lite av allt, varm som en lykta.'] },
  { id: 'moonstone', name: ['Moonstone', 'Månsten'], col: ['#d8dcff', '#9aa6e6', '#ffffff'], mass: 1.05, fric: 0.96, curl: 1.2, sweep: 1.3, from: 'pass', glow: true,
    about: ['Glows in the dark. Only for the Winter Cup.', 'Lyser i mörkret. Bara med Vinterpokalen.'] },
];

// Sopargrodorna: power = hur mycket svepningen verkar (×), name, färg på borsten
export const SWEEPERS = [
  { id: 'pip', name: ['Pip', 'Pip'], power: 1, from: 'start', about: ['Your first sweeper. Small but eager.', 'Din första sopare. Liten men ivrig.'] },
  { id: 'bramble', name: ['Bramble', 'Björnbär'], power: 1.12, from: 'chest', about: ['Sweeps in long, steady strokes.', 'Sveper med långa, jämna tag.'] },
  { id: 'dash', name: ['Dash', 'Kvick'], power: 1.3, from: 'klubbstart', alt: 'pond:6', about: ['The fastest broom in the marsh.', 'Snabbaste borsten i träsket.'] },
  { id: 'fern', name: ['Fern', 'Ormbunke'], power: 1.2, from: 'chest', about: ['Never gets tired, never gets cold.', 'Blir aldrig trött, fryser aldrig.'] },
  { id: 'old_toad', name: ['Old Toad', 'Gamla Paddan'], power: 1.4, from: 'pond:7', about: ['Swept the Moonice fifty winters ago.', 'Svepte Månisen för femtio vintrar sedan.'] },
];

// ligatabellen: övriga lags poäng före säsongen (Reedbank börjar sist med 0)
export const TABLE0 = { moonice: 21, frostholm: 18, glassbrook: 15, tiltwater: 12, mistmere: 9, cattail: 6, lilyfen: 4, mudhollow: 2 };

// smeknamn till kompislistan (ingen textinmatning)
export const NICK_A = ['Frosty', 'Mossy', 'Swift', 'Lucky', 'Snowy', 'Brave', 'Sleepy', 'Jolly', 'Tiny', 'Misty', 'Merry', 'Quiet', 'Bouncy', 'Cozy', 'Sunny', 'Wise'];
export const NICK_B = ['Frog', 'Toad', 'Newt', 'Pebble', 'Broom', 'Lantern', 'Reed', 'Puddle', 'Skater', 'Sweeper', 'Stone', 'Tadpole', 'Cattail', 'Lily', 'Snowball', 'Mitten'];

// grodornas kommentarer (textbubblor, ett kväk i ljudet)
export const SAY = {
  good: [['Ribbit! Right on the button!', 'Kvack! Mitt i prick!'], ['That is how Reedbank does it!', 'Så gör Reedbank!'], ['Lovely weight!', 'Härlig tyngd!'], ['The house is ours!', 'Boet är vårt!']],
  takeout: [['Knocked clean out!', 'Ut med den!'], ['Bonk! Gone!', 'Bonk! Borta!'], ['Into the snowbank it goes!', 'Rakt in i snövallen!']],
  short: [['A bit too soft …', 'Lite för löst …'], ['Sweep harder next time!', 'Svep hårdare nästa gång!']],
  long: [['Through the house …', 'Rakt igenom boet …'], ['Easy on the push!', 'Lugnt med knuffen!']],
  opp: [['Your move, Reedbank.', 'Ert drag, Reedbank.'], ['Hmm. Not bad.', 'Hmm. Inte illa.'], ['Watch this one.', 'Titta på den här.']],
};

// «Fler spel från 8bitcat» (ikonerna i img/more/<id>.jpg). Appen själv visas aldrig.
export const MORE = [
  { id: '6818844405', sv: 'Pixelcity: Familj & husdjur', en: 'Pixelcity: Life Sim' },
  { id: '6844266864', sv: 'Add & Conquer', en: 'Add & Conquer' },
  { id: '6845627013', sv: 'Kurvkungen', en: 'Kurvkungen' },
  { id: '6845551031', sv: 'Survive the Sea', en: 'Survive the Sea' },
  { id: '6843474604', sv: 'Moon Dust Inc', en: 'Moon Dust Inc' },
  { id: '6843512242', sv: 'Last Fire: Survive the Night', en: 'Last Fire: Survive the Night' },
  { id: '6839119728', sv: 'Mobilfabriken: Tycoon', en: 'Smartphone Empire: Tycoon' },
  { id: '6840295031', sv: 'Imperium: Lagar & Nationer', en: 'Imperium: Laws & Nations' },
  { id: '6843678986', sv: '2011 Jupiter Incident Lite', en: '2011 Jupiter Incident Lite' },
  { id: '6841989640', sv: 'Momiji: Lär dig japanska', en: 'Momiji: Learn Japanese' },
  { id: '6840662887', sv: 'Strength Stretching', en: 'Strength Stretching' },
  { id: '6821125548', sv: 'Pixelskolan: Matte & läxor', bara: 'sv' },
  { id: '6842198520', sv: 'Elprisprognos: Elpris idag', bara: 'sv' },
];
