// Pebblepond Curls handpixlade grafik. Varje sprite = palett + ramar av teckenrader ('.' = genomskinligt).
// Lagfärger byts vid ritning: h/H = mössan, s/S = halsduken (se gfx.js spr(..., { swap })).
const C = {
  k: '#121a2a', w: '#ffffff', n: '#eef4fa', i: '#d6e5f2', j: '#8fb4d6', J: '#4f7aa6',
  o: '#e0ab70', d: '#bb8048', D: '#8a5a32', e: '#5e3b22', E: '#3b2416',
  r: '#d94f3d', R: '#a8352b', q: '#f4907a',
  g: '#7cbf5a', G: '#4f8f3a', l: '#bfe596', M: '#2e5c2b', f: '#e3edb0',
  y: '#ffd66e', Y: '#f2a93a', z: '#b8721f', u: '#fff3c2',
  b: '#1f2d44', B: '#3d5577', a: '#a3acba', A: '#69738a', c: '#c23a62', p: '#ef8fae', v: '#5b63b8', V: '#3a3f83',
  t: '#b8924a', T: '#7d6130', x: '#e2c27a', m: '#6e2220',
  h: '#d94f3d', H: '#a8352b', s: '#eef4fa', S: '#b3cde4',
};
const P = (extra = {}) => ({ ...C, ...extra });

export const SPR = {
  // ---------- grodan (16×16): sitter, blinkar, sveper (2), jublar, sorgsen ----------
  frog: {
    p: P(),
    f: [
      ['......kkkk......', '.....knnnnk.....', '.kk..khhhhk..kk.', 'kwwk.khHhHk.kwwk', 'kwbwkkhhhhkkwbwk', 'kwbwgkHHHHkgwbwk', '.kwgggggggggggk.', 'kggggggggggggggk', 'kglggmggggmgglgk', 'kgggggmmmmgggggk', 'kssssssssssssssk', '.kSsssSssssSssk.', '.kgsSkffffffkgk.', 'kggskffffffffkgk', 'kGGkkffffffkkGGk', '.kkk.kkkkkkk.kk.'],
      ['......kkkk......', '.....knnnnk.....', '.kk..khhhhk..kk.', 'kggk.khHhHk.kggk', 'kkkkkkhhhhkkkkkk', 'kgggkkHHHHkkgggk', '.kgggggggggggk..', 'kggggggggggggggk', 'kglggmggggmgglgk', 'kgggggmmmmgggggk', 'kssssssssssssssk', '.kSsssSssssSssk.', '.kgsSkffffffkgk.', 'kggskffffffffkgk', 'kGGkkffffffkkGGk', '.kkk.kkkkkkk.kk.'],
      ['......kkkk......', '.....knnnnk.....', '.kk..khhhhk..kk.', 'kwwk.khHhHk.kwwk', 'kbwwkkhhhhkkbwwk', 'kbwwgkHHHHkgbwwk', '.kwgggggggggggk.', 'kggggggggggggggk', 'kglgggmmmmggglgk', 'kgggggggggggggGk', 'kssssssssssssssk', '.kSsssSssssSssk.', 'ekgsSkffffffkgk.', 'dekskffffffffkgk', 'xdekkffffffkkGGk', 'xxde.kkkkkkk.kk.'],
      ['......kkkk......', '.....knnnnk.....', '.kk..khhhhk..kk.', 'kwwk.khHhHk.kwwk', 'kwwbkkhhhhkkwwbk', 'kwwbgkHHHHkgwwbk', '.kwgggggggggggk.', 'kggggggggggggggk', 'kglgggmmmmggglgk', 'kGgggggggggggggk', 'kssssssssssssssk', '.kSsssSssssSssk.', '.kgsSkffffffkgke', 'kggskffffffffked', 'kGGkkffffffkkedx', '.kk.kkkkkkk.edxx'],
      ['kk....kkkk....kk', 'kgk..knnnnk..kgk', 'kgk.kkhhhhkk.kgk', 'kwwkkhhHhHhkkwwk', 'kwbwkkhhhhkkwbwk', 'kwbwgkHHHHkgwbwk', '.kwgggggggggggk.', 'kgggmmmmmmmmgggk', 'kglgmrrrrrrmglgk', 'kggggmmmmmmggggk', 'kssssssssssssssk', '.kSsssSssssSssk.', '..kgkffffffkgk..', '..kgkffffffkgk..', '.kGGkkffffkkGGk.', '.kkk.kkkkkk.kkk.'],
      ['................', '......kkkk......', '.....knnnnk.....', '.kk.khhhhhhk.kk.', 'kwwkkhHhhHhkkwwk', 'kbwwkHHHHHHkkbwk', '.kwgggggggggggk.', 'kggggggggggggggk', 'kglggggggggggglk', 'kgggggmmmmgggggk', 'kgggggmggmgggggk', 'kssssssssssssssk', '.kSsssSssssSssk.', 'kggskffffffffkgk', 'kGGkkffffffkkGGk', '.kkk.kkkkkkk.kk.'],
    ],
  },
  // liten groda bakifrån med kaveldunsborste (sveper vid stenen), 12×13, två ramar
  sweeper: {
    p: P(),
    f: [
      ['....kkkk....', '...khhhhk...', '..khHhHhhk..', '.kkHHHHHHkk.', '.kggggggggk.', 'kggggggggggk', 'kssssssssssk', '.kSgggggggk.', '.kggggggggkx', '..kgGkkGgktx', '..kkk..kkTT.', '.........TT.', '........xTT.'],
      ['....kkkk....', '...khhhhk...', '..khhHhHhk..', '.kkHHHHHHkk.', '.kggggggggk.', 'kggggggggggk', 'kssssssssssk', '.kgggggggSk.', 'xkggggggggk.', 'xtkgGkkGgk..', '.TTkk..kkk..', '.TT.........', '.TTx........'],
    ],
  },
  // ---------- dekor runt banan ----------
  reeds: { p: P(), f: [['..T......T..', '..T..T...T..', '.TtT.T..TtT.', '.TtT.tT.TtT.', '..t.TtT..t..', '..t.TtT..t.T', 'T.t..t...tTt', 'tTt..t.T.ttt', 'tt.t.t.Tt.t.', '.t.tttt.t.t.', '..ttttttttt.', 'nnnnnnnnnnnn']] },
  cattail: { p: P(), f: [['.k.', 'kTk', 'kTk', 'kTk', 'kTk', '.t.', '.t.', '.t.', '.t.', '.t.', '.t.']] },
  lantern: {
    p: P(),
    f: [
      ['...kkk...', '..kBBBk..', '.kBBBBBk.', 'kkkkkkkkk', '.kuyyyuk.', '.kyuyuyk.', '.kyyuyyk.', '.kuyyyuk.', 'kkkkkkkkk', '...kek...', '...kek...', '...kek...', '...kek...', '...kek...', '...kek...', '...kek...', '..kkekk..', '.nnnnnnn.', 'nnnnnnnnn'],
      ['...kkk...', '..kBBBk..', '.kBBBBBk.', 'kkkkkkkkk', '.kyuyyuk.', '.kuyuyyk.', '.kyyuyuk.', '.kyuyyyk.', 'kkkkkkkkk', '...kek...', '...kek...', '...kek...', '...kek...', '...kek...', '...kek...', '...kek...', '..kkekk..', '.nnnnnnn.', 'nnnnnnnnn'],
    ],
  },
  pine: { p: P(), f: [['.....k.....', '....kMk....', '...knMGk...', '...kMMGk...', '..knnMGGk..', '..kMMMGGk..', '.knnnMMGGk.', '.kMMMMMGGk.', 'knnnnMMMGGk', 'kkkkMMMGkkk', '...kkekk...', '....kek....', '...nnnnn...']] },
  snowman: { p: P(), f: [['...kkk...', '..knnnk..', '.knbnbnk.', '.knnYnnk.', '..knnnk..', '.krrrrrk.', 'knnnnnnnk', 'knnnbnnnk', 'knnnnnnnk', 'knnnbnnnk', '.knnnnnk.', '..kkkkk..']] },
  flag: {
    p: P(),
    f: [
      ['kk.......', 'krrrrk...', 'krrrrrrk.', 'krRrrrk..', 'krrk.....', 'kk.......', 'kk.......', 'kk.......', 'kk.......', 'kk.......'],
      ['kk.......', 'krrrk....', 'krrrrrk..', 'krRrrrrk.', 'krrrk....', 'kk.......', 'kk.......', 'kk.......', 'kk.......', 'kk.......'],
    ],
  },
  // Månisens pokal (24×24)
  cup: { p: P(), f: [['......kkkkkkkkkkkk......', '.....kuuyyyyyyyyyyk.....', 'kkkk.kuyyyyyyyyyyYk.kkkk', 'kyyk.kuyyyyyyyyyyYk.kyyk', 'kyk..kuyyynnnnyyyYk..kyk', 'kyk..kuyynnnnnnyyYk..kyk', 'kyk..kuyynnwwnnyyYk..kyk', '.kyk.kuyynnnnnnyyYk.kyk.', '..kykkuyyynnnnyyyYkkyk..', '...kkkyyyyyyyyyyyYkkk...', '.....kYyyyyyyyyyYzk.....', '......kYyyyyyyyYzk......', '.......kYYyyyyYzk.......', '........kkYyyzkk........', '..........kYzk..........', '..........kYzk..........', '.........kyYYzk.........', '........kyyYYzzk........', '.......kkkkkkkkkk.......', '.......kdooooodek.......', '.......kdoyyyodek.......', '.......kdooooodek.......', '......kkkkkkkkkkkk......', '......kEEEEEEEEEEk......']] },
  chest: {
    p: P(),
    f: [
      ['..kkkkkkkkkkkk..', '.kddddddddddddk.', 'kdoooooooooooodk', 'kdoDDDDyyDDDDodk', 'kkkkkkkyykkkkkkk', 'kddddddyydddddk.', 'kdoooookkooooodk', 'kdoooooyyooooodk', 'kdDDDDDDDDDDDDdk', 'kdoooooooooooodk', 'kddddddddddddddk', '.kkkkkkkkkkkkkk.'],
      ['..kkkkkkkkkkkk..', '.kddddddddddddk.', 'kdoooooooooooodk', 'kkkkkkkkkkkkkkkk', 'kuuuyyyyyyyyuuuk', 'kddddddyydddddk.', 'kdoooookkooooodk', 'kdoooooyyooooodk', 'kdDDDDDDDDDDDDdk', 'kdoooooooooooodk', 'kddddddddddddddk', '.kkkkkkkkkkkkkk.'],
    ],
  },
  moon: { p: P(), f: [['....kkkk..', '..kkuuuuk.', '.kuuuukk..', '.kuuuk....', 'kuuuk.....', 'kuuuk.....', 'kuuuk.....', '.kuuuk....', '.kuuuukk..', '..kkuuuuk.', '....kkkk..']] },

  // ---------- ikoner 16×16 ----------
  i_play: { p: P(), f: [['................', '....kk..........', '....kgkk........', '....kgggkk......', '....kgggggkk....', '....kglggggkk...', '....kgggggggkk..', '....kglgggggggk.', '....kglgggggggk.', '....kgggggggkk..', '....kgggggGkk...', '....kgggGkk.....', '....kgGkk.......', '....kkk.........', '................', '................']] },
  i_gift: { p: P(), f: [['................', '....kk...kk.....', '...krrk.krrk....', '...kkrrkrrkk....', '.kkkkkkkkkkkkk..', '.kccccrrccccck..', '.kccccrrccccck..', '.kkkkkkkkkkkkk..', '..kccccrrcccck..', '..kcpccrrcccck..', '..kccccrrcccck..', '..kccccrrcccck..', '..kccccrrcccck..', '..kkkkkkkkkkkk..', '................', '................']] },
  i_shop: { p: P(), f: [['................', '..kkkkkkkkkkkk..', '.knrnrnrnrnrnrk.', 'krrnnrrnnrrnnrrk', 'kkkkkkkkkkkkkkkk', '.kddddddddddddk.', '.kdkkkkdddkkkdk.', '.kdkjjkdddkjkdk.', '.kdkjjkdddkkkdk.', '.kdkkkkdddddddk.', '.kddddkkkkddddk.', '.kddddkyykddddk.', '.kddddkyykddddk.', '.kkkkkkkkkkkkkk.', '................', '................']] },
  i_stone: { p: P(), f: [['................', '......kkkk......', '.....krrrrk.....', '.....kkkrrk.....', '...kkkkkkkkkk...', '..kaaaaaaaaaak..', '.kaannaaaaaaaak.', '.kanaaaaaaaaaAk.', '.kaaaaaaaaaaaAk.', '.kkkkkkkkkkkkkk.', '.kAaaaaaaaaaaAk.', '..kAAaaaaaaAAk..', '...kkkkkkkkkk...', '................', '................', '................']] },
  i_friends: { p: P(), f: [['................', '................', '..kk.kk..kk.kk..', '.kwbkgk..kgkwbk.', '.kgggggk.kgggggk', '.kgmmmgk.kgmmmgk', '..kgggk...kgggk.', '.krrrrrk.kvvvvvk', 'krrrrrrrkvvvvvvk', 'kgrrrrgkkkvvvvgk', 'kgggggggkgggggkk', '.kkkkkkk.kkkkkk.', '................', '................', '................', '................']] },
  i_settings: { p: P(), f: [['................', '.......kk.......', '...kk.kook.kk...', '...kokkookkok...', '....kooooook....', '..kkoookkoookk..', '.kooook..kooook.', '.kooook..kooook.', '..kkoookkoookk..', '....kooooook....', '...kokkookkok...', '...kk.kook.kk...', '.......kk.......', '................', '................', '................']] },
  i_more: { p: P(), f: [['................', '................', '.kkkkkk..kkkkkk.', '.krrrrk..kggggk.', '.krrrrk..kggggk.', '.krrrrk..kggggk.', '.kkkkkk..kkkkkk.', '................', '.kkkkkk..kkkkkk.', '.kjjjjk..kyyyyk.', '.kjjjjk..kyyyyk.', '.kjjjjk..kyyyyk.', '.kkkkkk..kkkkkk.', '................', '................', '................']] },
  i_lock: { p: P(), f: [['................', '......kkkk......', '.....kaaaak.....', '....kak..kak....', '....kak..kak....', '....kak..kak....', '...kkkkkkkkkk...', '...kyyyyyyyyk...', '...kyyykkyyyk...', '...kyyykkyyyk...', '...kyyyykyyyk...', '...kzzzzzzzzk...', '...kkkkkkkkkk...', '................', '................', '................']] },
  i_trophy: { p: P(), f: [['................', '..kkkkkkkkkkkk..', 'kkkuyyyyyyyyYkkk', 'kyk kuyyyyyyYkyk', 'kykkuyyyyyyyYkyk', '.kykuyyyyyyyYky.', '..kkuyyyyyyyYk..', '....kuyyyyyYk...', '.....kkyyYkk....', '.......kYk......', '......kyYzk.....', '.....kkkkkkk....', '.....kdoooek....', '.....kkkkkkk....', '................', '................']] },
  i_chest: { p: P(), f: [['................', '................', '..kkkkkkkkkkkk..', '.kdoooooooooodk.', '.kdDDDyyyDDDDdk.', 'kkkkkkkyykkkkkkk', 'kddddddkkddddddk', 'kdooooooooooodk.', 'kdooooooooooodk.', 'kdDDDDDDDDDDDdk.', 'kddddddddddddddk', '.kkkkkkkkkkkkkk.', '................', '................', '................', '................']] },
  i_ticket: { p: P(), f: [['................', '................', '................', '.kkkkkkkkkkkkkk.', '.kqqqqqkqqqqqqk.', 'kqqrrqqkqqqqqqqk', '.kqrrrqqqqrqqqk.', '.kqqrqqkqqrrqqk.', 'kqqqqqqkqqqrqqqk', '.kqqqqqkqqqqqqk.', '.kkkkkkkkkkkkkk.', '................', '................', '................', '................', '................']] },
  i_flame: { p: P(), f: [['................', '......kkkk......', '.....kBBBBk.....', '....kBBBBBBk....', '...kkkkkkkkkk...', '...kuyyyyyyuk...', '...kyyuyyuyyk...', '...kyyyuuyyyk...', '...kyuyyyyuyk...', '...kuyyyyyyuk...', '...kkkkkkkkkk...', '.....kkeekk.....', '......keek......', '......keek......', '....kkkkkkkk....', '................']] },
  i_check: { p: P(), f: [['................', '................', '...........kk...', '..........kgk...', '.........kggk...', '.kk.....kggk....', '.kgk...kggk.....', '.kggk.kggk......', '..kggkggk.......', '...kgggk........', '....kgk.........', '.....k..........', '................', '................', '................', '................']] },
  i_close: { p: P(), f: [['................', '................', '...kk......kk...', '..knnk....knnk..', '...knnk..knnk...', '....knnkknnk....', '.....knnnnk.....', '......knnk......', '.....knnnnk.....', '....knnkknnk....', '...knnk..knnk...', '..knnk....knnk..', '...kk......kk...', '................', '................', '................']] },
  i_pause: { p: P(), f: [['................', '................', '................', '....kkk..kkk....', '....knk..knk....', '....knk..knk....', '....knk..knk....', '....knk..knk....', '....knk..knk....', '....knk..knk....', '....knk..knk....', '....kkk..kkk....', '................', '................', '................', '................']] },
  i_music: { p: P(), f: [['................', '......kkkkkkk...', '......kyyyyyk...', '......kykkkyk...', '......kyk.kyk...', '......kyk.kyk...', '......kyk.kyk...', '......kyk.kyk...', '...kkkkyk.kyk...', '..kyyyyyk.kyk...', '..kyyyyykkkyk...', '...kkkkkyyyyk...', '.......kyyyyk...', '........kkkk....', '................', '................']] },
  i_music_off: { p: P(), f: [['................', '.kk...kkkkkkk...', '.krk..kaaaaak...', '..krk.kakkkak...', '...krkkak.kak...', '......kak.kak...', '......krk.kak...', '.......krkkak...', '...kkkkakrkak...', '..kaaaaak.krk...', '..kaaaaakkkkrk..', '...kkkkkaaaakrk.', '.......kaaaak.kk', '........kkkk....', '................', '................']] },
  i_sound: { p: P(), f: [['................', '................', '.......kk.......', '......kyk...k...', '.....kyyk..kyk..', '.kkkkyyyk...kyk.', '.kyyyyyyk.k..ky.', '.kyyyyyyk.ky.ky.', '.kyyyyyyk.ky.ky.', '.kyyyyyyk.k..ky.', '.kkkkyyyk...kyk.', '.....kyyk..kyk..', '......kyk...k...', '.......kk.......', '................', '................']] },
  i_sound_off: { p: P(), f: [['................', '................', '.......kk.......', '......kak.......', '.....kaak.......', '.kkkkaaak.k...k.', '.kaaaaaak.kr.rk.', '.kaaaaaak..krk..', '.kaaaaaak..krk..', '.kaaaaaak.kr.rk.', '.kkkkaaak.k...k.', '.....kaak.......', '......kak.......', '.......kk.......', '................', '................']] },
  i_bell: { p: P(), f: [['................', '.......kk.......', '......kyyk......', '.....kyyyyk.....', '....kyuyyyyk....', '....kyuyyyyk....', '....kyyyyyyk....', '...kyyuyyyyyk...', '...kyyyyyyyyk...', '..kyyyyyyyyyyk..', '..kkkkkkkkkkkk..', '.......kk.......', '......kzzk......', '.......kk.......', '................', '................']] },
  i_bell_off: { p: P(), f: [['................', '.kk....kk.......', '.krk..kaak......', '..krkkaaaak.....', '...krkaaaaak....', '....krkaaaak....', '....kakrkaak....', '...kaaaakrkak...', '...kaaaaakrkk...', '..kaaaaaaakrkk..', '..kkkkkkkkkkrk..', '.......kk...kk..', '......kAAk......', '.......kk.......', '................', '................']] },
  i_language: { p: P(), f: [['................', '.....kkkkkk.....', '...kkjjgggjkk...', '..kjjjjgggjjjk..', '.kjggjjjgjjjjjk.', '.kjgggjjjjjggjk.', 'kjjgggggjjggggjk', 'kjjjgggjjjjgggjk', 'kjjjjggjjjjjgjjk', 'kjjjjjgjjjjjjjjk', '.kjjjjggjjjjjjk.', '.kjjjjgjjjggjjk.', '..kjjjjjjjgjjk..', '...kkjjjjjjkk...', '.....kkkkkk.....', '................']] },
  i_info: { p: P(), f: [['................', '.....kkkkkk.....', '...kkjjjjjjkk...', '..kjjjjnnjjjjk..', '.kjjjjjnnjjjjjk.', '.kjjjjjjjjjjjjk.', 'kjjjjjnnnjjjjjjk', 'kjjjjjjnnjjjjjjk', 'kjjjjjjnnjjjjjjk', 'kjjjjjjnnjjjjjjk', '.kjjjjjnnjjjjjk.', '.kjjjjnnnnjjjjk.', '..kjjjjjjjjjjk..', '...kkjjjjjjkk...', '.....kkkkkk.....', '................']] },
  i_rate: { p: P(), f: [['................', '.......kk.......', '......kyyk......', '......kyyk......', '.....kyyyyk.....', 'kkkkkkyyyyykkkkk', 'kuyyyyyyyyyyyyyk', '.kyyyyyyyyyyyYk.', '..kyyyyyyyyyYk..', '...kyyyyyyyYk...', '...kyyyykyyYk...', '..kyyykk.kkyYk..', '..kyykk...kkYk..', '..kkk.......kk..', '................', '................']] },
  i_restore: { p: P(), f: [['................', '......kkkk......', '....kkjjjjkk....', '...kjjkkkkjjk...', '..kjjk....kjjk..', '..kjk......kk...', '.kjjk...........', '.kjk.....kkkkkk.', '.kjk......kjjjk.', '.kjjk.....kjjk..', '..kjk....kjjjk..', '..kjjk..kjjkjk..', '...kjjkkjjk.kk..', '....kkjjjkk.....', '......kkk.......', '................']] },
  i_share: { p: P(), f: [['................', '.......kk.......', '......kggk......', '.....kggggk.....', '....kkkggkkk....', '......kggk......', '......kggk......', '..kkkkkggkkkkk..', '..kik.kggk.kik..', '..kik.kkkk.kik..', '..kik......kik..', '..kik......kik..', '..kiiiiiiiiiik..', '..kkkkkkkkkkkk..', '................', '................']] },
  i_daily: { p: P(), f: [['................', '.......kk.......', '...kk..kjk..kk..', '...kjk.kjk.kjk..', '....kjkkjkkjk...', '..kk.kjjjjjk.kk.', '.kjjjjjnnjjjjjk.', '..kkkkjnnjkkkk..', '.....kjjjjjk....', '....kjkkjkkjk...', '...kjk.kjk.kjk..', '...kk..kjk..kk..', '.......kk.......', '................', '................', '................']] },
  i_league: { p: P(), f: [['................', '..kk............', '..kdkkkkkkkk....', '..kdkrrrrrrrk...', '..kdkrrrrnnrrk..', '..kdkrrrnnnnrk..', '..kdkrrrrnnrrk..', '..kdkrrrrrrrk...', '..kdkkkkkkkk....', '..kdk...........', '..kdk...........', '..kdk...........', '..kdk...........', '.kkkkk..........', 'knnnnnk.........', '................']] },
  i_back: { p: P(), f: [['................', '................', '......kk........', '.....kgk........', '....kggkkkkkkk..', '...kgggggggggk..', '..kgglggggggGk..', '...kgggggggGGk..', '....kggkkkkkkk..', '.....kgk........', '......kk........', '................', '................', '................', '................', '................']] },
  i_broom: { p: P(), f: [['................', '.............kk.', '............kek.', '...........kek..', '..........kek...', '.........kek....', '....kkkkkek.....', '...kTTTTTkk.....', '..kTTxTTTTk.....', '.kTTTTTxTk......', 'kTxTTTTTk.......', 'kTTTTxTk........', '.kkTTTk.........', '...kkk..........', '................', '................']] },
  i_coin: { p: P(), f: [['................', '................', '.....kkkkkk.....', '...kkyyyyyykk...', '..kyyuuuuyyyyk..', '..kyuyyyyyyyzk..', '.kyuyyyzzyyyyzk.', '.kyuyyzyyzyyyzk.', '.kyuyyzyyzyyyzk.', '.kyyyyyzzyyyyzk.', '..kyyyyyyyyyzk..', '..kzyyyyyyyzzk..', '...kkzzzzzzkk...', '.....kkkkkk.....', '................', '................']] },
};
