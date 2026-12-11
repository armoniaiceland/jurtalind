// Setur texta gömlu jurtabókanna (data/baekur/<slug>.json) í D1 (bokasidur) svo leita megi í þeim.
// Hver skrá er listi af textum, einn á hverja síðu PDF-skrárinnar (fyrsta stak = síða 1).
// Notkun: node scripts/flytja-inn-baekur.mjs --local | --remote [bok ...]
// Nefndu bókina sem á að skrifa: allar bækurnar saman eru um 1.400 síður, og leitarvísirinn
// margfaldar skrifaðar raðir (D1 á fríáskrift leyfir 100.000 á dag).
// Endurkeyranlegt: síður hverrar bókar eru fyrst teknar út og svo settar inn aftur.
//
// PDF-skrárnar sjálfar eru of stórar fyrir git. Þær eru settar beint í R2:
//   npx wrangler r2 object put jurtalind-media/vefur/skjol/grasnytjar-1783.pdf --file <pdf> --content-type application/pdf --remote
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync, mkdtempSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

const hvar = process.argv[2]
if (hvar !== '--local' && hvar !== '--remote') {
  console.error('Notkun: node scripts/flytja-inn-baekur.mjs --local | --remote')
  process.exit(1)
}

// Sama normalisering og bokaleitartexti() í src/lib/baekur.ts.
const umritun = { á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u', ý: 'y', ö: 'o', ø: 'o', æ: 'ae', þ: 'th', ð: 'd' }
const leit = (s) =>
  s
    .replace(/ſ/g, 's')
    .replace(/(\p{L})-(?=\p{L})/gu, '$1')
    .toLowerCase()
    .replace(/[áéíóúýöøæþð]/g, (c) => umritun[c])
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/z/g, 's')
    .replace(/j/g, 'i')

const q = (v) => `'${String(v).replace(/'/g, "''")}'`
const dir = mkdtempSync(join(tmpdir(), 'jurtalind-baekur-'))
const adeins = new Set(process.argv.slice(3))
for (const f of readdirSync('data/baekur').filter((f) => f.endsWith('.json') && (!adeins.size || adeins.has(f.replace(/\.json$/, ''))))) {
  const bok = f.replace(/\.json$/, '')
  const sidur = JSON.parse(readFileSync(join('data/baekur', f), 'utf8'))
  const sql = [`DELETE FROM bokasidur WHERE bok = ${q(bok)};`]
  sidur.forEach((texti, i) => {
    if (texti.trim()) sql.push(`INSERT INTO bokasidur (bok, sida, texti, leit) VALUES (${q(bok)}, ${i + 1}, ${q(texti)}, ${q(leit(texti))});`)
  })
  const skra = join(dir, `${bok}.sql`)
  writeFileSync(skra, sql.join('\n') + '\n')
  execFileSync('npx', ['wrangler', 'd1', 'execute', 'jurtalind-db', hvar, '--file', skra, '-y'], { stdio: ['ignore', 'ignore', 'inherit'] })
  console.log(`${bok}: ${sql.length - 1} síður`)
}
