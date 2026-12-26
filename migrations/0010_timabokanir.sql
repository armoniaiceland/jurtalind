-- 0010_timabokanir.sql: tímabókanir hjá Guðnýju Láru (SPEC.md 6i).
-- Gestur sendir ósk um tíma; Guðný hefur samband og staðfestir dag og tíma.
CREATE TABLE timabokanir (
  id          INTEGER PRIMARY KEY,
  nafn        TEXT NOT NULL,
  netfang     TEXT NOT NULL,
  simi        TEXT,
  hvernig     TEXT NOT NULL CHECK (hvernig IN ('stadnum', 'sima', 'fjarfundi', 'skiptir_ekki')),
  dagsetning  TEXT,              -- fyrsti óskadagur, YYYY-MM-DD
  timi        TEXT,              -- komma-aðskilið: morgun, eftir, kvold
  dagar       TEXT,              -- aðrir dagar og tímar sem henta, frjáls texti
  erindi      TEXT NOT NULL,
  minnispunktar TEXT,            -- aðeins fyrir Guðnýju
  stada       TEXT NOT NULL DEFAULT 'ny' CHECK (stada IN ('ny', 'stadfest', 'lokid')),
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE INDEX timabokanir_stada ON timabokanir (stada, created_at);
