-- 0015_postlisti_an_stadfestingar.sql: tvöföld staðfesting var tekin út (13. desember 2026).
-- Þeir sem skráðu sig en staðfestu ekki fara beint á listann.
UPDATE askrifendur SET stada = 'stadfest', stadfest_at = COALESCE(stadfest_at, created_at) WHERE stada = 'obirt';
