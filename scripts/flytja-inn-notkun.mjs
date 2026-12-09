// Setur færslur um hefðbundna notkun (data/notkun.json) inn í D1.
// Notkun: node scripts/flytja-inn-notkun.mjs --local | --remote [--birt]
//
// Án --birt fara færslurnar inn sem drög. Færslu er sleppt ef tegundin hefur þegar
// færslu með sama kvilla, svo breytingar í admin haldast þó skriftan sé keyrð aftur.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const hvar = process.argv[2]
if (hvar !== '--local' && hvar !== '--remote') {
  console.error('Notkun: node scripts/flytja-inn-notkun.mjs --local | --remote [--birt]')
  process.exit(1)
}
const stada = process.argv.includes('--birt') ? 'birt' : 'drog'

// Sama og leitartexti() í src/lib/texti.ts.
const umritun = { á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u', ý: 'y', ö: 'o', ø: 'o', æ: 'ae', þ: 'th', ð: 'd' }
const leitartexti = (s) =>
  s.toLowerCase().replace(/[áéíóúýöøæþð]/g, (c) => umritun[c]).normalize('NFKD')
    .replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()

const q = (v) => (v == null ? 'NULL' : `'${String(v).replace(/'/g, "''")}'`)
const { faerslur } = JSON.parse(readFileSync('data/notkun.json', 'utf8'))
const sql = faerslur.map((f) => {
  for (const k of ['tegund', 'kvilli', 'lysing_md', 'varud_md', 'heimild']) {
    if (!f[k]?.trim()) throw new Error(`Vantar ${k}: ${f.tegund} ${f.kvilli}`)
  }
  const kl = leitartexti(f.kvilli)
  return `INSERT INTO notkun (tegund_id, kvilli, kvilli_leit, lysing_md, varud_md, heimild, grunnur, ema_slod, stada)
SELECT t.id, ${q(f.kvilli)}, ${q(kl)}, ${q(f.lysing_md)}, ${q(f.varud_md)}, ${q(f.heimild)}, ${q(f.grunnur ?? 'hefdbundin')}, ${q(f.ema_slod)}, ${q(stada)}
FROM tegundir t WHERE t.slug = ${q(f.tegund)}
AND NOT EXISTS (SELECT 1 FROM notkun n WHERE n.tegund_id = t.id AND n.kvilli_leit = ${q(kl)});`
})

const skra = join(mkdtempSync(join(tmpdir(), 'notkun-')), 'notkun.sql')
writeFileSync(skra, sql.join('\n'))
execFileSync('npx', ['wrangler', 'd1', 'execute', 'jurtalind-db', hvar, '--file', skra], { stdio: 'inherit' })
console.log(`${sql.length} færslur í skránni (${stada}).`)
