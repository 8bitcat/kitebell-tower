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

## 14 dec: utbyggnad 1.1 («Expandera» från Kontrolltornet 14:18)
- 2026-12-14 1.0 ligger hos Apple (WAITING_FOR_REVIEW). Den dras inte tillbaka. Utbyggnaden blir version 1.1.
- 2026-12-14 E1: den nya världen heter Lyktloftet (våning 40–49 i varje varv, +25 % våningar). Där finns smala lyktavsatser som gungar och fladdermöss som flyger i åttor. Svårigheten stiger med varven som förut. Botten klarade 10/10 våningar, med och utan drakdelar, utan fall.
- 2026-12-14 E2: de nya figurerna är fladdermusen (fiende, «PIP!»), lyktvaktaren Lumi (folk i världen) och tre följeslagare: Sparven, Lilla malen och Ugglungen. Följeslagarna är bara utseende och påverkar inte klättringen.
- 2026-12-14 E3: en samling med tio lyktor (en per våning i Lyktloftet). Hela samlingen ger Lyktdraken, Lilla malen och 300 fjädrar. Nya drakar: Natt (600 fjädrar), Lykta (samlingen) och Norrsken (köp). Ateljén har fått fliken Utseende.
- 2026-12-14 E4: två nya köp, Norrskenspaketet $1.99 (Norrskensdraken + Ugglungen, bara utseende) och Klätterpaketet $0.99 (600 fjädrar, Soluppgångsdraken och Sparven). Priserna ligger inom spannet i spelets butik ($0.99–$3.99). De gamla köpens priser är orörda. De nya köpen syns bara när StoreKit returnerar dem, så 1.0-binären visar aldrig ett köp som inte går att göra.
- 2026-12-14 E5: tre nya uppdrag (glid 40 s, 8 vindstötar, 500 m) och elva prestationer med en egen lista (knappen Prestationer på Tornkartan). Game Center har två topplistor (högsta våning, dagens torn) och elva prestationer. Vi använder ett eget litet plugin (GameCenterPlugin.swift) i stället för ett tredjepartspaket. Inloggningen är tyst och spelet väntar aldrig på Game Center. In-App Event «Lyktloftet öppnar» läggs upp när 1.0 är ute.
- 2026-12-14 E6: en röd NY-etikett på Karta-knappen och på de nya köpen tills spelaren har sett dem. Påminnelsen till spelare som slutat säger «En ny värld är öppen! Lyktloftet …». Återvändande spelare får en gång rutan «Nytt: Lyktloftet». «Nyheter i versionen» skrivs på engelska och svenska.
- 2026-12-14 Musiken till Lyktloftet och ljuden lykta/fladder/samling ligger i samma AI-ljudjobb (job-000037). Tills det är klart spelas syntljudet som reserv.
- 2026-12-14 Provspel med Playwright (tools/prov.mjs): inga fel i konsolen. Hela samlingen gav `{r:2, look:true, mal:true}`, och prestationerna v10, v20, v30, v40 och lyktor delades ut.

![Lyktloftet: klättring, glid, högre våning, hela samlingen, hem med Sparven](docs/prov/1.1-lyktloftet.jpg)
![Tornkartan med NY, Prestationer, Ateljéns utseende-flik, butiken med de nya köpen](docs/prov/1.1-menyer.jpg)
- 2026-12-14 23:20 E4 i App Store Connect: Norrskenspaketet ($1.99) och Klätterpaketet ($0.99) är skapade med en och sv, 174 länder utan Kina, granskningsbild (butiken rullad till de nya köpen) och Review Notes. Båda står READY_TO_SUBMIT och följer med 1.1.
- 2026-12-14 23:20 E5 i App Store Connect: App ID:t har fått GAME_CENTER, och den nya App Store-profilen har com.apple.developer.game-center. Topplistorna kb_vaningar och kb_dagens är heltal där bästa resultatet räknas. De elva prestationerna (490/1000 p) finns på en och sv. Bilderna till prestationerna görs efter den nya grafikstilen.
- 2026-12-15 Carl lät kitebell-tower-69 byta grafiken till Drömgården-stilen. Den sessionen har sprites/gfx/world/ui/screens/climb och butiksbilderna. 1.1 byggs först när den säger till.
- 2026-12-15 00:30 1.0 är godkänd och ute (READY_FOR_SALE). Version 1.1 är skapad i App Store Connect (PREPARE_FOR_SUBMISSION). Butikstexterna för 1.1 och «Nyheter i versionen» finns på en och sv.
- 2026-12-15 00:30 In-App Event «Lyktloftet öppnar» (MAJOR_UPDATE, 14 dagar från släppet av 1.1, alla länder utom Kina) skapas med app/tools/asc-event.mjs när 1.1 är godkänd, som för Frostline. Bilderna (kort och sida) görs i den nya grafikstilen.
- 2026-12-15 00:30 Ingen självuppdatering av 1.1-koden till 1.0-användarna: 1.1 behöver Game Center-pluginet i binären. AI-ljudet kan däremot gå ut med självuppdateringen när job-000037 är klart.
- 2026-12-15 Tornet: 1.1 väntar inte på AI-ljudet (job-000037). 1.1 byggs och skickas in när grafiken och de 15 språken är klara. Ljudet går ut med självuppdateringen (tools/slapp.mjs) efter godkännandet, utan nytt bygge.
- 2026-12-15 Grundregel 0: 15 språk (en sv de fr es it pt nl nb da fi pl tr id cs) i spelet, på App Store-sidan, i köpen, prestationerna, topplistorna, händelsen och serverns pushtexter. Övriga språk slår upp den engelska texten (js/i18n/<id>.js). Fem agenter översatte parallellt. tools/i18n-koll.mjs: 0 fel. Varningarna gäller texter som är längre än engelskan men naturliga (t.ex. franska drakar), och de kontrolleras på skärmbilder.
- 2026-12-15 Pixeltypsnittet får accenterna för alla språk från Hollowmere 1.2 (grundbokstav + märke). Det görs efter grafiksessionens commit, liksom språkväljaren i inställningarna.

## 15 dec: grafiken i Drömgården-stilen (Carl: «följ denna grafiska stil», D:\GamesProjects\grafikstilar\dromgarden\README.md)
- 2026-12-15 Hela 1.1 ritas om i Drömgården-stilen: varma ramper i stället för marinblått, sel-out-kontur i brunlila (aldrig svart), ljus uppifrån vänster, platta markskuggor och trä och pergament i gränssnittet. 1.0 hos Apple rörs inte.
- 2026-12-15 Konturen och ljuset läggs på automatiskt i gfx.js: varje 'k' i en sprite får grannfärgen × 0,42 mot #2a1c1e, och ytor får ljus kant uppe till vänster och skuggkant nere till höger. Spritenas former är kvar, så sim och världar är orörda.
- 2026-12-15 Wren är omritad större (14×17 i stället för 12×12), med stort huvud, flygarmössa med glasögon, två ögon med vit glimt och rosa kinder. Kroppen i sim.js (8×11) är oförändrad, så klättringen känns likadan. Balansprovet säger fortfarande «alla våningar går att nå».
- 2026-12-15 Världarnas väggar: Murgrönssalarna varm sten, Molnträdgården sandsten, Urverket tegel, Stormtaket skiffer, Lyktloftet dämpad lila (#6c5278, den mättade lila tonen skrek mot resten). Sovande våningar är varmgrå, inte mörka.
- 2026-12-15 Låsta och redan tagna rader (kartan, prestationerna, gåvorna, uppdragen) har en egen blek pergamentruta («muted»), så texten går att läsa. Mörkt trä är kvar för rutorna med ljus text.
- 2026-12-15 Appikonen och startbilden är omritade i samma stil, bara med heltalsförstoring (Wren var förut ×2,5, vilket blandade pixelstorlekar). Drakens linor ritas pixelraka (Bresenham) i stället för utjämnade streck.
- 2026-12-15 Exempelbilden av all grafik tas med `node tools/arket.mjs` (shots/arket.png), som README:n för stilen kräver.
- 2026-12-15 Dela + Fler spel (kontrolltornet 01:23) går med i 1.1 som bygge 3. 1.1 är inte inskickad än, så ingen självuppdatering behövs. Resultat och «Bjud in en vän» delas med `flerspel8.dela` och bär alltid https://apps.apple.com/app/id6846888788. Inbjudan har koden i texten; vännen skriver in den under Kompisar. Länken kitebell.8bitcat.io/v/<kod> delas inte längre.
- 2026-12-15 Bilden på tornet delas bara när Filesystem-pluginen finns. Vi lägger inte in den (en plugin till med filtidsstämplar och integritetsmanifest), så appen delar text + App Store-länk via @capacitor/share, som nu ligger i bygget.
- 2026-12-15 «Fler spel» läser listan från appar.8bitcat.io (Apples ikoner, spelarens land, sparad 12 h). MORE i data.js är bara reserv utan nät och visar då spelets egna ikoner. Bevis: `node tools/prov-dela.mjs` (10 ✓), shots/prov-fler-online.png och shots/prov-fler-offline.png.
- 2026-12-15 03:40 Kitebell 1.1 bygge 3 inskickad till App Review (inskick fc4ed468, AFTER_APPROVAL) med alla fem köpen (norrsken och startpaket nya; nyckel, fjaderkorg och silke med sina nya språk). Butiksbilderna finns för alla 15 språk, 6 per storlek. Bygge 2 skickades aldrig in. AI-ljudet (job-000037) och Lyktloftets In-App Event kommer efter godkännandet.
- 2026-12-15 asc-app bilder gör om ett set som inte är komplett (ett avbrutet varv lämnade tr 3/6, pt-BR 5/6 och es-ES 7/6) och väntar 60 s vid 429.

## 16 dec: ljudet på iPhone (Carl 15 dec, superprio: «ljudet fungerar inte»)
- 2026-12-16 02:50 Släppt som självuppdatering 1.1.1 (`tools/slapp.mjs`, commit 83b42dc, tagg v1.1.1). Inget nytt bygge: appen har Capgo-självuppdatering (tabellen i LJUDFIX-16-DEC.md säger «nej», men det stämmer inte). 1.1 var godkänd (READY_FOR_DISTRIBUTION), så väntevillkoret i HANDOVER uppfylldes. Med i paketet: rättningen 34f773a (status 0 från Capacitors filserver) och AI-ljudet från job-000037 (26 ljud och 3 musikspår). Det låg tidigare oincheckat i audio/ och har aldrig funnits i någon binär, så iPhone har hittills bara spelat synttoner.
- 2026-12-16 Lyktloftet spelar urverk-musiken, eftersom AI-spåret lykta saknas och syntslingan lät fel bredvid AI-spåren (js/climb.js). Syntslingan PAT.lykta ligger kvar som reserv.
- 2026-12-16 Prov: `node tools/prov.mjs sv` gav inga fel. Nya `node tools/ljudprov.mjs` kör Chrome, där fetch svarar som på iPhone (ok=false, status 0): alla 29 filer avkodas och inget är tyst. I spelet spelades 10 filljud och 0 synttoner. Pages ger version.json 1.1.1 och zippen med rätt sha256. Carl hör ljudet själv på telefonen: öppna appen, stäng den och öppna igen.

## 18 dec: apprapporten (Kontrolltornet, rules/rapport.md)
- 2026-12-18 Apprapporten är klar: https://kingensdator.taildec823.ts.net/rapport/kitebell-tower/ (fem flikar, 35 förslag med rutan «Börja med detta»). Verktygen ligger i kontrolltorn/app/rapporter/_verktyg/kitebell/ (ux.mjs mäter tryckytorna ur en provkopia av ui.js, film.mjs filmar med pausad klocka och en bot i sidan). Ingen kod i spelet är ändrad.
- 2026-12-18 Största fyndet: språkrutan (M.lang) försvann av misstag i commit 2e858d2 och saknas i 1.1 och 1.1.1. Ett tryck på Språk låser alla rutor tills appen startas om. Rättas först, som självuppdatering.
- 2026-12-18 Försäljning: 165 visningar, 1,1 % öppnar sidan (sämst av alla appar), 0 nedladdningar och 0 köp. Namnbytet i NAMNVAL.md («Tower Climb: Pixel Platformer»), butiksbilder med text och In-App Event för Lyktloftet görs i nästa version.
