# Jurtalind: verklýsing

*Fyrri vinnuheiti: Grasamál, Grasagudda.*

Íslenskur jurtavefur Guðnýjar (grasalæknir, útskrifuð eftir tveggja ára nám hjá Skóla grasakonunnar). Starfsheitið á vefnum er „grasalæknir“, en þjónustan heldur nafninu „Spurðu grasakonuna“. Stefán er tæknimaðurinn og smíðar vefinn og bakendann.
Þetta skjal er grunnurinn fyrir vinnu í Claude Code. `CLAUDE.md` vísar í það.

---

## 1. Hugmyndin í stuttu máli

Persónulegur jurtavefur þar sem fólk kynnist jurt á göngu og prófar svo að búa eitthvað til úr henni heima. Sérstaðan er Guðný sjálf: hennar myndir, rödd, tilraunir og árstíðirnar á Suðurlandi. Með tímanum verður vefurinn líka yfirgripsmikil, leitarhæf skrá yfir nytjajurtir og sveppi Íslands.

- **Nafn:** Jurtalind. Merkið er orðmerki án undirtitils (sjá DESIGN.md). Nafn Guðnýjar kemur fram á um-síðunni og í síðufæti.
- **Síðufótur:** samskiptaupplýsingar (Armonia ehf, armonia@armonia.is sem `mailto:`-tengill), „© {ár} Armonia ehf. Allur réttur áskilinn.“ og „Vefur smíðaður af vefsmidja.is“ með tengli á https://vefsmidja.is. Textinn er í `src/i18n/is.ts`.
- **Lén:** jurtalind.is, í loftinu frá 7. desember 2026 (Cloudflare-aðgangur Armonia). www.jurtalind.is vísar á jurtalind.is. Nafnið hefur enga sérstafi, svo eitt lén nægir.
- **Erlent nafn:** kemur síðar, sjá kafla 4a. herbora.is var skoðað og er líka óskráð, en ekkert hefur verið ákveðið.
- **Fyrsta færslan:** „Manstu lyktina af blóðbergi?“ Ein mynd, rödd Guðnýjar í hálfa mínútu og spurningin „Hvert ferðu í huganum þegar þú finnur þessa lykt?“
- **Fyrstu þrjár jurtirnar:** blóðberg, vallhumall og brenninetla

### Efnishlutar
| Hluti | Innihald | Áfangi |
|---|---|---|
| **Jurtabókin** | Ein síða á hverja jurt eða svepp: íslenskt og latneskt heiti, myndir, einkenni, búsvæði, tínslutími, hvað ber að varast (t.d. líkar tegundir), fróðleikur og þjóðtrú. Tenglar á uppskriftir sem nota tegundina. Byggir á tegundaskránni (kafli 6b). | 1 |
| **Grasakarfan** | Árstíðabundin dagbók (bloggið): stuttar færslur með mynd, dagsetningu og stað, settar inn úr símanum. | 1 |
| **Jurtasmiðjan** | Uppskriftir að tei, kryddsalti, olíum, smyrslum og baðvörum. Hægt að sía eftir jurt eða tegund. | 1 |
| **Greinar** | Lengri greinar um grasafræði og náttúru almennt: búsvæði, árstíðir, mosa, sveppi, sögu og þjóðtrú. Flokkar og tengsl við tegundir. | 1 |
| **Grasavís** | Jurtaspil: gesturinn dregur eitt spil, sem snýst við og sýnir íslenska jurt með heilræði og spurningu. Sjá kafla 6a. | 1 |
| **Raddir úr grasinu** | Stuttar raddklippur. Fyrst bara frá Guðnýju, síðar líka innsendar minningar almennings. | 1 / 3 |
| **Nytjajurtaskráin** | Allar nytjajurtir og sveppir Íslands, leitarhæf eftir heitum, nytjum, tínslumánuði og ætt. Flestar tegundir eru stutt skráning, sumar fá fulla síðu í Jurtabókinni. Sjá kafla 6b. | 2 |
| **Greining** | „Hvaða jurt er þetta?“: gesturinn velur einkenni (blómlit, blaðgerð, búsvæði, mánuð) og fær tegundir sem passa. Sjá kafla 6b. | 2 |
| **Hefðbundin notkun** | Leit eftir einkennum fólks („kvef“) sem sýnir jurtir sem hafa hefðbundið verið notaðar við því, með heimild, varúð og fyrirvara. Ekki læknisráð. Sjá kafla 6c. | 2 |
| **Upplýsingasíður** | Almennar síður sem Guðný stýrir, t.d. „Að tína af virðingu“, „Að þurrka jurtir“, „Varúð við sveppatínslu“ og fyrirvarinn við notkunartextana. | 2 |
| **Tínsludagatalið** | Hvað er hægt að tína núna, og hvenær á að tína hverja tegund. Mánuð fyrir mánuð, eftir hlutum jurtarinnar (blöð, blóm, rætur, ber). Sjá kafla 6g. | 2 |
| **Leikurinn** | „Hvaða jurt er þetta?“: mynd og svarmöguleikar, síðan rétta svarið og einkenni sem hefði hjálpað. Sjá kafla 6e. | 2 |
| **Kortið** | Almenningur merkir fundi jurta og sveppa (og blómgun). Guðný fer yfir. Birt gróft, aldrei nákvæmur punktur. Sjá kafla 6d. | 3 |
| **Spjall** | Gervigreindarspjall sem svarar út frá efni vefsins og vísar á síður hans. Sjá kafla 6f. | 3 |

### Utan verksviðs
- Ekkert WordPress og ekkert tilbúið vefumsjónarkerfi
- Engir notendaaðgangar fyrir almenning og engar athugasemdir
- Engin vefverslun (námskeið og hljóðheilunartímar eru á armonia.is og vefurinn tengir bara þangað). Undantekning: gestir geta sent Guðný Láru ósk um tíma hjá grasakonunni (6i, ákveðið 10. desember 2026); engin greiðsla fer fram á vefnum. Prentaður jurtastokkur er hugmynd til framtíðar og ekki hluti af vefnum.
- Engin læknisráð, engar sjúkdómsgreiningar og engin staðfesting á því að tegund sé æt

---

## 2. Tæknistakkur

| Hluti | Val |
|---|---|
| Keyrsla | Einn **Cloudflare Worker** (TypeScript) |
| Rammi | **Hono**, með Hono JSX fyrir HTML-útgáfu bæði opinbera vefsins og admin |
| Gagnagrunnur | **D1** (`DB`) |
| Myndir og hljóð | **R2** (`MEDIA`) |
| Kyrrstæðar skrár | `public/` (CSS, letur, sjálfgefið myndband, lítið JS fyrir admin, skjöl í `public/skjol/` eins og ritgerð Guðnýjar sem PDF) er sent í R2 undir `vefur/` með `scripts/kyrrt.mjs` og Workerinn sendir það áfram (`src/routes/kyrrt.ts`). Workers Static Assets er ekki notað, því upphleðsla þess fer ekki í gegnum proxy-ið í skýjaumhverfi Claude Code. |
| Hönnun | Sjá [DESIGN.md](DESIGN.md): litir, letur, bil og einingar sem CSS-breytur í `public/style.css`. Letrið er hýst á vefnum sjálfum. |
| Innskráning | **Cloudflare Access** (Zero Trust) fyrir framan `/admin*` og `/api*`, kóði í tölvupósti. Workerinn staðfestir auðkennið sjálfur með `jose` (sjá kafla 3). |
| Markdown | `marked` með hráu HTML óvirku. Úttak hreinsað. |
| Talgreining (valfrjálst) | Whisper-líkan í Workers AI (`AI`) fyrir drög að texta með hljóðklippum |
| Ruslpóstsvörn (áfangi 3) | Cloudflare Turnstile |
| Kort (áfangi 3) | Leaflet eða sambærilegt. Kortagrunnur óákveðinn (sjá kafla 11). |
| Spjall (áfangi 3) | Líkan óákveðið. Þarf að ráða vel við íslensku (sjá kafla 6f). |

Lágmarks JavaScript í vafranum: aðeins það sem þarf til myndminnkunar, hljóðupptöku og forskoðunar í admin. Opinberi vefurinn á að virka án JavaScript, Grasavís, greining, leit, leikurinn og spjallið þar með talin. Undantekningin er kortið sjálft, en sömu upplýsingar eru líka til sem venjuleg síða án JS. Streymandi spjallsvör eru viðbót fyrir þá sem hafa JS.

---

## 3. Arkitektúr

```
Vafri ──► Worker (Hono)
            ├─ /                 opinberar síður (SSR úr D1)
            ├─ /m/<key>          myndir og hljóð úr R2 (löng skyndiminnisgeymsla)
            ├─ /admin/*          ritstjórnarviðmót  ┐
            └─ /api/*            JSON-API            ┘ varið af Cloudflare Access
          D1 (efni) · R2 (miðlar) · Workers AI (valfrjálst) · spjalllíkan (áfangi 3)
```

### Innskráning
- Hlekkurinn **„Breyta“** neðst í síðufæti vísar á admin. Á efnissíðum vísar hann beint á ritstjórnarform þeirrar síðu (t.d. `/admin/greinar/3`). Slóðin er sú sama fyrir alla gesti, svo síðan má vera í skyndiminni.
- **Cloudflare Access** application á `jurtalind.is/admin*` og `jurtalind.is/api*`. Innskráning með kóða í tölvupósti (One-time PIN). Aðgangur aðeins fyrir stefan@tolvuadstod.is, vetrarkvold@gmail.com og armoniaiceland@gmail.com. Ákveðið 7. desember 2026, eftir að lykilorð hafði verið prófað í stuttan tíma.
- Workerinn **staðfestir líka** `Cf-Access-Jwt-Assertion` hausinn (`jose`, RS256) gegn `https://<team>.cloudflareaccess.com/cdn-cgi/access/certs` og athugar `aud`, `iss` og gildistíma. Netfangið í tókninu þarf auk þess að vera á listanum `ACCESS_NETFONG`. Hann treystir aldrei bara því að Access sé fyrir framan.
- Uppsetning: teymi `proud-dawn-c72b.cloudflareaccess.com`, forritið „Jurtalind ritstjórn“ (slóðir `jurtalind.is/admin*` og `jurtalind.is/api*`), stefnan „Ritstjórar Jurtalindar“ með netföngunum þremur, innskráning gildir í 30 daga. Innskráningarleiðir: kóði í tölvupósti (One-time PIN) og Cloudflare-innskráning fyrir meðlimi aðgangsins.
- www.jurtalind.is vísar á jurtalind.is áður en nokkuð annað gerist, og workers.dev-slóðin er óvirk, svo ekki er hægt að komast fram hjá Access.
- Ef `ACCESS_TEAM_DOMAIN` eða `ACCESS_AUD` vantar er öllum hafnað (lokast, opnast ekki).
- Útskráning: `/cdn-cgi/access/logout`.
- **CSRF:** middleware hafnar öllum `POST`/`PUT`/`DELETE` á `/admin` og `/api` sem koma með `Origin` (eða `Sec-Fetch-Site`) frá öðrum vef.
- Í staðbundinni þróun: framhjáhlaup aðeins ef `ENVIRONMENT === "dev"` og `ACCESS_AUD` er tómt. Má aldrei virka í framleiðslu.

### Skyndiminni
- Opinberar síður: `Cache-Control: public, max-age=60`. Breytingar sjást innan mínútu.
- **Undantekningar** með `Cache-Control: no-store`: `/grasavis/draga`, `/leikur` (ný spurning í hvert sinn) og `/spjall`.
- Miðlar á `/m/*`: `Cache-Control: public, max-age=31536000, immutable`. R2-lyklar breytast aldrei, ný skrá fær nýjan lykil.


### Samskipti við lesendur (áfangi 3)

`migrations/0006_samskipti.sql` bætir við `spurningar` (birt aðeins með `svar_md`), `athugasemdir` (`efni` = grein, uppskrift eða tegund og `efni_id`, án erlends lykils) og `innsendingatakmork` (SHA-256 af IP-tölu og degi, eytt eftir sólarhring). Báðar töflurnar hafa sömu dálka og `innsendingar` fyrir stöðu, samþykki og `eydingarlykill`, auk `birt_at`. Sjá 6h.

---

## 4. Gagnalíkan (D1)

Tímar eru vistaðir sem ISO 8601 strengir (UTC). Langir textar í Markdown (`*_md`).
Flutningar (migrations) í `migrations/` og keyrðir með `wrangler d1 migrations apply`.

**Tegundaskráin er grunnurinn.** Ein tafla, `tegundir`, geymir bæði jurtir og sveppi. Allt annað (uppskriftir, greinar, dagbók, spil, notkun, fundir á korti, leikurinn og spjallið) vísar í hana. Hver tegund er annaðhvort stutt skráning (birtist bara í skránni) eða full síða í Jurtabókinni (`sida = 1`). Guðný getur hvenær sem er gert skráningu að fullri síðu án tvítekningar.

```sql
-- migrations/0001_init.sql

CREATE TABLE myndir (
  id          INTEGER PRIMARY KEY,
  r2_key      TEXT NOT NULL UNIQUE,      -- t.d. "myndir/2026/12/<uuid>.webp"
  r2_key_litil TEXT,                     -- smámynd, ~600px
  alt         TEXT NOT NULL DEFAULT '',
  breidd      INTEGER,
  haed        INTEGER,
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);
-- Bætt við í 0003_myndir_hofundur.sql: höfundur og leyfi myndar (sjá kafla 6)
--   hofundur TEXT, leyfi TEXT ("CC BY-SA 4.0"), leyfi_slod TEXT, heimild_slod TEXT
-- Allt NULL = mynd Guðnýjar, engin tilvísun birt.

CREATE TABLE hljod (
  id          INTEGER PRIMARY KEY,
  r2_key      TEXT NOT NULL UNIQUE,
  mime        TEXT NOT NULL,             -- audio/webm eða audio/mp4 (Safari)
  lengd_sek   REAL,
  texti       TEXT,                      -- uppskrift talaðs máls, yfirfarin af Guðnýju
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);

CREATE TABLE tegundir (
  id              INTEGER PRIMARY KEY,
  slug            TEXT NOT NULL UNIQUE,  -- "blodberg"
  riki            TEXT NOT NULL DEFAULT 'jurt' CHECK (riki IN ('jurt','sveppur')),
  heiti           TEXT NOT NULL,         -- "Blóðberg"
  latneskt_heiti  TEXT,                  -- "Thymus praecox subsp. arcticus"
  onnur_heiti     TEXT,                  -- gömul og staðbundin heiti, kommuaðskilin
  aett            TEXT,                  -- "Varablómaætt (Lamiaceae)"
  leit            TEXT NOT NULL DEFAULT '', -- heiti + latneskt + önnur heiti, lágstafir án sérstafa (sjá 6b). Uppfært í kóða.
  stutt_lysing    TEXT,                  -- ein til tvær setningar fyrir skrána, venjulegur texti
  sida            INTEGER NOT NULL DEFAULT 0 CHECK (sida IN (0,1)), -- 1 = full síða í Jurtabókinni
  inngangur_md    TEXT,
  einkenni_md     TEXT,                  -- útlitseinkenni sem frjáls texti (leitarhæf einkenni eru í `eiginleikar`, áfangi 2)
  busvaedi_md     TEXT,
  tinsla_fra      INTEGER CHECK (tinsla_fra BETWEEN 1 AND 12),
  tinsla_til      INTEGER CHECK (tinsla_til BETWEEN 1 AND 12),
  varast_md       TEXT,                  -- líkar tegundir, eituráhrif, varúð
  frodleikur_md   TEXT,                  -- þjóðtrú, saga, heimildir
  forsidumynd_id  INTEGER REFERENCES myndir(id) ON DELETE SET NULL,
  hljod_id        INTEGER REFERENCES hljod(id) ON DELETE SET NULL,
  stada           TEXT NOT NULL DEFAULT 'drog' CHECK (stada IN ('drog','birt')),
  birt_at         TEXT,
  created_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now')),
  updated_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);

CREATE TABLE tegund_myndir (
  tegund_id  INTEGER NOT NULL REFERENCES tegundir(id) ON DELETE CASCADE,
  mynd_id    INTEGER NOT NULL REFERENCES myndir(id) ON DELETE CASCADE,
  rod        INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (tegund_id, mynd_id)
);

-- Nytjar tegundar, fyrir síur í skránni. Fylgir með strax því skráin byggir á henni.
CREATE TABLE nytjar (
  tegund_id  INTEGER NOT NULL REFERENCES tegundir(id) ON DELETE CASCADE,
  nytjar     TEXT NOT NULL CHECK (nytjar IN ('te','matur','krydd','laekningar','litun','fodur','bad','annad')),
  PRIMARY KEY (tegund_id, nytjar)
);

CREATE TABLE uppskriftir (
  id              INTEGER PRIMARY KEY,
  slug            TEXT NOT NULL UNIQUE,
  titill          TEXT NOT NULL,
  tegund          TEXT NOT NULL CHECK (tegund IN ('te','krydd','olia','smyrsl','bad','drykkur','annad')),
  inngangur_md    TEXT,
  hraefni_md      TEXT,
  adferd_md       TEXT,
  vinnubok_md     TEXT,                  -- "Úr vinnubókinni": hvernig gekk, hvað myndi ég gera öðruvísi
  undirbuningur_min INTEGER,            -- mínútur (migration 0016), fyrir prepTime í Recipe-gögnum
  eldun_min       INTEGER,               -- mínútur, fyrir cookTime; biðtími (bleyti, yfir nótt) ekki talinn
  forsidumynd_id  INTEGER REFERENCES myndir(id) ON DELETE SET NULL,
  stada           TEXT NOT NULL DEFAULT 'drog' CHECK (stada IN ('drog','birt')),
  birt_at         TEXT,
  created_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now')),
  updated_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);

CREATE TABLE uppskrift_tegund (
  uppskrift_id  INTEGER NOT NULL REFERENCES uppskriftir(id) ON DELETE CASCADE,
  tegund_id     INTEGER NOT NULL REFERENCES tegundir(id) ON DELETE CASCADE,
  PRIMARY KEY (uppskrift_id, tegund_id)
);

CREATE TABLE dagbok (
  id          INTEGER PRIMARY KEY,
  dags        TEXT NOT NULL,             -- YYYY-MM-DD (staðardagsetning, ekki UTC)
  stadur      TEXT,                      -- "Grímsnes": byggðarlag, aldrei nákvæm hnit
  texti_md    TEXT,
  tegund_id   INTEGER REFERENCES tegundir(id) ON DELETE SET NULL,
  mynd_id     INTEGER REFERENCES myndir(id) ON DELETE SET NULL,
  hljod_id    INTEGER REFERENCES hljod(id) ON DELETE SET NULL,
  stada       TEXT NOT NULL DEFAULT 'birt' CHECK (stada IN ('drog','birt')),
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);

CREATE TABLE greinar (
  id              INTEGER PRIMARY KEY,
  slug            TEXT NOT NULL UNIQUE,
  titill          TEXT NOT NULL,
  flokkur         TEXT NOT NULL CHECK (flokkur IN ('grasafraedi','busvaedi','arstidir','sveppir','saga','thjodtru','pistill','annad')),
  inngangur_md    TEXT,                  -- stutt, birtist í listum
  meginmal_md     TEXT,
  heimildir_md    TEXT,
  forsidumynd_id  INTEGER REFERENCES myndir(id) ON DELETE SET NULL,
  stada           TEXT NOT NULL DEFAULT 'drog' CHECK (stada IN ('drog','birt')),
  birt_at         TEXT,
  created_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now')),
  updated_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);

CREATE TABLE grein_tegund (
  grein_id   INTEGER NOT NULL REFERENCES greinar(id) ON DELETE CASCADE,
  tegund_id  INTEGER NOT NULL REFERENCES tegundir(id) ON DELETE CASCADE,
  PRIMARY KEY (grein_id, tegund_id)
);

-- Grasavís: eitt spil á hverja tegund (í bili). Stuttir textar, venjulegur texti, ekki Markdown.
CREATE TABLE spil (
  id              INTEGER PRIMARY KEY,
  slug            TEXT NOT NULL UNIQUE,  -- "mariustakkur-ad-thiggja"
  tegund_id       INTEGER NOT NULL REFERENCES tegundir(id) ON DELETE RESTRICT,
  thema           TEXT NOT NULL,         -- "Að þiggja"
  sjon            TEXT NOT NULL,         -- það sem sést á jurtinni: "Í fellingum blaðsins hvílir tær vatnsdropi."
  heilraedi       TEXT NOT NULL,
  spurning        TEXT NOT NULL,         -- "Spurning jurtarinnar"
  mynd_id         INTEGER REFERENCES myndir(id) ON DELETE SET NULL,  -- annars forsíðumynd tegundarinnar
  hljod_id        INTEGER REFERENCES hljod(id) ON DELETE SET NULL,   -- "Hlustaðu á jurtina"
  stada           TEXT NOT NULL DEFAULT 'drog' CHECK (stada IN ('drog','birt')),
  created_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now')),
  updated_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);

-- Áfangi 3, tafla búin til strax svo seinna þurfi ekki að breyta skemanu.
-- 'minning' = raddminning um tegund. 'fundur' = fundur á korti (blómgun er fundur með blomgun = 1).
CREATE TABLE innsendingar (
  id                 INTEGER PRIMARY KEY,
  tegund             TEXT NOT NULL CHECK (tegund IN ('minning','fundur')),
  tegund_id          INTEGER REFERENCES tegundir(id) ON DELETE SET NULL,
  nafn               TEXT,               -- valfrjálst, birtist ef gefið
  byggdarlag         TEXT,
  reitur             TEXT,               -- grófur kortareitur, aldrei nákvæm hnit (sjá 6d)
  blomgun            INTEGER NOT NULL DEFAULT 0 CHECK (blomgun IN (0,1)),
  texti              TEXT,               -- venjulegur texti, ALDREI Markdown/HTML
  dags_athugunar     TEXT,               -- fyrir fundi
  hljod_id           INTEGER REFERENCES hljod(id) ON DELETE SET NULL,
  mynd_id            INTEGER REFERENCES myndir(id) ON DELETE SET NULL,
  netfang            TEXT NOT NULL,      -- aldrei birt, til að hafa samband eða eyða
  samthykki_birting  INTEGER NOT NULL CHECK (samthykki_birting = 1),
  samthykki_at       TEXT NOT NULL,
  eydingarlykill     TEXT NOT NULL UNIQUE, -- tilviljanakenndur tókn í staðfestingarpósti
  stada              TEXT NOT NULL DEFAULT 'bidur' CHECK (stada IN ('bidur','birt','hafnad')),
  created_at         TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);

-- Fastur texti vefsins sem Guðný getur breytt í admin (fyrirsagnir, inngangar, um-texti, síðufótur).
-- Sjálfgefin gildi og listi yfir lykla eru í src/i18n/is.ts. Röð hér gildir í stað sjálfgefna gildisins.
CREATE TABLE textar (
  lykill      TEXT PRIMARY KEY,          -- "forsida.titill_a"
  gildi       TEXT NOT NULL,
  updated_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);

-- Myndir vefsins sem hægt er að skipta út í admin (t.d. myndirnar efst á forsíðunni).
-- Lyklarnir eru skilgreindir í src/i18n/is.ts. Engin röð = sjálfgefin mynd úr public/.
CREATE TABLE vefmyndir (
  lykill      TEXT PRIMARY KEY,          -- "forsida.vinstri"
  mynd_id     INTEGER NOT NULL REFERENCES myndir(id) ON DELETE CASCADE,
  updated_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);

CREATE INDEX idx_tegundir_stada     ON tegundir(stada, riki);
CREATE INDEX idx_tegundir_leit      ON tegundir(leit);
CREATE INDEX idx_uppskriftir_stada  ON uppskriftir(stada, tegund);
CREATE INDEX idx_dagbok_dags        ON dagbok(dags DESC);
CREATE INDEX idx_greinar_stada      ON greinar(stada, flokkur);
CREATE INDEX idx_spil_stada         ON spil(stada);
CREATE INDEX idx_innsendingar_stada ON innsendingar(stada, tegund, created_at);
```

`updated_at` er uppfært í kóðanum við hverja vistun (ekki með trigger). Sama á við um `tegundir.leit`.

`spil.tegund_id` er `NOT NULL` og `ON DELETE RESTRICT`: spil án tegundar er ekki til, og ekki er hægt að eyða tegund sem á spil. Spil má hins vegar birta þótt tegundin hafi ekki fulla síðu eða sé enn í drögum. Þá er tengillinn „Kynnstu …“ einfaldlega falinn.

`uppskriftir.tegund` er tegund uppskriftar (te, krydd …), ekki tegund í tegundaskránni. Nafnið helst óbreytt.

### Gamlar jurtabækur

```sql
-- migrations/0004_baekur.sql
CREATE TABLE bokasidur (
  bok    TEXT NOT NULL,     -- slug bókarinnar, t.d. "grasnytjar"
  sida   INTEGER NOT NULL,  -- blaðsíðunúmer í PDF-skránni
  texti  TEXT NOT NULL,     -- ljóslesinn texti
  leit   TEXT NOT NULL,     -- normaliseraður texti (bokaleitartexti: án sérstafa, z = s)
  PRIMARY KEY (bok, sida)
);
```

Bækurnar sjálfar (heiti, höfundur, lýsing, slóðir) eru fastar í `src/lib/baekur.ts` og `src/i18n/is.ts`. PDF-skrárnar frá Bækur.is (Landsbókasafn Íslands – Háskólabókasafn, almenningseign) eru línulegar (`qpdf --linearize`) svo vafrinn opni stakar síður án þess að sækja alla skrána. Þær eru of stórar fyrir git og eru settar beint í R2 undir `vefur/skjol/` (sjá `scripts/flytja-inn-baekur.mjs`). Textinn er ljóslesinn með Tesseract: *Grasnytjar* með `frak2021` (líkan UB Mannheim fyrir gotneskt letur, `scripts/ljoslestur/`), *Íslenzk grasafræði* með íslensku líkani (`isl`). *Flóra Íslands* (Stefán Stefánsson, 1901; höfundur lést 1921) er skönnun Wellcome Collection á archive.org (`b28093033`), lesin með `isl` á 300 pát; síður sem eru aðeins bókasafnsmerki eða auðar eru tómar. *Bygging og líf plantna* (Helgi Jónsson, 1906–1907; höfundur lést 1925) er skönnun University of Toronto á archive.org (`byggingoglfplant00jnss`), lesin á sama hátt. *Um íslenzkar drykkurtir* (Alexander Bjarnason bóndi, Akureyri 1860) er skönnun Landsbókasafns sem Bækur.is sýnir, sótt af archive.org (`Umislenzkardrykkf73ac993-3f91-44f4-8bb2-658f47ef32dcv0AlexReyk`); hún er prentuð með latnesku letri og textinn er textalag skönnunarinnar sjálfrar, eftir síðum (`pdftotext`). Hver bók hefur `uppruni` (slóð og merki, Bækur.is eða archive.org) í `src/lib/baekur.ts`. Þar sem `frak2021` þekkir ekki íslenska stafi lagar `scripts/lagfaera-baekur.mjs` lesturinn eftir á: broddstafir sem það les sem tvípunkt (goͤdr → gódr), p/P → þ/Þ í byrjun íslenskra orða (ekki latneskra heita), oe → æ, langa s-ið lesið sem f (feinna → seinna) þar sem bækurnar sjálfar sýna að s-myndin er rétt, og ruslstafir. Gamla stafsetningin (siálf, nordri, optaz) heldur sér; leitin jafnar i og j, z og s. Í `texti` haldast málsgreinar (auð lína á milli), línur innan málsgreinar eru sameinaðar og orð sem skiptust milli lína sett saman; langa s-ið (ſ) er gert að venjulegu s. Leitin notar `LIKE` á `leit` og krefst allra orðanna. Síður sem hafa verið prófarkalesnar á móti myndunum eru í `data/baekur/profarkalestur/grasnytjar.json` (síðunúmer → texti) og ganga framar sjálfvirku leiðréttingunni. Þar er ø prentsins skrifað ö í íslenskum texta en helst í dönskum og norskum heitum, sem leitin jafnar við o; griporð neðst á síðu og arkarmerki eru felld burt en blaðsíðutal bókarinnar heldur sér. Grasakonan hefur auk þess valið orð í Grasnytjum sem eru færð til nútímastafsetningar (þat → það, miog → mjög, qvef → kvef, druckid → drukkið o.s.frv.); listinn er í `data/baekur/profarkalestur/ordaskipti.json` og er beitt síðast, á heil orð, með `scripts/ordaskipti.mjs`. Síðan er d gert að ð þar sem það á við (`scripts/eth.mjs`): á eftir sérhljóða, r, g, f eða v, ekki fremst í orði né í dd, nd eða ld, og ekki í erlendum eða latneskum heitum; broddur sem ljóslesturinn missti er settur aftur þegar broddmyndin er mun algengari í bókinni (god → góð). Önnur gömul stafsetning heldur sér.


**Kynningarmyndband** (17. desember 2026): á síðu *Rætur þekkingar* og í flipanum „Fræðirit og ritgerðir“ er kynning Guðnýjar á YouTube. Hún er smámynd sem geymd er á vefnum (`/myndir/myndband-raetur-thekkingar-2.webp`) með spilunarhnappi og tengli á YouTube, ekki innfellt myndband: ekkert er sótt frá YouTube fyrr en smellt er, svo vefurinn er áfram án vafrakaka og CSP óbreytt. Myndböndin eru skráð eftir slug bókar í `vefur.baekur.myndband.listi`.
### Viðbætur í áfanga 2 Myndbandið birtist líka efst í greininni `raetur-thekkingar-tiu-islenskar-laekningajurtir` (íslensku útgáfunni); kortið `vefur.baekur.myndband.greinar` í `is.ts` tengir slug greinar við slug bókar.

Bætt við í nýjum flutningi. Engri töflu úr `0001` er breytt. (`0002_access.sql` fjarlægði töfluna `innskraningar`, sem var notuð í stuttan tíma fyrir lykilorðsinnskráningu.)

```sql
-- migrations/0005_greining.sql

-- Leitarhæf einkenni fyrir greiningu ("Hvaða jurt er þetta?"). Eitt svið getur haft mörg gildi.
CREATE TABLE eiginleikar (
  tegund_id  INTEGER NOT NULL REFERENCES tegundir(id) ON DELETE CASCADE,
  svid       TEXT NOT NULL CHECK (svid IN ('blomlitur','bladgerd','haed','busvaedi','blomgun_manudur','hattlitur','fanir')),
  gildi      TEXT NOT NULL,              -- föst gildi skilgreind í kóða, t.d. 'gulur', 'molendi', '7'
  PRIMARY KEY (tegund_id, svid, gildi)
);
CREATE INDEX idx_eiginleikar ON eiginleikar(svid, gildi);

-- Hefðbundin notkun eftir einkennum fólks. Sjá kafla 6c.
CREATE TABLE notkun (
  id          INTEGER PRIMARY KEY,
  tegund_id   INTEGER NOT NULL REFERENCES tegundir(id) ON DELETE CASCADE,
  kvilli      TEXT NOT NULL,             -- "kvef", "svefnleysi"
  kvilli_leit TEXT NOT NULL,             -- lágstafir án sérstafa
  lysing_md   TEXT NOT NULL,             -- "Vallhumall hefur verið notaður við …"
  varud_md    TEXT NOT NULL,             -- meðganga, börn, milliverkanir. Skylda.
  heimild     TEXT NOT NULL,             -- skylda
  grunnur     TEXT NOT NULL DEFAULT 'hefdbundin'
              CHECK (grunnur IN ('hefdbundin','rannsokn')),  -- sjá 6c
  ema_slod    TEXT,                      -- slóð á EMA-einrit ef til er
  stada       TEXT NOT NULL DEFAULT 'drog' CHECK (stada IN ('drog','birt')),
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now')),
  updated_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);
CREATE INDEX idx_notkun_kvilli ON notkun(stada, kvilli_leit);

-- Tínslutími eftir hlutum tegundar (tínsludagatalið, 6g). Valfrjálst:
-- ef tegund hefur engar raðir hér gildir tinsla_fra/tinsla_til í tegundir.
CREATE TABLE tinsla (
  tegund_id  INTEGER NOT NULL REFERENCES tegundir(id) ON DELETE CASCADE,
  hluti      TEXT NOT NULL CHECK (hluti IN ('blod','blom','rot','ber','frae','stongull','sveppur','heil')),
  fra        INTEGER NOT NULL CHECK (fra BETWEEN 1 AND 12),
  til        INTEGER NOT NULL CHECK (til BETWEEN 1 AND 12),
  athugasemd TEXT,                       -- "best fyrir blómgun", "eftir fyrsta frost"
  PRIMARY KEY (tegund_id, hluti)
);

-- Almennar upplýsingasíður sem Guðný stýrir
CREATE TABLE sidur (
  id           INTEGER PRIMARY KEY,
  slug         TEXT NOT NULL UNIQUE,     -- "tinsla", "sveppir-varud", "fyrirvari"
  titill       TEXT NOT NULL,
  meginmal_md  TEXT,
  rod          INTEGER NOT NULL DEFAULT 0,
  stada        TEXT NOT NULL DEFAULT 'drog' CHECK (stada IN ('drog','birt')),
  created_at   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now')),
  updated_at   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);
```

## 4a. Enska útgáfan (/en)

**Ákvörðun 11. desember 2026:** enski vefurinn er undir `jurtalind.is/en`, ekki á sér léni. Hann nær til Jurtabókarinnar og tegundasíðnanna, tínsludagatalsins og tínslulistanna, greiningarinnar, leiksins, Um-síðunnar, bókunarinnar, persónuverndar og myndaheimilda, leitarinnar, greina og uppskrifta, leikjasíðunnar og Grasavís-spilanna (`ENSKAR_SLODIR` í `src/i18n/tungumal.ts`). Aðrar slóðir undir `/en` vísa (302) á íslensku síðuna. Bækurnar, samfélagið, kortið, leitin eftir kvillum og mánaðarpósturinn eru aðeins á íslensku. Enska leitin leitar í þýddum tegundum (líka eftir latínu og íslensku heitunum), greinum og uppskriftum. Enska valmyndin: Plant book · Foraging calendar · What plant is this? · Articles and recipes · Games. Fyrirsögn ensku forsíðunnar er „What nature provides“.

- **Leiðin:** `afgreida` í `src/index.ts` tekur við `/en/…`, setur innri hausinn `x-jurtalind-tungumal: en` (hann er fjarlægður af öllum beiðnum utan frá) og sendir beiðnina á sömu leið án `/en`. `HTMLRewriter` setur `/en` fyrir framan innri tengla og form sem eru til á ensku, og `Location` í tilvísunum. Tenglar merktir `data-is` (tungumálaskiptin) eru látnir vera.
- **Viðmótstextinn:** `src/i18n/en.ts` hefur sömu lykla og `is.ts` (að hluta). `src/i18n/index.ts` skilar enska gildinu í enskri beiðni og fellur annars á það íslenska. Sjálfgefnir „Textar vefsins“ hafa líka enska útgáfu (`textar` í `en.ts`); breytingar Guðnýjar í admin gilda aðeins um íslenska vefinn.
- **Tegundirnar:** enskar þýðingar allra 147 tegunda eru í `src/data/tegundir-en.json`, lyklaðar eftir slug (heiti, önnur heiti, stutt lýsing, inngangur, einkenni, búsvæði, varast, fróðleikur). Þær fylgja kóðanum svo þær kosta engin skrif í D1, og `thyda`/`thydaEina` í `src/lib/thydingar.ts` leggja þær yfir raðirnar. Á ensku er ættin latneska heitið og íslenska heitið er fyrst í „Other names“. Tegund án þýðingar birtist ekki á ensku (404 á síðunni hennar). Breytingar á íslenska textanum í admin uppfæra ekki ensku þýðinguna; hana þarf að laga í skránni. 
- **Greinar, uppskriftir og spil:** sama fyrirkomulag með `src/data/greinar-en.json` (titill, inngangur, meginmál, heimildir), `src/data/uppskriftir-en.json` (titill, inngangur, hráefni, aðferð) og `src/data/spil-en.json` (þema, sjón, heilræði, spurning; heiti jurtarinnar kemur úr tegundaþýðingunni). `thydaEfni`, `thydaEfnislista` og `thydaSpil` í `src/lib/thydingar.ts` leggja þær yfir. Óþýdd grein, uppskrift eða spil birtist ekki á ensku og slembispil eru aðeins dregin úr þýddum spilum. Vinnubókin í uppskriftum er aðeins á íslensku. Tenglar úr greinum á síður sem eru ekki til á ensku (t.d. `/baekur`, `/notkun`) vísa á íslensku síðuna. Nýja grein þarf því að þýða í skránni til að hún birtist á ensku.
- Taflan `thydingar` hér að neðan er ekki notuð enn, en verður ef þýðingar eiga að vera breytanlegar í admin.
- **Á ensku er falið:** sprettiglugginn og tengill mánaðarpóstsins, samfélagsdálkurinn í fætinum, og á tegundasíðum kvillafærslur, uppskriftir, bókaleit, frásagnir lesenda, athugasemdir, tenglar á kortið og athugasemdir við tínslubil. Forsíðan sýnir hetjuna, borðann, § I með greiningu, dagatali og leik, nýjustu þýddu greinarnar (§ II), mánaðarkaflann, spil og leiki (§ III) og kynningarnar. Athugasemdir eru faldar á greinum og uppskriftum.
- **SEO:** `<html lang>`, `og:locale`, `canonical` á `/en`-slóðina og `hreflang` (is, en, x-default=is) á síðum sem eru til á báðum málum. Efst í hausnum eru fánar Íslands og Bretlands sem tungumálaskipti (`public/myndir/fani-is.svg`, `fani-gb.svg`), og fáni núverandi máls er merktur.

Ef þýðingar verða gerðar breytanlegar í admin fer enski textinn í **sér töflu**:

```sql
CREATE TABLE thydingar (
  tafla     TEXT NOT NULL,     -- 'tegundir', 'uppskriftir', 'greinar', 'spil', 'notkun', 'sidur'
  rod_id    INTEGER NOT NULL,
  tungumal  TEXT NOT NULL,     -- 'en'
  reitur    TEXT NOT NULL,     -- 'heiti', 'slug', 'inngangur_md' …
  texti     TEXT NOT NULL,
  PRIMARY KEY (tafla, rod_id, tungumal, reitur)
);
```

**Valmyndin** (`src/views/vefur.tsx`, 9. desember 2026): Jurtabókin · Greinar og uppskriftir · Gömlu bækurnar · Dragðu spil · Samfélagið. „Dragðu spil“ vísar á `/grasavis`, þar sem spilastokkurinn heitir áfram Grasavís í fyrirsögn. „Samfélagið“ vísar á `/taktu-thatt`, sem hefur fyrirsögnina „Jurtasamfélagið“; slóðirnar eru óbreyttar. Heiti í valmynd sem víkja frá heiti síðu eru í `vefur.valmyndarheiti`. Undir 1100 px breidd er símavalmyndin notuð, svo aðalvalmyndin brotni aldrei í tvær línur. „Um“ er í síðufætinum og neðst í símavalmyndinni. Í símavalmyndinni eru undirtenglar: undir Jurtabókinni skráin, greiningin, dagatalið, notkunin og leikurinn, og undir Samfélaginu spurningar, innsendingar og kortið. Fyrir ofan listann í Jurtabókinni eru flipar (`/jurtir?flokkur=`): Allt, Jurtir, Tré og lyng, Ber, Þang og þari, Fléttur og Sveppir, með fjölda. Sveppir ráðast af `riki`, ber af því hvort tegundin hefur tínslu á hlutanum „ber“, og hinir af nýja dálkinum `tegundir.hopur` ('jurt', 'tre', 'thorungur', 'flett'; flutningur 0009), sem er valinn í tegundarforminu. Flipinn **Garðurinn** (10. desember 2026) sýnir ræktaðar jurtir: kartöflur, rófur, gulrætur, kál, kryddjurtir, rabarbara og berjarunna (`data/gardur.json`). Þær eru merktar með dálkinum `tegundir.raektud` (flutningur 0012, „Ræktuð jurt“ í tegundarforminu) og eru utan villtu flipanna (nema „Ber“), utan leiksins, greiningarinnar og útbreiðslukortanna, en eru í tínsludagatalinu og leitinni eftir kvillum. **Ræktun** (13. desember 2026): Garðurinn var stækkaður úr 14 í 37 tegundir með lækninga- og tejurtum (morgunfrú, hjartafró, lofnarblóm, ísópur, sólhattur, garðamynta, ígulrós), kryddjurtum (dill, kóríander, bergminta, rósmarín, hvítlaukur, basilíka), grænmeti (salat, spínat, rauðrófa, radísa, grænertur, kúrbítur, matlaukur) og berjum (garðajarðarber, sólber, hindber). Flutningur 0014 bætir við `tegundir` dálkunum `saning_inni_fra/til`, `saning_uti_fra/til`, `utplontun_fra/til` (mánuðir 1–12), `sol` ('sol', 'halfskuggi', 'skuggi'), `vetrarthol` ('einaer', 'tviaer', 'fjolaer', 'vidkvaem') og `raektun_md` (ræktunarráð). Þeir eru í tegundarforminu. Á síðu tegundar sem er ræktuð, eða hefur ræktunarráð (t.d. kamilla og skessujurt), er kaflinn „Ræktun“ (`#raektun`, `src/views/raektun.tsx`) með ræmum fyrir hvert verk, birtu, líftíma og ræktunarráðum; tínslutíminn heitir þar „Uppskera“. `/raektun` og `/raektun/N` (`src/routes/raektun.tsx`) eru ræktunardagatalið, líka á ensku. Gögnin eru í `data/gardur.json` og `data/nytjajurtir.json` og ensku textarnir í `src/data/tegundir-en.json`; `scripts/flytja-inn-raektun.mjs` setur ræktunarreitina inn eftir slug, en aðeins þar sem `raektun_md` er tómt, svo breytingar í admin haldast. **Orðalag** (14. desember 2026): í viðmótinu heitir það sem lesandi merkir á kortið „merking“ (fleirtala „merkingar“) en ekki „fundur“, t.d. „Merktu á kortið“, „2 merkingar á kortinu“ og „Minningar og merkingar“. Gildið `'fundur'` í gagnagrunninum og slóðir eru óbreytt. **Fleiri matsveppir** (13. desember 2026): gulbroddi, lyngflosi, slímgompur, grænhnefla, fótgíma, perlufísi, perufísi og mjúkfísi bættust við (`data/sveppir.json`), eftir leiðbeiningum Ferðafélags Íslands um sveppatínslu. Á síðum kúlusveppanna og grænhneflu eru sérstakar viðvaranir um eitraða tvífara. Flipinn **Varist** (11. desember 2026) sýnir tegundir sem hafa engar nytjar skráðar, þ.e. eitraðar tegundir sem eru hafðar með til viðvörunar (berserkjasveppur, viðarkveif, slöttblekill, brennisóley, ferlaufungur). Þær eru ekki í „Allt“ né öðrum flipum, en eru áfram í greiningunni, leitinni og með eigin síðu. Tegund færist sjálfkrafa úr „Varist“ þegar henni eru gefnar nytjar í tegundarforminu. Tómir flokkar fá engan flipa og óþekkt gildi er hunsað. Efst í Jurtabókinni eru verkfærin sem spjöld með tákni (`src/views/verkfaeri.tsx`): skráin, greiningin, tínsludagatalið, ræktunardagatalið, notkunin og kortið; spjald birtist aðeins þegar verkfærið hefur gögn. Í síma eru spjöldin tvö í röð án skýringartexta. Sömu sex spjöldin eru líka fyrsti kafli forsíðunnar, „§ I — Jurtabókin“ (fyrirsögn og texti í „Textar vefsins“: `forsida.jurtabok_titill`, `forsida.jurtabok_texti`); hinir kaflarnir færðust aftar (§ II greinar, § III Grasavís, § IV Samfélagið, § V gömlu bækurnar). Neðst í „§ IV — Samfélagið“ er röð með þremur dálkum: „Spurt og svarað“ (nýjasta svarið), „Minningar lesenda“ (tvær nýjustu birtu minningarnar, styttar við orðaskil) og „Á kortinu“ (lítið Íslandskort með reitum birtra funda og fjölda þeirra). Þegar ekkert er komið býður hver dálkur lesandanum að vera fyrstur. Mánaðaröðin í mánaðarkaflanum á forsíðunni (`Manadaraemur` í `src/views/dagatal.tsx`) er röð tengla: smellt á mánuð opnar `/?manudur=N#manudur` og kaflinn sýnir þann mánuð. Sama röð er efst á `/dagatal` og `/dagatal/N`, þar sem mánuðirnir vísa á `/dagatal/N`. Nöfnin í jurtaborðanum á forsíðunni eru tenglar á síður tegundanna; aðeins tegundir með síðu eru í borðanum.

Íslensku dálkarnir eru áfram aðalgögnin. Efni sem ekki er til á ensku birtist ekki á enska vefnum. **Allur fastur texti viðmótsins** er í `src/i18n/is.ts` (og `en.ts`), ekki dreifður um sniðmátin; sniðmátin flytja inn úr `src/i18n`.

---

## 5. Leiðir

### Opinberar
| Leið | Innihald | Áfangi |
|---|---|---|
| `/` | Forsíða: þrjár nýjustu greinar, mánaðarkafli tínsludagatalsins (sjá 6g), Grasavís með hnappnum „Dragðu jurt dagsins“ og gömlu jurtabækurnar með leit | 1 |
| `/jurtir` | Jurtabókin: allar birtar tegundir með fulla síðu, sía eftir tínslumánuði | 1 |
| `/jurtir/:slug` | Tegundarsíða (jurt eða sveppur) með myndasafni, raddklippu og uppskriftum. Tegund án fullrar síðu fær stutta síðu með því sem er til. | 1 |
| `/uppskriftir` | 301 á `/greinar?gerd=uppskriftir` (sameinað 9. desember 2026) | 1 |
| `/uppskriftir/:slug` | Uppskrift, tengdar tegundir, „Úr vinnubókinni“ | 1 |
| `/grasakarfan` | Dagbókin, nýjast fyrst, síðuskipt | 1 |
| `/grasakarfan/rss.xml` | RSS-straumur | 1 |
| `/greinar` | „Greinar og uppskriftir“: allt birt efni beggja gerða, nýjast fyrst. Flipar: Allt · Greinar · Uppskriftir (`?gerd=`), og þegar gerð er valin undirflipar eftir flokki greinar eða tegund uppskriftar (`&flokkur=`). Tómir flokkar fá engan flipa, óþekkt gildi eru hunsuð. Inngangur í „Textar vefsins“: `sidur.efni_inngangur` | 1 |
| `/greinar/:slug` | Grein, tengdar tegundir | 1 |
| `/grasavis` | Kynning á Grasavís og hnappurinn „Dragðu spil“ | 1 |
| `/grasavis/draga` | `POST` (form-hnappur): velur birt spil af handahófi og vísar (303) á `/grasavis/:slug`. `no-store`. | 1 |
| `/grasavis/:slug` | Spilið sjálft. Venjuleg skyndiminnisgeymsla og hægt að deila slóðinni. | 1 |
| `/um` | Um Guðnýju: texti úr inngangi ritgerðarinnar og portrett (`public/myndir/gudny-lara.webp`, af retreatsiceland.com) sem Guðný getur skipt út í admin; tenglar á armonia.is og retreatsiceland.com | 1 |
| `/baekur?flokkur=nyrri` | „Bókahillan“ í valmyndinni. Flipar efst: *Gömlu bækurnar* (sjálfgefið, hér fyrir neðan) og *Nýrri bækur*: bækur um íslenskar jurtir og sveppi sem eru enn í höfundarrétti, með höfundi, ári, stuttri lýsingu og tengli á útgefanda. Listinn er fastur í `vefur.baekur.nyrri` í `src/i18n/is.ts`. Þriðji flipinn, *Fræðirit og ritgerðir* (`?flokkur=fraedirit`, `vefur.baekur.fraedirit`), hefur rit Guðnýjar og Armonia í heild: *Rætur þekkingar* og *The Armonia Method* (PDF í `public/skjol/`), með kápumynd. Þau eru í `src/lib/baekur.ts` með `flokkur: 'fraedirit'` og textinn (`pdftotext`, eftir síðum) í `data/baekur/`, svo þau hafa sína bókasíðu og bókaleitin nær til þeirra eins og gömlu bókanna; `gamlarBaekur` er listinn án þeirra. Símavalmyndin hefur alla flokkana sem undirtengla | 1 |
| `/baekur?q=` | Gamlar jurtabækur: *Grasnytjar* (1783), *Íslenzk grasafræði* (1830), *Um íslenzkar drykkurtir* (1860), *Flóra Íslands* (1901) og *Bygging og líf plantna* (1906–1907) með titilsíðu, lýsingu, niðurhali og leit í öllum bókunum | 1 |
| `/baekur/:slug?q=` | Ein bók: upplýsingar, niðurhal, tengill á Bækur.is og leit í bókinni. Hver niðurstaða vísar á síðuna í textaútgáfunni (`/baekur/:slug/s/N?q=…#m`) | 1 |
| `/baekur/:slug/s/:sida?q=` | Ein síða bókarinnar sem texti, með leitarorðin merkt (fyrsta merkið hefur `id="m"`), fyrri og næstu síðu, „Fara á síðu“ (`/baekur/:slug/s?sida=N` vísar áfram) og tengla á síðuna í PDF og í heildartextanum | 1 |
| `/baekur/:slug/texti` | Öll bókin sem texti á einni síðu, með akkeri `#s-N` fyrir hverja síðu; `?sida=N` vísar á akkerið | 1 |
| `/myndaheimildir` | Allar myndir með höfundi og leyfi (tengill „Myndir og leyfi“ í fæti) | 1 |
| `/taktu-thatt` | Safnsíða fyrir þátttöku lesenda: spjöld á spurningar, innsendingar og kortið. Í aðalvalmyndinni | 3 (komið) |
| `/leit?q=` | Leit á öllum vefnum: jurtir, uppskriftir, greinar og Grasakarfan. Leitarreitur er í haus allra síðna (í valmyndinni í síma). Virkar án JS | 1 |
| `/skra` | Nytjajurtaskráin: `GET`-form með `?q=&nytjar=te&manudur=7&aett=&riki=sveppur` | 2 |
| `/greina` | Greining eftir einkennum jurtar: `GET`-form með gátreitum fyrir eiginleika (sjá 6b) | 2 (komið) |
| `/notkun` | Hefðbundin notkun: `?q=kvef`. Fyrirvarinn efst á hverri niðurstöðusíðu. | 2 (komið) |
| `/dagatal` | Tínsludagatalið: yfirlit yfir árið, núverandi mánuður efst | 2 |
| `/dagatal/:manudur` | Einn mánuður (`1`–`12`): hvað er í tínslu, eftir hlutum jurtarinnar | 2 |
| `/raektun` | Ræktunardagatalið: ræktaðar tegundir með ræmum fyrir forræktun inni, sáningu úti, útplöntun og uppskeru | 2 |
| `/grasalaeknir` | Grasalækningar: leiðarvísir, tími hjá Guðnýju Láru, spurt og svarað (6j) | 2 |
| `/nytjajurtir` | Íslenskar nytjajurtir flokkaðar eftir notkun (6j) | 2 |
| `/raektun/:manudur` | Einn mánuður (`1`–`12`): hvað á að sá, planta út og uppskera, flokkað eftir verkum | 2 |
| `/leikur` | Spurning: mynd og svarmöguleikar (`POST /leikur`), svarsíða með einkenni og tengli. `no-store`. | 2 |
| `/s` | „Gott að vita“: listi yfir birtar upplýsingasíður (tengill í síðufæti) | 2 (komið) |
| `/s/:slug` | Upplýsingasíða (`sidur`). Fastar slóðir: `tinsla`, `sveppir-varud`, `fyrirvari`. Forsíðan (tínslukaflinn), `/skra` og síður sveppa vísa á þær aðeins þegar þær eru birtar. | 2 (komið) |
| `/kort` | Kortið (JS) og sami listi sem venjuleg síða eftir landshlutum og mánuðum (án JS) | 3 |
| `/innsending` | `GET` form og samþykktar minningar og fundir, `POST` innsending. `?jurt=slug` velur jurtina. Sjá 6h. | 3 (texti kominn) |
| `/spurningar` | „Spurðu grasakonuna“: `GET` form og svaraðar spurningar, `POST` spurning. Sjá 6h. | 3 (komið) |
| `/athugasemd` | `POST` athugasemd við grein, uppskrift eða tegund (formið er neðst á þeim síðum) | 3 (komið) |
| `/eyda/:eydingarlykill` | Sá sem sendi inn sér og getur eytt sinni innsendingu, spurningu eða athugasemd. `no-store`, `noindex`. (Eyðir líka úr R2 þegar hljóð og myndir koma.) | 3 (komið) |
| `/boka`, `/boka/takk` | Bóka tíma hjá Guðný Láru: um hana og form fyrir ósk um tíma (6i). Tengill efst í hægra horni allra síðna | 3 (komið) |
| `/personuvernd` | Persónuverndarsíða (breytanlegur texti `sidur.personuvernd`) | 3 (komið) |
| `/spjall` | Spurningaform (`POST`) sem skilar svarsíðu. `no-store`. | 3 |
| `/m/*` | Miðlar úr R2 | 1 |
| `/sitemap.xml`, `/robots.txt` | | 1 |

Efni í drögum skilar 404 á opinberum leiðum. Forskoðun er aðeins í admin.

### Admin (`/admin`, varið)
- **Formin eru venjuleg HTML-form** sem senda `POST` beint á `/admin/<gerð>/ny` og `/admin/<gerð>/:id` (og `/:id/eyda`). Ein skilgreining á hverja efnisgerð (`src/lib/efni.ts`) stýrir reitunum, zod-staðfestingunni og SQL-inu. JS þarf aðeins til að hlaða upp myndum.
- **Yfirlit:** stór hnappur „+ Dagbók“ efst, hnappar fyrir nýja grein, tegund, uppskrift og spil, síðan listar yfir greinar, tegundir, uppskriftir, dagbók og spil með stöðu (drög/birt)
- **Textar vefsins** (`/admin/textar`): fyrirsagnir og inngangar forsíðu, um-síðan, inngangar listasíðna og lýsing í síðufæti. Tómur reitur = sjálfgefni textinn úr `src/i18n/is.ts`.
- **Myndir vefsins** (`/admin/vefmyndir`): myndirnar tvær efst á forsíðunni, mynd á um-síðu og ljósmynd á bakhlið Grasavís-spilanna (sjálfgefin: kyrrmynd forsíðumyndbandsins). Án valinnar myndar birtist sjálfgefna myndbandið.
- **Myndasafn** (`/admin/myndasafn`): allar myndir, breyta lýsingu (alt), eyða (líka úr R2) og hlaða upp nýrri. Í hverju myndareit er hægt að velja mynd úr safninu eða hlaða upp nýrri.
- **Slóðir (slug)** eru búnar til úr heitinu ef reiturinn er tómur. Ef slóðin er tekin bætist `-2`, `-3` … við.
- **„+ Dagbók“ á að virka á 30 sekúndum úti á túni:** opnar myndavél (`<input type="file" accept="image/*" capture="environment">`), dagsetning í dag forvalin, staður man síðasta gildi, tveggja línu texti, valfrjáls tegund, Vista
- **Tegund:** stutt form fyrir skráningu (heiti, latneskt heiti, önnur heiti, ætt, ríki, nytjar, stutt lýsing) og hnappurinn „Gera að fullri síðu“ sem opnar alla reitina
- **Uppskrift og grein:** form með föstum reitum (sjá skema), Markdown-reitir með forskoðun, val á tengdum tegundum, myndaupphleðsla og röðun, staða drög/birt
- **Spil:** tegund (skylda), þema, sjón, heilræði, spurning, mynd (valfrjáls), upplestur (valfrjáls), staða. Forskoðun sýnir spilið eins og það birtist.
- **Hljóð:** taka upp beint í vafranum (MediaRecorder) eða hlaða upp skrá. Valfrjálst: „Búa til texta“ (Workers AI Whisper) sem býr til drög sem Guðný les yfir. Íslenska talgreiningin verður ekki fullkomin.
- **(Áfangi 2) Eiginleikar, notkun og síður:** gátreitir fyrir eiginleika á tegundarforminu, form fyrir notkun (varúð og heimild eru skylda, grunnur valinn og EMA-slóð valfrjáls), form fyrir upplýsingasíður
- **(Áfangi 2) CSV-innflutningur** fyrir tegundaskrána (sjá 6b)
- **(Áfangi 3) Frá lesendum** (`/admin/innsendingar`, komið fyrir texta): biðröð fyrir spurningar, minningar og fundi og athugasemdir. Laga texta og nafn, leiðrétta tegund, skrifa svar (Markdown), birta, hafna eða eyða alveg. Spurning er aðeins birt með svari. Nýlega afgreitt er í felliglugga undir hverjum hluta. Yfirlitið segir hve mikið bíður. Síðar bætist við spilari, mynd og reitur á korti.
- **Hannað fyrir síma fyrst:** 44px snertifletir, 16px letur í reitum, engar sveimbendlavirkni (hover) sem eitthvað veltur á

### API (`/api`, varið, JSON)
Aðeins það sem formin geta ekki gert sjálf. Efnið sjálft er vistað með formunum í admin (sjá að ofan), svo CRUD-API fyrir hverja töflu er ekki smíðað nema þörf komi upp.
- `POST /api/myndir`: multipart með fullri mynd og smámynd (báðar þegar minnkaðar í vafranum), `alt`, `breidd` og `haed`. Þjónninn les fyrstu bætin og tekur aðeins við WebP eða JPEG (≤ 6 MB / ≤ 1 MB). Skilar `{id, url, litil}`
- `DELETE /api/myndir/:id`: eyðir líka úr R2
- `POST /api/hljod`, `POST /api/hljod/:id/texti` (Whisper)
- CSV-innflutningur tegundaskrárinnar er venjulegt admin-form en ekki API (sjá 6b).

Inntak staðfest með `zod` (eða `@hono/zod-validator`).

### Innsendingar almennings (áfangi 3)
- Textahlutinn er kominn (sjá 6h). Eftir er:
- `POST /innsending` (ekki undir `/api`, því það er opið): Turnstile-staðfesting, stærðarmörk (hljóð ≤ 90 sek / ≤ 5 MB, mynd ≤ 5 MB), samþykkisreitur skylda
- Fundur: tegund, dagsetning, „í blóma“, punktur á korti (eða byggðarlag án JS). Punkturinn er námundaður í reit **í vafranum og aftur á þjóninum** áður en hann er vistaður. Nákvæm hnit eru aldrei vistuð.

---

## 6. Myndir og hljóð

- **Myndir eru minnkaðar í vafranum** áður en þær eru sendar upp: lengsta hlið að hámarki 2000px, WebP í ~0,82 gæðum, auk smámyndar ~600px. Safari (iPhone) getur ekki búið til WebP úr canvas, svo þar er notað JPEG í ~0,85 gæðum. Lesa EXIF-snúning (`createImageBitmap` með `imageOrientation: 'from-image'`). Vista breidd og hæð. Minnkunin hendir EXIF-gögnum, þar með GPS-hnitum.
- **R2-lyklar:** `myndir/YYYY/MM/<uuid>.webp` (eða `.jpg`), smámynd `<uuid>-600.webp`, `hljod/YYYY/MM/<uuid>.<ext>`. Aldrei endurnýttir.
- **Hljóð:** Chrome og Android taka upp `audio/webm;codecs=opus`, Safari og iOS `audio/mp4`. Vista eins og það kemur og geyma `mime`. `<audio>` með `<source type>`.
- Alt-texti er skyldureitur við myndaupphleðslu (má vera stuttur).
- **Myndir annarra:** leyfðar eru myndir í almenningseigu, CC0, CC BY og CC BY-SA (t.d. af Wikimedia Commons). Höfundur, leyfi og slóð á upprunann eru skráð í `myndir` og birt undir myndinni („Mynd: höfundur · leyfi“) og á `/myndaheimildir`. Myndir Guðnýjar koma smám saman í þeirra stað.
- **Grunnefni Jurtabókarinnar:** `data/nytjajurtir.json` geymir íslenskar nytjajurtir (texti og tínslutími; 72 tegundir, þar af 13 sem bættust við 9. desember 2026 eftir íslensku Wikipediu: klófífa, hófsóley, brennisóley, skessujurt, spánarkerfill, klóþang, bóluþang, beltisþari, hrossaþari, ilmreyr, augnfró, selgresi og blóðkollur) og `data/nytjajurtir-myndir.json` uppruna, höfund og leyfi myndanna af Wikimedia Commons. `scripts/flytja-inn.mjs <myndamappa> --local|--remote [gagnaskra]` setur þær í D1 sem birtar síður og myndirnar í R2 (`myndir/2026/12/nytjajurt-<slug>.webp`). **Sveppir:** `data/sveppir.json` (9. desember 2026) geymir 13 sveppi með síðu: tíu matsveppi (kúalubba, lerkisvepp, furusvepp, kóngssvepp, kantarellu, rauðhettu, dökklubba, ullserk, gorkúlu og piparsvepp) og þrjá eitraða sem fólk þarf að þekkja (berserkjasvepp, viðarkveif og slöttblekil). Eitruðu sveppirnir hafa engan tínslutíma og birtast því ekki í dagatalinu. Textinn er tekinn saman upp úr íslenskum heimildum (íslenska Wikipedia, ibn.is og ahb.is, sem vísa í Sveppabók Helga Hallgrímssonar) og grasakonan fer yfir hann. Sett inn með `node scripts/flytja-inn.mjs <myndamappa> --local|--remote data/sveppir.json`; myndirnar eru í R2 undir `myndir/2026/12/sveppur-<slug>.webp`. Skriftan snertir ekki tegund sem er þegar til, svo breytingar í admin glatast ekki, nema hvað tegund án forsíðumyndar fær mynd ef hún er komin.
- **Grunnefni uppskrifta, greina og Grasakörfunnar:** `data/efni.json`, sett inn með `scripts/flytja-inn-efni.mjs --local|--remote` (á eftir `flytja-inn.mjs`). Hver færsla fær mynd fyrstu tengdu tegundarinnar. Snertir ekki efni sem er þegar til. Þar eru líka ellefu greinar unnar úr lokaritgerð Guðnýjar, *Rætur þekkingar* (2026): yfirlitsgrein og ein grein um hverja af tíu lækningajurtum, með vísun í ritgerðina í heimildum. Grein um tvær gamlar jurtabækur, *Grasnytjar* (1783) og *Íslenzk grasafræði* (1830), vísar á skannaðar útgáfur þeirra á Bækur.is.

---

## 6a. Grasavís

Gesturinn hugsar um eitthvað sem liggur honum á hjarta, ýtir á „Dragðu jurt dagsins“ og spilinu er snúið við. Á spilinu er íslensk jurt með stuttri ráðningu. **Heilræðið sprettur af einhverju sem sést á jurtinni sjálfri**, svo gesturinn lærir að þekkja hana um leið.

Hvert spil hefur:
1. **Jurt og þema:** „Maríustakkur · Að þiggja“
2. **Sjón:** eina setningu um það sem sést á jurtinni („Í fellingum blaðsins hvílir tær vatnsdropi.“)
3. **Heilræðið þitt:** 1–2 setningar
4. **Spurning jurtarinnar:** ein spurning
5. **„Hlustaðu á jurtina“:** upplestur Guðnýjar, ef til er (kannski með nokkrum tónum fyrir hverja jurt)
6. **„Kynnstu maríustakknum →“:** tengill á tegundarsíðuna, ef hún er birt

**Útfærsla án JavaScript:**
- Hnappurinn er `<form method="post" action="/grasavis/draga">`. Þjónninn velur spil af handahófi og vísar (303) á `/grasavis/:slug`. Slóð spilsins er föst, svo hægt er að deila henni og geyma hana í skyndiminni.
- Snúningurinn er CSS-hreyfing (`transform: rotateY`) sem keyrir einu sinni þegar síðan opnast. Með `prefers-reduced-motion: reduce` birtist spilið strax.
- Allur texti spilsins er í HTML frá upphafi (ekki falinn á bak við hreyfinguna), svo skjálesarar lesa hann.
- Ekkert er vistað um gestinn eða dráttinn. Engar kökur.

**Byrjun:** tíu spil úr jurtunum sem Guðný er þegar að vinna með í lokaverkefninu. Einn dráttur á forsíðunni.

**Útfært (verk 8):**
- Drátturinn er af handahófi og hver gestur dregur sitt eigið spil. Hnappurinn „Dragðu annað spil“ sendir slóð opna spilsins með (`fra`), svo sama spil kemur ekki strax aftur.
- Tíu fyrstu spilin eru drög að texta úr jurtunum tíu í ritgerðinni (`spil` í `data/efni.json`, flutt inn með `scripts/flytja-inn-efni.mjs`). Guðný fer yfir þau og breytir í admin.
- Spil án eigin myndar sýnir forsíðumynd tegundarinnar, með tilvísun í höfund ef hún er ekki Guðnýjar.
- Á `/grasavis` og forsíðunni (§ II) er lokaði stokkurinn sjálfur líka hnappur fyrir mús og fingur. Lyklaborð og skjálesarar nota textahnappinn.
- Grasavís er í aðalvalmyndinni, milli Gömlu bókanna og Taktu þátt.

**Þriggja spila lestur** (verk 20, gert 9. desember 2026):
- *Hvað er að skjóta rótum? · Hvað þarf umönnun? · Hverju má ég sleppa?* `POST /grasavis/lestur` velur þrjú ólík birt spil og vísar (303) á `/grasavis/lestur/:a/:b/:c`. Slóðin er föst og má deila. Engin breyting á skemanu.
- Lestrarsíðan sýnir spilin í röð slóðarinnar, hvert undir sinni spurningu (tölusett), með sama snúningi og stakt spil en hvert á eftir öðru. Með minnkaðri hreyfingu birtast þau strax. Í síma eru þau hvert undir öðru.
- Slóð með drögum, óþekktu spili eða sama spilinu tvisvar er 404.
- Hnappurinn „Dragðu þrjú spil“ er á `/grasavis` (birtist þegar þrjú spil eru birt) og á hverri spilasíðu. Á lestrarsíðunni eru „Nýr lestur“ og „Dragðu spil“.
- Spilið er sameiginlegur hluti (`Spil` í `src/routes/public.tsx`) fyrir stakt spil og lestur.

**Síðar:**
- Prentaður jurtastokkur með lítilli bók og upplestri. Utan vefsins.

**Ritstjórnaratriði fyrir Guðnýju:**
- Velja eitt heiti á heilræðinu og nota það alls staðar. Í drögunum stendur ýmist „Spáin þín“ eða „Heilræðið þitt“. „Heilræði“ lofar minna en „spá“ og fer betur á jurtavef.
- Ávarpið á spilunum er kynjað á stöku stað („þar sem þú ert **vön** að bjarga þér sjálf“). Gott er að orða þannig að það hitti alla lesendur, t.d. „þar sem þú ert vanur eða vön …“ eða „þar sem þú bjargar þér venjulega sjálf“.
- Spil sem vísa á jurt þurfa ekki að bíða eftir tegundarsíðunni. Tengillinn birtist þegar síðan er birt.
- Hnappurinn heitir „Dragðu jurt dagsins“ á forsíðunni en „Dragðu spil“ á `/grasavis`. Ákveða hvort það á að vera svo.

---

## 6b. Tegundaskrá, leit og greining (áfangi 2)

**Skráin** (`/skra`) sýnir allar birtar tegundir, líka þær sem eru bara stutt skráning. Hver lína: heiti, latneskt heiti, ætt, nytjar og tengill ef tegundin hefur síðu. Síurnar eru venjulegt `GET`-form (`src/routes/skra.tsx`): leit að heiti (öll orðin í `tegundir.leit`), nytjar, tínslumánuður (bilið á tegundinni eða í `tinsla`, líka yfir áramót), ætt (listi úr birtum tegundum) og ríki. Ógild gildi í slóðinni eru hunsuð. Hver lína sýnir líka tínsluræmuna; 100 tegundir á síðu (`?bls=`). Ef sveppur er á listanum birtist sveppavarúðin efst. Röðunin er íslensk stafrófsröð (`islenskRod` í `src/lib/texti.ts`, því Workers hefur ekki íslensk röðunargögn); Jurtabókin raðar eins. Skráin er ekki í aðalvalmyndinni heldur fyrsta verkfæraspjaldið efst í Jurtabókinni og undirtengill Jurtabókarinnar í símavalmyndinni. Engin tegund er merkt eitruð enn, því skemað hefur ekki reit fyrir það; varúðin er í `varast_md` á tegundarsíðunni.

**Textaleit** fer fram í `tegundir.leit`, sem er heiti, latneskt heiti og önnur heiti í lágstöfum og án sérstafa: á→a, ð→d, é→e, í→i, ó→o, ú→u, ý→y, þ→th, æ→ae, ö→o. Sama umbreyting er gerð á leitarorðinu, svo „blodberg“ finnur „Blóðberg“. Byrjað er á `LIKE '%…%'`. Ef það verður of hægt er skipt yfir í FTS5 með sama normaliseraða texta.

**Leit á öllum vefnum** (`/leit`, `src/lib/leit.ts`) notar sömu normaliseringu. Allt birt efni er sótt og borið saman í kóða: öll leitarorðin verða að finnast, titill vegur mest, þá latnesk og önnur heiti, síðan meginmál. Hver niðurstaða sýnir stuttan útdrátt með leitarorðin merkt. Heimildaskrár greina eru ekki með. Þetta dugar meðan efnið er nokkur hundruð færslur. Síðar má færa það í FTS5.

**Upphafslistinn** kemur sem CSV-skrá (heiti, latneskt heiti, önnur heiti, ætt, ríki, nytjar, stutt lýsing) sem er flutt inn í admin. Síðan eru viðbætur og leiðréttingar gerðar í admin. Listinn kemur frá Guðnýju eða traustri heimild sem hún velur. Hann er ekki búinn til sjálfvirkt.

**Innflutningurinn** (`/admin/tegundir/innflutningur`, `src/lib/innflutningur.ts`) virkar án JS og í síma: hlaða upp skrá eða líma textann, sjá yfirlit og vista svo. Skiltáknið (semíkomma, komma eða dálkhlé) er fundið úr fyrstu línunni; dálkaheiti má skrifa með eða án sérstafa ("Latneskt heiti" = `latneskt_heiti`) og óþekktir dálkar eru hunsaðir. Röð er pöruð við tegund eftir latneska heitinu (án sérstafa og hástafa) ef það er í röðinni, annars eftir íslenska heitinu. Yfirlitið sýnir nýjar tegundir, breyttar (gamalt → nýtt gildi hvers reits), fjölda óbreyttra og hafnaðar raðir með ástæðu (heiti vantar, óþekktar nytjar, ógilt ríki, of langur texti, sama tegund tvisvar, slóð tekin). Tómur reitur breytir aldrei gildi sem fyrir er. Nýjar tegundir fara inn sem drög án síðu. Nytjar eru lyklarnir eða heitin úr `valkostir.nytjar`; ef dálkurinn er fylltur út kemur hann í stað nytjanna sem fyrir eru. Við vistun er áætlunin reiknuð aftur úr textanum og allt vistað í einni færslu (`db.batch`). Hámark 1 MB og 5000 raðir.

**Greining** (`/greina`, `src/routes/greina.tsx`): `GET`-form með gátreitum fyrir hvert svið í `eiginleikar` (blómlitur, blaðgerð, hæð, búsvæði, blómgunarmánuður, og fyrir sveppi hattlitur og fanir) og vali um jurt eða svepp. Föstu gildin eru í `eiginleikaSvid` í `src/i18n/is.ts` (lyklarnir eru vistaðir). Niðurstöður raðast eftir því við hve mörg valin *svið* tegundin passar (tveir litir á sama sviði telja einu sinni), svo ein röng ágiskun útilokar ekki rétta tegund; síðan íslensk stafrófsröð, 30 efstu. Hver niðurstaða sýnir mynd, hvað passaði og upphaf `varast_md` sem venjulegan texta. Tegund án síðu vísar á skrána. Sveppavarúðin birtist ef sveppir koma við sögu. Tengill á greininguna birtist í Jurtabókinni þegar einkenni hafa verið skráð á einhverja tegund. Í tegundarforminu í admin eru gátreitirnir í felliglugga, „Einkenni til greiningar“. Fyrsta útgáfa einkenna fyrir tegundirnar 59 er tillaga (`data/eiginleikar-tillaga.json`, 9. desember 2026) sem grasakonan og Stefán fara yfir í admin; hún er sett inn með `node scripts/flytja-inn-eiginleika.mjs --local|--remote`, sem sleppir tegundum sem hafa þegar einkenni.

**Sveppir:** Á hverri sveppasíðu, í greiningu og í skránni stendur skýrt að **aldrei má borða svepp eftir greiningu á vef**. Eitraðar tegundir eru merktar sérstaklega.

---

## 6c. Hefðbundin notkun (áfangi 2)

**Heiti í viðmótinu** (9. desember 2026): „Hefðbundin notkun“ þótti villandi. Verkfærið heitir „Leita eftir kvillum“ (spjald, valmynd og `/notkun`), kaflinn á tegundarsíðu „Gömul ráð við kvillum“, nytjamerkið „Við kvillum“ og efnisgerðin í admin „Kvillar“. Lyklarnir (`notkun`, `laekningar`) eru óbreyttir. **Samheiti í leitinni** (`src/lib/kvillar.ts`): fólk leitar að „magaverk“ eða „get ekki sofið“, en kvillarnir heita „Meltingartruflanir“ og „Svefnleysi“. Hvert leitarorð finnur því líka kvilla í gegnum hópa samheita, og fylliorð („verkur“, „í“, „get“, „ekki“) eru felld burt ef önnur orð eru í leitinni. Almennir hópar (verkir, bólgur) gilda aðeins ef orðið byrjar á þeim, svo „magaverkur“ finni meltingarkvilla en ekki alla verki. Leitarreiturinn hefur `<datalist>` með tillögum (algeng orð í `vefur.notkun.algeng` og `tillogur` auk heita kvillanna), sem virkar án JavaScript, og undir honum er röð algengra leita sem tenglar.

- Gesturinn leitar að kvilla (`/notkun?q=kvef`) og fær lista yfir tegundir sem hafa **hefðbundið verið notaðar** við honum. Orðalagið er alltaf lýsing á hefð („hefur verið notaður við …“), aldrei ráðlegging („notaðu …“).
- Hver færsla í `notkun` hefur **varúð og heimild sem skyldureiti**: meðganga og brjóstagjöf, börn, milliverkanir við lyf og líkar eitraðar tegundir.
- **Grunnur notkunar** (`grunnur`) fylgir skiptingu Lyfjastofnunar Evrópu (EMA, nefndin HMPC) í einritum um jurtalyf:
  - `hefdbundin`: notkunin byggir á langri hefð. Þetta er sjálfgefið og á við flestar færslur.
  - `rannsokn`: EMA eða sambærileg heimild telur virknina studda rannsóknum („viðurkennd notkun“).
  - Síðan sýnir grunninn með orðum við hverja færslu („Hefð“ eða „Stutt rannsóknum“), ekki með tákni eða lit eingöngu.
  - Ef EMA hefur gefið út einrit um tegundina er tengt í það (`ema_slod`). Lyfjastofnun Íslands fylgir sömu reglum.
- Aðrar heimildir sem Guðný getur stuðst við og vísað í: einrit WHO um lækningajurtir, NCCIH („Herbs at a Glance“), MedlinePlus og gagnagrunnur Memorial Sloan Kettering um milliverkanir við lyf.
- Fyrirvari efst á hverri síðu: þetta er fróðleikur um hefðir, ekki læknisráð, og kemur ekki í stað læknis. Textinn er á upplýsingasíðunni `/s/fyrirvari` og er sóttur þaðan.
- **Textinn er skrifaður af Claude** upp úr ritgerð Guðnýjar, *Rætur þekkingar* (2026), og heimildunum sem hún vísar í (einrit EMA, Grasnytjar, Íslenzk grasafræði og íslenskar jurtabækur). Guðný og Stefán fara yfir hann og geta breytt hverri færslu í admin. Færslurnar eru í `data/notkun.json` og settar inn með `scripts/flytja-inn-notkun.mjs` (`--birt` til að birta strax; annars drög). Skriftan sleppir færslu ef tegundin hefur þegar sama kvilla, svo breytingar í admin haldast.
- Fyrsta útgáfan er 24 færslur um tíu jurtir ritgerðarinnar. Allar hafa grunninn `hefdbundin`, því einrit EMA um þær byggja á hefð (víðibörkur við mjóbaksverkjum er undantekning, en sú viðurkenning á aðeins við staðlaðan útdrátt og er því ekki skráð). `ema_slod` er tómt þar til slóðirnar hafa verið staðfestar.
- Stefán hefur kannað reglurnar um fullyrðingar um lækningamátt jurta (staðfest 9. desember 2026).
- **Útfærsla** (`src/routes/notkun.tsx`): efnisgerðin „Kvillar“ í admin (tegund, kvilli, lýsing, varúð, heimild og grunnur eru skylda; EMA-slóð aðeins `https://`). `/notkun` sýnir fyrirvarann, leitarreit og lista yfir alla kvilla; leitin krefst allra orðanna í kvillanum eða heiti tegundarinnar, án sérstafa. Hver færsla sýnir grunn í orðum, lýsingu, varúð í varúðarkassa, heimild sem venjulegan texta og EMA-tengil. Á tegundarsíðu er kaflinn „Gömul ráð við kvillum“ með fyrirvaranum. Tengill á `/notkun` birtist í Jurtabókinni þegar fyrsta færslan er birt. Fyrirvarinn er fastur stuttur texti í `vefur.notkun.fyrirvari` með tengli á `/s/fyrirvari` þegar sú síða er birt.

---

## 6d. Kortið (áfangi 3)

- Almenningur sendir inn **fundi** jurta og sveppa (tegund, dagsetning, „í blóma“, mynd, punktur á korti). Guðný fer yfir allt áður en það birtist.
- **Aldrei nákvæm hnit.** Punkturinn er námundaður í grófan reit áður en hann er vistaður (stærð óákveðin, sjá kafla 11). Kortið sýnir reiti eða byggðarlög, ekki punkta. Þetta ver persónuvernd, leynistaði tínslufólks og viðkvæm búsvæði.
- Blómgunarskráningin („Hvenær blómstrar hjá þér?“) er hluti af kortinu: fundur með `blomgun = 1`. Yfirlit eftir landshlutum og mánuðum.
- Kortið notar JavaScript. Sami listi er til sem venjuleg síða án JS. Kortagrunnurinn er sóttur frá utanaðkomandi þjónustu, svo hann þarf að vera í CSP og nefndur á persónuverndarsíðunni.
- Sjaldgæfar eða friðaðar tegundir má fela af kortinu (fáni í kóða eða á tegund, ákveðið síðar).
- **Útfærsla** (gert 9. desember 2026, ákvarðanir Stefáns: 10 km reitir, eigið SVG-kort, hak á tegund). Þetta leysir af hólmi tvö atriði hér að ofan: kortið þarf **ekki JavaScript** og **enga utanaðkomandi kortaþjónustu**.
  - **Kortagrunnur:** útlína Íslands úr Natural Earth 1:10m (almenningseign), einfölduð í SVG-slóð í `src/lib/islandsutlina.ts` með `scripts/bua-til-islandskort.mjs` (npm-pakkarnir `world-atlas` og `topojson-client`, aðeins við smíði). Ofanvarpið er jafnhorna, lengdargráður kvarðaðar með cos(65°). Engin breyting á CSP.
  - **Reitir** (`src/lib/kort.ts`): 0,1° breidd × 0,2° lengd (um 11 × 9,5 km), vistaðir sem `floor(breidd*10)_floor(lengd*5)`, t.d. `641_-110`. Nákvæm hnit eru aldrei vistuð.
  - **Landshlutar** (`innsendingar.landshluti`, `0008_kort.sql`): níu, þar með talið Hálendið. Reiknaðir úr miðju reitsins með einföldum breiddar- og lengdarmörkum (ekki sveitarfélagamörkum), eða valdir í forminu ef ekki var smellt á kortið.
  - **Innsending án JS:** í forminu er kortið `<input type="image">` í fastri stærð (340 px). Smellur sendir formið á `POST /innsending/reitur`, sem reiknar reitinn, athugar að smellt hafi verið á land og sýnir formið aftur með öllum gildum og völdum reit, án þess að vista. „Taka reitinn út“ hreinsar hann. Skjálesarar og lyklaborð nota landshlutavalið. Reitur og landshluti eru aðeins vistuð fyrir fundi.
  - **`/kort`:** síur (jurt, mánuður, bara í blóma) eru GET-form. Kortið er inline SVG þar sem hver reitur með fundum er tengill á `?reitur=…` með lista funda í honum. Litur reits eftir fjölda (1, 2–4, 5+). Taflan „Eftir landshlutum og mánuðum“ telur fundi; með „Bara í blóma“ er hún blómgunaryfirlitið. Fundir án reits teljast í töflunni en sjást ekki á kortinu.
  - `/kort.svg?reitur=` er smellikortið sjálfstætt (litir úr DESIGN.md skrifaðir inn, því SVG sem mynd les ekki CSS vefsins).
  - **Faldar tegundir:** `tegundir.fela_a_korti` (hak í tegundarforminu). Fundir þeirra fara í biðröðina en birtast hvorki á kortinu né í síum, og jurtasíðan tengir ekki á kortið.
  - Jurtasíða tengir á `/kort?tegund=slug` þegar birtir fundir eru til. Kortið er í síðufætinum undir „Taktu þátt“. Persónuverndartextinn nefnir reitina.

---

**Lög á kortinu** (18. desember 2026): kortið sameinar útbreiðslu (skráningar NÍ á GBIF, kafli 6k) og merkingar lesenda. Valið „Sýna á kortinu“ (`?syna=baedi|vex|merkt`, sjálfgefið bæði) ræður hvort lagið sést eða bæði. Án valinnar jurtar sýnir útbreiðslulagið hve margar tegundir vaxa í hverjum reit, í fjórum þrepum (1–19, 20–39, 40–59, 60+), frá sandlit yfir í gull og brúnt, klippt að strandlínunni; merkingar lesenda eru þá dökkar með ljósum ramma. Hver reitur er tengill: þá listar hliðardálkurinn tegundirnar sem vaxa þar, með tenglum, og merkingar lesenda í reitnum. Með valda jurt sést útbreiðsla hennar undir merkingunum eins og áður. Tegundir með `fela_a_korti` koma hvergi fram.

## 6e. Leikurinn (áfangi 2)

- „Hvaða jurt er þetta?“: ein mynd og þrír til fjórir svarmöguleikar. Spurningarnar verða sjálfkrafa til úr birtum tegundum sem hafa mynd.
- Án JavaScript: `GET /leikur` sýnir spurningu (formið ber auðkenni spurningarinnar), `POST /leikur` skilar svarsíðu með rétta svarinu, einu einkenni sem hefði hjálpað (úr `eiginleikar` eða `einkenni_md`), tengli á tegundarsíðuna og hnappnum „Næsta“.
- Ekkert er vistað um leikmenn og engar kökur. Sama regla og í Grasavís. Stig og framvinda eru aðeins í földum reitum formsins (sjá „Stig og framvinda“ hér að neðan).
- Ætir sveppir og eitraðar tegundir sem líkjast þeim koma ekki fyrir sem svarmöguleikar án varúðartexta. Leikurinn má ekki gefa til kynna að auðvelt sé að greina þá að.
- **Útfærsla** (gert 9. desember 2026, `src/routes/leikur.tsx`):
  - Heitir „Þekkirðu jurtina?“, því „Hvaða jurt er þetta?“ er greiningin (6b). Tengill úr Jurtabókinni þegar fjórar jurtir hafa mynd.
  - Spurningar verða til úr birtum **jurtum** með síðu og forsíðumynd. **Sveppir eru alls ekki í leiknum**, og svarsíðan segir það. Tegund með `varast_md` sýnir varúðina á svarsíðunni.
  - Fjórir kostir: rétta jurtin, ein úr sömu ætt ef til er og hinar af handahófi. `GET /leikur?fyrri=id` sleppir síðustu jurt.
  - Alt-texti myndarinnar á spurningasíðunni er almennur („Jurtin sem á að þekkja“) svo hann gefi ekki svarið upp. Tilvísun í höfund og leyfi myndarinnar er á svarsíðunni.
  - Formið ber `rett` og `kostir`. `POST /leikur` sannreynir að þau séu leikjurtir; annars er vísað á nýja spurningu (303). Ekkert valið gefur sömu spurningu aftur (400).
  - Svarsíðan sýnir rétt/rangt í orðum, alla kostina með „rétt svar“ og „þitt val“, mest tvö einkenni úr `eiginleikar` þar sem rétta jurtin er ólík þeirri sem var valin (eða fyrstu setningu `einkenni_md`), tengil á tegundarsíðuna og „Næsta jurt“.

---

- **Stig og framvinda** (11. desember 2026):
  - Umferð er tíu jurtir. Leikmaður velur erfiðleikastig: létt (3 kostir úr ólíkum ættum), venjulegt (4 kostir, ein úr sömu ætt) eða erfitt (6 kostir, sem flestir úr sömu ætt). Aðeins stig sem nógu margar jurtir eru til fyrir eru í boði.
  - Rétt svar gefur 3 stig, 2 eftir eina vísbendingu og 1 eftir tvær. Vísbending 1 er ætt og búsvæði, vísbending 2 fyrsti stafur heitisins og lengd þess.
  - Framvindustika sýnir tíu reiti (rétt, rangt, núverandi), ásamt stigum og „í röð“. Engin jurt kemur tvisvar í sömu umferð.
  - Lokasíða: stig af 30, nafnbót (Fræ, Spíra, Knappur, Í fullum blóma, Grasaspekingur), besta umferð í þessari lotu, listi yfir jurtirnar tíu með tenglum og deilitakkar með stigunum.
  - Staðan (`erfidleiki`, `saga`, `rod`, `besta`) fer á milli síðna í földum reitum; ekkert er vistað á þjóninum.
- **Valmyndin „Leikir“** (`/leikir`) vísar á bæði „Þekkirðu jurtina?“ og Grasavís; í símavalmyndinni eru báðir undirtenglar. Á forsíðunni er kaflinn „Spil og leikir“ (§ III) með tveimur jafnstórum reitum: Grasavís (spilastokkur og „Draga spil“) og leikurinn (móðuð mynd af jurt dagsins með spurningarmerki, framvindustika og „Byrja leikinn“). Leikurinn er ekki lengur í verkfærum Jurtabókarinnar.

## 6f. Spjall (áfangi 3)

- Gesturinn spyr á íslensku og fær svar **byggt á efni vefsins**: þjónninn leitar fyrst í tegundaskránni, Jurtabókinni, greinunum, notkunartöflunni og upplýsingasíðunum og lætur líkanið aðeins svara út frá því sem finnst. Svarið vísar á viðkomandi síður. Ef ekkert finnst segir spjallið það frekar en að giska.
- **Föst mörk:** spjallið staðfestir aldrei að tegund sé æt eftir lýsingu eða mynd, greinir ekki sjúkdóma og ráðleggur ekki um skammta. Þar vísar það á varúðartexta og lækni.
- **Án JavaScript:** `POST /spjall` skilar svarsíðu. Streymandi svör fyrir þá sem hafa JS.
- **Kostnaður og misnotkun:** Turnstile, takmörk á fjölda fyrirspurna og þak á mánaðarkostnað.
- **Persónuvernd:** fólk lýsir eigin heilsu. Samtöl eru ekki vistuð. Ef eitthvað er skráð til villuleitar er það sagt skýrt á síðunni og á persónuverndarsíðunni.
- Líkanið er óákveðið. Minni líkön eru oft veik í íslensku, svo það þarf að prófa á raunverulegum spurningum áður en valið er.
- Spjallið kemur síðast, því það er aðeins jafn gott og efnið sem það byggir á.

---

## 6g. Tínsludagatalið (áfangi 2)

- `/dagatal` sýnir árið í tólf mánuðum, með núverandi mánuð efst. `/dagatal/:manudur` sýnir einn mánuð: hvaða tegundir eru í tínslu, flokkaðar eftir hlutum (blöð, blóm, rætur, ber, fræ, sveppir), með mynd og tengli.
- Gögnin koma úr `tinsla` ef tegundin hefur raðir þar, annars úr `tegundir.tinsla_fra`/`tinsla_til`. Bil getur farið yfir áramót (t.d. `fra = 10`, `til = 3`) og fyrirspurnin þarf að ráða við það.
- Á tegundarsíðu birtist sama yfirlit sem lítil tólf mánaða ræma, ein lína á hvern hluta. Hún er gerð í HTML og CSS, án JavaScript.
- **Útfærsla** (gert 9. desember 2026):
  - `src/lib/tinsla.ts` (`saekjaTinslu`) er eina fyrirspurnin um tínslutíma. Hafi tegund raðir í `tinsla` gilda þær **í stað** `tinsla_fra`/`tinsla_til`; annars er bilið á tegundinni skráð sem hlutinn „Öll jurtin“ (`heil`), eða „Sveppir“ (`sveppur`) fyrir sveppi. Forsíðan, `/dagatal`, jurtasíður, `/jurtir` og `/skra` (líka mánaðarsían) nota allar sömu reglu.
  - `src/routes/dagatal.tsx`: `/dagatal` sýnir mánuðina tólf sem reiti, núverandi mánuð fyrstan og merktan, með fjölda og fyrstu heitunum, og svo „Hvenær á að tína hverja jurt“: hverja tegund með hlutum, bilum og ræmu. `/dagatal/:manudur` (aðeins `1`–`12`, annað er 404) hefur flakk milli mánaða, flokka eftir hlutum með mynd, bili, merkjunum „Byrjar“ og „Síðasti mánuður“ og athugasemd, sveppavarúð og áminningu um tínslu af virðingu.
  - Á jurtasíðu er ein ræma á hvern hluta (`TinsluRaema` í `src/views/dagatal.tsx`) og tengill á núverandi mánuð í dagatalinu. Ein lína fyrir alla jurtina er án heitis hlutans.
  - Í tegundarforminu í admin er „Tínsla eftir hlutum“: frá- og til-mánuður og athugasemd fyrir hvern hluta. Hálfskráður hluti (bara annar mánuðurinn) er villa.
  - Tillaga að tínslu eftir hlutum er í `data/tinsla-tillaga.json` og sett inn með `scripts/flytja-inn-tinslu.mjs`, sem sleppir tegundum sem hafa þegar tínslu eftir hlutum.
- **Mánaðarkaflinn á forsíðunni** (gert 8. desember 2026, `src/views/dagatal.tsx`) er forsmekkur að dagatalinu og notar sömu gögn. Tengill neðst vísar á mánuðinn í dagatalinu.
  - Vinstra megin: stór mánaðartala, hringmerki sem snýst („Tínsludagatal · Desember · Ýlir“), fyrirsögn („Mjaðurt og tvær aðrar“) og tólf mánaða ræma þar sem mánuðir með einhverri tínslu eru merktir og núverandi mánuður er í kassa.
  - Hægra megin: allt að sex jurtir í tínslu með tínslubili. Jurtir sem byrja í mánuðinum koma fyrst, svo eftir heiti. Undir er áminning um tínslu af virðingu (breytanlegur texti `forsida.tinsla_virding`).
  - Þegar ekkert er í tínslu (vetur) segir hann „Í desember hvílist landið“ og „Tínslan hefst aftur í apríl“, og listinn sýnir þær jurtir sem koma fyrstar.
  - Fornu mánaðaheitin (`fornirManudir`) eru pöruð við þann mánuð sem þau ná mest yfir.
- Tínslutími er miðaður við Suðurland. Þegar kortið kemur (áfangi 3) má bæta við „hvenær sést þetta í þínum landshluta“ út frá samþykktum fundum.
- Hver mánaðarsíða minnir á tínslu af virðingu (tengill á upplýsingasíðuna `/s/tinsla`) og sveppasíður á varúðina.
- Mánaðaheiti og heiti hluta eru í `src/i18n/is.ts`.

---

## 6h. Samskipti við lesendur (áfangi 3, textahluti gerður 8. desember 2026)

Þrjár leiðir fyrir lesendur, allar yfirfarnar af grasakonunni áður en nokkuð birtist. Ekkert spjallborð og engin notendaaðgangur: fámennt samfélag og efni um jurtir og heilsu þarf yfirferð.

- **Minningar og fundir** (`/innsending`, tafla `innsendingar`): minning tengd jurt eða fundur (dagsetning, í blóma). Byggðarlag valfrjálst, aldrei nákvæmur staður. Netfang skylda (aldrei birt). Samþykkt birtist á `/innsending` og á síðu jurtarinnar.
- **Spurðu grasakonuna** (`/spurningar`, tafla `spurningar`): spurning, valfrjáls jurt, nafn og netfang. Birtist aðeins með svari hennar (Markdown), á `/spurningar` og á síðu jurtarinnar („Spurt og svarað“).
- **Athugasemdir** (`POST /athugasemd`, tafla `athugasemdir`): neðst á greinum, uppskriftum og tegundarsíðum. Aðeins við birt efni. Grasakonan getur svarað. Athugasemdum er eytt í kóða þegar efninu er eytt (`efni_id` hefur engan erlendan lykil).
- **Allur texti lesenda** er venjulegur texti: escape-aður og línuskil haldast með CSS (`white-space: pre-line`). Aldrei Markdown.
- **Ruslvörn:** falinn gildrureitur (`vefsida`; ef hann er fylltur út er látið sem allt hafi gengið vel en ekkert vistað), samþykkisreitur skylda, Cloudflare Turnstile staðfest á þjóninum, og takmörk: 10 innsendingar á klukkustund frá sömu IP-tölu og í mesta lagi 500 í bið. IP-talan er ekki vistuð, aðeins SHA-256 af henni og deginum í `innsendingatakmork`, og þeim röðum er eytt eftir sólarhring. Taflan fer ekki í afritið.
- **Formin eru lokuð** (texti í stað forms, `POST` skilar 403) nema `TURNSTILE_SITEKEY` og `TURNSTILE_SECRET` séu sett, eða `ENVIRONMENT=dev`. Turnstile þarf JavaScript; án þess sér fólk skýringu. Annað á síðunum virkar án JS.
- **Eyðing:** hver innsending fær tilviljanakenndan `eydingarlykil` (forskeyti `i`/`s`/`a` + 32 hex-stafir). Á þakkarsíðunni birtist slóðin `/eyda/:lykill`, því enginn póstur er sendur enn. Þar sér fólk það sem það sendi og getur eytt því.
- **Á forsíðunni** er kaflinn „§ III — Taktu þátt“ (dökkur, með hringmerki sem snýst): breytanleg fyrirsögn og texti (`forsida.thatt_*`), hnappar á `/spurningar` og `/innsending` og nýjasta svar grasakonunnar ef það er til. Í síðufæti er dálkurinn „Taktu þátt“.
- **Tilkynningar:** þegar spurning, minning, fundur eða athugasemd berst fær grasakonan póst á sömu netföng og um tímabókanir (sjá 6i), með nafni, jurt eða efni, textanum og tengli á `/admin/innsendingar`. Ef lesandinn gaf netfang er það sett í Reply-To. Hljóð og myndir koma síðar (verk 21).
- Föstu textarnir eru í `vefur.samskipti`, `vefur.innsending`, `vefur.spurningar`, `vefur.athugasemdir` og `admin.samskipti`. Inngangar og persónuverndartextinn eru breytanlegir (`sidur.*`).

---

## 6i. Tímabókun hjá grasakonunni (10. desember 2026)

- **Tengill efst í hægra horni** allra opinberra síðna, í mjórri dökkgrænni rönd fyrir ofan hausinn: „Bóka tíma hjá Guðný Láru →“. Röndin er líka í síma, svo tengillinn er aldrei falinn í valmyndinni.
- **`/boka`**: til vinstri (fyrir ofan í síma) mynd og „Um Guðný Láru“ (breytanlegur Markdown-texti `sidur.boka_um`, upp úr inngangi ritgerðarinnar *Rætur þekkingar* og af armonia.is og retreatsiceland.com, með áherslu á grasalækningar og heilun, og áminningu um að tími hjá grasakonu komi ekki í stað læknisþjónustu). Til hægri formið: nafn, netfang, sími (valfrjálst), hvernig á að hittast (á staðnum, í síma, í fjarfundi, skiptir ekki máli), óskadagur (`<input type="date">`, ekki liðinn), tími dags (fyrir hádegi, eftir hádegi, á kvöldin), aðrir dagar sem henta (frjáls texti) og erindi. Tíminn er ákveðinn samkvæmt samkomulagi, svo formið bókar ekki fastan tíma heldur sendir ósk.
- **Ruslvörn** eins og í 6h: gildrureitur, samþykki, Turnstile og takmörk á IP-tölu (sama tafla, `innsendingatakmork`). Ekkert birtist á vefnum.
- **Tafla `timabokanir`** (flutningur `0010`): `stada` er `ny`, `stadfest` eða `lokid`; `minnispunktar` eru aðeins fyrir Guðnýju.
- **Admin `/admin/timabokanir`** („Tímabókanir“ í valmyndinni): nýjar, staðfestar og lokið. Hver bókun sýnir upplýsingarnar, tengil sem opnar tölvupóst til gestsins með efnislínu, símatengil, minnispunkta, „Merkja staðfesta“, „Merkja lokið“ og „Eyða“. Yfirlitið segir hve margar nýjar óskir bíða.
- **Tilkynning í tölvupósti:** þegar ósk berst (og þegar lesandi sendir eitthvað inn, 6h) fær Guðný póst á vetrarkvold@gmail.com og armoniaiceland@gmail.com (`TILKYNNING_NETFONG`) frá bokanir@jurtalind.is (`POSTUR_FRA`), með öllum upplýsingunum og tengli á biðröðina. Svarað er beint á póstinn (Reply-To er netfang gestsins). Sent með `send_email`-tengingunni `POSTUR` í Cloudflare Email Routing, sem sendir aðeins á netföng sem eru staðfest þar (`src/lib/tilkynning.ts`). Án tengingarinnar er ekkert sent; mistök í sendingu stöðva aldrei bókunina. Email Routing var gert virkt á jurtalind.is 10. desember 2026; netföngin verða að vera staðfest sem „Destination addresses“ þar. Staðfestingarpóstur til gestsins krefst póstþjónustu sem sendir á hvaða netfang sem er (Email Sending), og bíður.


## 6j. Leitarvélar og deilingar (10. desember 2026)

- **`<head>` á öllum opinberum síðum** (`Rammi`, `src/lib/seo.ts`): lýsing (sjálfgefið inngangur forsíðunnar), kanónísk slóð á https://jurtalind.is (aðeins `flokkur` og `gerd` haldast af fyrirspurnarbreytum), Open Graph og Twitter-spjald, með mynd síðunnar eða `/myndir/gras-poster.jpg`.
- **`noindex, follow`** á leitarniðurstöðum (`?q=`), `/leit`, `/eyda/…`, `/boka/takk` og þriggja spila lestrum í Grasavís (óendanlega margar samsetningar).
- **Skipulögð gögn (schema.org JSON-LD):** `WebSite` með leit á forsíðu, `Article` fyrir greinar og jurtir (með `Taxon`), `Recipe` með hráefnum og skrefum fyrir uppskriftir, `Person` fyrir Guðnýju á `/boka`. JSON er öruggt í `<script>` (`<` kóðað).
- **`/sitemap.xml`:** fastar síður, mánuðir dagatalsins, gömlu bækurnar og allt birt efni (jurtir með síðu, greinar, uppskriftir, upplýsingasíður, spil) með `lastmod`. `robots.txt` vísar á það.
- Eftir deploy: senda sitemap.xml inn í Google Search Console og Bing Webmaster Tools (krefst staðfestingar á léninu, sem eigandinn gerir).
- **Staðfesting:** í admin, „Textar vefsins“ → „Leitarvélar“, má líma kóðann úr HTML-merkinu frá Google Search Console (`google-site-verification`) og Bing Webmaster Tools (`msvalidate.01`), eða allt merkið. Merkið birtist þá í `<head>` á öllum síðum; ógildir kóðar eru hunsaðir.

**Leitarorð** (18. desember 2026): markmiðið er að ná ofar á „grasalæknir“, „jurtalæknir“, „náttúrulækningar“, „nytjajurtir“, „lækningajurtir“ og „jurtate“.
- **Titlar og lýsingar yfirlitssíðna:** `leitarvelarSidur` í `src/i18n/is.ts` (og `en.ts`) gefur forsíðu, `/jurtir`, `/notkun`, `/greinar`, `/dagatal`, `/greina`, `/spurningar`, `/um`, `/boka`, `/grasalaeknir` og `/nytjajurtir` eigin `<title>` og meta-lýsingu. Það gildir aðeins á slóðinni sjálfri án leitarstrengs; h1 síðunnar er óbreytt.
- **`/grasalaeknir`** (`src/routes/leidarvisar.tsx`): hvað grasalæknir gerir, grasalækningar á Íslandi, tími hjá Guðnýju Láru og „Spurt og svarað“ með `FAQPage`- og `Person`-gögnum. Tengt úr fæti og af `/boka`. Líka á ensku (`/en/grasalaeknir`).
- **`/nytjajurtir`**: nytjajurtir flokkaðar eftir notkun (lækningajurtir, jurtate, villtur matur, ber, krydd, litunarjurtir, úr fjörunni, matsveppir). Flokkarnir og tegundirnar í þeim eru valdar handvirkt í `vefur.nytjajurtir.flokkar`. Á íslensku er síðan ekki sér spjald í verkfærum Jurtabókarinnar (það var of líkt Nytjajurtaskránni), heldur tengist hver flokkur úr röðinni „Flokkað eftir notkun:“ efst á `/skra`. Á ensku er það eins: spjaldið vísar á `/en/skra`. Tengill í fæti. Líka á ensku (`/en/nytjajurtir`), með ensku heitunum úr `tegundir-en.json`.
- **Tegundasíður:** titillinn fær leitarorð eftir töflunni `nytjar` (t.d. „Vallhumall (Achillea millefolium) – lækningajurt“; matsveppur, jurtate, villt matjurt, litunarjurt eða nytjajurt), og lýsingin fær „Útlit, búsvæði, tínslutími og hefðbundin notkun.“ aftan við ef hún rúmast innan 160 stafa. Tegundir án nytja (t.d. eitraðir sveppir) fá hvorugt.
- **Https:** Workerinn vísar http á https og www á jurtalind.is í einu 301-skrefi (localhost undanskilið) og sendir `Strict-Transport-Security` (eitt ár) á https.
- **Spurt og svarað á tegundasíðum** (`src/lib/spurt.ts`): allt að fjórar spurningar búnar til úr gögnum tegundarinnar, á íslensku og ensku: hvenær hún er í tínslu (úr `tinsla` eða `tinsla_fra/til`), hvar hún vex (`busvaedi_md`), hvernig hún nýtist (`nytjar`) og hvað þarf að varast (`varast_md`). Spurning birtist aðeins ef gögnin eru til. Kaflinn er neðarlega á síðunni og sömu spurningar fara í `FAQPage`-gögn. Heiti í fleirtölu (fjallagrös, bláber, söl) fá sögn í fleirtölu.
- **Myndastærðir og deilimerki:** forsíðan notar 268 px titilsíður (`titilsida-*-268.webp`) og skorna spilabakhlið (`gras-bakhlid.webp`); enski fáninn er í hlutföllunum 25:18. Hver síða hefur `twitter:title`, `twitter:description` og `twitter:image`. Staðbundið notar `wrangler dev` https (`dev.upstream_protocol`) svo http→https-reglan vísi ekki í hring.
- **Bókatenglar:** skáletraður titill bókar eða ritgerðar sem er á vefnum (*Grasnytjar*, *Rætur þekkingar*, *The Armonia Method* o.fl.), líka í heimildaskrá og með undirtitli eftir tvípunkt, verður sjálfkrafa tengill á `/baekur/<slug>` þegar Markdown er birt (`BOKATITLAR` í src/lib/markdown.ts). Titill sem er þegar inni í tengli er látinn vera.
- **Nytjajurtaskráin á ensku** (`/en/skra`): allar þýddar tegundir með ensku heitunum og latnesku ættarheiti. Leitin fer í gegnum ensk, latnesk og íslensk heiti eftir þýðingu (í JS, ekki SQL), og síur nytja, mánaða og ætta virka eins og á íslensku. Tengillinn á íslensku sveppavarúðarsíðuna er falinn á ensku.
- **Jurtavefir** (`/baekur?flokkur=vefir`, 19. desember 2026): fjórða hillan í Bókahillunni, með tenglum á aðra jurtavefi (`vefur.baekur.vefir.listi`): Plöntur (Náttúrufræðistofnun), Tímarit.is, Bækur.is, Natural History of Iceland, Grasagarður Reykjavíkur, Plöntuheiti.is, Plöntuvefurinn (Menntamálastofnun), Náttúra Reykjavíkur, Plöntuskoðun (Landvernd) og Yndisgróður (LbhÍ). Aðeins fróðleiksvefir: engar verslanir eða vefir annarra grasalækna. Tengill á hilluna er líka á forsíðunni.
- **Ritgerðir Harðar Kristinssonar í Fræðiritum** (19. desember 2026): *Fléttunytjar* (Flóra 1968) og *Útbreiðslumynstur og aldur íslensku flórunnar* (Náttúrufræðingurinn 2015) eru í `vefur.baekur.fraedirit.listi` með kápumynd en tengjast PDF-skjali á floraislands.is (`hvar`), ekki í lesara vefsins.
- **Tenglar á aðra vefi** opnast í nýjum glugga (`target="_blank" rel="noopener"`). Það er gert á einum stað, `ytriTenglar()` í `src/index.ts` (HTMLRewriter á öllum HTML-svörum), svo það gildir líka um tengla í Markdown-greinum. Tenglar á jurtalind.is eru látnir vera.
- **Plöntu-orð í leitarvélatitlum** (19. desember 2026): leitargögn sýndu að fólk leitar meira að „plöntum“ en vefurinn notaði. „Jurt“ er áfram orð vefsins, en „plöntur“, „plöntuskrá“, „greiningarlykill“ og „hvaða planta er þetta“ eru í titlum og lýsingum forsíðu, /jurtir, /greina, /skra og /um (`leitarvelarSidur`).
- **Hraði** (25. desember 2026): skyndiminni á Cloudflare-netinu í `afgreida` (src/index.ts, Cache API): opinberar HTML-síður í 5 mínútur (`SIDA_SEK`), myndir úr R2 (`/m/`), letur og aðrar skrár eftir eigin Cache-Control. Ekki admin, api, `/eyda`, leit (`?q=`), Range-beiðnir, innskráðir (Access-kaka) né svör með no-store/private/Set-Cookie. Breyting í admin getur því tekið allt að 5 mínútur að sjást. Turnstile er sótt með `/turnstile.js` fyrst þegar lesandi byrjar á formi (um 330 KB sparast á hverri tegundasíðu); ef sent er áður en hún er tilbúin bíður formið eftir svarinu.
- **Kvillasíður** (`/notkun/:slod`, 25. desember 2026): ein síða á hvert orð í `vefur.notkun.algeng` og `tillogur` (t.d. `/notkun/halsbolga`), með sömu færslum og leitin skilar (samheitin í `src/lib/kvillar.ts`). Titill „{Kvilli}: íslenskar jurtir og gömul ráð“, lýsing með nöfnum jurtanna, fyrirvari og varúð við hverja færslu. Síða með færri en tvær færslur (`KVILLASIDA_LAGMARK`) er `noindex` og ekki í vefkortinu; orð án færslna fá 404. Algengu leitirnar á /notkun og kvillar í „Allir kvillar“ með sama heiti vísa á kvillasíðurnar. Aðeins á íslensku.
- **Leitarorðin „íslenskar jurtir“ og „íslenskar plöntur“** (21. desember 2026): forsíðutitill „Jurtalind – íslenskar jurtir, nytjajurtir og grasalækningar“, titill Jurtabókarinnar „Íslenskar jurtir og plöntur – lækningajurtir og nytjajurtir“, og undirtitill „Íslenskar jurtir og plöntur“ í H1 Jurtabókarinnar (`undirtitill` í `ListaHaus`, `vefur.verkfaeri.jurtabokUndirtitill`).
- **Skráning hjá leitarvélum** (20. desember 2026): slóð sem endar á `/` (GET) fær 301 á sömu slóð án skástriks; villusíða (404) er `noindex` og án canonical-slóðar (`villusida` í `Rammi`); /en-slóð sem er ekki til á ensku fær 301 (ekki 302) á íslensku síðuna.
- **Flipinn „Varist“ í Jurtabókinni** (19. desember 2026): sýnir eitraðar villtar jurtir og sveppi (sömu og í fyrstu tveimur flokkum /eitradar-plontur), friðaðar tegundir (`FRIDADAR_AEDPLONTUR` með `slug`) og tegundir án nytja. Tegundir án nytja eru aðeins í „Varist“; hinar eru líka í sínum venjulega flokki.
- **Eitraðar plöntur á Íslandi** (`/eitradar-plontur` og `/en/eitradar-plontur`, 19. desember 2026): leiðarvísir eins og /nytjajurtir (`vefur.eitradar` í is.ts og en.ts; sameiginlegt `Flokkasvaedi` og `tegundirFlokka` í `src/routes/leidarvisar.tsx`). Neyðarreitur með Eitrunarmiðstöð Landspítala (543 2222) og 112, sex flokkar (eitraðar villtar jurtir, eitraðir sveppir, sveipjurtir sem má rugla, matsveppir sem líkjast eitruðum, garður og eldhús, eitrað hundum og köttum), spurt og svarað með FAQPage-gögnum og fyrirvari. Textinn byggir á varúðartextum tegundanna (`varast_md`). Tengt úr fæti, úr flokknum Varist í Jurtabókinni og í vefkortinu.
- **Friðaðar plöntur á Íslandi** (`/fridadar-plontur` og `/en/fridadar-plontur`, 19. desember 2026): allar 47 friðaðar æðplöntur úr viðauka I við auglýsingu nr. 1385/2021 (`src/data/fridadar-plontur.ts`: heiti, latína, algengi, válistaflokkur, vaxtarstaðir á íslensku og ensku), í töflu með tengli á tegundasíðu þar sem hún er til. Reitur um hvað friðun þýðir, fjöldi friðaðra mosa (45) og fléttna (62), skýringar válistaflokka (á ensku með IUCN-skammstöfunum), spurt og svarað með FAQPage-gögnum og heimildir. Rauðberjalyng og súrsmæra eru friðaðar: varúðartexti þeirra segir það og þær eru ekki í tínsludagatalinu (migration 0017).
- **Structured data uppskrifta** (19. desember 2026, eftir ábendingu Search Console): matur og drykkir fá `Recipe` með `keywords` (flokkur, jurtir, „íslenskar jurtir“), `recipeCuisine`, `prepTime`, `cookTime` og `totalTime` úr `undirbuningur_min`/`eldun_min`. Smyrsl, olíur og böð fá `HowTo` (Recipe er fyrir mat). Myndir eða myndbönd við hvert skref eru ekki til, svo þær athugasemdir Google standa áfram; þær eru ekki alvarlegar.

## 6m. Mánaðarpósturinn (11. desember 2026)

- **Skráning** á `/postlisti`, neðst á mánaðarsíðum dagatalsins, neðarlega á forsíðunni (á eftir bókakaflanum, `uppruni = 'forsida'`), í síðufætinum (tengill) og í sprettiglugga. Form: netfang, samþykki og gildra; takmörk á IP-tölu eins og önnur form, en ekki Turnstile. Netföng eru vistuð í lágstöfum í töflunni `askrifendur` (flutningur 0013).
- **Engin tvöföld staðfesting** (frá 13. desember 2026, að ósk notanda): skráning setur netfangið beint á listann (`stada = 'stadfest'`) og enginn staðfestingarpóstur er sendur. Flutningur 0015 færði þá sem höfðu skráð sig en ekki staðfest á listann. Svarið er hið sama hvort sem netfangið er þegar á listanum eða ekki. Gamlir staðfestingartenglar (`/postlisti/stadfesta/:lykill`) virka áfram.
- **Afskráning:** tengill neðst í hverjum pósti (`/postlisti/afskra/:lykill`, hnappur) og hausarnir `List-Unsubscribe` og `List-Unsubscribe-Post` (RFC 8058, einn smellur í póstforritum; þessi POST er utan `sammaUppruni`). Við afskráningu er netfanginu skipt út fyrir lykilinn.
- **Sprettigluggi:** `<dialog>` á síðum með deilitökkum, sem `/postlisti.js` opnar einu sinni eftir 25 sekúndur eða hálfa leið niður síðuna. Lokun er munuð í 60 daga og skráning að eilífu, í `localStorage` (engin vafrakaka). Án JavaScript opnast hann aldrei. Engin vafrakaka er notuð á opinbera vefnum, svo enginn kökuborði er þörf; persónuverndarsíðan segir frá þessu.
- **Sending:** Resend (`RESEND_API_KEY` sem leyndarmál í Worker, sendandi `POSTLISTI_FRA`, lén staðfest í Resend), allt að 100 póstar í hverju kalli. Án lykilsins vistast skráningar en ekkert er sent.
- **Admin** `/admin/postlisti`: fjöldi áskrifenda, tafla yfir netföngin á listanum (nýjustu fyrst, með dagsetningu og hvar skráð), póstar (drög og send), „Búa til drög“ (það sem er í tínslu í mánuðinum, nýjar greinar og uppskriftir síðustu 45 daga og eitt spil, sem Markdown), forskoðun, prufa á netföngin í `TILKYNNING_NETFONG` og „Senda á alla“ með staðfestingu. Póstur er merktur sendur áður en hann fer, svo tvísmellur sendi ekki tvisvar.

## 6l. Deilitakkar og kynningarpláss (11. desember 2026)

- Neðst á greinum, uppskriftum, jurtasíðum, spilum, bókasíðum, Grasavís og leikjunum eru deilitakkar: Facebook, X, Pinterest (þegar síðan hefur mynd) og tölvupóstur. Þeir eru venjulegir tenglar og virka án JavaScript. Í vöfrum sem styðja Web Share API (aðallega símum) birtist líka „Deila…“ (`/deila.js`), sem opnar deiliglugga tækisins (Messenger, Instagram o.fl.). Lokasíða leiksins deilir stigunum.
- Undir deilitökkunum og neðst á forsíðunni er kynningarpláss, „Hjá Guðný Láru“, með tenglum á armonia.is og retreatsiceland.com. Textinn er í `vefur.kynningar` í `src/i18n/is.ts`. Hvort spjald hefur mynd af vef sínum (`public/myndir/kynning-*.webp`, úr og:image vefjanna). Deilitakkarnir hafa lítil merki miðlanna.
- **Prentun** (11. desember 2026): stílblaðið hefur `@media print` sem felur haus, fót, deilitakka, kynningar og form og prentar efnið svart á hvítu. Í deiliröðinni er hnappurinn „Prenta“, sem `/deila.js` sýnir (án JavaScript prentar fólk úr valmynd vafrans).
- **Tínslulisti** `/dagatal/:manudur/listi`: það sem er í tínslu í mánuðinum, flokkað eftir hlutum, með gátreit, tínslutíma og fyrstu setningu „Varast“ (nema hún segi aðeins að tegundin sé örugg). Neðst eru „Taka með“ og „Góðar tínsluvenjur“ (`vefur.dagatal`). Tengill á hann er á mánaðarsíðunni.

## 6k. Útbreiðslukort (10. desember 2026)

- **Gögn:** skráningar tegundanna á Íslandi á GBIF.org með leyfi CC BY 4.0 eða CC0 (aðallega „Observational database of Icelandic plants“ og plöntusafn Náttúrufræðistofnunar Íslands; iNaturalist o.fl. með CC BY-NC eru ekki notuð). Skráningum með meiri óvissu en 10 km er sleppt.
- **`scripts/saekja-utbreidslu.mjs`** finnur tegundina í GBIF (undirtegundum sleppt, svo öll tegundin er talin; `YFIRSKRIFT` fyrir undantekningar, t.d. túnfífill = ættkvíslin *Taraxacum*), telur skráningar í 10 km reitum kortsins og skrifar `data/utbreidsla.json`. Nákvæm hnit eru aldrei vistuð. `scripts/flytja-inn-utbreidslu.mjs --local|--remote [slug ...]` setur skrána í D1; nefna skal slugana, því öll skráin er um 70.000 raðir og D1 á fríáskrift leyfir 100.000 skrifaðar raðir á dag (gerðist 11. desember 2026; `flytja-inn-baekur.mjs` tekur líka heiti bókar) (töflur `utbreidsla` og `utbreidsla_uppruni`, flutningur `0011`).
- **Síða tegundar:** kaflinn „Útbreiðsla“ með litlu Íslandskorti: útbreiðsla í daufum lit og fundir lesenda í gulu, heimild og tengill á skráningarnar á GBIF.
- **`/kort`:** þegar jurt er valin birtist útbreiðsla hennar undir fundum lesenda. Allar tegundir með útbreiðslu eru í listanum.
- **„Fela á korti“** felur líka útbreiðsluna, fyrir sjaldgæfar og friðaðar tegundir.
- Uppfært með því að keyra skriftuna aftur (t.d. árlega).
## 7. Öryggi og persónuvernd

- Allur notendatexti (innsendingar og spjallspurningar) er birtur sem venjulegur texti, alltaf escape-aður og aldrei keyrður í gegnum Markdown
- Markdown Guðnýjar: hrátt HTML óvirkt, tenglar aðeins `https:`/`mailto:`
- Öryggishausar: CSP, `X-Content-Type-Options`, `Referrer-Policy`
- **Persónuvernd (áfangi 3):** raddupptökur eru persónuupplýsingar. Skýr texti við innsendingu um hvað er birt og hvernig á að eyða, samþykki vistað með tíma, netfang aldrei birt, persónuverndarsíða á `/personuvernd`. Gera ráð fyrir að fólk sendi inn upptökur af öðrum (t.d. látinni ömmu) og orða samþykkistextann með það í huga.
- Staðsetning er alltaf byggðarlag eða grófur kortareitur, aldrei GPS-hnit (persónuvernd og leynistaðir). EXIF-gögnum er hent úr myndum.
- Grasavís, leikurinn og leitin vista ekkert um gesti. Spjallið vistar ekki samtöl.
- **Heilsa og eitrun:** engin læknisráð og engin staðfesting á ætileika. Fyrirvarar á notkunarsíðum, sveppasíðum, í leiknum og í spjallinu (kaflar 6b, 6c, 6e og 6f).

---

## 8. Afrit

- D1 Time Travel gefur endurheimt aftur í tímann (innbyggt)
- **Vikulegur cron-Worker** (`scheduled` í `src/index.ts`, sunnudaga kl. 03:17 UTC, `triggers` í `wrangler.jsonc`) les allar töflur (`src/lib/afrit.ts`) og vistar gzip-þjappað JSON-afrit í R2 undir `afrit/YYYY-MM-DD.json.gz`, og geymir síðustu 12. `bokasidur` er sleppt, því bókatextinn er í git (`data/baekur/`), og `d1_migrations` líka. Myndir og hljóð eru í R2 og eru ekki í afritinu.
- **Endurheimt:** sækja afritið með `npx wrangler r2 object get jurtalind-media/afrit/<dags>.json.gz --file afrit.json.gz --remote`, skoða það með `node scripts/endurheimta-afrit.mjs afrit.json.gz` og endurheimta með `--local` eða `--remote`. Allar töflur afritsins eru fyrst tæmdar og svo fylltar aftur (svo ON DELETE CASCADE eyði ekki nýinnsettum röðum).
- Staðbundin prófun: `npx wrangler dev --local --test-scheduled` og `curl "localhost:8787/__scheduled?cron=17+3+*+*+SUN"`.

---

## 9. Verkefnisuppbygging

```
jurtalind/
├─ SPEC.md
├─ CLAUDE.md
├─ DESIGN.md             # hönnunarkerfið
├─ wrangler.jsonc
├─ scripts/kyrrt.mjs     # sendir public/ í R2 (vefur/)
├─ scripts/flytja-inn.mjs # grunnefni Jurtabókarinnar í D1 og R2
├─ data/nytjajurtir.json
├─ scripts/flytja-inn-efni.mjs # grunnefni uppskrifta, greina og Grasakörfunnar
├─ data/efni.json
├─ scripts/flytja-inn-baekur.mjs # texti gömlu jurtabókanna í D1
├─ scripts/endurheimta-afrit.mjs # endurheimtir D1 úr vikulegu afriti
├─ data/baekur/            # ljóslesinn texti hverrar síðu (JSON)
├─ migrations/
│  ├─ 0001_init.sql
│  ├─ 0002_access.sql
│  ├─ 0003_myndir_hofundur.sql
│  ├─ 0004_baekur.sql     # texti gömlu jurtabókanna (bokasidur)
│  ├─ 0005_greining.sql   # áfangi 2
│  ├─ 0006_samskipti.sql  # spurningar, athugasemdir, takmörk (6h)
│  └─ 0007_sidur_drog.sql # drög að upplýsingasíðunum (tinsla, sveppir-varud, fyrirvari)
├─ src/
│  ├─ index.ts            # Hono app, leiðir tengdar, scheduled handler
│  ├─ env.ts              # Bindings-týpur
│  ├─ middleware/auth.ts  # Access JWT staðfesting, CSRF-vörn
│  ├─ lib/efni.ts         # efnisgerðir admin: reitir, staðfesting, SQL
│  ├─ lib/vefur.ts        # textar og myndir vefsins
│  ├─ routes/public.tsx
│  ├─ routes/grasavis.tsx
│  ├─ routes/skra.tsx     # skrá, greining, notkun (áfangi 2)
│  ├─ routes/dagatal.tsx  # áfangi 2
│  ├─ routes/leikur.tsx   # áfangi 2
│  ├─ routes/kort.tsx     # áfangi 3
│  ├─ routes/spjall.tsx   # áfangi 3
│  ├─ routes/admin.tsx
│  ├─ routes/api.ts
│  ├─ routes/media.ts     # /m/*
│  ├─ lib/db.ts           # fyrirspurnir
│  ├─ lib/markdown.ts
│  ├─ lib/leit.ts         # leit á öllum vefnum (6b); normalisering er í lib/texti.ts
│  ├─ i18n/is.ts          # allur fastur texti viðmótsins
│  └─ views/              # JSX-sniðmát (layout, tegund, uppskrift, spil…)
├─ public/
│  ├─ style.css           # CSS-breytur og stílar úr DESIGN.md
│  ├─ fonts/              # Schibsted Grotesk og Source Serif 4 (woff2)
│  ├─ merki.svg           # orðmerkið
│  ├─ favicon.svg
│  ├─ apple-touch-icon.png
│  ├─ admin.js            # myndminnkun, hljóðupptaka, forskoðun
│  └─ kort.js             # áfangi 3
└─ test/                  # vitest + @cloudflare/vitest-pool-workers
```

### Bindings og breytur
| Nafn | Tegund | Lýsing |
|---|---|---|
| `DB` | D1 | `jurtalind-db` |
| `MEDIA` | R2 | `jurtalind-media` |
| `AI` | Workers AI | valfrjálst, talgreining |
| `ENVIRONMENT` | var | `production` í wrangler.jsonc, `dev` í .dev.vars |
| `ACCESS_TEAM_DOMAIN` | var | `<team>.cloudflareaccess.com` |
| `ACCESS_AUD` | var | AUD-tag Access application |
| `ACCESS_NETFONG` | var | kommuaðskilin netföng sem fá aðgang |
| `TURNSTILE_SITEKEY` | secret | Turnstile-græjan „jurtalind.is“ fyrir form lesenda (6h), sett sem secret á workerinn svo hún sé utan git. Án hennar og leyndarmálsins eru formin lokuð. |
| `TURNSTILE_SECRET` | secret | staðfesting Turnstile á þjóninum (6h) |
| spjalllíkan | secret/binding | áfangi 3, óákveðið |

---

## 10. Röð verka fyrir Claude Code

**Áfangi 1: opnun** (eins og upprunalega planið, en skemað byggt á tegundaskrá)
1. Setja upp verkefnið: Hono + TypeScript + Wrangler, `wrangler.jsonc` með bindings, vitest
2. `migrations/0001_init.sql` eins og í kafla 4, keyra staðbundið
3. Auth-middleware (Access JWT) með dev-framhjáhlaupi, CSRF-vörn og prófum
4. Admin-form fyrir tegundir, uppskriftir, greinar, dagbók og spil með zod-staðfestingu, auk texta og mynda vefsins
5. Myndaupphleðsla: `POST /api/myndir` + myndminnkun í `admin.js` + `/m/*`
6. Admin-viðmót: yfirlit, „+ Dagbók“ flæðið, tegundarform, uppskriftaform, greinaform, spilaform
7. Opinberar síður: forsíða, Jurtabókin, uppskriftir, greinar, Grasakarfan, um, RSS, sitemap
8. ~~Grasavís: drátturinn, spilasíðan, CSS-snúningurinn, hnappur á forsíðu~~ (gert 7. desember 2026, sjá 6a)
9. Hljóð: upptaka/upphleðsla, spilari á tegundarsíðu, í dagbók og á spilum, valfrjáls Whisper-texti
10. ~~Vikulegt afrit í R2~~ (gert 8. desember 2026, sjá kafla 8)
11. ~~Setja í loftið~~ (gert 7. desember 2026): D1 `jurtalind-db` og R2 `jurtalind-media` í WEUR, Cloudflare Access fyrir `/admin*` og `/api*`, jurtalind.is og www. Útgáfa: `npm run deploy` (sendir `public/` í R2 og keyrir `wrangler deploy`). Nýir flutningar: `wrangler d1 migrations apply jurtalind-db --remote`. **Sjálfvirk útgáfa (26. desember 2026):** Workers Builds í Cloudflare er tengt GitHub-safninu og deployar greinina `main`. Deploy-skipunin þar er `npm run deploy:ci`, sem keyrir fyrst nýja flutninga á D1, sendir svo `public/` í R2 og keyrir loks `wrangler deploy`. Build-tókinn þarf því réttindi á Workers, D1 og R2. Builds fyrir aðrar greinar eru óvirkar, því forskoðunarútgáfur myndu nota sama gagnagrunn og vefurinn. Breytingar fara í `main` með pull request.
12. Guðný setur inn fyrstu þrjár jurtirnar, fyrstu færsluna („Manstu lyktina af blóðbergi?“) og fyrstu tíu spilin

**Áfangi 2: skráin og leiðsögn**
13. ~~`0005_greining.sql`, `lib/leit.ts` og CSV-innflutningur í admin~~ (gert 8. desember 2026, sjá 6b)
14. ~~Nytjajurtaskráin (`/skra`) með textaleit og síum~~ (gert 8. desember 2026, sjá 6b)
15. ~~Upplýsingasíður (`sidur`, `/s/:slug`), þar á meðal fyrirvari og varúð við sveppatínslu~~ (gert 8. desember 2026: `/s`, `/s/:slug`, efnisgerðin „Upplýsingasíður“ í admin og drög að þremur síðum í `0007_sidur_drog.sql`)
16. ~~Greining eftir einkennum jurtar (`/greina`) og eiginleikar í tegundarforminu~~ (gert 9. desember 2026, sjá 6b). Tillaga að einkennum allra 59 tegundanna var sett inn til yfirferðar.
17. ~~Hefðbundin notkun (`/notkun`) með varúð og heimildum. Aðeins birt eftir að reglur hafa verið kannaðar.~~ (gert 9. desember 2026, sjá 6c; Claude skrifaði fyrstu 24 færslurnar upp úr ritgerð grasakonunnar)
18. ~~Tínsludagatalið (`/dagatal`), tínsluræma á tegundarsíðum og tínsla eftir hlutum í tegundarforminu~~ (gert 9. desember 2026, sjá 6g). Tillaga að tínslu eftir hlutum fyrir allar 59 tegundirnar fylgir til yfirferðar.
19. ~~Leikurinn (`/leikur`)~~ (gert 9. desember 2026, sjá 6e)
20. ~~Grasavís: þriggja spila lestur~~ (gert 9. desember 2026, sjá 6a)

**Áfangi 3: almenningur og spjall** (þegar fyrstu lesendurnir eru komnir)
21. Opinbert innsendingarform með Turnstile, upptöku og samþykki (minningar og fundir). Textahlutinn gerður 8. desember 2026 að ósk notandans, ásamt spurningum og athugasemdum (sjá 6h); upptaka og myndir eftir.
22. ~~Biðröð í admin, eyðingarslóð, persónuverndarsíða~~ (gert 8. desember 2026 fyrir texta, sjá 6h)
23. ~~Kortið: fundir og blómgun, grófir reitir, listasíða án JS~~ (gert 9. desember 2026, sjá 6d)
24. Spjallið: leit í efni vefsins, föst mörk, kostnaðarþak

---

## 11. Opnar spurningar

- Hönnun: stefnan er komin í DESIGN.md (Herbaria-stíll: dökkgrænir og kremlitaðir fletir, sítrónugul áhersla, hreyfing í CSS, myndband á forsíðu). Merkið er valið (orðmerki með dropa sem fellur í i-ið). Endanlegar ljósmyndir og myndbönd Guðnýjar vantar enn.
- Fullt nafn Guðnýjar á um-síðunni og í síðufæti?
- Erlent nafn og lén fyrir ensku útgáfuna (sjá 4a). Ákveðið síðar.
- Hvaða flokkar eiga Greinar að hafa? Flokkarnir í skemanu eru tillaga. Er bloggið Grasakarfan, eða þarf flokkinn `pistill` í Greinum (eða hvort tveggja)?
- Hvaða tíu jurtir fara í fyrsta stokkinn? Eru fyrstu þrjár jurtirnar (blóðberg, vallhumall, brenninetla) þar á meðal?
- **Áfangaskipting:** er skiptingin í kafla 10 rétt, eða á eitthvað úr áfanga 2 eða 3 að vera með við opnun?
- **Nytjajurtalistinn:** hvaðan kemur upphafslistinn og hver tekur hann saman? Hvaða nytjaflokkar og eiginleikar eiga að vera í föstu listunum?
- ~~**Kortið:** hversu stórir eiga reitirnir að vera (t.d. 5 eða 10 km)? Hvaða kortagrunnur? Á að fela sjaldgæfar eða friðaðar tegundir?~~ Svarað 9. desember 2026: 10 km, eigið SVG-kort, hak á tegund (sjá 6d).
- ~~**Hefðbundin notkun:** hvaða reglur gilda á Íslandi um fullyrðingar um lækningamátt jurta, sérstaklega ef vefurinn tengist námskeiðum á armonia.is?~~ Stefán kannaði það (9. desember 2026).
- **Spjall:** hvaða líkan, hvað má það kosta á mánuði, og á það yfirhöfuð að koma ef efnið er ekki orðið nógu mikið?
