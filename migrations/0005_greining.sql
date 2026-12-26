-- 0005_greining.sql: viðbætur áfanga 2 (SPEC.md, kafli 4, „Viðbætur í áfanga 2“).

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
