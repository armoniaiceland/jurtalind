-- 0012_gardur.sql: ræktaðar jurtir í flokknum „Garðurinn“ í Jurtabókinni (SPEC.md 6b).
-- Ræktaðar jurtir eru utan villtu flokkanna, greiningar, leiksins og útbreiðslukortanna.
ALTER TABLE tegundir ADD COLUMN raektud INTEGER NOT NULL DEFAULT 0 CHECK (raektud IN (0,1));
