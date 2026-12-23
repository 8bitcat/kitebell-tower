// Balansen (23 dec 2026): allt som styr tempot i det nya innehållet står här. Rummen, dörrarna mellan världarna och dagens vindar.
// Mätningen: C:/GamesProjects/balansagenten (adaptrar/kitebelltower.mjs). Ändra siffrorna här och mät om.

// ---------- rummen: 59 invånare, en möbel (nivå 1) och pynt (nivå 2) var ----------
export const RUM = { n: 59 };
const jamn = (v) => (v < 200 ? Math.round(v / 5) * 5 : Math.round(v / 10) * 10);
// våningsindex f, nivå 1 eller 2 → fjädrar
export const rumPris = (f, lv) => jamn(lv === 1 ? 40 + 4 * f + 0.05 * f * f : 300 + 15 * f);
// möblerna i ordning efter våningens sista siffra (ritas i js/mobler.js)
export const MOBLER = [
  { id: 'matta', name: ['Rug and stool', 'Matta och pall'] }, { id: 'sang', name: ['Cozy bed', 'Mysig säng'] }, { id: 'bord', name: ['Tea table', 'Tebord'] },
  { id: 'hylla', name: ['Bookshelf', 'Bokhylla'] }, { id: 'fatolj', name: ['Armchair', 'Fåtölj'] }, { id: 'kamin', name: ['Little stove', 'Liten kamin'] },
  { id: 'vaxt', name: ['Big plant', 'Stor växt'] }, { id: 'kista', name: ['Treasure chest', 'Skattkista'] }, { id: 'ur', name: ['Grandfather clock', 'Golvur'] },
  { id: 'staffli', name: ['Painter\'s easel', 'Staffli'] },
];
// så många inredda rum (nivå 1) som behövs för dörren till värld 2, 3, 4, 5 och 6
export const DORRAR = [4, 13, 23, 34, 45];
// när alla rum i en värld är pyntade flyger dess invånare med Wren (samma ordning som världarna)
export const RUMFOLK = ['pim', 'nimbus', 'kuggis', 'tova', 'lumi', 'tilda'];

// ---------- dagens vind: dagens torn har en egen regel varje dag, fjorton i rad utan att någon kommer tillbaka ----------
// gen: ändrar banan (andelar gånger grundvärdet, varld = världens utseende och block, storm = px/s på varje våning)
// mod: ändrar fysiken (run, grav) · kite: draken i dag · f: fjädrar gånger · natt: mörkt utom runt Wren
export const VINDAR = [
  { id: 'uppvind', icon: 'wind', name: ['Updraft day', 'Uppvindsdagen'], about: ['Warm updrafts everywhere. Ride them!', 'Varma uppvindar överallt. Åk med dem!'], gen: { wind: 3, gear: 0.5 } },
  { id: 'fjader', icon: 'feather', name: ['Feather rain', 'Fjäderregn'], about: ['Every feather counts double today.', 'Varje fjäder räknas dubbelt i dag.'], f: 2 },
  { id: 'mane', icon: 'kite', name: ['Moon leap', 'Månhopp'], about: ['Wren is light as a feather and jumps higher.', 'Wren är lätt som en fjäder och hoppar högre.'], mod: { grav: 0.8 } },
  { id: 'natt', icon: 'lantern', name: ['Night tower', 'Nattornet'], about: ['The lights are out. You only see what is near.', 'Ljuset är släckt. Du ser bara det som är nära.'], natt: 1, gen: { crow: 0.6, gear: 0.6 } },
  { id: 'dubbel', icon: 'wind', name: ['Double jump day', 'Dubbelhoppsdagen'], about: ['Everyone can jump twice today.', 'Alla kan hoppa två gånger i dag.'], kite: { dubbel: 1 } },
  { id: 'krak', icon: 'tower', name: ['Crow parade', 'Kråkparaden'], about: ['Lots of crows, but they fly slowly.', 'Massor av kråkor, men de flyger sakta.'], gen: { crow: 2, crowV: 0.6, gear: 0.3 } },
  { id: 'glid', icon: 'kite', name: ['Endless glide', 'Långa glidet'], about: ['The kite never gets tired today.', 'Draken blir aldrig trött i dag.'], kite: { stam: 6 } },
  { id: 'lyktor', icon: 'lantern', name: ['Lantern night', 'Lyktnatten'], about: ['Today\'s tower is built like the Lantern Loft.', 'Dagens torn är byggt som Lyktloftet.'], gen: { varld: 4 } },
  { id: 'medvind', icon: 'streak', name: ['Tailwind', 'Medvind'], about: ['Wren runs and flies faster.', 'Wren springer och flyger fortare.'], mod: { run: 1.2 } },
  { id: 'gunga', icon: 'tower', name: ['Swinging beams', 'Gungande balkar'], about: ['Most ledges sway from side to side.', 'De flesta avsatser gungar fram och tillbaka.'], gen: { move: 2.2, spike: 0.3 } },
  { id: 'magnet', icon: 'feather', name: ['Magnet wind', 'Magnetvinden'], about: ['Feathers fly to you from far away.', 'Fjädrarna flyger till dig på långt håll.'], kite: { magnet: 3 } },
  { id: 'kugg', icon: 'tower', name: ['Cog works', 'Kuggverket'], about: ['Twice as many cogs and no crows.', 'Dubbelt så många kugghjul och inga kråkor.'], gen: { varld: 2, gear: 2, crow: 0 } },
  { id: 'storm', icon: 'wind', name: ['Storm chase', 'Stormjakten'], about: ['The storm rises on every floor. Keep climbing!', 'Stormen stiger på varje våning. Fortsätt klättra!'], gen: { storm: 11 } },
  { id: 'klockor', icon: 'bell', name: ['Bell concert', 'Klockkonserten'], about: ['Today\'s tower is built like the Carillon.', 'Dagens torn är byggt som Klockspelet.'], gen: { varld: 5 } },
];
