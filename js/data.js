// Kitebell Tower – världarna, drakdelarna, invånarna, gåvorna, uppdragen och «Fler spel».
// All text är par [engelska, svenska].

// Var tionde våning är en ny värld (våning 1–9, 10–19, 20–29, 30–39, 40–49, 50–59), sedan börjar varvet om med starkare vind.
// Lyktloftet kom i 1.1. Klockspelet (s6, 18 dec) är världen högst upp: när dess sista klocka ringer (våning 60) kommer slutet.
export const WORLDS = [
  { id: 'ivy', saml: 1, name: ['Ivy Halls', 'Murgrönssalarna'], sky: ['#f2b88a', '#f2dca0', '#fff4dc'], wall: '#b0a898', about: ['Sleepy stone halls wrapped in ivy. The sun is just rising.', 'Sömniga stensalar inlindade i murgröna. Solen har precis gått upp.'] },
  { id: 'cloud', saml: 1, name: ['Cloud Garden', 'Molnträdgården'], sky: ['#6cc4e4', '#a8e4f0', '#fff4dc'], wall: '#d8c8ac', about: ['Flower pots on the window sills and warm updrafts between the clouds.', 'Blomkrukor i fönstren och varma uppvindar mellan molnen.'] },
  { id: 'clock', saml: 1, name: ['The Clockwork', 'Urverket'], sky: ['#e8a868', '#f2c27e', '#f2dca0'], wall: '#c8503e', about: ['Brass cogs that never stopped turning, even when the wind slept.', 'Kugghjul i mässing som aldrig slutade snurra, inte ens när vinden sov.'] },
  { id: 'storm', saml: 1, name: ['Storm Roof', 'Stormtaket'], sky: ['#4e3a5c', '#6a5a7c', '#8a7c94'], wall: '#6a8ea4', about: ['Slate tiles, lightning and the crows\' own nests. Hold on to your kite!', 'Skifferplattor, blixtar och kråkornas egna bon. Håll i draken!'] },
  { id: 'lantern', name: ['Lantern Loft', 'Lyktloftet'], sky: ['#2a1c3e', '#46305e', '#6a4a7c'], wall: '#6c5278', ny: '1.1', about: ['Paper lanterns, sleepy bats and the moths who light the way. Find all ten lanterns!', 'Papperslyktor, sömniga fladdermöss och malarna som lyser upp vägen. Hitta alla tio lyktor!'] },
  { id: 'chime', name: ['The Carillon', 'Klockspelet'], sky: ['#c8604a', '#ee9a5c', '#ffd890'], wall: '#9a6a48', ny: '1.2', about: ['The great carillon at the very top, silent for a hundred years. Ring every bell and wake it!', 'Det stora klockspelet allra högst upp, tyst i hundra år. Ring i varje klocka och väck det!'] },
];
export const FLOOR_H = 480;        // en våning i pixlar (8 px = 1 meter, alltså 60 m per våning)
export const PX_PER_M = 8;
// under våning 1 (Wren tumlar ned efter en träff) räknas som första världen, annars blev indexet negativt (18 dec)
export const worldOf = (floor1) => WORLDS[Math.floor(Math.max(0, floor1) / 10) % WORLDS.length];
export const worldIdx = (floor1) => Math.floor(Math.max(0, floor1) / 10) % WORLDS.length;
export const lapOf = (floor1) => Math.floor(floor1 / (10 * WORLDS.length));
export const NY = '1.2';          // versionen med det senaste nya innehållet («Nytt»-märket)
export const LANTERNS = 10;       // lyktorna i Lyktloftet (en per våning)

// invånarna som vaknar när klockan ringer (en per värld) och deras hälsningar
export const FOLK = {
  ivy: { name: 'Pim', who: ['the bell mouse', 'klockmusen'], spr: 'pim' },
  cloud: { name: 'Nimbus', who: ['the cloud sheep', 'molnfåret'], spr: 'nimbus' },
  clock: { name: 'Kuggis', who: ['the clock beetle', 'urverksbaggen'], spr: 'kuggis' },
  storm: { name: 'Tova', who: ['the storm owl', 'stormugglan'], spr: 'tova' },
  lantern: { name: 'Lumi', who: ['the lantern moth', 'lyktmalen'], spr: 'lumi' },
  chime: { name: 'Tilda', who: ['the bell swallow', 'klocksvalan'], spr: 'tilda' },
};
export const HELLO = [
  ['Thank you, Wren!', 'Tack, Wren!'], ['The bell! I heard the bell!', 'Klockan! Jag hörde klockan!'], ['Our floor is awake again!', 'Vår våning är vaken igen!'],
  ['The wind is back!', 'Vinden är tillbaka!'], ['Look at the colours!', 'Titta på färgerna!'], ['A hundred years of quiet …', 'Hundra år av tystnad …'],
  ['Mind the crows up there.', 'Akta kråkorna där uppe.'], ['What a kite!', 'Vilken drake!'],
];

// drakdelarna i ateljén: kostnad i fjädrar per nivå
export const PARTS = [
  { id: 'glid', icon: 'kite', name: ['Longer wings', 'Längre vingar'], about: ['The kite glides longer before it tires.', 'Draken glider längre innan den tröttnar.'], cost: [60, 150, 300, 500, 800] },
  { id: 'dubbel', icon: 'wind', name: ['Double jump', 'Dubbelhopp'], about: ['Tap again in the air for a second jump.', 'Tryck igen i luften för ett andra hopp.'], cost: [400] },
  { id: 'magnet', icon: 'feather', name: ['Wind magnet', 'Vindmagnet'], about: ['A little breeze pulls feathers to you.', 'En liten bris drar fjädrarna till dig.'], cost: [200, 450, 900] },
];
// drakens utseende (svansen och duken). lapp = start, sol = sviten dag 7, regnbage = Silkesdraken
export const LOOKS = {
  lapp: { name: ['Patched kite', 'Lappad drake'], short: ['Patched', 'Lappad'], a: '#e8604c', b: '#fff4dc', tail: ['#e8604c', '#fff4dc'] },
  sol: { name: ['Sunrise kite', 'Soluppgångsdraken'], short: ['Sunrise', 'Solgång'], a: '#f6d050', b: '#ff9a84', tail: ['#f6d050', '#ff9a84', '#fff4dc'] },
  regnbage: { name: ['Silk kite', 'Silkesdraken'], short: ['Silk', 'Silke'], a: '#a874d0', b: '#fff4dc', tail: ['#e8604c', '#f6d050', '#86c04a', '#5a90dc', '#a874d0'] },
  // 1.1: nattdraken köps för fjädrar, lyktdraken ger lyktsamlingen, norrskensdraken finns i Norrskenspaketet
  natt: { name: ['Night kite', 'Nattdraken'], short: ['Night', 'Natt'], a: '#3d6cb8', b: '#f6d050', tail: ['#3d6cb8', '#f6d050', '#284a88'], cost: 600 },
  lykta: { name: ['Lantern kite', 'Lyktdraken'], short: ['Lantern', 'Lykta'], a: '#e87a3c', b: '#fff0a0', tail: ['#e87a3c', '#fff0a0', '#c23e3a'] },
  norrsken: { name: ['Aurora kite', 'Norrskensdraken'], short: ['Aurora', 'Norrsken'], a: '#3cb88a', b: '#a8e4f0', tail: ['#3cb88a', '#86d6b0', '#a8e4f0', '#a874d0', '#e8604c'] },
  // 1.1.4: en drake per samling (s7)
  murgrona: { name: ['Ivy kite', 'Murgrönsdraken'], short: ['Ivy', 'Murgröna'], a: '#4c8a36', b: '#e8f0b0', tail: ['#4c8a36', '#86c04a', '#e8f0b0'], saml: 'ivy' },
  molntuss: { name: ['Cloud kite', 'Molndraken'], short: ['Cloud', 'Moln'], a: '#6cc4e4', b: '#fff8ec', tail: ['#fff8ec', '#a8e4f0', '#6cc4e4'], saml: 'cloud' },
  massing: { name: ['Brass kite', 'Mässingsdraken'], short: ['Brass', 'Mässing'], a: '#d8a030', b: '#c8503e', tail: ['#f6d050', '#d8a030', '#c8503e'], saml: 'clock' },
  skiffer: { name: ['Slate kite', 'Skifferdraken'], short: ['Slate', 'Skiffer'], a: '#4e6e86', b: '#8cb0c0', tail: ['#364e68', '#6a8ea4', '#8cb0c0'], saml: 'storm' },
  // Vinterklockorna (s1): alla tolv frostklockor
  vinter: { name: ['Winter kite', 'Vinterdraken'], short: ['Winter', 'Vinter'], a: '#b8d8ff', b: '#fff8ec', tail: ['#fff8ec', '#b8d8ff', '#5a90dc'], frost: 1 },
  // s6: slutet (det stora klockspelet på våning 60)
  klockspel: { name: ['Carillon kite', 'Klockspelsdraken'], short: ['Carillon', 'Klockspel'], a: '#f6d050', b: '#c8503e', tail: ['#fff0a0', '#f6d050', '#d8a030', '#c8503e'], slut: 1 },
};
// 1.4: åtta drakar till för fjädrar (bara utseende)
Object.assign(LOOKS, {
  korall: { name: ['Coral kite', 'Koralldraken'], short: ['Coral', 'Korall'], a: '#f48a78', b: '#fff0d8', tail: ['#f48a78', '#fff0d8', '#c8503e'], cost: 250 },
  mynta: { name: ['Mint kite', 'Myntadraken'], short: ['Mint', 'Mynta'], a: '#8adcc4', b: '#fff8ec', tail: ['#4cb8a0', '#fff8ec', '#8adcc4'], cost: 300 },
  bar: { name: ['Berry kite', 'Bärdraken'], short: ['Berry', 'Bär'], a: '#a03a6c', b: '#f8c0d0', tail: ['#a03a6c', '#f8c0d0', '#4e3070'], cost: 350 },
  hav: { name: ['Ocean kite', 'Havsdraken'], short: ['Ocean', 'Hav'], a: '#284a88', b: '#8adcc4', tail: ['#284a88', '#5a90dc', '#8adcc4'], cost: 400 },
  host: { name: ['Autumn kite', 'Höstdraken'], short: ['Autumn', 'Höst'], a: '#b86c38', b: '#f6d050', tail: ['#b86c38', '#f6d050', '#a03a32'], cost: 450 },
  glod: { name: ['Ember kite', 'Glöddraken'], short: ['Ember', 'Glöd'], a: '#762a2a', b: '#ffb858', tail: ['#ffb858', '#f08a3c', '#762a2a'], cost: 500 },
  manljus: { name: ['Moon kite', 'Måndraken'], short: ['Moon', 'Måne'], a: '#4e3070', b: '#fff4d0', tail: ['#fff4d0', '#a06cc8', '#4e3070'], cost: 600 },
  kunglig: { name: ['Royal kite', 'Kungadraken'], short: ['Royal', 'Kung'], a: '#744a9c', b: '#f6d050', tail: ['#744a9c', '#f6d050', '#fff8ec', '#f6d050'], cost: 700 },
});
// samlingarna (s7): tio saker per värld, som lyktorna i Lyktloftet. Alla tio = en drake och 200 fjädrar
export const SAML = {
  ivy: { name: ['Ivy leaves', 'Murgrönsblad'], look: 'murgrona', how: ['Find all ten ivy leaves in the Ivy Halls (floors 1–9).', 'Hitta alla tio murgrönsblad i Murgrönssalarna (våning 1–9).'] },
  cloud: { name: ['Cloud tufts', 'Molntussar'], look: 'molntuss', how: ['Find all ten cloud tufts in the Cloud Garden (floors 10–19).', 'Hitta alla tio molntussar i Molnträdgården (våning 10–19).'] },
  clock: { name: ['Brass cogs', 'Kugghjul'], look: 'massing', how: ['Find all ten brass cogs in the Clockwork (floors 20–29).', 'Hitta alla tio kugghjul i Urverket (våning 20–29).'] },
  storm: { name: ['Slate shards', 'Skifferbitar'], look: 'skiffer', how: ['Find all ten slate shards on the Storm Roof (floors 30–39).', 'Hitta alla tio skifferbitar på Stormtaket (våning 30–39).'] },
};

// Vinterklockorna (s1): i december och januari snöar det i tornet och tolv frostklockor gömmer sig på våning 2, 6 … 46
// (index f med f % 4 === 1). Alla tolv = Vinterdraken och 300 fjädrar. window.__vinter styr säsongen i proven.
export const FROST = { n: 12, look: 'vinter', name: ['Frost bells', 'Frostklockor'],
  how: ['Find the twelve frost bells on floors 2, 6, 10 … 46 in December and January.', 'Hitta de tolv frostklockorna på våning 2, 6, 10 … 46 i december och januari.'] };
export const vinter = () => { if (typeof window !== 'undefined' && window.__vinter != null) return !!window.__vinter; const m = new Date().getMonth(); return m === 11 || m === 0; };
export const vinterNyckel = () => { const d = new Date(); return 'vinter' + (d.getMonth() === 0 ? d.getFullYear() - 1 : d.getFullYear()); };
export const frostFloor = (f) => f % 4 === 1 && f < 48;

// 1.1: följeslagarna som flyger bredvid Wren (bara utseende, de ändrar inte klättringen)
export const PETS = {
  sparv: { name: ['Sparrow', 'Sparven'], how: ['Wake the Lantern Loft (floor 40).', 'Väck Lyktloftet (våning 40).'] },
  mal: { name: ['Little moth', 'Lilla malen'], how: ['Find all ten lanterns.', 'Hitta alla tio lyktor.'] },
  uggla: { name: ['Owlet', 'Ugglungen'], how: ['In the Aurora Pack.', 'I Norrskenspaketet.'] },
  // 1.4: invånaren i varje värld när alla världens rum är pyntade (RUMFOLK i balans.js)
  ...Object.fromEntries([['pim', 'Pim'], ['nimbus', 'Nimbus'], ['kuggis', 'Kuggis'], ['tova', 'Tova'], ['lumi', 'Lumi'], ['tilda', 'Tilda']].map(([k, n], w) => [k, { name: [n, n], w }])),
};

// dagens gåva: sju kort, ett per dag man kommer. Dag 7 = en drakdel (gratis nivå) och första gången solskinnsdraken
export const GIFTS = [{ f: 30 }, { f: 40 }, { f: 50 }, { f: 60 }, { box: 1 }, { f: 80 }, { part: 1, f: 100 }];

// invånarnas små uppdrag (tre om dagen, fröet är datumet)
export const QUESTS = [
  { id: 'klockor', n: 3, f: 40, t: ['Ring {0} bells', 'Ring i {0} klockor'] },
  { id: 'klockor2', n: 5, f: 70, t: ['Ring {0} bells', 'Ring i {0} klockor'], key: 'klockor' },
  { id: 'fjadrar', n: 60, f: 40, t: ['Collect {0} feathers', 'Samla {0} fjädrar'] },
  { id: 'fjadrar2', n: 120, f: 70, t: ['Collect {0} feathers', 'Samla {0} fjädrar'], key: 'fjadrar' },
  { id: 'glid', n: 20, f: 50, t: ['Glide for {0} seconds', 'Glid i {0} sekunder'] },
  { id: 'vind', n: 4, f: 40, t: ['Ride {0} updrafts', 'Åk med {0} uppvindar'] },
  { id: 'dagens', n: 1, f: 50, t: ["Climb today's tower", 'Klättra i dagens torn'] },
  { id: 'hojd', n: 300, f: 60, t: ["Reach {0} m in today's tower", 'Nå {0} m i dagens torn'] },
  // 1.1
  { id: 'glid2', n: 40, f: 80, t: ['Glide for {0} seconds', 'Glid i {0} sekunder'], key: 'glid' },
  { id: 'vind2', n: 8, f: 70, t: ['Ride {0} updrafts', 'Åk med {0} uppvindar'], key: 'vind' },
  { id: 'hojd2', n: 500, f: 90, t: ["Reach {0} m in today's tower", 'Nå {0} m i dagens torn'], key: 'hojd' },
];

// 1.1: prestationerna (samma id i Game Center: kb_<id>). p = poäng i Game Center
export const ACH = [
  { id: 'forsta', p: 10, icon: 'bell', name: ['First bell', 'Första klockan'], how: ['Ring your first bell.', 'Ring i din första klocka.'] },
  { id: 'v10', p: 20, icon: 'tower', name: ['Ivy Halls awake', 'Murgrönssalarna vaknar'], how: ['Wake floor 10.', 'Väck våning 10.'] },
  { id: 'v20', p: 30, icon: 'tower', name: ['Cloud Garden awake', 'Molnträdgården vaknar'], how: ['Wake floor 20.', 'Väck våning 20.'] },
  { id: 'v30', p: 40, icon: 'tower', name: ['Clockwork awake', 'Urverket vaknar'], how: ['Wake floor 30.', 'Väck våning 30.'] },
  { id: 'v40', p: 60, icon: 'tower', name: ['Storm Roof awake', 'Stormtaket vaknar'], how: ['Wake floor 40.', 'Väck våning 40.'] },
  { id: 'v50', p: 100, icon: 'lantern', name: ['Top of the tower', 'Tornets topp'], how: ['Wake all of the Lantern Loft (floor 50).', 'Väck hela Lyktloftet (våning 50).'] },
  // s6: Klockspelet, den sjätte världen (våning 50–59), och slutet när det stora klockspelet ringer
  { id: 'v60', p: 100, icon: 'bell', name: ['The great carillon', 'Det stora klockspelet'], how: ['Ring the great carillon at the top (floor 60).', 'Ring i det stora klockspelet högst upp (våning 60).'] },
  { id: 'lyktor', p: 80, icon: 'lantern', name: ['Lantern collector', 'Lyktsamlaren'], how: ['Find all ten lanterns.', 'Hitta alla tio lyktor.'] },
  { id: 'glid300', p: 30, icon: 'kite', name: ['Sky dancer', 'Himlens dansare'], how: ['Glide for 5 minutes in total.', 'Glid i sammanlagt 5 minuter.'] },
  { id: 'svit7', p: 40, icon: 'streak', name: ['A week of bells', 'En vecka med klockor'], how: ['Ring a bell on 7 different days.', 'Ring i en klocka 7 olika dagar.'] },
  { id: 'dagens3', p: 50, icon: 'daily', name: ['Three stars', 'Tre stjärnor'], how: ["Get three stars in today's tower.", 'Få tre stjärnor i dagens torn.'] },
  { id: 'drake', p: 30, icon: 'atelier', name: ['Master kite maker', 'Mästerlig drakbyggare'], how: ['Fill one kite part in the workshop.', 'Fyll en drakdel i ateljén.'] },
];
// topplistorna i Game Center
export const BOARDS = { vaningar: 'kb_vaningar', dagens: 'kb_dagens', veckan: 'kb_veckan' };   // veckan: s8, nollställs varje måndag

// smeknamn till kompislistan (ingen textinmatning)
export const NICK_A = ['Windy', 'Brave', 'Lucky', 'Swift', 'Sunny', 'Brassy', 'Tiny', 'Misty', 'Merry', 'Quiet', 'Bouncy', 'Cozy', 'Jolly', 'Wise', 'Breezy', 'Mossy'];
export const NICK_B = ['Wren', 'Kite', 'Bell', 'Feather', 'Gust', 'Ringer', 'Climber', 'Owl', 'Mouse', 'Cog', 'Cloud', 'Sparrow', 'Ribbon', 'Tower', 'Lantern', 'Swallow'];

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
