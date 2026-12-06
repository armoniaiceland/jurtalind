# Jurtalind: hönnun

Stefnan er **náttúrutímarit**: ákveðin uppbygging með dálkum og fínum strikum, eins og vandað tímarit, en hlý og róleg, og ljósmyndir Guðnýjar fá mest rými. Aðalliturinn er dökkgrænn mosi.

Stefnan byggir á tillögum sem við skoðuðum á hönnunarfleti og á vali Stefáns (6. desember 2026), ekki á samanburði við aðra vefi. Guðný á eftir að samþykkja hana (sjá SPEC.md, kafla 11). Allur kóði notar nöfnin hér að neðan sem CSS-breytur í `public/style.css`, aldrei hrá gildi.

## Það sem við forðumst

Rúnuð horn, skugga, litaskil (gradients), „pillur“ utan um flokka, þrjú eins spjöld í röð, tákn inni í kössum, hástafamiða yfir fyrirsögnum, örvar á eftir hverjum tengli, emoji og allt sem er miðjað af vana.

## Merki

- **Orðmerki:** „Jurtalind“ í Schibsted Grotesk 700, stafabil −0,03em, í `--blek`. Punkturinn yfir i-inu er vatnsdropi (lindin) í `--mosi`. Á `--mosi`-grunni er orðið í `--pappir-2` og dropinn ljósgrænn (`#C9D9C2`).
- Enginn undirtitill í merkinu. Nafn Guðnýjar kemur fram á um-síðunni og í síðufæti.
- **Lítið tákn (favicon, 16–48 px):** hvítt J á `--mosi`-ferningi.
- Merkið er teiknað sem SVG (`public/merki.svg`, `public/favicon.svg`) en ekki sett saman úr letri á vefnum, svo það líti eins út alls staðar.
- Tillögurnar og valið merki eru á hönnunarfletinum („Merki – fjórar tillögur“, tillaga 4). Hönnuður gæti fínpússað dropann og stafabilið.

## Litir

| Breyta | Gildi | Hlutverk |
|---|---|---|
| `--pappir` | `#FFFFFF` | Bakgrunnur |
| `--pappir-2` | `#F3F2EE` | Svæði sem þurfa að skera sig frá (síðufótur, myndastaðgenglar, valið atriði) |
| `--strik` | `#D6D4CC` | Fín strik milli atriða í listum |
| `--blek` | `#1C1F1A` | Texti, og þykka strikið undir haus síðunnar |
| `--blek-2` | `#4D524A` | Aukatexti: inngangar, myndatextar |
| `--blek-3` | `#6B7066` | Smátexti og rammar um reiti (≥ 4,5:1 á hvítu) |
| `--mosi` | `#2F4A32` | Aðallitur: takkar, virkur tengill í valmynd, fókus, tínsluræmur |
| `--mosi-dokkur` | `#233826` | Takki undir bendli eða í notkun |
| `--mosi-ljos` | `#E5EBE2` | Valinn mánuður, valin sía |
| `--varud` | `#8A5A12` | Aðeins varúðartextar (eitraðar tegundir, sveppir, notkun) |
| `--varud-ljos` | `#F6EEDF` | Bakgrunnur varúðartexta |
| `--villa` | `#A2321F` | Villuboð í formum (admin) |

Enginn annar litur er notaður. Litirnir á síðunni koma úr ljósmyndunum. Engin dökk útgáfa í áfanga 1.

## Letur

- **Schibsted Grotesk** (400, 500, 700): fyrirsagnir, valmyndir, takkar, myndatextar og allt viðmót. Hún ræður vel við íslenska stafi og hefur skýran, norrænan svip.
- **Source Serif 4** (400, 400 skáletrað, 600): meginmál í greinum, jurtasíðum og uppskriftum, og **latnesk heiti, alltaf skáletruð**.
- Bæði letrin eru hýst á vefnum sjálfum (ekki sótt frá Google við hverja heimsókn), vegna persónuverndar og hraða.

| Heiti | Stærð / línubil | Letur | Notkun |
|---|---|---|---|
| `--l-risi` | 64 / 1,0 (40 í síma) | Grotesk 700, −0,02em | Fyrirsögn forsíðu og jurtasíðu |
| `--l-1` | 46 / 1,05 (32) | Grotesk 700 | H1 annarra síðna |
| `--l-2` | 34 / 1,1 (26) | Grotesk 500 | H2, kaflaheiti |
| `--l-3` | 26 / 1,2 (22) | Grotesk 500 | H3, heiti í listum |
| `--l-inngangur` | 21 / 1,5 (19) | Serif 400 | Inngangar |
| `--l-meginmal` | 18 / 1,6 | Serif 400 | Meginmál |
| `--l-vidmot` | 16 / 1,4 | Grotesk 400/500 | Valmyndir, takkar, reitir, listar |
| `--l-smatt` | 14 / 1,4 | Grotesk 400 | Myndatextar, dagsetningar, staður |

Meginmál er að hámarki 68 stafir á línu (`max-width: 68ch`). Ekkert letur undir 14px. Reitir í formum eru 16px eða stærri (svo símar stækki ekki síðuna).

## Bil og breidd

- Grunnur 8px: `4 8 12 16 24 32 48 64 96`.
- Breidd efnis að hámarki 1200px, með 32px spássíu (16px í síma).
- Bil milli hluta á síðu: 64px (40px í síma). Bil innan hluta: 24px.
- Síður eru í dálkum: á tölvu oftast 2/3 + 1/3 eða tveir jafnir, aðskildir með 1px `--strik` eða bara rými. Í síma er allt í einum dálki.

## Form og dýpt

- **Horn: 0 alls staðar.** Engir skuggar.
- Strik: 1px `--strik` milli atriða í listum, 2px `--blek` aðeins undir haus síðunnar og fyrir ofan síðufót.

## Einingar

- **Aðaltakki:** `--mosi`, hvítur texti, Grotesk 500 16px, hæð 48px, bólstrun 0 24px. Undir bendli `--mosi-dokkur`.
- **Aukatakki:** gegnsær, 1px `--blek`-rammi, `--blek`-texti.
- **Hljóðlátur takki:** undirstrikaður texti, eins og tengill.
- **Fókus (öllum):** 2px útlína í `--mosi`, 2px frá. Aldrei fjarlægð.
- **Óvirkt:** `--pappir-2` bakgrunnur, `--blek-3` texti.
- **Tenglar:** `--blek`, 1px undirstrik 3px fyrir neðan, `--mosi` undir bendli. Engar örvar.
- **Reitir:** hæð 48px, 1px `--blek-3`-rammi, 0 horn. Við fókus 2px `--mosi`. Merkimiði fyrir ofan, alltaf sýnilegur.
- **Valmynd:** textatenglar í einni röð. Virk síða er undirstrikuð með 2px `--mosi`. Í síma: „Valmynd“ sem opnar lista (`<details>`, virkar án JS).
- **Listar í stað spjalda:** atriði eru mynd + texti í röð, aðskilin með 1px `--strik`. Engir rammar eða bakgrunnur utan um atriði.
- **Varúðartexti:** `--varud-ljos` bakgrunnur, 1px `--varud`-rammi, texti í `--blek`, byrjar á feitletruðu orði („Varúð:“). Ekkert tákn.
- **Tínsluræma:** 12 reitir, `--mosi` fyrir tínslutíma, `--pappir-2` annars, 2px bil, 0 horn.
- **Grasavís-spilið:** eini staðurinn með stórum litfleti (`--mosi`, ljós texti). Spilið er ferhyrnt, hlutföll eins og spilastokkur (5:7).
- **Síðufótur:** `--pappir-2` bakgrunnur, 2px `--blek`-strik fyrir ofan.

## Myndir og tákn

- **Ljósmyndir Guðnýjar eru aðalatriðið.** Forsíða og jurtasíður opna á stórri mynd í fullri breidd efnis, hlutföll 3:2 (landslag) eða 4:5 (planta). Aldrei rúnuð horn, aldrei texti ofan á mynd.
- Hverri mynd fylgir myndatexti í `--l-smatt`: hvað sést, staður (byggðarlag) og mánuður.
- Smámyndir í listum: 4:3, 96px eða 120px breiðar.
- Tákn aðeins þar sem orð duga ekki (spila hljóð, valmynd í síma): einföld línutákn, 1,5px strik, í `--blek`. Engin emoji.
