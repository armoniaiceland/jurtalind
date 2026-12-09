// Býr til útlínu Íslands sem SVG-slóð (src/lib/islandsutlina.ts) úr Natural Earth 1:10m
// (almenningseign, í gegnum npm-pakkann world-atlas). Keyrt einu sinni; útkoman er í git.
// Notkun: node scripts/bua-til-islandskort.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { feature } from 'topojson-client'

// Sama ofanvarp og í src/lib/kort.ts: jafnhorna með lengdargráðum kvarðaðar með cos(65°).
const LON0 = -24.6, LON1 = -13.4, LAT0 = 63.25, LAT1 = 66.6
const KVARDI = Math.cos((65 * Math.PI) / 180)
const BREIDD = 1000
const K = BREIDD / ((LON1 - LON0) * KVARDI)
const HAED = Math.round((LAT1 - LAT0) * K)
const x = (lon) => (lon - LON0) * KVARDI * K
const y = (lat) => (LAT1 - lat) * K

const topo = JSON.parse(readFileSync('node_modules/world-atlas/countries-10m.json', 'utf8'))
const island = feature(topo, topo.objects.countries).features.find((f) => f.id === '352')
if (!island) throw new Error('Ísland fannst ekki')

const MINNST = 2 // einfaldað: punktar nær hver öðrum en þetta (í kortaeiningum) falla burt
const hlutar = []
for (const marghyrningur of island.geometry.coordinates) {
  const hringur = marghyrningur[0]
  const punktar = []
  for (const [lon, lat] of hringur) {
    const p = [x(lon), y(lat)]
    const s = punktar[punktar.length - 1]
    if (!s || Math.hypot(p[0] - s[0], p[1] - s[1]) >= MINNST) punktar.push(p)
  }
  if (punktar.length < 4) continue // smáeyjar sem hverfa við einföldun
  hlutar.push('M' + punktar.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join('L') + 'Z')
}
const slod = hlutar.join('')
writeFileSync(
  'src/lib/islandsutlina.ts',
  `// Útlína Íslands úr Natural Earth 1:10m (almenningseign), einfölduð.
// Búið til með scripts/bua-til-islandskort.mjs; ekki breyta með höndum.
export const KORT = { breidd: ${BREIDD}, haed: ${HAED} } as const
export const UTLINA = '${slod}'
`,
)
console.log(`${hlutar.length} hlutar, ${slod.length} stafir, ${BREIDD}×${HAED}`)
