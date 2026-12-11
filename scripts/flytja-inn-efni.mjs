// Flytur uppskriftir, greinar, Grasakörfufærslur og Grasavís-spil úr data/efni.json inn í D1, birtar.
// Notkun: node scripts/flytja-inn-efni.mjs --local | --remote
//
// Keyrið scripts/flytja-inn.mjs fyrst: myndir og tengsl vísa í tegundir eftir slug.
// Hver færsla fær forsíðumynd fyrstu tengdu tegundarinnar.
// Endurkeyranlegt: uppskrift, grein eða spil með sama slug, og færsla með sömu dagsetningu
// og sama texta, er ekki snert.
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

const hvar = process.argv[2]
if (hvar !== '--local' && hvar !== '--remote') {
  console.error('Notkun: node scripts/flytja-inn-efni.mjs --local | --remote')
  process.exit(1)
}

const q = (v) => (v === null || v === undefined ? 'NULL' : typeof v === 'number' ? String(v) : `'${String(v).replace(/'/g, "''")}'`)
const nuna = new Date().toISOString().replace(/\.\d+Z$/, 'Z')
const mynd = (slug) => `(SELECT forsidumynd_id FROM tegundir WHERE slug = ${q(slug)})`
const { uppskriftir, greinar, grasakarfan, spil = [] } = JSON.parse(readFileSync('data/efni.json', 'utf8'))

const sql = []
const tengja = (tafla, dalkur, foreldri, slug, jurtir) => {
  for (const j of jurtir) {
    sql.push(
      `INSERT OR IGNORE INTO ${tafla} (${dalkur}, tegund_id) SELECT f.id, t.id FROM ${foreldri} f, tegundir t WHERE f.slug = ${q(slug)} AND t.slug = ${q(j)} AND f.created_at >= ${q(nuna)};`,
    )
  }
}

uppskriftir.forEach((u, i) => {
  // birt_at dreift aftur í tímann svo röðin á vefnum haldist eins og í skránni
  const birt = new Date(Date.now() - i * 60000).toISOString().replace(/\.\d+Z$/, 'Z')
  sql.push(
    `INSERT INTO uppskriftir (slug, titill, tegund, inngangur_md, hraefni_md, adferd_md, forsidumynd_id, stada, birt_at, updated_at) VALUES (${[u.slug, u.titill, u.tegund, u.inngangur_md, u.hraefni_md, u.adferd_md].map(q).join(', ')}, ${mynd(u.jurtir[0])}, 'birt', ${q(birt)}, ${q(nuna)}) ON CONFLICT(slug) DO NOTHING;`,
  )
  tengja('uppskrift_tegund', 'uppskrift_id', 'uppskriftir', u.slug, u.jurtir)
})

greinar.forEach((g, i) => {
  const birt = new Date(Date.now() - i * 60000).toISOString().replace(/\.\d+Z$/, 'Z')
  sql.push(
    `INSERT INTO greinar (slug, titill, flokkur, inngangur_md, meginmal_md, heimildir_md, forsidumynd_id, stada, birt_at, updated_at) VALUES (${[g.slug, g.titill, g.flokkur, g.inngangur_md, g.meginmal_md, g.heimildir_md].map(q).join(', ')}, ${mynd(g.jurtir[0])}, 'birt', ${q(birt)}, ${q(nuna)}) ON CONFLICT(slug) DO NOTHING;`,
  )
  tengja('grein_tegund', 'grein_id', 'greinar', g.slug, g.jurtir)
})

for (const d of grasakarfan) {
  sql.push(
    `INSERT INTO dagbok (dags, stadur, texti_md, tegund_id, mynd_id, stada) SELECT ${[d.dags, d.stadur, d.texti_md].map(q).join(', ')}, id, forsidumynd_id, 'birt' FROM tegundir WHERE slug = ${q(d.tegund)} AND NOT EXISTS (SELECT 1 FROM dagbok WHERE dags = ${q(d.dags)} AND texti_md = ${q(d.texti_md)});`,
  )
}

// Spil fá enga eigin mynd: spilasíðan notar þá forsíðumynd tegundarinnar. Spil með `stada: 'drog'`
// fara inn sem drög, sem grasakonan les yfir og birtir í admin.
for (const s of spil) {
  sql.push(
    `INSERT INTO spil (slug, tegund_id, thema, sjon, heilraedi, spurning, stada, updated_at) SELECT ${[s.slug].map(q).join(', ')}, id, ${[s.thema, s.sjon, s.heilraedi, s.spurning, s.stada ?? 'birt'].map(q).join(', ')}, ${q(nuna)} FROM tegundir WHERE slug = ${q(s.tegund)} ON CONFLICT(slug) DO NOTHING;`,
  )
}

const skra = join(mkdtempSync(join(tmpdir(), 'jurtalind-')), 'efni.sql')
writeFileSync(skra, sql.join('\n') + '\n')
execFileSync('npx', ['wrangler', 'd1', 'execute', 'jurtalind-db', hvar, '--file', skra, '-y'], { stdio: ['ignore', 'ignore', 'inherit'] })
console.log(`${uppskriftir.length} uppskriftir, ${greinar.length} greinar, ${grasakarfan.length} færslur, ${spil.length} spil`)
