-- 0008_kort.sql: kortið (SPEC.md 6d, verk 23).
-- Fundir fá landshluta (reiknaður úr reitnum, eða valinn ef ekki var smellt á kortið).
-- `reitur` (0001) er 10 km reitur á sniðinu „breidd_lengd“, t.d. „641_-110“
-- (floor(breidd * 10) og floor(lengd * 5)); nákvæm hnit eru aldrei vistuð.
ALTER TABLE innsendingar ADD COLUMN landshluti TEXT CHECK (landshluti IN (
  'hofudborgarsvaedi','sudurnes','vesturland','vestfirdir','nordurland_vestra',
  'nordurland_eystra','austurland','sudurland','halendi'));
CREATE INDEX idx_innsendingar_kort ON innsendingar(stada, tegund, reitur);

-- Sjaldgæfar eða friðaðar tegundir: fundir þeirra birtast ekki á kortinu.
ALTER TABLE tegundir ADD COLUMN fela_a_korti INTEGER NOT NULL DEFAULT 0 CHECK (fela_a_korti IN (0,1));
