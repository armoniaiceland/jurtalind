-- 0013_postlisti.sql: mánaðarpósturinn (SPEC.md 6m).
-- Áskrifendur skrá sig með tvöfaldri staðfestingu: skráning býr til lykil og sendir
-- staðfestingarpóst; netfangið fær póst aðeins eftir að smellt er á tengilinn.
-- Sami lykill er í afskráningartenglinum í hverjum pósti.
CREATE TABLE askrifendur (
  id            INTEGER PRIMARY KEY,
  netfang       TEXT NOT NULL UNIQUE COLLATE NOCASE,
  lykill        TEXT NOT NULL UNIQUE,
  stada         TEXT NOT NULL DEFAULT 'obirt' CHECK (stada IN ('obirt', 'stadfest', 'afskrad')),
  uppruni       TEXT,              -- hvar skráð: 'gluggi', 'sida', 'dagatal' …
  bodid_at      TEXT,              -- síðast sendur staðfestingarpóstur (til að senda ekki of oft)
  stadfest_at   TEXT,
  afskrad_at    TEXT,
  created_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE INDEX askrifendur_stada ON askrifendur (stada);

CREATE TABLE frettabref (
  id          INTEGER PRIMARY KEY,
  titill      TEXT NOT NULL,       -- efnislína póstsins
  efni_md     TEXT NOT NULL,       -- Markdown, skrifað í admin
  stada       TEXT NOT NULL DEFAULT 'drog' CHECK (stada IN ('drog', 'sent')),
  sent_at     TEXT,
  fjoldi      INTEGER,             -- á hve mörg netföng var sent
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  updated_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
