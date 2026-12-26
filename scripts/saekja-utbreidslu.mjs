// Sækir útbreiðslu tegundanna á Íslandi úr GBIF (SPEC.md 6k) og telur í 10 km reitum
// kortsins. Aðeins skráningar með opnu leyfi (CC BY 4.0 og CC0), t.d. gagnagrunnar
// Náttúrufræðistofnunar Íslands. Nákvæm hnit eru aldrei vistuð, aðeins reitirnir.
// Niðurstaðan fer í data/utbreidsla.json; flytja-inn-utbreidslu.mjs setur hana í D1.
// Notkun: node scripts/saekja-utbreidslu.mjs [slug ...]
import { readFileSync, writeFileSync, existsSync } from 'node:fs'

const API = 'https://api.gbif.org/v1'
const OVISSA = 10000 // m: skráningum með meiri óvissu er sleppt
const SIDA = 300
const reiturUr = (lat, lon) => `${Math.floor(lat * 10)}_${Math.floor(lon * 5)}`
const bida = (ms) => new Promise((r) => setTimeout(r, ms))

async function saekja(slod, tilraunir = 4) {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(slod, { headers: { 'User-Agent': 'jurtalind-utbreidsla/1.0' }, signal: AbortSignal.timeout(60000) })
      if (r.ok) return await r.json()
      if (i >= tilraunir) throw new Error(`${r.status} ${slod}`)
    } catch (e) {
      if (i >= tilraunir) throw e
    }
    await bida(1000 * 2 ** i)
  }
}

const tegundir = [...JSON.parse(readFileSync('data/nytjajurtir.json', 'utf8')), ...JSON.parse(readFileSync('data/sveppir.json', 'utf8'))]
const skra = 'data/utbreidsla.json'
const ut = existsSync(skra) ? JSON.parse(readFileSync(skra, 'utf8')) : {}
ut._lysing =
  'Útbreiðsla á Íslandi í 10 km reitum (0,1° × 0,2°), talin úr skráningum á GBIF.org með leyfi CC BY 4.0 eða CC0 (aðallega Náttúrufræðistofnun Íslands). Búið til með scripts/saekja-utbreidslu.mjs.'
const adeins = process.argv.slice(2)

// Tegundir þar sem latneska heitið í Jurtabókinni passar ekki við flokkun í GBIF.
// Undirtegundum og afbrigðum er annars sleppt (tegundin öll er talin).
const YFIRSKRIFT = {
  tunfifill: 'Taraxacum', // Allir fíflar á Íslandi; túnfíflar eru margar smátegundir
}

for (const t of tegundir) {
  if (adeins.length && !adeins.includes(t.slug)) continue
  // Án nafna er haldið áfram þar sem frá var horfið: tegundum sem þegar eru sóttar er sleppt.
  if (!adeins.length && ut[t.slug]) continue
  if (!t.latneskt_heiti || t.raektud) continue
  const nafn = YFIRSKRIFT[t.slug] ?? t.latneskt_heiti.replace(/\s+(s\.l\.|agg\.|coll\.)$/, '').replace(/\s+(subsp|var|ssp)\.\s+\S+$/, '')
  const riki = t.riki === 'sveppur' ? 'Fungi' : t.hopur === 'thorungur' ? '' : 'Plantae'
  const m = await saekja(`${API}/species/match?name=${encodeURIComponent(nafn)}&strict=false${YFIRSKRIFT[t.slug] ? '&rank=GENUS' : ''}${riki ? `&kingdom=${riki}` : ''}`)
  // HIGHERRANK þýðir að GBIF fann aðeins ætt eða ofar: þá yrðu sóttar skráningar heillar ættar.
  if (!m.usageKey || m.matchType === 'NONE' || m.matchType === 'HIGHERRANK') {
    console.log(`${t.slug}: fannst ekki í GBIF (${nafn})`)
    continue
  }
  const reitir = {}
  const gagnasofn = {}
  let fjoldi = 0
  const fjoldiQ = new URLSearchParams({ taxonKey: m.acceptedUsageKey ?? m.usageKey, country: 'IS', hasCoordinate: 'true', hasGeospatialIssue: 'false', limit: '0' })
  fjoldiQ.append('license', 'CC_BY_4_0')
  fjoldiQ.append('license', 'CC0_1_0')
  const alls = (await saekja(`${API}/occurrence/search?${fjoldiQ}`)).count
  if (alls > 60000) {
    console.log(`${t.slug}: sleppt, ${alls} skráningar (of margar, athugið pörun: ${m.scientificName})`)
    continue
  }
  for (let offset = 0; ; offset += SIDA) {
    const q = new URLSearchParams({ taxonKey: m.acceptedUsageKey ?? m.usageKey, country: 'IS', hasCoordinate: 'true', hasGeospatialIssue: 'false', limit: String(SIDA), offset: String(offset) })
    q.append('license', 'CC_BY_4_0')
    q.append('license', 'CC0_1_0')
    const d = await saekja(`${API}/occurrence/search?${q}`)
    for (const o of d.results) {
      if (o.coordinateUncertaintyInMeters > OVISSA) continue
      const lat = o.decimalLatitude, lon = o.decimalLongitude
      if (!(lat > 63 && lat < 67 && lon > -25 && lon < -13)) continue
      const r = reiturUr(lat, lon)
      reitir[r] = (reitir[r] ?? 0) + 1
      gagnasofn[o.datasetKey] = (gagnasofn[o.datasetKey] ?? 0) + 1
      fjoldi++
    }
    if (d.endOfRecords || offset + SIDA >= 100000) break
  }
  ut[t.slug] = { gbif: m.usageKey, nafn: m.scientificName, fjoldi, reitir, gagnasofn, saekt: new Date().toISOString().slice(0, 10) }
  console.log(`${t.slug}: ${fjoldi} skráningar í ${Object.keys(reitir).length} reitum (${m.scientificName}, ${m.matchType})`)
  writeFileSync(skra, JSON.stringify(ut, null, 1) + '\n')
}
