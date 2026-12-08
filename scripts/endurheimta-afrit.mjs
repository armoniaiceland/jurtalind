// Endurheimtir D1 úr vikulegu afriti (src/lib/afrit.ts, SPEC.md kafli 8).
//
// Sækja afrit úr R2 (sjá lista: Cloudflare-stjórnborðið, R2 > jurtalind-media > afrit/):
//   npx wrangler r2 object get jurtalind-media/afrit/2026-12-13.json.gz --file afrit.json.gz --remote
// Skoða hvað það inniheldur (breytir engu):
//   node scripts/endurheimta-afrit.mjs afrit.json.gz
// Endurheimta (tæmir hverja töflu í afritinu og setur raðirnar inn aftur):
//   node scripts/endurheimta-afrit.mjs afrit.json.gz --local | --remote
//
// Töflur sem eru ekki í afritinu (bokasidur, d1_migrations) eru látnar óhreyfðar.
// Myndir og hljóð eru í R2 og eru ekki í afritinu; þeim er aldrei eytt sjálfkrafa.
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

const [skra, hvar] = process.argv.slice(2)
if (!skra || (hvar && hvar !== '--local' && hvar !== '--remote')) {
  console.error('Notkun: node scripts/endurheimta-afrit.mjs <afrit.json.gz> [--local | --remote]')
  process.exit(1)
}

const hrar = readFileSync(skra)
const afrit = JSON.parse((hrar[0] === 0x1f && hrar[1] === 0x8b ? gunzipSync(hrar) : hrar).toString('utf8'))
if (afrit.utgafa !== 1) throw new Error(`Óþekkt útgáfa afrits: ${afrit.utgafa}`)

console.log(`Afrit tekið ${afrit.tekid}`)
for (const [tafla, { radir }] of Object.entries(afrit.toflur)) console.log(`  ${tafla}: ${radir.length} raðir`)
if (!hvar) process.exit(0)

const nafn = (s) => `"${String(s).replace(/"/g, '""')}"`
const gildi = (v) => {
  if (v === null || v === undefined) return 'NULL'
  if (typeof v === 'number') return Number.isFinite(v) ? String(v) : 'NULL'
  if (typeof v === 'boolean') return v ? '1' : '0'
  if (Array.isArray(v)) return `X'${Buffer.from(v).toString('hex')}'`
  return `'${String(v).replace(/'/g, "''")}'`
}

// Fyrst eru allar töflurnar tæmdar, svo raðirnar settar inn: ef tafla væri tæmd eftir að
// raðir háðrar töflu væru komnar inn myndi ON DELETE CASCADE eyða þeim aftur.
const sql = ['PRAGMA defer_foreign_keys = on;']
for (const tafla of Object.keys(afrit.toflur)) sql.push(`DELETE FROM ${nafn(tafla)};`)
for (const [tafla, { dalkar, radir }] of Object.entries(afrit.toflur)) {
  const d = dalkar.map(nafn).join(', ')
  for (const r of radir) sql.push(`INSERT INTO ${nafn(tafla)} (${d}) VALUES (${r.map(gildi).join(', ')});`)
}

const dir = mkdtempSync(join(tmpdir(), 'jurtalind-afrit-'))
const sqlSkra = join(dir, 'endurheimt.sql')
writeFileSync(sqlSkra, sql.join('\n') + '\n')
execFileSync('npx', ['wrangler', 'd1', 'execute', 'jurtalind-db', hvar, '--file', sqlSkra, '-y'], { stdio: ['ignore', 'ignore', 'inherit'] })
console.log(`Endurheimt (${hvar.slice(2)}): ${Object.keys(afrit.toflur).length} töflur.`)
