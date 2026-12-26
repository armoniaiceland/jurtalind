-- Undirbúnings- og eldunartími uppskrifta, í mínútum, fyrir Recipe-gögn Google (prepTime, cookTime).
-- Tómt þar sem tíminn á ekki við, t.d. engin eldun í kryddsalti. Biðtími (í bleyti, yfir nótt,
-- þurrkun) er ekki talinn með. Gildin eru metin út frá aðferðinni og má laga í stjórnborðinu.
ALTER TABLE uppskriftir ADD COLUMN undirbuningur_min INTEGER;
ALTER TABLE uppskriftir ADD COLUMN eldun_min INTEGER;

UPDATE uppskriftir SET undirbuningur_min = 2,  eldun_min = 8  WHERE slug = 'blodbergste';
UPDATE uppskriftir SET undirbuningur_min = 10, eldun_min = NULL WHERE slug = 'blodbergssalt';
UPDATE uppskriftir SET undirbuningur_min = 10, eldun_min = NULL WHERE slug = 'hvannarsalt';
UPDATE uppskriftir SET undirbuningur_min = 2,  eldun_min = 5  WHERE slug = 'kumenkaffi';
UPDATE uppskriftir SET undirbuningur_min = 10, eldun_min = 10 WHERE slug = 'fjallagrasamjolk';
UPDATE uppskriftir SET undirbuningur_min = 15, eldun_min = 10 WHERE slug = 'kraekiberjasaft';
UPDATE uppskriftir SET undirbuningur_min = 10, eldun_min = 20 WHERE slug = 'blaberjasulta';
UPDATE uppskriftir SET undirbuningur_min = 15, eldun_min = 10 WHERE slug = 'mjadurtarsirop';
UPDATE uppskriftir SET undirbuningur_min = 30, eldun_min = 60 WHERE slug = 'tunfifilssirop';
UPDATE uppskriftir SET undirbuningur_min = 5,  eldun_min = 2  WHERE slug = 'sol-i-smjori';
UPDATE uppskriftir SET undirbuningur_min = 20, eldun_min = 20 WHERE slug = 'fjorugrasabudingur';
UPDATE uppskriftir SET undirbuningur_min = 20, eldun_min = 150 WHERE slug = 'vallhumalssmyrsl';
UPDATE uppskriftir SET undirbuningur_min = 15, eldun_min = 20 WHERE slug = 'lyngbad';
