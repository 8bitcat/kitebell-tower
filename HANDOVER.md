# Kitebell Tower – överlämning (2026-12-18)

## Balansen (grenen `balans`, 23 dec, blir 1.4.0): inte släppt än
- **Allt som styr tempot ligger i `js/balans.js`:** rummens priser (`rumPris`), dörrarna mellan världarna (`DORRAR`) och dagens fjorton vindar (`VINDAR`). Ändra där och mät om i `C:/GamesProjects/balansagenten` (`node agent.mjs kitebelltower --fron 3 --samtidigt 2`, `node krav.mjs kitebelltower`).
- **Rummen:** varje väckt våning har en invånare som vill ha en möbel och sedan vimplar (59 × 2 köp för fjädrar, ateljéns flik Rum, ritade i `js/mobler.js`). En värld med alla rum pyntade ger en följeslagare.
- **Dörrarna:** värld 2–6 öppnas vid 4, 13, 23, 34 och 45 inredda rum. Den som spelade före 1.4 har `S.fri = 1` och ser aldrig en stängd dörr.
- **Sviten** räknar dagar och nollas aldrig. Notisen om att den tar slut är borttagen.
- **Prov:** `prov-balans.mjs <språk> [kort]`, `prov-sparfil.mjs` (sparfiler från 1.0, 1.2.0 och 1.3), `prov-ny.mjs <minuter>` (ny spelare i verklig tid) och `klarbar.mjs <från> <till>` (hittar en väg genom varje våning).
- **Släpp:** när 1.3 är godkänd, från balansagenten: `node slapp-gren.mjs C:/GamesProjects/_balans/kitebelltower 1.4.0 main "Rooms, doors and daily winds"`.

## Läget 23 dec: hela spelet omritat (Opus 5.6)
- **Ute:** självuppdatering 1.2.0. Appversion 1.2 är READY_FOR_SALE sedan 18 dec.
- **1.3 (ny ikon, startbild, App Store-bilder på 15 språk):** bygge 5 inskickat 23 dec (inskick b56b0531, WAITING_FOR_REVIEW, AFTER_APPROVAL). Avslag: rätta och skicka in igen utan att fråga. Butiksbilderna och ikonen byts den dag 1.3 går ut, så jämför inte visningar före och efter rakt av. Så länge 1.3 granskas går nya ändringar ut som bygge i TestFlight, inte som självuppdatering. Tar Apples timkvot slut mitt i ett bygge: `bygg.sh kitebell 1.3 --bygge <nr> --fran-signering`.
- **Så ritas allt:** `js/pix.js` (bufferten), `js/figurer.js` (`FIG`), `js/ikoner.js` (`IKON`), `js/tornet.js` (världarna). `gfx.js build()` lägger konturen. `dx`/`dy` i FIG håller de större bilderna på de gamla fästena.
- **Före och efter:** `node tools/omritning.mjs efter [k-,h-,r-]` och `node tools/omritning-extra.mjs` (guiden, delningsbilden, andra skärmmått). Bilderna hamnar i `tools/out/`, som inte checkas in.
- **När 1.3 är godkänd:** byt Game Center-medaljerna (`app/store/gc/`, redan ritade): `node app/tools/asc-gc.mjs bilder app/store/gc --byt`, i ett eget inskick. Läs `user-hour-rem` först (minst 1 500).
- **Eventet Lyktloftet** (till 3 jan) har kvar bilder med den gamla grafiken. Rita nya med `tools/eventbilder.mjs` till nästa event.

## Läget 18 dec: rapportens 35 förslag byggs (Carl 17 dec: «genomför allt»)
- Rapporten: https://kingensdator.taildec823.ts.net/rapport/kitebell-tower/ (framsteg: `framsteg.mjs --rapport kitebell-tower`).
- **Ute som självuppdatering:** 1.1.2 (språkrutan), 1.1.3 (UX, guide, animationer, erbjudanden efter klättringen) och
  1.1.4 (stjärnor per våning, stormvåningar, samlingar, vindkedjan, ateljéguiden). Detaljer i BESLUT.md 18 dec.
- **1.2 (nytt bygge):** eget `HapticsPlugin.swift` (vibration, a10) och nytt namn «Tower Climb: Pixel Platformer» med
  översatta undertitlar (p1), bildtexter på butiksbilderna (p2, `tools/storebilder.mjs` + `storebilder-rubriker.json`),
  What's New på 15 språk. Hemskärmens namn: «Tower Climb» (`ios-linux/variant.sh`).
- **In-App Event Lyktloftet** (p3) är inskickat 18 dec (inskick 6a44ba57), start 20 dec 10:00, 14 dagar. Bilder:
  `node tools/eventbilder.mjs` (utan HUD, `window.__utanHud`).
- **Också ute (självuppdatering):** 1.1.5 Vinterklockorna (s1), 1.1.6 veckans torn (s8, topplistan `kb_veckan`),
  1.1.7 spöket i dagens torn (s4) + rättelsen av HUD-felet under våning 1, 1.1.8 Klockspelet (s6): sjätte världen
  våning 50–59 (`WORLDS[5]` id `chime`, avsatsen `bronze`, blocket `klockgang`, klocksvalan `tilda`), den stora klockan
  (`bigbell`, våningsindex 58) och slutfilmen `M.slut` (main.js `fl === 59`), Klockspelsdraken, prestationen `v60`.
- **1.2 inskickad 18 dec 21:20** (bygge 4, inskick b4d89c2c, AFTER_APPROVAL). Bevaka: `node app/tools/asc-app.mjs inskick`
  och Resolution Center (avslag → rätta och skicka in igen utan att fråga). **När 1.2 är ute:** starta ett PPO-test
  (produktsidan: ikon eller första bilderna, se APPSTORE-AUTOMATION.md) och uppdatera reklamtexten med Klockspelet.
- **p7:** Kitebell står först i «Fler spel» i alla våra spel: `LYFT` i `D:\GamesProjects\appar-8bitcat\src\index.js`.
- Prov: `PROV_PORT=8996 node tools/prov.mjs <språk>`, `nytt-prov.mjs <språk>`, `prov-vibra.mjs`, `prov-vinter.mjs`,
  `prov-veckan.mjs`, `prov-spoke.mjs`, `prov-slut.mjs`, `balans.mjs`, `bot.mjs 40`,
  `i18n-koll.mjs` (0 fel). Port 8984 används av någon annans server – döda den inte.
- Likhetskoll 18 dec: 18 % mot Jarling, 20 % mot Beacon Beat, 1 % mot Santa Surfer (gränsen 30 %).

## Tidigare (15 dec)

- **16 dec 02:50:** 1.1 är godkänd och ute. Självuppdateringen **1.1.1** är släppt, med ljudrättningen för iPhone (status 0) och AI-ljudet från job-000037 (29 filer). Lyktloftet spelar urverk-musiken eftersom AI-spåret lykta saknas. Avsnitt 2 nedan är därmed klart. Kvar: In-App Event «Lyktloftet» (avsnitt 1) och att Carl lyssnar på telefonen.
- **1.0** är ute i App Store (READY_FOR_SALE sedan 14 dec).
- **1.1 «Lyktloftet», bygge 3**, är inskickad till App Review 15 dec 03:40. Inskicket heter fc4ed468 och släpps av sig självt när Apple godkänt (AFTER_APPROVAL).
  - Med i inskicket: alla 5 köp (norrsken och startpaket är nya), Game Center, 15 språk och butiksbilder för alla språk.
  - TestFlight: bygge 3 står som IN_BETA_TESTING och Carl som INSTALLED.
- Allt är committat och pushat (`main` = `origin/main`). Pusha med `bash tools/push.sh` (vanlig git push ger 403).
- Besluten står i `BESLUT.md`. Minnet ligger i `~/.claude/projects/d--GamesProjects-kitebell-tower/memory/`.

## Vad 1.1 innehåller
Det här behöver nästa session veta:
- Grafiken i Drömgården-stilen.
- Typsnitt med accenter och språkväljare för 15 språk (`js/i18n/<id>.js`).
- Game Center (`js/gamecenter.js` och `app/ios/App/App/GameCenterPlugin.swift`).
- Delningen går genom `flerspel8.dela` och ger alltid `https://apps.apple.com/app/id6846888788`. Inbjudan har klätterkoden i texten.
- «Fler spel» hämtar listan från appar.8bitcat.io med `flerspel8.hamta`. Utan nät används listan `MORE` i `js/data.js`.
- `@capacitor/share` är inbyggd i binären.
- Prov som ska ge inga fel:
  - `node tools/prov.mjs <språk>`
  - `node tools/prov-dela.mjs` (10 ✓)
  - `node tools/i18n-koll.mjs` (0 fel)

## Att göra när 1.1 är godkänd
Kolla läget med `node app/tools/asc-app.mjs inskick` eller `koll`.

### 1. In-App Event «Lyktloftet»
1. Gör eventbilderna i den nya stilen och lägg dem i `app/store/event/lyktloftet/`:
   - `kort.jpg`, 1920×1080
   - `sida.jpg`, 1080×1920
   - De finns inte än. Rita dem med spelets egen grafik (gfx.js/sprites), som `tools/storebilder.mjs` gör. Använd inga bildmodeller.
2. Skapa eventet: `node app/tools/asc-event.mjs skapa lyktloftet --start <ISO, t.ex. nästa dag 10:00 svensk tid>`. Det varar i 14 dagar och har typen MAJOR_UPDATE. Texterna på 15 språk kommer ur `app/store/sprak/*.json` under `event`.
3. Ladda upp bilderna: `node app/tools/asc-event.mjs bilder lyktloftet app/store/event/lyktloftet`.
4. Skicka in: `node app/tools/asc-event.mjs skicka`. Kolla med `node app/tools/asc-event.mjs lage`.

### 2. AI-ljudet som självuppdatering
**Läget (15 dec 06:00):** `job-000037` är **klart** (COMPLETED 05:59, exit 0), och `kb_valj.py auto` är också klart (exit 0). Kör inte jobbet igen.
- **Ett ljud saknas:** `lykta` (`SAKNAS: lykta`, inga varningar). Generera bara det ljudet igen, eller låt `js/sound.js` använda ett av de andra ljuden för lyktan.
- Fortsätt från steg 2 nedan. Utskriften ligger i `ai-ljud/ut-kb-kedja.log` och `ut-kb-valj.log`.

1. Om jobbet ändå blir föräldralöst (QUEUED och ingen session kör det): starta det i bakgrunden med exakt det här:
   ```
   cd /d/GamesProjects/kontrolltorn/app/jobb && node jobb.mjs kor job-000037 --utan-heavy -- bash /d/GamesProjects/ai-ljud/kb_kedja.sh > /d/GamesProjects/ai-ljud/ut-kb-kedja.log 2>&1; cd /d/GamesProjects/ai-ljud && venv-ace/Scripts/python.exe kb_valj.py auto > ut-kb-valj.log 2>&1
   ```
   - Sätt en vakt var 5:e minut, som reglerna kräver. Det kan också vara `vakt()` från saturn-incident.
   - Kolla att loggen rör sig och att `curl -sf http://127.0.0.1:<port>/system_stats` svarar.
2. Kontrollera ljudet med `venv-ace/Scripts/python.exe kb_valj.py kontroll`. Ingen fil får vara tyst och längderna ska vara rätt. Filerna hamnar i `kitebell-tower/audio/{sfx,music}/*.m4a`.
3. Koppla in ljudet i `js/sound.js`, om filnamnen inte redan används där. Provkör sedan `node tools/prov.mjs sv`.
4. Släpp **först när 1.1 står READY_FOR_SALE**: `node tools/slapp.mjs 1.1.1 "Nytt ljud och ny musik"`. Det byter VERSION, gör paketet och version.json, committar, taggar och pushar till Pages.
5. Varför man ska vänta: version.json läses av både 1.0- och 1.1-binärerna. 1.1-koden klarar sig utan GameCenter- och Share-tilläggen, eftersom den faller tillbaka tyst och via navigator.share. Men 1.0-användare ska få 1.1 via App Store och inte som självuppdatering före godkännandet.

## Väntar på
- **Apple:** granskningen av 1.1 (3). Inskicket heter fc4ed468.
- **Grafikkortet:** inget. job-000037 är klart (15 dec 05:59).
- **Byggkön:** ingenting.

## Öppna frågor
- Inga till Carl.
- Det enda öppna valet är tornbilden i delningen. Den kräver `@capacitor/filesystem` och ett nytt bygge, och den lämnades bort med flit (BESLUT.md 15 dec).

## Bevis
- Byggloggen: `shots/bygg-1.1-3.log`. Där står «KLART: 1.1 (3) är VALID», job-000102 klart.
- Delningen och Fler spel:
  - `tools/prov-dela.mjs` ger 10 ✓
  - `shots/prov-fler-online.png`
  - `shots/prov-fler-offline.png`
- Butiksbilderna: `shots/asc-bilder*.log` (alla 15 språk, 6 per storlek).
- Inskicket:
  - utskriften av `asc-app.mjs skicka` står i BESLUT.md 15 dec 03:40
  - `node app/tools/asc-app.mjs inskick` visar läget

## Bra att veta
- **ASC-kvoten delas mellan alla appar.** Respektera `D:\GamesProjects\_lock\asc-paus.json` (fältet `till` är en tid i ms).
  - `asc-app.mjs` väntar själv 60 s vid 429.
  - `asc-app.mjs bilder` gör om set som inte är fullständiga.
- **Bygge hemma:** `jobb.mjs ny --ko bygg …`, sedan `jobb.mjs kor <job> -- wsl.exe -d Ubuntu -- bash /mnt/d/GamesProjects/kitebell-tower/ios-linux/bygg.sh kitebell <version>`. Skriptfilerna måste ha LF (`.gitattributes`).
- **Ändra inte** prissatta köp som redan är ute utan Carl. Kina är avstängt.

## Grafiksessionen kitebell-tower-69 (avslutad 15 dec)
- **Klart:** all grafik i 1.1 är omritad i Drömgården-stilen (commit `5e984e6`, med i bygge 3). Besluten står i BESLUT.md under «15 dec: grafiken i Drömgården-stilen».
- **Pågår inte:** ingenting. Sessionen har inga jobb i kön och inga vakter.
- **Om grafiken ska ändras igen:**
  - Följ `D:\GamesProjects\grafikstilar\dromgarden\README.md`.
  - Konturen (sel-out) och ljuset uppe till vänster läggs på automatiskt i `js/gfx.js` (`build()`). Rita konturen som 'k' i `js/sprites.js`.
  - Exempelbild: `node tools/arket.mjs` → `shots/arket.png`.
- **Eventbilderna** till In-App Event «Lyktloftet» (avsnitt 1 ovan) ska ritas i samma stil med `PAL`, `selout()` och `shadow()` ur gfx.js.
