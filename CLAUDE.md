# Jurtalind

Íslenskur jurtavefur Guðnýjar Láru (grasafræðingur). Stefán smíðar vefinn og bakendann.

**Lestu [SPEC.md](SPEC.md) áður en þú byrjar.** Þar eru hugmyndin, tæknistakkurinn, gagnalíkanið, leiðirnar og röð verkanna (kafli 10).

## Vinnureglur

- Talaðu íslensku við notandann. Kóði, breytuheiti og töfluheiti eru eins og í SPEC.md (íslensk orð án sérstafa, t.d. `tegundir`, `hljod`, `tinsla_fra`).
- Fylgdu röð verkanna í kafla 10 í SPEC.md, eitt verk í einu.
- Ef ákvörðun víkur frá SPEC.md skaltu uppfæra SPEC.md í sömu breytingu, svo það sé alltaf rétt lýsing á verkefninu.
- **Ekki búa til, breyta eða tengja neitt í Cloudflare** (D1, R2, Access, lén, deploy) nema notandinn biðji sérstaklega um það. Þróun fer fram staðbundið með `wrangler dev` og `--local`.
- Opinberi vefurinn á að virka án JavaScript. Admin er hannað fyrir síma fyrst.
- Útlit fylgir [DESIGN.md](DESIGN.md): notaðu CSS-breyturnar þaðan, aldrei hrá lita- eða stærðargildi.
- Allur fastur texti viðmótsins á að vera í `src/i18n/is.ts`, ekki dreifður um sniðmátin (sjá kafla 4a, enska kemur síðar).
- Notendatexti er alltaf escape-aður og aldrei keyrður í gegnum Markdown.
