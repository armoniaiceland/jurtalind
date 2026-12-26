// Flytur tegundir úr data/nytjajurtir.json (eða annarri skrá, t.d. data/sveppir.json) og myndir inn í D1 og R2.
// Notkun: node scripts/flytja-inn.mjs <myndamappa> --local | --remote [gagnaskra.json]
// Hver færsla má hafa `riki` ('jurt' eða 'sveppur', sjálfgefið 'jurt'), `hopur` ('jurt', 'tre', 'thorungur'
// eða 'flett', sjálfgefið 'jurt') og `sida` (sjálfgefið 1).
//
// <myndamappa> inniheldur {slug}.webp, {slug}-600.webp og myndir.json
// (slug → titill, slod, leyfi, leyfi_slod, hofundur, breidd, haed).
// Skriftan er endurkeyranleg: tegund sem er þegar til (sama slug) er ekki snert,
// svo breytingar í admin glatast ekki. Eina undantekningin: vanti hana forsíðumynd
// og mynd er komin í möppuna, fær hún myndina.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync, mkdtempSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

const [mappa, hvar, gogn = 'data/nytjajurtir.json'] = process.argv.slice(2)
if (!mappa || (hvar !== '--local' && hvar !== '--remote')) {
  console.error('Notkun: node scripts/flytja-inn.mjs <myndamappa> --local | --remote')
  process.exit(1)
}

// Sama og leitartexti() í src/lib/texti.ts
const umritun = { á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u', ý: 'y', ö: 'o', æ: 'ae', þ: 'th', ð: 'd' }
const leitartexti = (s) =>
  s.toLowerCase().replace(/[áéíóúýöæþð]/g, (c) => umritun[c]).normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ').trim()

const q = (v) => (v === null || v === undefined ? 'NULL' : typeof v === 'number' ? String(v) : `'${String(v).replace(/'/g, "''")}'`)
const nuna = new Date().toISOString().replace(/\.\d+Z$/, 'Z')

const tegundir = JSON.parse(readFileSync(gogn, 'utf8'))
const myndir = existsSync(join(mappa, 'myndir.json')) ? JSON.parse(readFileSync(join(mappa, 'myndir.json'), 'utf8')) : {}

const sql = []
for (const t of tegundir) {
  const m = myndir[t.slug]
  const stor = join(mappa, `${t.slug}.webp`)
  const litil = join(mappa, `${t.slug}-600.webp`)
  let key = null
  if (m && existsSync(stor) && existsSync(litil)) {
    const forskeyti = t.riki === 'sveppur' ? 'sveppur' : 'nytjajurt'
    key = `myndir/2026/12/${forskeyti}-${t.slug}.webp`
    const keyLitil = `myndir/2026/12/${forskeyti}-${t.slug}-600.webp`
    for (const [skra, k] of [[stor, key], [litil, keyLitil]]) {
      execFileSync('npx', ['wrangler', 'r2', 'object', 'put', `jurtalind-media/${k}`, '--file', skra, '--content-type', 'image/webp', hvar], { stdio: ['ignore', 'ignore', 'inherit'] })
    }
    sql.push(
      `INSERT OR IGNORE INTO myndir (r2_key, r2_key_litil, alt, breidd, haed, hofundur, leyfi, leyfi_slod, heimild_slod) VALUES (${[key, keyLitil, `${t.heiti} (${t.latneskt_heiti})`, m.breidd, m.haed, m.hofundur, m.leyfi, m.leyfi_slod, m.slod].map(q).join(', ')});`,
    )
  } else {
    console.warn(`Engin mynd: ${t.slug}`)
  }
  const leit = leitartexti([t.heiti, t.latneskt_heiti, t.onnur_heiti].filter(Boolean).join(' '))
  const mynd = key ? `(SELECT id FROM myndir WHERE r2_key = ${q(key)})` : 'NULL'
  sql.push(
    `INSERT INTO tegundir (slug, riki, hopur, raektud, heiti, latneskt_heiti, onnur_heiti, aett, leit, stutt_lysing, sida, inngangur_md, einkenni_md, busvaedi_md, tinsla_fra, tinsla_til, varast_md, frodleikur_md, forsidumynd_id, stada, birt_at, updated_at) VALUES (${[t.slug, t.riki ?? 'jurt', t.hopur ?? 'jurt', t.raektud ? 1 : 0, t.heiti, t.latneskt_heiti, t.onnur_heiti, t.aett, leit, t.stutt_lysing, t.sida ?? 1, t.inngangur_md, t.einkenni_md, t.busvaedi_md, t.tinsla_fra, t.tinsla_til, t.varast_md, t.frodleikur_md].map(q).join(', ')}, ${mynd}, 'birt', ${q(nuna)}, ${q(nuna)}) ON CONFLICT(slug) DO UPDATE SET forsidumynd_id = excluded.forsidumynd_id WHERE tegundir.forsidumynd_id IS NULL AND excluded.forsidumynd_id IS NOT NULL;`,
  )
  for (const n of t.nytjar) {
    sql.push(`INSERT OR IGNORE INTO nytjar (tegund_id, nytjar) SELECT id, ${q(n)} FROM tegundir WHERE slug = ${q(t.slug)} AND created_at >= ${q(nuna)};`)
  }
  console.log(t.slug)
}

const skra = join(mkdtempSync(join(tmpdir(), 'jurtalind-')), 'innflutningur.sql')
writeFileSync(skra, sql.join('\n') + '\n')
execFileSync('npx', ['wrangler', 'd1', 'execute', 'jurtalind-db', hvar, '--file', skra, '-y'], { stdio: 'inherit' })
