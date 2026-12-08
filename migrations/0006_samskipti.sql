-- 0006_samskipti.sql: samskipti við lesendur (SPEC.md, kafli 6h).
-- Minningar og fundir fara í `innsendingar` (0001). Hér bætast við spurningar til
-- grasakonunnar og athugasemdir við greinar, uppskriftir og tegundir.
-- Ekkert birtist fyrr en grasakonan hefur samþykkt það í admin. Allur texti lesenda er
-- venjulegur texti (aldrei Markdown/HTML); svör grasakonunnar eru Markdown hennar.

-- „Spurðu grasakonuna“: birt aðeins með svari.
CREATE TABLE spurningar (
  id                 INTEGER PRIMARY KEY,
  tegund_id          INTEGER REFERENCES tegundir(id) ON DELETE SET NULL,
  nafn               TEXT,               -- valfrjálst, birtist ef gefið
  netfang            TEXT,               -- valfrjálst, aldrei birt
  spurning           TEXT NOT NULL,
  svar_md            TEXT,
  stada              TEXT NOT NULL DEFAULT 'bidur' CHECK (stada IN ('bidur','birt','hafnad')),
  samthykki_birting  INTEGER NOT NULL CHECK (samthykki_birting = 1),
  samthykki_at       TEXT NOT NULL,
  eydingarlykill     TEXT NOT NULL UNIQUE,
  created_at         TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now')),
  birt_at            TEXT
);
CREATE INDEX idx_spurningar_stada ON spurningar(stada, birt_at);

-- Athugasemdir. `efni_id` vísar í greinar, uppskriftir eða tegundir eftir `efni`
-- (engin erlend lykill; eytt í kóða þegar efninu er eytt).
CREATE TABLE athugasemdir (
  id                 INTEGER PRIMARY KEY,
  efni               TEXT NOT NULL CHECK (efni IN ('grein','uppskrift','tegund')),
  efni_id            INTEGER NOT NULL,
  nafn               TEXT,
  texti              TEXT NOT NULL,
  svar_md            TEXT,               -- valfrjálst svar grasakonunnar
  stada              TEXT NOT NULL DEFAULT 'bidur' CHECK (stada IN ('bidur','birt','hafnad')),
  samthykki_birting  INTEGER NOT NULL CHECK (samthykki_birting = 1),
  samthykki_at       TEXT NOT NULL,
  eydingarlykill     TEXT NOT NULL UNIQUE,
  created_at         TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now')),
  birt_at            TEXT
);
CREATE INDEX idx_athugasemdir_efni ON athugasemdir(efni, efni_id, stada);
CREATE INDEX idx_athugasemdir_stada ON athugasemdir(stada, created_at);

-- Takmörk á fjölda innsendinga. `lykill` er SHA-256 af IP-tölu og degi, svo IP-talan
-- sjálf er aldrei vistuð og lykillinn breytist á hverjum sólarhring. Röðum eldri en
-- sólarhrings er eytt við hverja innsendingu.
CREATE TABLE innsendingatakmork (
  lykill  TEXT NOT NULL,
  timi    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);
CREATE INDEX idx_innsendingatakmork ON innsendingatakmork(lykill, timi);
