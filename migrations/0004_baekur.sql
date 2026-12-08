-- Gamlar jurtabækur (Grasnytjar 1783, Íslenzk grasafræði 1830): texti hverrar síðu
-- svo hægt sé að leita í bókunum. `sida` er blaðsíðunúmer í PDF-skránni (byrjar á 1),
-- `texti` er ljóslesni textinn og `leit` sami texti normaliseraður (sjá lib/texti.ts).
CREATE TABLE bokasidur (
  bok    TEXT NOT NULL,     -- slug bókarinnar, t.d. "grasnytjar"
  sida   INTEGER NOT NULL,
  texti  TEXT NOT NULL,
  leit   TEXT NOT NULL,
  PRIMARY KEY (bok, sida)
);
