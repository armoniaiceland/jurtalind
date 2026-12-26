-- Höfundur og leyfi mynda, svo hægt sé að nota CC BY / CC BY-SA myndir (t.d. af
-- Wikimedia Commons) með réttri tilvísun. Tómt = mynd Guðnýjar / Jurtalindar.
ALTER TABLE myndir ADD COLUMN hofundur TEXT;      -- "Jón Jónsson"
ALTER TABLE myndir ADD COLUMN leyfi TEXT;         -- "CC BY-SA 4.0"
ALTER TABLE myndir ADD COLUMN leyfi_slod TEXT;    -- https://creativecommons.org/licenses/by-sa/4.0/
ALTER TABLE myndir ADD COLUMN heimild_slod TEXT;  -- síða myndarinnar, t.d. á Commons
