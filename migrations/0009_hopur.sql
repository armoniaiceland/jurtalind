-- 0009_hopur.sql: flokkur tegundar fyrir flipana í Jurtabókinni (SPEC.md 6b).
-- Sveppir eru greindir á `riki` og ber á tínslu hlutans 'ber', svo þeir flokkar eru ekki hér.
ALTER TABLE tegundir ADD COLUMN hopur TEXT NOT NULL DEFAULT 'jurt' CHECK (hopur IN ('jurt','tre','thorungur','flett'));
UPDATE tegundir SET hopur = 'tre' WHERE slug IN ('reynivid','birki','fjalldrapi','einir','gulvidir','blaber','adalblaber','kraekilyng','beitilyng','sortulyng');
UPDATE tegundir SET hopur = 'thorungur' WHERE slug IN ('sol','fjorugros','marinkjarni','klothang','boluthang','beltisthari','hrossathari');
UPDATE tegundir SET hopur = 'flett' WHERE slug IN ('fjallagros');
