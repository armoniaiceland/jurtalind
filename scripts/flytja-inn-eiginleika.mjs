// Setur tillögu að einkennum til greiningar (data/eiginleikar-tillaga.json) inn í D1.
// Notkun: node scripts/flytja-inn-eiginleika.mjs --local | --remote
//
// Tegund sem hefur þegar einhver einkenni er ekki snert, svo leiðréttingar grasakonunnar
// í admin haldast þó skriftan sé keyrð aftur. Gildin eru staðfest á móti eiginleikaSvid.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const hvar = process.argv[2]
if (hvar !== '--local' && hvar !== '--remote') {
  console.error('Notkun: node scripts/flytja-inn-eiginleika.mjs --local | --remote')
  process.exit(1)
}

// Leyfð svið og gildi lesin beint úr src/i18n/is.ts (án þess að keyra TypeScript).
const is = readFileSync('src/i18n/is.ts', 'utf8')
const blokk = is.slice(is.indexOf('export const eiginleikaSvid'), is.indexOf('export type EiginleikaSvid'))
const leyft = new Map()
for (const m of blokk.matchAll(/^  (\w+): \{[\s\S]*?gildi: \{([^}]*)\}/gm)) {
  leyft.set(m[1], new Set([...m[2].matchAll(/(\w+):/g)].map((x) => x[1])))
}

const q = (v) => `'${String(v).replace(/'/g, "''")}'`
const tillaga = JSON.parse(readFileSync('data/eiginleikar-tillaga.json', 'utf8'))
const sql = []
let villur = 0
for (const [slug, svidin] of Object.entries(tillaga)) {
  if (slug.startsWith('_')) continue
  const radir = []
  for (const [svid, gildi] of Object.entries(svidin)) {
    for (const g of gildi) {
      if (!leyft.get(svid)?.has(String(g))) {
        console.error(`Óþekkt: ${slug} ${svid}=${g}`)
        villur++
      } else radir.push(`(${q(svid)}, ${q(g)})`)
    }
  }
  if (!radir.length) continue
  // SQLite reiknar SELECT-ið til enda áður en sett er inn, svo NOT EXISTS gildir fyrir alla tegundina.
  sql.push(
    `INSERT INTO eiginleikar (tegund_id, svid, gildi) SELECT t.id, v.column1, v.column2 FROM tegundir t, (VALUES ${radir.join(', ')}) v WHERE t.slug = ${q(slug)} AND NOT EXISTS (SELECT 1 FROM eiginleikar e WHERE e.tegund_id = t.id);`,
  )
}
if (villur) process.exit(1)

const skra = join(mkdtempSync(join(tmpdir(), 'eiginleikar-')), 'eiginleikar.sql')
writeFileSync(skra, sql.join('\n'))
execFileSync('npx', ['wrangler', 'd1', 'execute', 'jurtalind-db', hvar, '--file', skra], { stdio: 'inherit' })
console.log(`${sql.length} tegundir í tillögunni.`)
