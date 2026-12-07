-- Innskráning fer nú fram með Cloudflare Access (SPEC.md, kafli 3), svo
-- hraðatakmörkun lykilorðs er ekki lengur þörf.
DROP INDEX IF EXISTS idx_innskraningar;
DROP TABLE IF EXISTS innskraningar;
