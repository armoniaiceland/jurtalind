-- 0014_raektun.sql: ræktunarupplýsingar fyrir ræktaðar jurtir í „Garðinum“ (SPEC.md 6b).
-- Mánuðir eru 1–12. Uppskera notar áfram tinsla_fra/tinsla_til og töfluna tinsla.
ALTER TABLE tegundir ADD COLUMN saning_inni_fra INTEGER CHECK (saning_inni_fra BETWEEN 1 AND 12);
ALTER TABLE tegundir ADD COLUMN saning_inni_til INTEGER CHECK (saning_inni_til BETWEEN 1 AND 12);
ALTER TABLE tegundir ADD COLUMN saning_uti_fra INTEGER CHECK (saning_uti_fra BETWEEN 1 AND 12);
ALTER TABLE tegundir ADD COLUMN saning_uti_til INTEGER CHECK (saning_uti_til BETWEEN 1 AND 12);
ALTER TABLE tegundir ADD COLUMN utplontun_fra INTEGER CHECK (utplontun_fra BETWEEN 1 AND 12);
ALTER TABLE tegundir ADD COLUMN utplontun_til INTEGER CHECK (utplontun_til BETWEEN 1 AND 12);
-- sol: 'sol', 'halfskuggi' eða 'skuggi'. vetrarthol: 'einaer', 'tviaer', 'fjolaer' (harðgerð) eða 'vidkvaem' (þarf skjól eða inni).
ALTER TABLE tegundir ADD COLUMN sol TEXT CHECK (sol IN ('sol', 'halfskuggi', 'skuggi'));
ALTER TABLE tegundir ADD COLUMN vetrarthol TEXT CHECK (vetrarthol IN ('einaer', 'tviaer', 'fjolaer', 'vidkvaem'));
ALTER TABLE tegundir ADD COLUMN raektun_md TEXT;
