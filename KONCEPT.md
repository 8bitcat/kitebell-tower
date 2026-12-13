# Kitebell Tower

*Plattformsspel med en tumme* · koncept k-202612132010-2 från Studions konceptfabrik, släppt i produktion av Carl 2026-12-14 00:05:18

> Klättra uppför ett oändligt vindtorn med en drake på ryggen. Tryck för att hoppa, håll inne för att glidflyga och ring i klockorna för att väcka tornets våningar.

Tornet Kitebell har tystnat sedan vinden somnade, och varje våning har en klocka som ingen ringt på hundra år. Spelaren är Wren, en ung klockringare med en lappad drake som kan bära henne korta bitar. Varje klocka som ringer väcker en våning med färger, invånare och nya vindar.

## Så spelas det
- Wren springer automatiskt fram och tillbaka på en avsats.
- Tryck för att hoppa till nästa avsats och håll inne för att glidflyga över glipor.
- Undvik kråkor, kugghjul och spikar. Vindpilar lyfter en extra bit.
- Fånga fjädrar som valuta och nå våningens klocka.
- Ring klockan, så vaknar våningen och en ny kontrollpunkt sparas.
- Falla betyder att man börjar om från senaste klockan, och fjädrarna köper drakdelar i ateljén.

## Kärnloop
- Hoppa och glid uppåt
- Samla fjädrar och undvik faror
- Ring våningens klocka
- Bygg om draken i ateljén med fjädrarna

## Huvudskärmen (skiss)
```
VANING 23  ^ 1 204 m  F 86
+---------------------------+
|        [BELL]             |
|      =======              |
|  v>       ~ ~       ====  |
|        ====    *          |
| ===          >>>   ====   |
|       *  W/>              |
|   ====       ====    *    |
|             KRA!          |
+---------------------------+
   TRYCK = hopp   HALL = glid
[ATELJE]  [KARTA]  [DAGENS]
```

## Progression
Tornkartan visar alla våningar som en lodrät rad. Väckta våningar lyser och nästa klocka blinkar. Var tionde våning är en ny värld (urverk, molnträdgård, stormtak). Ateljén låser upp drakdelar: längre glid, dubbelhopp och vindmagnet.

## Skäl att komma tillbaka
- Dagens torn är en specialbana med samma layout för alla och en delningsbild med höjden.
- Nya världar öppnar var tionde våning, och invånarna ger små uppdrag till nästa dag.
- Streak med frysskydd ger en extra drakdel på dag 7.

## Notiser
- Lokal: Vinden har vänt! Dagens torn har en ny bana.
- Lokal: Din streak räcker 2 timmar till. En klocka räcker för att hålla den.
- Server: Ludde klättrade 1 450 m i dagens torn och slog ditt rekord.

## Så får vi folk att betala
Gratis. Köpen gäller draken och kontrollpunkter och gör klättringen bekvämare. Alla våningar går att nå utan att betala.

- Silkesdraken (29 kr): Draken glider 30 % längre och får ett eget utseende med regnbågssvans – erbjuds: Efter att ha fallit tre gånger på samma våning
- Klockringarens nyckel (49 kr): Starta från vilken väckt klocka som helst, och dubbla fjädrar för alltid – erbjuds: När världen Urverket nås (våning 20)
- Fjäderkorg (19 kr): 800 fjädrar till ateljén – erbjuds: I ateljén, när en drakdel saknar högst 800 fjädrar

Första erbjudandet: Tidigast i session 3, när spelaren fastnat på en våning. Inga annonser och inga tak på livet. Man kan alltid försöka igen gratis, och köpen gör det bara bekvämare.

## Stil
Pixelgrafik i 12×12 i stående format. Wren är en flicka med stor gul mössa och en lappad rödvit drake på ryggen. Tornet är i sten och mässing, med kugghjul, fönster, klätterväxter och slumrande klockor. Kråkor med små hjälmar och vindvirvlar som pilar syns. Varje värld har egen himmel: soluppgång, moln och storm.

Palett: #22263b, #6b7fa3, #f4ecd6, #f2b134, #d9483b

## Ljud
Lätt, luftig folkmusik med flöjt och klockspel (ACE-Step) som lägger till en stämma för varje väckt våning. Hopp-swish, fjäderpling och en djup klockklang (Stable Audio). Invånarna hälsar med korta repliker (Orpheus).

## Motor
Santa Surfer (endless runner): fysik, hindergenerator och distans, vänd till vertikal klättring.

## Konkurrensen i App Store (App Store-data)
- Subway Surfers (Sybo Games ApS): 3901302 betyg, 4.6★, Free
- Stack Ball 3D (AZUR INTERACTIVE GAMES LIMITED): 848077 betyg, 4.7★, Free
- Geometry Dash Lite (RobTop Games AB): 270095 betyg, 4.3★, Free
- Dan The Man Platformer (Halfbrick): 162585 betyg, 4.8★, Free
- Flip Master (MotionVolt Games Oy): 99586 betyg, 4.7★, Free

## Risker
- Plattformsspel med en knapp bedöms hårt på känsla, så hopp och glid måste finslipas.
- Intäkten per spelare är lägre än i rollspel och pussel.
- Banorna kan bli enformiga om generatorn inte blandar handgjorda block.

## Varför
Spelet går snabbt att bygga på en färdig motor, spelas direkt i kön och på bussen, och klockan som väcker en hel våning ger ett tydligt mål och en glad stund för betygsfrågan.

Konceptsidan med bilder: https://claude.ai/artifact/K2EGBo2o5r14z4kbXkwpfS
