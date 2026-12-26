// Sendir allar skrár í public/ í R2 (jurtalind-media) undir vefur/.
// Notkun: node scripts/kyrrt.mjs --local   (fyrir `npm run dev`)
//         node scripts/kyrrt.mjs --remote  (fyrir vefinn í loftinu)
import { execFileSync } from 'node:child_process'
import { readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

const hvar = process.argv[2]
if (hvar !== '--local' && hvar !== '--remote') {
  console.error('Notkun: node scripts/kyrrt.mjs --local | --remote')
  process.exit(1)
}
const tegundir = { css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8', svg: 'image/svg+xml', woff2: 'font/woff2', jpg: 'image/jpeg', webp: 'image/webp', png: 'image/png', mp4: 'video/mp4', webm: 'video/webm', pdf: 'application/pdf' }
const rot = 'public'
const skrar = []
const ganga = (d) => readdirSync(d).forEach((f) => (statSync(join(d, f)).isDirectory() ? ganga(join(d, f)) : skrar.push(join(d, f))))
ganga(rot)
for (const s of skrar) {
  const key = `vefur/${relative(rot, s).split('\\').join('/')}`
  const ending = s.split('.').pop()
  execFileSync('npx', ['wrangler', 'r2', 'object', 'put', `jurtalind-media/${key}`, '--file', s, '--content-type', tegundir[ending] ?? 'application/octet-stream', hvar], { stdio: ['ignore', 'ignore', 'inherit'] })
  console.log(key)
}
