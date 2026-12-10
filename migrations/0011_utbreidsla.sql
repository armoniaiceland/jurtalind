-- 0011_utbreidsla.sql: útbreiðsla tegunda á Íslandi í 10 km reitum (SPEC.md 6k).
-- Talið úr opnum skráningum á GBIF (CC BY 4.0 / CC0, aðallega Náttúrufræðistofnun Íslands).
CREATE TABLE utbreidsla (
  tegund_id INTEGER NOT NULL REFERENCES tegundir(id) ON DELETE CASCADE,
  reitur    TEXT NOT NULL,
  fjoldi    INTEGER NOT NULL,
  PRIMARY KEY (tegund_id, reitur)
);
CREATE TABLE utbreidsla_uppruni (
  tegund_id INTEGER PRIMARY KEY REFERENCES tegundir(id) ON DELETE CASCADE,
  gbif_key  INTEGER NOT NULL,
  nafn      TEXT NOT NULL,
  fjoldi    INTEGER NOT NULL,
  saekt     TEXT NOT NULL
);
