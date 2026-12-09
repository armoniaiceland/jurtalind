// Setur tillögu að tínslu eftir hlutum (data/tinsla-tillaga.json) inn í D1.
// Notkun: node scripts/flytja-inn-tinslu.mjs --local | --remote
//
// Tegund sem hefur þegar tínslu eftir hlutum er ekki snert, svo leiðréttingar
// grasakonunnar í admin haldast þó skriftan sé keyrð aftur.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const hvar = process.argv[2]
if (hvar !== '--local' && hvar !== '--remote') {
  console.error('Notkun: node scripts/flytja-inn-tinslu.mjs --local | --remote')
  process.exit(1)
}
const HLUTAR = new Set(['blod', 'blom', 'rot', 'ber', 'frae', 'stongull', 'sveppur', 'heil'])
const q = (v) => (v == null ? 'NULL' : `'${String(v).replace(/'/g, "''")}'`)
const manudur = (m) => Number.isInteger(m) && m >= 1 && m <= 12

const tillaga = JSON.parse(readFileSync('data/tinsla-tillaga.json', 'utf8'))
const sql = []
for (const [slug, radir] of Object.entries(tillaga)) {
  if (slug.startsWith('_')) continue
  const gildi = radir.map(([hluti, fra, til, ath]) => {
    if (!HLUTAR.has(hluti) || !manudur(fra) || !manudur(til)) throw new Error(`Ógilt: ${slug} ${hluti} ${fra}-${til}`)
    return `(${q(hluti)}, ${fra}, ${til}, ${q(ath)})`
  })
  sql.push(
    `INSERT INTO tinsla (tegund_id, hluti, fra, til, athugasemd) SELECT t.id, v.column1, v.column2, v.column3, v.column4 FROM tegundir t, (VALUES ${gildi.join(', ')}) v WHERE t.slug = ${q(slug)} AND NOT EXISTS (SELECT 1 FROM tinsla x WHERE x.tegund_id = t.id);`,
  )
}
const skra = join(mkdtempSync(join(tmpdir(), 'tinsla-')), 'tinsla.sql')
writeFileSync(skra, sql.join('\n'))
execFileSync('npx', ['wrangler', 'd1', 'execute', 'jurtalind-db', hvar, '--file', skra], { stdio: 'inherit' })
console.log(`${sql.length} tegundir í tillögunni.`)
