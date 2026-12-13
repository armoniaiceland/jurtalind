# Jurtalind: hönnun

Stefnan er **grasasafn í tímaritsformi** (kölluð „Herbaria-stíll“ á hönnunarfletinum). Síður skiptast í dökkgræna og kremlitaða fleti. Fyrirsagnir eru stórar og feitar og ljósmyndir og myndbönd fá mikið rými. Hreyfing er hófleg en lífleg. Allt er gert með CSS, svo vefurinn virkar án JavaScript.

Stefnan byggir á sniðmátinu „Herbaria Officina“ (Kombai), sem Stefán og Guðný völdu 7. desember 2026. Við tókum liti, uppbyggingu og hreyfingu þaðan, en letrið, merkið og efnið eru okkar. Áður hafði verið valinn ljósari tímaritsstíll með hvítum grunni, og hann er enn á hönnunarfletinum til samanburðar. Allur kóði notar nöfnin hér að neðan sem CSS-breytur í `public/style.css`, aldrei hrá gildi.

## Það sem við forðumst

Rúnuð horn (nema hringpunktar), mjúkir skuggar, „pillur“ utan um flokka, tákn inni í kössum, hástafamiðar með breiðu stafabili, emoji og hreyfing sem tefur fólk eða er ekki hægt að slökkva á.

## Merki

- **Orðmerki:** „Jurtalind“ í Schibsted Grotesk 700, stafabil −0,03em. Punkturinn yfir i-inu er vatnsdropi (lindin).
  - Á dökkgrænum grunni (haus og fótur) er orðið í `--krem` og dropinn í `--sitrona`.
  - Á ljósum grunni er orðið í `--blek` og dropinn í `--mosi`.
- **Hreyfing:**
  - Þegar síðan opnast fellur dropinn í i-ið, skoppar og myndar gára.
  - Síðan glóir dropinn hægt og hristist á um 7 sekúndna fresti.
  - Undir bendli fellur dropinn aftur.
- Enginn undirtitill í merkinu. Nafn Guðnýjar kemur fram á um-síðunni og í síðufæti.
- **Lítið tákn (favicon, 16–48 px):** ljós spíra með tveimur laufum og gylltum dropa (`--sitrona`) ofan á, á ávölum `--mosi`-ferningi (`public/favicon.svg`). Fyrir heimaskjá síma er sama tákn á ferningi án ávalra horna í `public/apple-touch-icon.png` (180 px), því iOS ávalar hornin sjálft.
- Kyrrstæða merkið er teiknað sem SVG (`public/merki.svg`, `public/favicon.svg`). Í hausnum er merkið sett saman úr letri og SVG-dropa, svo hægt sé að hreyfa dropann.

## Litir

Litaþemað er **Mosabrúnt og gull** (frá 12. desember 2026): brúnn litur með grænum blæ á dökkum flötum, sandgyllt áhersla og hlýr moldarbrúnn litur fyrir merkimiða á ljósum grunni. Sítrónugult þótti of líkt Olís, dökkgrænt með gylltu of líkt grasakonan.is, kórall gekk ekki og hraunlitur var of dökkur. Breytuheitin (`--mosi`, `--sitrona` o.s.frv.) héldust óbreytt; `--mosi` er nú mosabrúnt og `--sitrona` sandgyllt.

| Breyta | Gildi | Hlutverk |
|---|---|---|
| `--mosi` | `#3F4334` | Aðallitur: haus, fótur, dökkir fletir, fyrirsagnir á ljósum grunni, tínsluræmur |
| `--mosi-dokkur` | `#33362A` | Borðar, myndastaðgenglar, skuggaspjöld |
| `--krem` | `#F2EADA` | Ljós grunnur og texti á dökkum flötum |
| `--krem-2` | `#EDE4CC` | Ljós svæði sem þurfa að skera sig frá |
| `--krem-ljos` | `#FAF6EE` | Texti á dökkum flötum (haus, fótur, borðar): aðeins ljósari en `--krem`, en ekki hreinhvítur |
| `--strik` | `#D9CDB2` | Fín strik milli atriða á ljósum grunni |
| `--blek` | `#1C1612` | Meginmál á ljósum grunni |
| `--blek-2` | `#5E5446` | Aukatexti á ljósum grunni |
| `--ljos` | `#CFCBBE` | Aukatexti á dökkum grunni |
| `--sitrona` | `#D8B46A` | Áhersla: aðaltakki, virkur tengill, núverandi mánuður, merkimiðar á dökkum grunni |
| `--rau` | `#7C5A2E` | Merkimiðar og upphafsstafir á ljósum grunni, rönd á varúðartexta |
| `--varud-ljos` | `#F6EEDF` | Bakgrunnur varúðartexta |

`--sitrona` er aldrei textalitur á ljósum grunni (of lítil skerpa). Á `--mosi` hefur hann nægilega skerpu fyrir texta. Engin dökk útgáfa er gerð sérstaklega, því vefurinn er þegar að hluta dökkur.

## Letur

- **Schibsted Grotesk** (400, 500, 700): fyrirsagnir, valmyndir, takkar, merkimiðar og allt viðmót. Fyrirsagnir eru 700 með stafabil −0,03em.
- **Source Serif 4** (400, 400 skáletrað, 600): meginmál, inngangar, tilvitnanir og **latnesk heiti, alltaf skáletruð**.
- Bæði letrin eru hýst á vefnum sjálfum (ekki sótt frá Google við hverja heimsókn), vegna persónuverndar og hraða.

| Heiti | Stærð / línubil | Letur | Notkun |
|---|---|---|---|
| `--l-risi` | 108 / 1,0 (56 í síma) | Grotesk 700 | Forsíðufyrirsögn, heiti á jurtasíðu |
| `--l-1` | 88 / 1,0 (48) | Grotesk 700 | H1 annarra síðna |
| `--l-2` | 72 / 1,0 (34) | Grotesk 700 | Kaflaheiti |
| `--l-3` | 30 / 1,1 (22) | Grotesk 700 | Heiti í listum og spjöldum |
| `--l-inngangur` | 20 / 1,55 (19) | Serif 400 | Inngangar og tilvitnanir (skáletraðar) |
| `--l-meginmal` | 17 / 1,6 | Serif 400 | Meginmál |
| `--l-vidmot` | 15 / 1,4 | Grotesk 500 | Valmyndir, takkar, merkimiðar |
| `--l-smatt` | 14 / 1,4 | Grotesk 400 | Myndatextar, dagsetningar |

Stóra mánaðartalan („07“) á dagatalinu og í mánaðarkafla forsíðunnar er `--l-manudur` (240px, 136px í síma). Meginmál er að hámarki 68 stafir á línu. Töflur í meginmáli eru í Schibsted Grotesk (`--l-smatt`), vinstrijafnaðar, með `--strik` milli raða og `--mosi` undir haus, og skrunast lárétt ef þær komast ekki fyrir. Ekkert letur undir 12px, og reitir í formum eru 16px eða stærri.

## Bil og breidd

- Grunnur 8px.
- Spássía 60px á tölvu, 16px í síma. Efni fyllir breiddina upp að 1280px.
- Fletir (sections) hafa 72–110px bólstrun á tölvu og 24–44px í síma.
- Kaflar eru oft tveir dálkar: heiti með §-númeri vinstra megin, efni hægra megin, aðskilið með 1px striki. Vinstri dálkurinn er minnst 280px og breikkar ef langt orð í heitinu þarf meira pláss; undir 1100px fer heitið ofan á efnið. Myndir í Grasakörfunni eru skornar í 3:2.

## Einingar

- **Aðaltakki:** `--sitrona` bakgrunnur, `--blek` texti, Grotesk 500, hæð 48px, 0 horn. Lyftist 2px undir bendli.
- **Aukatakki:** gegnsær, 1px rammi í lit textans.
- **Tenglar:** 1px undirstrik sem fyllist frá vinstri undir bendli.
- **Valmynd:** textatenglar í `--krem` á `--mosi`. Virk síða er í `--sitrona` með 2px undirstriki. Undir 900px: hamborgaratákn (☰, verður ✕ þegar opið) sem opnar lista yfir alla breiddina (`<details>`, virkar án JS). Skjálesarar heyra „Valmynd“.
- **Merkimiðar yfir fyrirsögnum:** venjulegur texti (ekki hástafir), t.d. „§ II — Jurtabókin“ eða „Júlí · Sólmánuður“. Litur er `--sitrona` á dökkum grunni og `--rau` á ljósum.
- **Reitir í formum:** hæð 48px, 1px `--blek`-rammi, 0 horn. Við fókus fá þeir hvítan grunn, `--sitrona`-línu neðst og 2px `--mosi`-útlínu.
- **Fókus (öllum):** sýnileg útlína, aldrei fjarlægð.
- **Varúðartexti:** `--varud-ljos` bakgrunnur, 3px `--rau`-rönd vinstra megin, texti í `--blek`, byrjar á feitletruðu orði („Varúð:“). Ekkert tákn.
- **Tínsluræma:** 12 reitir með 3px bili. `--mosi` er tínslutími og `--strik` annars. Núverandi mánuður er `--sitrona` og slær í takt.
- **Listar:** mynd (4:3) + texti + tínsluræma í röð, aðskilið með 1px striki. Undir bendli birtist `--sitrona`-rönd og myndin stækkar örlítið.
- **Jurtaspjöld:** mynd 4:5, númer („Nr. 014“), heiti og latneskt heiti. Miðspjaldið er lægra en hin. Undir bendli birtist „Lesa síðuna“.
- **Jurtaborði:** nöfn og latnesk heiti renna þvert yfir síðuna á `--mosi-dokkur`. Hann stöðvast undir bendli.
- **Grasavís-spilið:** kremlitað spil (5:7) á `--mosi`-grunni, hallar 1,5° og hefur hart `--mosi-dokkur`-skuggaspjald. Það snýst inn þegar síðan opnast og ljósglampi fer yfir það öðru hvoru.
- **Síðufótur:** `--mosi`. Þar er „Jurtalind.“ í útlínuletri sem fyllist undir bendli, tenglar, samskiptaupplýsingar og lína um höfundarrétt og vefsmiðju (sjá SPEC.md).

## Hreyfing

- **Þegar síða opnast:**
  - Myndir renna inn með `clip-path`.
  - Fyrirsagnir koma fram úr móðu og stafabilið dregst saman.
  - Texti rennur upp.
- **Stöðug hreyfing:**
  - Myndir súma mjög hægt.
  - Gljái fer yfir stóru mánaðartöluna.
  - Hringmerki („Tínsludagatal · Júlí · Sólmánuður“) snýst.
  - Jurtaborðinn rennur. Hann stöðvast þegar bent er á hann eða tengill í honum fær fókus, og hvert nafn er tengill á síðu tegundarinnar.
  - Táknin á verkfæraspjöldunum anda: þau lyftast hægt um 3px á víxl.
- **Verkfæraspjöldin** eru mosagræn með sítrónugulum táknum. Þegar bent er á spjald lyftist það, dekkri grænn flötur rís upp í það, sítrónulína teygir sig eftir botninum, táknið hallar sér og ör rennur inn. Við skrun koma spjöldin fram hvert á eftir öðru.
- **Við skrun:** fletir renna mjúklega inn með `animation-timeline: view()`. Í vöfrum sem styðja það ekki birtist efnið strax.
- **Kornáferð:** fín filmukornáferð (SVG-suð) liggur yfir dökkum flötum og myndum.
- **`prefers-reduced-motion: reduce`** stöðvar alla hreyfingu og felur myndbönd, svo kyrrmynd birtist í staðinn. Þetta er skylda.
- Allt er í CSS. Engin hreyfing má krefjast JavaScript eða fela efni ef hún keyrir ekki: grunnstaðan er alltaf sýnileg og hreyfingin byrjar þaðan.

## Myndir og myndbönd

- **Ljósmyndir Guðnýjar eru aðalatriðið.** Forsíðan opnar á tveimur hálfum flötum með mynd eða myndbandi. Grænni slæðu er lagt yfir vinstri flötinn og kremlitaðri yfir þann hægri, svo fyrirsögnin lesist yfir báðum. Undir 900px er aðeins einn flötur (myndbandið eða vinstri myndin), um 78% af skjáhæðinni, með fyrirsögnina ofan á í `--krem` og slæðu sem dökknar niður á við.
- **Myndbönd** í bakgrunni eru án hljóðs, spilast í lykkju (`autoplay muted loop playsinline`) og hafa kyrrmynd (`poster`). Hvert myndband er undir 3 MB, í WebM og MP4.
- Hverri mynd á jurtasíðu fylgir myndatexti: hvað sést, staður (byggðarlag) og mánuður.
- Smámyndir í listum eru 4:3. Jurtaspjöld og jurtasíður eru 4:5.
- Myndir af Wikimedia Commons mega vera CC0, í almenningseigu, CC BY eða CC BY-SA. Undir hverri mynd með leyfi stendur lítil tilvísun (`.tilvisun`, `--text-sm`): „Mynd: höfundur · leyfi“ með tenglum. Myndir Guðnýjar koma smám saman í þeirra stað og þurfa enga tilvísun.
- Tákn eru aðeins notuð þar sem orð duga ekki (hljóð, upptaka). Þau eru einföld form og engin emoji.
