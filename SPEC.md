# Jurtalind: verklýsing

*Fyrri vinnuheiti: Grasamál, Grasagudda.*

Íslenskur jurtavefur Guðnýjar (grasafræðingur). Stefán er tæknimaðurinn og smíðar vefinn og bakendann.
Þetta skjal er grunnurinn fyrir vinnu í Claude Code. `CLAUDE.md` vísar í það.

---

## 1. Hugmyndin í stuttu máli

Persónulegur jurtavefur þar sem fólk kynnist jurt á göngu og prófar svo að búa eitthvað til úr henni heima. Sérstaðan er Guðný sjálf: hennar myndir, rödd, tilraunir og árstíðirnar á Suðurlandi.

- **Nafn:** Jurtalind, með undirtitlinum „með Guðnýju Láru“ (*undirtitill óstaðfestur*)
- **Lén:** jurtalind.is. Óskráð hjá ISNIC 5. desember 2026, en á eftir að skrá það. Nafnið hefur enga sérstafi, svo eitt lén nægir.
- **Erlent nafn:** kemur síðar, sjá kafla 4a. herbora.is var skoðað og er líka óskráð, en ekkert hefur verið ákveðið.
- **Fyrsta færslan:** „Manstu lyktina af blóðbergi?“ Ein mynd, rödd Guðnýjar í hálfa mínútu og spurningin „Hvert ferðu í huganum þegar þú finnur þessa lykt?“
- **Fyrstu þrjár jurtirnar:** blóðberg, vallhumall og brenninetla

### Efnishlutar
| Hluti | Innihald |
|---|---|
| **Jurtabókin** | Ein síða á hverja jurt: íslenskt og latneskt heiti, myndir, einkenni, búsvæði, tínslutími, hvað ber að varast (t.d. líkar tegundir), fróðleikur og þjóðtrú. Tenglar á uppskriftir sem nota jurtina. |
| **Grasakarfan** | Árstíðabundin dagbók: stuttar færslur með mynd, dagsetningu og stað, settar inn úr símanum. |
| **Jurtasmiðjan** | Uppskriftir að tei, kryddsalti, olíum, smyrslum og baðvörum. Hægt að sía eftir jurt eða tegund. |
| **Greinar** | Lengri greinar um grasafræði og náttúru almennt: búsvæði, árstíðir, mosa, sveppi, sögu og þjóðtrú. Flokkar og tengsl við jurtir. Þetta gerir vefinn að yfirgripsmiklu safni en ekki bara jurtabók. |
| **Grasavís** | Jurtaspil: gesturinn dregur eitt spil, sem snýst við og sýnir íslenska jurt með heilræði og spurningu. Sjá kafla 6a. |
| **Raddir úr grasinu** | Stuttar raddklippur. Í áfanga 1 bara frá Guðnýju, í áfanga 2 líka innsendar minningar almennings. |

### Utan verksviðs
- Ekkert WordPress og ekkert tilbúið vefumsjónarkerfi
- Engir notendaaðgangar fyrir almenning og engar athugasemdir í áfanga 1
- Engin vefverslun (námskeið og bókanir eru á armonia.is og vefurinn tengir bara þangað). Prentaður jurtastokkur er hugmynd til framtíðar og ekki hluti af vefnum.

---

## 2. Tæknistakkur

| Hluti | Val |
|---|---|
| Keyrsla | Einn **Cloudflare Worker** (TypeScript) |
| Rammi | **Hono**, með Hono JSX fyrir HTML-útgáfu bæði opinbera vefsins og admin |
| Gagnagrunnur | **D1** (`DB`) |
| Myndir og hljóð | **R2** (`MEDIA`) |
| Kyrrstæðar skrár | Workers Static Assets (CSS og lítið JS fyrir admin) |
| Innskráning | **Cloudflare Access** (Zero Trust) fyrir framan `/admin*` og `/api*` |
| Markdown | `marked` með hráu HTML óvirku. Úttak hreinsað. |
| Talgreining (valfrjálst) | Whisper-líkan í Workers AI (`AI`) fyrir drög að texta með hljóðklippum |
| Ruslpóstsvörn (áfangi 2) | Cloudflare Turnstile |

Lágmarks JavaScript í vafranum: aðeins það sem þarf til myndminnkunar, hljóðupptöku og forskoðunar í admin. Opinberi vefurinn á að virka án JavaScript, Grasavís þar með talin (spilinu er snúið með CSS).

---

## 3. Arkitektúr

```
Vafri ──► Worker (Hono)
            ├─ /                 opinberar síður (SSR úr D1)
            ├─ /m/<key>          myndir og hljóð úr R2 (löng skyndiminnisgeymsla)
            ├─ /admin/*          ritstjórnarviðmót  ┐
            └─ /api/*            JSON-API            ┘ varið af Cloudflare Access
          D1 (efni) · R2 (miðlar) · Workers AI (valfrjálst)
```

### Innskráning
- Cloudflare Access application á `<lén>/admin*` og `<lén>/api*`. Innskráning með kóða í tölvupósti (One-time PIN), aðgangur aðeins fyrir netföng Guðnýjar og Stefáns.
- Workerinn **staðfestir líka** `Cf-Access-Jwt-Assertion` hausinn í middleware (t.d. með `jose`) gegn `https://<team>.cloudflareaccess.com/cdn-cgi/access/certs` og athugar `aud`. Treystir aldrei bara því að Access sé fyrir framan.
- Í staðbundinni þróun: framhjáhlaup aðeins ef `ENVIRONMENT === "dev"`. Má aldrei virka í framleiðslu.

### Skyndiminni
- Opinberar síður: `Cache-Control: public, max-age=60`. Breytingar sjást innan mínútu.
- **Undantekning:** `/grasavis/draga` skilar `Cache-Control: no-store`, annars fengju allir sama spilið í mínútu.
- Miðlar á `/m/*`: `Cache-Control: public, max-age=31536000, immutable`. R2-lyklar breytast aldrei, ný skrá fær nýjan lykil.

---

## 4. Gagnalíkan (D1)

Tímar eru vistaðir sem ISO 8601 strengir (UTC). Langir textar í Markdown (`*_md`).
Flutningar (migrations) í `migrations/` og keyrðir með `wrangler d1 migrations apply`.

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

CREATE TABLE hljod (
  id          INTEGER PRIMARY KEY,
  r2_key      TEXT NOT NULL UNIQUE,
  mime        TEXT NOT NULL,             -- audio/webm eða audio/mp4 (Safari)
  lengd_sek   REAL,
  texti       TEXT,                      -- uppskrift talaðs máls, yfirfarin af Guðnýju
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);

CREATE TABLE jurtir (
  id              INTEGER PRIMARY KEY,
  slug            TEXT NOT NULL UNIQUE,  -- "blodberg"
  heiti           TEXT NOT NULL,         -- "Blóðberg"
  latneskt_heiti  TEXT,                  -- "Thymus praecox subsp. arcticus"
  onnur_heiti     TEXT,                  -- gömul og staðbundin heiti, kommuaðskilin
  inngangur_md    TEXT,
  einkenni_md     TEXT,
  busvaedi_md     TEXT,
  tinsla_fra      INTEGER CHECK (tinsla_fra BETWEEN 1 AND 12),
  tinsla_til      INTEGER CHECK (tinsla_til BETWEEN 1 AND 12),
  varast_md       TEXT,                  -- líkar tegundir, varúð
  frodleikur_md   TEXT,                  -- þjóðtrú, saga, heimildir
  forsidumynd_id  INTEGER REFERENCES myndir(id) ON DELETE SET NULL,
  hljod_id        INTEGER REFERENCES hljod(id) ON DELETE SET NULL,
  stada           TEXT NOT NULL DEFAULT 'drog' CHECK (stada IN ('drog','birt')),
  birt_at         TEXT,
  created_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now')),
  updated_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);

CREATE TABLE jurt_myndir (
  jurt_id  INTEGER NOT NULL REFERENCES jurtir(id) ON DELETE CASCADE,
  mynd_id  INTEGER NOT NULL REFERENCES myndir(id) ON DELETE CASCADE,
  rod      INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (jurt_id, mynd_id)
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
  forsidumynd_id  INTEGER REFERENCES myndir(id) ON DELETE SET NULL,
  stada           TEXT NOT NULL DEFAULT 'drog' CHECK (stada IN ('drog','birt')),
  birt_at         TEXT,
  created_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now')),
  updated_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);

CREATE TABLE uppskrift_jurt (
  uppskrift_id  INTEGER NOT NULL REFERENCES uppskriftir(id) ON DELETE CASCADE,
  jurt_id       INTEGER NOT NULL REFERENCES jurtir(id) ON DELETE CASCADE,
  PRIMARY KEY (uppskrift_id, jurt_id)
);

CREATE TABLE dagbok (
  id          INTEGER PRIMARY KEY,
  dags        TEXT NOT NULL,             -- YYYY-MM-DD (staðardagsetning, ekki UTC)
  stadur      TEXT,                      -- "Grímsnes": byggðarlag, aldrei nákvæm hnit
  texti_md    TEXT,
  jurt_id     INTEGER REFERENCES jurtir(id) ON DELETE SET NULL,
  mynd_id     INTEGER REFERENCES myndir(id) ON DELETE SET NULL,
  hljod_id    INTEGER REFERENCES hljod(id) ON DELETE SET NULL,
  stada       TEXT NOT NULL DEFAULT 'birt' CHECK (stada IN ('drog','birt')),
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);

CREATE TABLE greinar (
  id              INTEGER PRIMARY KEY,
  slug            TEXT NOT NULL UNIQUE,
  titill          TEXT NOT NULL,
  flokkur         TEXT NOT NULL CHECK (flokkur IN ('grasafraedi','busvaedi','arstidir','saga','thjodtru','annad')),
  inngangur_md    TEXT,                  -- stutt, birtist í listum
  meginmal_md     TEXT,
  heimildir_md    TEXT,
  forsidumynd_id  INTEGER REFERENCES myndir(id) ON DELETE SET NULL,
  stada           TEXT NOT NULL DEFAULT 'drog' CHECK (stada IN ('drog','birt')),
  birt_at         TEXT,
  created_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now')),
  updated_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);

CREATE TABLE grein_jurt (
  grein_id  INTEGER NOT NULL REFERENCES greinar(id) ON DELETE CASCADE,
  jurt_id   INTEGER NOT NULL REFERENCES jurtir(id) ON DELETE CASCADE,
  PRIMARY KEY (grein_id, jurt_id)
);

-- Grasavís: eitt spil á hverja jurt (í bili). Stuttir textar, venjulegur texti, ekki Markdown.
CREATE TABLE spil (
  id              INTEGER PRIMARY KEY,
  slug            TEXT NOT NULL UNIQUE,  -- "mariustakkur-ad-thiggja"
  jurt_id         INTEGER NOT NULL REFERENCES jurtir(id) ON DELETE RESTRICT,
  thema           TEXT NOT NULL,         -- "Að þiggja"
  sjon            TEXT NOT NULL,         -- það sem sést á jurtinni: "Í fellingum blaðsins hvílir tær vatnsdropi."
  heilraedi       TEXT NOT NULL,
  spurning        TEXT NOT NULL,         -- "Spurning jurtarinnar"
  mynd_id         INTEGER REFERENCES myndir(id) ON DELETE SET NULL,  -- annars forsíðumynd jurtarinnar
  hljod_id        INTEGER REFERENCES hljod(id) ON DELETE SET NULL,   -- "Hlustaðu á jurtina"
  stada           TEXT NOT NULL DEFAULT 'drog' CHECK (stada IN ('drog','birt')),
  created_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now')),
  updated_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);

-- Áfangi 2, tafla búin til strax svo seinna þurfi ekki að breyta skemanu
CREATE TABLE innsendingar (
  id                 INTEGER PRIMARY KEY,
  tegund             TEXT NOT NULL CHECK (tegund IN ('minning','blomgun')),
  jurt_id            INTEGER REFERENCES jurtir(id) ON DELETE SET NULL,
  nafn               TEXT,               -- valfrjálst, birtist ef gefið
  byggdarlag         TEXT,               -- aldrei hnit
  texti              TEXT,               -- venjulegur texti, ALDREI Markdown/HTML
  dags_athugunar     TEXT,               -- fyrir blómgun
  hljod_id           INTEGER REFERENCES hljod(id) ON DELETE SET NULL,
  mynd_id            INTEGER REFERENCES myndir(id) ON DELETE SET NULL,
  netfang            TEXT NOT NULL,      -- aldrei birt, til að hafa samband eða eyða
  samthykki_birting  INTEGER NOT NULL CHECK (samthykki_birting = 1),
  samthykki_at       TEXT NOT NULL,
  eydingarlykill     TEXT NOT NULL UNIQUE, -- tilviljanakenndur tókn í staðfestingarpósti
  stada              TEXT NOT NULL DEFAULT 'bidur' CHECK (stada IN ('bidur','birt','hafnad')),
  created_at         TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);

CREATE INDEX idx_jurtir_stada       ON jurtir(stada);
CREATE INDEX idx_uppskriftir_stada  ON uppskriftir(stada, tegund);
CREATE INDEX idx_dagbok_dags        ON dagbok(dags DESC);
CREATE INDEX idx_greinar_stada      ON greinar(stada, flokkur);
CREATE INDEX idx_spil_stada         ON spil(stada);
CREATE INDEX idx_innsendingar_stada ON innsendingar(stada, created_at);
```

`updated_at` er uppfært í kóðanum við hverja vistun (ekki með trigger).

`spil.jurt_id` er `NOT NULL` og `ON DELETE RESTRICT`: spil án jurtar er ekki til, og ekki er hægt að eyða jurt sem á spil. Spil má hins vegar birta þótt jurtin sé enn í drögum. Þá er tengillinn „Kynnstu …“ einfaldlega falinn.

## 4a. Enska síðar

Vefurinn opnar eingöngu á íslensku. Enska útgáfan kemur síðar, líklega undir sér erlendu nafni og léni sem vísar á sama Worker (workerinn velur tungumál eftir léni). Nafnið er óákveðið.

Til að skemað í áfanga 1 þurfi ekki að breytast þá kemur enski textinn í **sér töflu** sem verður bætt við í nýjum flutningi:

```sql
-- síðar, t.d. migrations/00XX_thydingar.sql
CREATE TABLE thydingar (
  tafla     TEXT NOT NULL,     -- 'jurtir', 'uppskriftir', 'greinar', 'spil'
  rod_id    INTEGER NOT NULL,
  tungumal  TEXT NOT NULL,     -- 'en'
  reitur    TEXT NOT NULL,     -- 'heiti', 'slug', 'inngangur_md' …
  texti     TEXT NOT NULL,
  PRIMARY KEY (tafla, rod_id, tungumal, reitur)
);
```

Íslensku dálkarnir eru áfram aðalgögnin. Efni sem ekki er til á ensku birtist ekki á enska vefnum. Í áfanga 1 þarf aðeins að gæta þess að **allur fastur texti viðmótsins** (valmyndir, hnappar, mánaðaheiti) sé á einum stað (`src/i18n/is.ts`) en ekki dreifður um sniðmátin.

---

## 5. Leiðir

### Opinberar
| Leið | Innihald |
|---|---|
| `/` | Forsíða: hnappurinn „Dragðu jurt dagsins“, nýjasta færsla úr Grasakörfunni, jurtir í tínslu núna (eftir mánuði), nýjustu uppskriftir |
| `/jurtir` | Allar birtar jurtir, sía eftir tínslumánuði |
| `/jurtir/:slug` | Jurtasíða með myndasafni, raddklippu og uppskriftum sem nota jurtina |
| `/uppskriftir` | Sía: `?tegund=te&jurt=blodberg` |
| `/uppskriftir/:slug` | Uppskrift, tengdar jurtir, „Úr vinnubókinni“ |
| `/grasakarfan` | Dagbókin, nýjast fyrst, síðuskipt |
| `/grasakarfan/rss.xml` | RSS-straumur |
| `/greinar` | Allar birtar greinar, sía eftir flokki |
| `/greinar/:slug` | Grein, tengdar jurtir |
| `/grasavis` | Kynning á Grasavís og hnappurinn „Dragðu spil“ |
| `/grasavis/draga` | `POST` (form-hnappur): velur birt spil af handahófi og vísar (303) á `/grasavis/:slug`. `no-store`. |
| `/grasavis/:slug` | Spilið sjálft. Venjuleg skyndiminnisgeymsla og hægt að deila slóðinni. |
| `/um` | Um Guðnýju og tengill á armonia.is |
| `/m/*` | Miðlar úr R2 |
| `/sitemap.xml`, `/robots.txt` | |

Efni í drögum skilar 404 á opinberum leiðum. Forskoðun er aðeins í admin.

### Admin (`/admin`, varið)
- **Yfirlit:** stór hnappur „+ Dagbók“ efst, síðan listar yfir jurtir, uppskriftir, greinar, spil og drög
- **„+ Dagbók“ á að virka á 30 sekúndum úti á túni:** opnar myndavél (`<input type="file" accept="image/*" capture="environment">`), dagsetning í dag forvalin, staður man síðasta gildi, tveggja línu texti, valfrjáls jurt, Vista
- **Jurt, uppskrift og grein:** form með föstum reitum (sjá skema), Markdown-reitir með forskoðun, val á tengdum jurtum, myndaupphleðsla og röðun, staða drög/birt
- **Spil:** jurt (skylda), þema, sjón, heilræði, spurning, mynd (valfrjáls), upplestur (valfrjáls), staða. Forskoðun sýnir spilið eins og það birtist.
- **Hljóð:** taka upp beint í vafranum (MediaRecorder) eða hlaða upp skrá. Valfrjálst: „Búa til texta“ (Workers AI Whisper) sem býr til drög sem Guðný les yfir. Íslenska talgreiningin verður ekki fullkomin.
- **(Áfangi 2) Innsendingar:** biðröð með spilara, mynd og texta. Samþykkja, hafna eða laga texta.
- **Hannað fyrir síma fyrst:** 44px snertifletir, 16px letur í reitum, engar sveimbendlavirkni (hover) sem eitthvað veltur á

### API (`/api`, varið, JSON)
- `GET/POST /api/jurtir`, `GET/PUT/DELETE /api/jurtir/:id`
- Sama mynstur fyrir `uppskriftir`, `greinar`, `dagbok`, `spil`, `hljod` og (áfangi 2) `innsendingar`
- `POST /api/myndir`: multipart með fullri mynd og smámynd (báðar þegar minnkaðar í vafranum), skilar `{id, url}`
- `DELETE /api/myndir/:id`: eyðir líka úr R2
- `POST /api/hljod`, `POST /api/hljod/:id/texti` (Whisper)

Inntak staðfest með `zod` (eða `@hono/zod-validator`).

### Áfangi 2: opinber innsending
- `POST /innsending` (ekki undir `/api`, því það er opið): Turnstile-staðfesting, stærðarmörk (hljóð ≤ 90 sek / ≤ 5 MB, mynd ≤ 5 MB), samþykkisreitur skylda
- `GET /eyda/:eydingarlykill`: sá sem sendi inn getur eytt sinni innsendingu (eyðir líka úr R2)

---

## 6. Myndir og hljóð

- **Myndir eru minnkaðar í vafranum** áður en þær eru sendar upp: lengsta hlið að hámarki 2000px, WebP í ~0,82 gæðum, auk smámyndar ~600px. Lesa EXIF-snúning (`createImageBitmap` með `imageOrientation: 'from-image'`). Vista breidd og hæð.
- **R2-lyklar:** `myndir/YYYY/MM/<uuid>.webp`, `hljod/YYYY/MM/<uuid>.<ext>`. Aldrei endurnýttir.
- **Hljóð:** Chrome og Android taka upp `audio/webm;codecs=opus`, Safari og iOS `audio/mp4`. Vista eins og það kemur og geyma `mime`. `<audio>` með `<source type>`.
- Alt-texti er skyldureitur við myndaupphleðslu (má vera stuttur).

---

## 6a. Grasavís

Gesturinn hugsar um eitthvað sem liggur honum á hjarta, ýtir á „Dragðu jurt dagsins“ og spilinu er snúið við. Á spilinu er íslensk jurt með stuttri ráðningu. **Heilræðið sprettur af einhverju sem sést á jurtinni sjálfri**, svo gesturinn lærir að þekkja hana um leið.

Hvert spil hefur:
1. **Jurt og þema:** „Maríustakkur · Að þiggja“
2. **Sjón:** eina setningu um það sem sést á jurtinni („Í fellingum blaðsins hvílir tær vatnsdropi.“)
3. **Heilræðið þitt:** 1–2 setningar
4. **Spurning jurtarinnar:** ein spurning
5. **„Hlustaðu á jurtina“:** upplestur Guðnýjar, ef til er (kannski með nokkrum tónum fyrir hverja jurt)
6. **„Kynnstu maríustakknum →“:** tengill á jurtasíðuna, ef hún er birt

**Útfærsla án JavaScript:**
- Hnappurinn er `<form method="post" action="/grasavis/draga">`. Þjónninn velur spil af handahófi og vísar (303) á `/grasavis/:slug`. Slóð spilsins er föst, svo hægt er að deila henni og geyma hana í skyndiminni.
- Snúningurinn er CSS-hreyfing (`transform: rotateY`) sem keyrir einu sinni þegar síðan opnast. Með `prefers-reduced-motion: reduce` birtist spilið strax.
- Allur texti spilsins er í HTML frá upphafi (ekki falinn á bak við hreyfinguna), svo skjálesarar lesa hann.
- Ekkert er vistað um gestinn eða dráttinn. Engar kökur.

**Byrjun:** tíu spil úr jurtunum sem Guðný er þegar að vinna með í lokaverkefninu. Einn dráttur á forsíðunni.

**Síðar (ekki í áfanga 1):**
- Þriggja spila lestur: *Hvað er að skjóta rótum? · Hvað þarf umönnun? · Hverju má ég sleppa?* Sama mynstur: `POST /grasavis/lestur` vísar á `/grasavis/lestur/:a/:b/:c`. Kallar ekki á breytingu á skemanu.
- Prentaður jurtastokkur með lítilli bók og upplestri. Utan vefsins.

**Ritstjórnaratriði fyrir Guðnýju:**
- Velja eitt heiti á heilræðinu og nota það alls staðar. Í drögunum stendur ýmist „Spáin þín“ eða „Heilræðið þitt“. „Heilræði“ lofar minna en „spá“ og fer betur á jurtavef.
- Ávarpið á spilunum er kynjað á stöku stað („þar sem þú ert **vön** að bjarga þér sjálf“). Gott er að orða þannig að það hitti alla lesendur, t.d. „þar sem þú ert vanur eða vön …“ eða „þar sem þú bjargar þér venjulega sjálf“.
- Spil sem vísa á jurt þurfa ekki að bíða eftir jurtasíðunni. Tengillinn birtist þegar síðan er birt.

---

## 7. Öryggi og persónuvernd

- Allur notendatexti (áfangi 2) er birtur sem venjulegur texti, alltaf escape-aður og aldrei keyrður í gegnum Markdown
- Markdown Guðnýjar: hrátt HTML óvirkt, tenglar aðeins `https:`/`mailto:`
- Öryggishausar: CSP, `X-Content-Type-Options`, `Referrer-Policy`
- **Persónuvernd (áfangi 2):** raddupptökur eru persónuupplýsingar. Skýr texti við innsendingu um hvað er birt og hvernig á að eyða, samþykki vistað með tíma, netfang aldrei birt, persónuverndarsíða á `/personuvernd`. Gera ráð fyrir að fólk sendi inn upptökur af öðrum (t.d. látinni ömmu) og orða samþykkistextann með það í huga.
- Staðsetning er alltaf byggðarlag, aldrei GPS-hnit (persónuvernd + leynistaðir)
- Grasavís vistar ekkert um gesti

---

## 8. Afrit

- D1 Time Travel gefur endurheimt aftur í tímann (innbyggt)
- **Vikulegur cron-Worker** (`scheduled`) les allar töflur og vistar JSON-afrit í R2 undir `afrit/YYYY-MM-DD.json`, og geymir síðustu 12

---

## 9. Verkefnisuppbygging

```
jurtalind/
├─ SPEC.md
├─ CLAUDE.md
├─ wrangler.jsonc
├─ migrations/
│  └─ 0001_init.sql
├─ src/
│  ├─ index.ts            # Hono app, leiðir tengdar, scheduled handler
│  ├─ env.ts              # Bindings-týpur
│  ├─ middleware/auth.ts  # Access JWT staðfesting
│  ├─ routes/public.tsx
│  ├─ routes/grasavis.tsx
│  ├─ routes/admin.tsx
│  ├─ routes/api.ts
│  ├─ routes/media.ts     # /m/*
│  ├─ lib/db.ts           # fyrirspurnir
│  ├─ lib/markdown.ts
│  ├─ i18n/is.ts         # allur fastur texti viðmótsins
│  └─ views/              # JSX-sniðmát (layout, jurt, uppskrift, spil…)
├─ public/
│  ├─ style.css
│  └─ admin.js            # myndminnkun, hljóðupptaka, forskoðun
└─ test/                  # vitest + @cloudflare/vitest-pool-workers
```

### Bindings og breytur
| Nafn | Tegund | Lýsing |
|---|---|---|
| `DB` | D1 | `jurtalind-db` |
| `MEDIA` | R2 | `jurtalind-media` |
| `AI` | Workers AI | valfrjálst, talgreining |
| `ASSETS` | Static Assets | `public/` |
| `ACCESS_TEAM_DOMAIN` | var | `<team>.cloudflareaccess.com` |
| `ACCESS_AUD` | var | AUD-tag Access application |
| `ENVIRONMENT` | var | `dev` eða `production` |
| `TURNSTILE_SECRET` | secret | áfangi 2 |

---

## 10. Röð verka fyrir Claude Code

**Áfangi 1**
1. Setja upp verkefnið: Hono + TypeScript + Wrangler, `wrangler.jsonc` með bindings, vitest
2. `migrations/0001_init.sql` eins og í kafla 4, keyra staðbundið
3. Auth-middleware (Access JWT) með dev-framhjáhlaupi og prófum
4. API: CRUD fyrir jurtir, uppskriftir, greinar, dagbók og spil með zod-staðfestingu
5. Myndaupphleðsla: `POST /api/myndir` + myndminnkun í `admin.js` + `/m/*`
6. Admin-viðmót: yfirlit, „+ Dagbók“ flæðið, jurtaform, uppskriftaform, greinaform, spilaform
7. Opinberar síður: forsíða, jurtir, uppskriftir, greinar, Grasakarfan, um, RSS, sitemap
8. Grasavís: drátturinn, spilasíðan, CSS-snúningurinn, hnappur á forsíðu
9. Hljóð: upptaka/upphleðsla, spilari á jurtasíðu, í dagbók og á spilum, valfrjáls Whisper-texti
10. Vikulegt afrit í R2
11. Setja í loftið: D1 og R2 í Cloudflare, Access application, lén
12. Guðný setur inn fyrstu þrjár jurtirnar, fyrstu færsluna („Manstu lyktina af blóðbergi?“) og fyrstu tíu spilin

**Áfangi 2** (þegar fyrstu lesendurnir eru komnir)
13. Opinbert innsendingarform með Turnstile, upptöku og samþykki
14. Biðröð í admin, eyðingarslóð, persónuverndarsíða
15. „Hvenær blómstrar hjá þér?“: blómgunarinnsendingar og yfirlit eftir landshlutum
16. Grasavís: þriggja spila lestur

---

## 11. Opnar spurningar

- Hver skráir jurtalind.is, og hvenær? (Gott að gera það fljótt.)
- Hönnun: litir, letur og útlit. Guðný ræður. Gera einfalt og hlutlaust útlit fyrst og hanna síðar. Spilin fá sérstaka athygli í hönnuninni.
- Fullt nafn Guðnýjar á vefnum: „með Guðnýju Láru“?
- Hver eru netföngin sem fá aðgang að admin?
- Erlent nafn og lén fyrir ensku útgáfuna (sjá 4a). Ákveðið síðar.
- Hvaða flokkar eiga Greinar að hafa? Flokkarnir í skemanu eru tillaga.
- Hvaða tíu jurtir fara í fyrsta stokkinn? Eru fyrstu þrjár jurtirnar (blóðberg, vallhumall, brenninetla) þar á meðal?
- Á drátturinn að vera alveg af handahófi, eða „jurt dagsins“ í orðsins fyllstu merkingu (sama spil fyrir alla þann daginn)? Tillagan er handahóf: hver gestur dregur sitt eigið spil.
