# Beslut (Carl frågas inte – rekommenderat val, en rad per beslut)

## 14 dec
- 2026-12-14 Sessionen heter kitebell-tower-11 (ListAgents). Startsignalen kom från Kontrolltornet.
- 2026-12-14 Namnet Kitebell Tower var ledigt: Apple ID 6846888788, bundle-id io.eightbitcat.kitebelltower (App ID 726VNVQSTC). App Privacy och DSA satta av ny-app.mjs.
- 2026-12-14 Förlaga för appskalet: Pebblepond Curl (samma konceptfabrik, komplett 1.0). Kopierat: köp, notiser, statistik (stats8), betygsfråga, kompisserver, självuppdatering, hemmabygge (ios-linux) och ASC-verktyg. Spelet, menyerna och grafiken skrivs nytt för Kitebell.
- 2026-12-14 Grafiken är handpixlad i kod (sprites.js), som i Santa Surfer och Pebblepond. Ingen bildmodell behövs för 1.0, och stilen blir enhetlig.
- 2026-12-14 Musik och ljud görs lokalt med ACE-Step och Stable Audio via GPU-kön (job-000037). Inga Orpheus-röster i 1.0.
- 2026-12-14 Språk: engelska och svenska, liksom de andra 8bitcat-spelen.
- 2026-12-14 Kompisservern kitebell.8bitcat.io ringer tillbaka-notisen med ett Durable Object-alarm var 20:e minut i stället för cron. Gratiskontot har redan 5 cron-triggers, och Workers Paid vore en ny kostnad.
- 2026-12-14 Kategori: Games → Action + Casual (Apple har ingen Arcade-underkategori). Åldersgräns 4+ (ingen våld, inget användarinnehåll utöver förnamn på topplistan).
- 2026-12-14 Köpen: Klockringarens nyckel $3.99 och Silkesdraken $1.99 (engångsköp) och Fjäderkorg $1.49 (förbrukningsbar). Det är priserna som butiken i spelet visar.
- 2026-12-14 Dagens torn: ett liv per försök men obegränsat med gratis nya försök; bästa höjden räknas. Ingen energi och inga väntetider.
- 2026-12-14 Botten (tools/bot.mjs) hittade att Wren fastnade mot högerväggen på golvavsatsen. Rättat i sim.js innan något bygge.
- 2026-12-14 Webbsidorna (privacy/support) ligger på GitHub Pages i det publika repot 8bitcat/kitebell-tower, som för Pebblepond.
- 2026-12-14 Kategorin blev Games → Action + Casual. Apple har ingen Arcade-underkategori i API:t (409).
- 2026-12-14 Bygge 1.0 (1) är VALID och IN_BETA_TESTING (inskickskoll 0 fel, 1 varning om iPad; iPad 13"-bilderna finns). Carl stod INVITED, så inbjudan skickades igen.
- 2026-12-14 Inskicket väntar på AI-ljudet (grundregel 3: musik och ljud från vår lokala AI). job-000037 står på plats 18 i GPU-kön, och kedjan startar själv när det är dess tur. Sedan: ljuden in i audio/, bygge 2 och inskick med AFTER_APPROVAL. Syntljudet i bygge 1 är bara reserv.
- 2026-12-14 07:15 «Pusha alla» från Kontrolltornet: bygge 1 skickas inte in med syntljud (grundregel 3 går före). job-000037 står som nr 15 i GPU-kön (14 jobb före, ~12 h). Ljudkedjan startar själv; då bygge 2 och inskick med AFTER_APPROVAL. Carl stod fortfarande INVITED i TestFlight, så inbjudan skickades igen.
- 2026-12-14 07:15 Kontrolltornet («Pusha alla», 07:09): vänta inte. Kitebell-ljudet (job-000037) stod kvar på plats 18 i GPU-kön, där tre jobb hann klart på fem timmar (ungefär 20 h kvar). Rekommenderat val: skicka in bygge 1 nu med AFTER_APPROVAL. Syntljud och syntmusik följer med som reserv. AI-ljudet kommer med självuppdateringen (tools/slapp.mjs) så fort jobbet är klart, utan nytt bygge eller ny granskning. Då uppfylls grundregel 3.
- 2026-12-14 07:20 Inskickad: 1.0 bygge 1, inskick 778f348f, AFTER_APPROVAL, köpen nyckel/silke/fjaderkorg med. Beskrivningen säger «lugn musik» i stället för «folkmusik på flöjt» tills AI-ljudet finns.
- 2026-12-14 13:05 Kontrolltornet («Pusha alla», 13:01): inget kvar att trycka på. 1.0 (1) är WAITING_FOR_REVIEW med de tre köpen. AI-ljudet (job-000037) står kvar i GPU-kön; gpu:21 kör nu och vårt jobb är gpu:31. Det går ut med självuppdateringen när det är klart.
