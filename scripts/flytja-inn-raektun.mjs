// Setur ræktunarupplýsingar (sáning, útplöntun, birta, líftími, ræktunarráð) úr
// data/gardur.json og data/nytjajurtir.json inn í tegundir í D1.
// Notkun: node scripts/flytja-inn-raektun.mjs --local | --remote [slug ...]
//
// Aðeins tegundir sem hafa engin ræktunarráð í gagnagrunninum eru uppfærðar,
// svo breytingar í admin haldast þó skriftan sé keyrð aftur.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const hvar = process.argv[2]
if (hvar !== '--local' && hvar !== '--remote') {
  console.error('Notkun: node scripts/flytja-inn-raektun.mjs --local | --remote [slug ...]')
  process.exit(1)
}
const valdar = new Set(process.argv.slice(3).filter((a) => !a.startsWith('--')))

const REITIR = ['saning_inni_fra', 'saning_inni_til', 'saning_uti_fra', 'saning_uti_til', 'utplontun_fra', 'utplontun_til', 'sol', 'vetrarthol', 'raektun_md']
const q = (v) => (v == null ? 'NULL' : typeof v === 'number' ? String(v) : `'${String(v).replace(/'/g, "''")}'`)

const tegundir = ['data/gardur.json', 'data/nytjajurtir.json'].flatMap((f) => JSON.parse(readFileSync(f, 'utf8')))
const sql = tegundir
  .filter((t) => t.raektun_md && (valdar.size === 0 || valdar.has(t.slug)))
  .map((t) => `UPDATE tegundir SET ${REITIR.map((k) => `${k} = ${q(t[k])}`).join(', ')} WHERE slug = ${q(t.slug)} AND raektun_md IS NULL;`)

if (sql.length === 0) {
  console.log('Engar tegundir með ræktunarráð fundust.')
  process.exit(0)
}
const skra = join(mkdtempSync(join(tmpdir(), 'raektun-')), 'raektun.sql')
writeFileSync(skra, sql.join('\n') + '\n')
execFileSync('npx', ['wrangler', 'd1', 'execute', 'jurtalind-db', hvar, '--file', skra, '-y'], { stdio: 'inherit' })
console.log(`${sql.length} tegundir í skránni.`)
