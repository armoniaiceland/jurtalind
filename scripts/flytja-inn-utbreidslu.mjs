// Setur útbreiðslu (data/utbreidsla.json, sjá saekja-utbreidslu.mjs) inn í D1. Skrifar yfir
// fyrri útbreiðslu hverrar tegundar sem er í skránni.
// Notkun: node scripts/flytja-inn-utbreidslu.mjs --local | --remote [slug ...]
// Með slugum er aðeins útbreiðsla þeirra tegunda skrifuð. Án sluga er öll skráin skrifuð, um
// 70.000 raðir; D1 á fríáskrift leyfir aðeins 100.000 skrifaðar raðir á dag, svo nefndu slugana.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const hvar = process.argv[2]
if (hvar !== '--local' && hvar !== '--remote') {
  console.error('Notkun: node scripts/flytja-inn-utbreidslu.mjs --local | --remote')
  process.exit(1)
}
const adeins = new Set(process.argv.slice(3))
const q = (v) => `'${String(v).replace(/'/g, "''")}'`
const ut = JSON.parse(readFileSync('data/utbreidsla.json', 'utf8'))
const sql = []
for (const [slug, u] of Object.entries(ut)) {
  if (slug.startsWith('_') || (adeins.size && !adeins.has(slug))) continue
  const id = `(SELECT id FROM tegundir WHERE slug = ${q(slug)})`
  sql.push(`DELETE FROM utbreidsla WHERE tegund_id = ${id};`, `DELETE FROM utbreidsla_uppruni WHERE tegund_id = ${id};`)
  sql.push(`INSERT INTO utbreidsla_uppruni (tegund_id, gbif_key, nafn, fjoldi, saekt) SELECT ${id}, ${Number(u.gbif)}, ${q(u.nafn)}, ${Number(u.fjoldi)}, ${q(u.saekt)} WHERE ${id} IS NOT NULL;`)
  const radir = Object.entries(u.reitir).filter(([r]) => /^\d{3}_-\d{2,3}$/.test(r))
  for (let i = 0; i < radir.length; i += 400) {
    sql.push(`INSERT INTO utbreidsla (tegund_id, reitur, fjoldi) SELECT ${id}, v.column1, v.column2 FROM (VALUES ${radir.slice(i, i + 400).map(([r, n]) => `(${q(r)}, ${Number(n)})`).join(', ')}) AS v WHERE ${id} IS NOT NULL;`)
  }
}
const mappa = mkdtempSync(join(tmpdir(), 'utbreidsla-'))
const skra = join(mappa, 'utbreidsla.sql')
writeFileSync(skra, sql.join('\n'))
execFileSync('npx', ['wrangler', 'd1', 'execute', 'jurtalind-db', hvar, '--file', skra, '-y'], { stdio: 'inherit' })
console.log(`${adeins.size || Object.keys(ut).filter((k) => !k.startsWith('_')).length} tegundir`)
