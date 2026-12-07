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

CREATE INDEX idx_tegundir_stada     ON tegundir(stada, riki);
CREATE INDEX idx_tegundir_leit      ON tegundir(leit);
CREATE INDEX idx_uppskriftir_stada  ON uppskriftir(stada, tegund);
CREATE INDEX idx_dagbok_dags        ON dagbok(dags DESC);
CREATE INDEX idx_greinar_stada      ON greinar(stada, flokkur);
CREATE INDEX idx_spil_stada         ON spil(stada);
CREATE INDEX idx_innsendingar_stada ON innsendingar(stada, tegund, created_at);

-- Fastur texti vefsins sem Guðný getur breytt í admin (fyrirsagnir, inngangar, um-texti, síðufótur).
-- Sjálfgefin gildi og listi yfir lykla eru í src/i18n/is.ts. Röð hér gildir í stað sjálfgefna gildisins.
CREATE TABLE textar (
  lykill      TEXT PRIMARY KEY,          -- "forsida.titill"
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

-- Misheppnaðar innskráningar, til að takmarka ágiskanir á lykilorðið (sjá kafla 3).
CREATE TABLE innskraningar (
  ip    TEXT NOT NULL,
  timi  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);
CREATE INDEX idx_innskraningar ON innskraningar(ip, timi);
