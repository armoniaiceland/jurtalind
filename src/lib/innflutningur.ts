// CSV-innflutningur tegundaskrárinnar (SPEC.md, 6b). Ferlið er í tveimur skrefum í admin:
// 1. `aetlun()` les CSV-textann, ber hverja röð saman við tegundirnar sem fyrir eru og skilar
//    yfirliti (nýjar, breyttar, óbreyttar, hafnaðar). Ekkert er vistað.
// 2. `framkvaema()` keyrir sömu áætlun aftur á sama texta og vistar í einni færslu (db.batch).
// Tómur reitur í CSV eyðir aldrei gildi sem fyrir er. Nýjar tegundir fara inn sem drög án síðu.

import { valkostir } from '../i18n/is'
import { buaTilSlug, leitartexti } from './texti'

export const MEST_BAETI = 1_000_000
export const MEST_RADIR = 5000

export const DALKAR = ['heiti', 'latneskt_heiti', 'onnur_heiti', 'aett', 'riki', 'nytjar', 'stutt_lysing'] as const
export type Dalkur = (typeof DALKAR)[number]
type Textadalkur = Exclude<Dalkur, 'nytjar'>

const HAMARK: Record<Textadalkur, number> = {
  heiti: 200,
  latneskt_heiti: 200,
  onnur_heiti: 1000,
  aett: 200,
  riki: 20,
  stutt_lysing: 2000,
}

/** Önnur heiti dálka sem eru tekin gild (eftir leitartexti og _ fyrir bil). */
const SAMHEITI: Record<string, Dalkur> = {
  heiti: 'heiti',
  islenskt_heiti: 'heiti',
  nafn: 'heiti',
  latneskt_heiti: 'latneskt_heiti',
  latneskt: 'latneskt_heiti',
  latina: 'latneskt_heiti',
  fraediheiti: 'latneskt_heiti',
  onnur_heiti: 'onnur_heiti',
  onnur: 'onnur_heiti',
  aett: 'aett',
  riki: 'riki',
  nytjar: 'nytjar',
  stutt_lysing: 'stutt_lysing',
  lysing: 'stutt_lysing',
}

export type Hofnun =
  | { tegund: 'heitiVantar' }
  | { tegund: 'ogiltRiki'; gildi: string }
  | { tegund: 'othekktarNytjar'; gildi: string[] }
  | { tegund: 'ofLangt'; dalkur: Dalkur }
  | { tegund: 'tvitekid'; lina: number }
  | { tegund: 'slodTekin'; slod: string }

export type Breyting = { dalkur: Dalkur; gamalt: string; nytt: string }

export type Aetlun = {
  dalkar: Dalkur[]
  hunsadirDalkar: string[]
  nyjar: { lina: number; gildi: Rod }[]
  breyttar: { lina: number; id: number; heiti: string; breytingar: Breyting[]; gildi: Rod; leit: string }[]
  obreyttar: number
  hafnadar: { lina: number; heiti: string; astaeda: Hofnun }[]
}

/** Gildi einnar raðar eftir hreinsun. `undefined` = dálkurinn ekki í skránni eða reiturinn tómur. */
export type Rod = Partial<Record<Textadalkur, string>> & { nytjar?: string[] }

export type Villa = { villa: 'tomt' | 'ofStort' | 'ofMargarRadir' | 'heitiDalkVantar' }

// --- CSV -------------------------------------------------------------------

/** Finnur skiltákn út frá fyrstu línunni: semíkomma (Excel á íslensku), komma eða dálkhlé. */
function skiltakn(texti: string): string {
  const fyrsta = texti.split(/\r?\n/, 1)[0].replace(/"[^"]*"/g, '')
  const fjoldi = (t: string) => fyrsta.split(t).length - 1
  return ['\t', ';', ','].reduce((best, t) => (fjoldi(t) > fjoldi(best) ? t : best), ',')
}

/** RFC 4180: gæsalappir utan um reiti, "" innan þeirra, línuskil innan reita. */
export function lesaCsv(texti: string): string[][] {
  const s = texti.replace(/^﻿/, '')
  const sk = skiltakn(s)
  const radir: string[][] = []
  let rod: string[] = []
  let reitur = ''
  let iGaesalappum = false
  for (let i = 0; i < s.length; i++) {
    const c = s[i]
    if (iGaesalappum) {
      if (c === '"') {
        if (s[i + 1] === '"') {
          reitur += '"'
          i++
        } else iGaesalappum = false
      } else reitur += c
    } else if (c === '"' && reitur === '') iGaesalappum = true
    else if (c === sk) {
      rod.push(reitur)
      reitur = ''
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && s[i + 1] === '\n') i++
      rod.push(reitur)
      radir.push(rod)
      rod = []
      reitur = ''
    } else reitur += c
  }
  if (reitur !== '' || rod.length) {
    rod.push(reitur)
    radir.push(rod)
  }
  return radir.filter((r) => r.some((f) => f.trim() !== ''))
}

// --- Gildi -----------------------------------------------------------------

const NYTJALYKLAR = new Map<string, string>()
for (const [lykill, heiti] of Object.entries(valkostir.nytjar)) {
  NYTJALYKLAR.set(leitartexti(lykill), lykill)
  NYTJALYKLAR.set(leitartexti(heiti), lykill)
}
NYTJALYKLAR.set('laekning', 'laekningar')
NYTJALYKLAR.set('lyf', 'laekningar')
NYTJALYKLAR.set('lyfjajurt', 'laekningar')
NYTJALYKLAR.set('hefdbundin', 'laekningar')

function lesaNytjar(s: string): { lyklar: string[]; othekkt: string[] } {
  const lyklar = new Set<string>()
  const othekkt: string[] = []
  for (const hluti of s.split(/[,;|/]/)) {
    const h = hluti.trim()
    if (!h) continue
    const k = NYTJALYKLAR.get(leitartexti(h))
    if (k) lyklar.add(k)
    else othekkt.push(h)
  }
  return { lyklar: [...lyklar].sort(), othekkt }
}

function lesaRiki(s: string): 'jurt' | 'sveppur' | null {
  const l = leitartexti(s)
  if (l.startsWith('svepp')) return 'sveppur'
  if (l.startsWith('jurt') || l === 'planta' || l === 'plontur') return 'jurt'
  return null
}

// --- Áætlun ----------------------------------------------------------------

type Fyrir = {
  id: number
  slug: string
  heiti: string
  latneskt_heiti: string | null
  onnur_heiti: string | null
  aett: string | null
  riki: string
  stutt_lysing: string | null
  nytjar: string[]
}

async function saekjaTegundir(db: D1Database): Promise<Fyrir[]> {
  const [t, n] = await Promise.all([
    db.prepare('SELECT id, slug, heiti, latneskt_heiti, onnur_heiti, aett, riki, stutt_lysing FROM tegundir').all<Omit<Fyrir, 'nytjar'>>(),
    db.prepare('SELECT tegund_id, nytjar FROM nytjar ORDER BY nytjar').all<{ tegund_id: number; nytjar: string }>(),
  ])
  const nytjar = new Map<number, string[]>()
  for (const r of n.results) nytjar.set(r.tegund_id, [...(nytjar.get(r.tegund_id) ?? []), r.nytjar])
  return t.results.map((r) => ({ ...r, nytjar: nytjar.get(r.id) ?? [] }))
}

/** Lykill til að para röð við tegund: latneskt heiti ef það er til, annars íslenska heitið. */
const latLykill = (s: string | null | undefined) => (s ? 'l:' + leitartexti(s) : null)
const heitiLykill = (s: string | null | undefined) => (s ? 'h:' + leitartexti(s) : null)

export async function aetlun(db: D1Database, texti: string): Promise<Aetlun | Villa> {
  if (!texti.trim()) return { villa: 'tomt' }
  if (new TextEncoder().encode(texti).length > MEST_BAETI) return { villa: 'ofStort' }
  const csv = lesaCsv(texti)
  if (csv.length < 2) return { villa: 'tomt' }
  if (csv.length - 1 > MEST_RADIR) return { villa: 'ofMargarRadir' }

  const haus = csv[0].map((h) => SAMHEITI[leitartexti(h).replace(/ /g, '_')] ?? null)
  if (!haus.includes('heiti')) return { villa: 'heitiDalkVantar' }
  const hunsadirDalkar = csv[0].filter((h, i) => !haus[i] && h.trim())
  const dalkar = DALKAR.filter((d) => haus.includes(d))

  const fyrir = await saekjaTegundir(db)
  const eftirLykli = new Map<string, Fyrir>()
  for (const t of fyrir) {
    const h = heitiLykill(t.heiti)
    if (h && !eftirLykli.has(h)) eftirLykli.set(h, t)
  }
  for (const t of fyrir) {
    const l = latLykill(t.latneskt_heiti)
    if (l) eftirLykli.set(l, t)
  }
  const slodir = new Set(fyrir.map((t) => t.slug))

  const ut: Aetlun = { dalkar, hunsadirDalkar, nyjar: [], breyttar: [], obreyttar: 0, hafnadar: [] }
  const sedar = new Map<string, number>()

  csv.slice(1).forEach((reitir, i) => {
    const lina = i + 2
    const rod: Rod = {}
    let hofnun: Hofnun | null = null
    haus.forEach((d, j) => {
      if (!d || hofnun) return
      const v = (reitir[j] ?? '').trim().replace(/\s+/g, ' ')
      if (!v) return
      if (d === 'nytjar') {
        const { lyklar, othekkt } = lesaNytjar(v)
        if (othekkt.length) hofnun = { tegund: 'othekktarNytjar', gildi: othekkt }
        else rod.nytjar = lyklar
      } else if (d === 'riki') {
        const r = lesaRiki(v)
        if (!r) hofnun = { tegund: 'ogiltRiki', gildi: v }
        else rod.riki = r
      } else if (v.length > HAMARK[d]) hofnun = { tegund: 'ofLangt', dalkur: d }
      else rod[d] = v
    })
    const heiti = rod.heiti ?? ''
    if (!hofnun && !heiti) hofnun = { tegund: 'heitiVantar' }

    if (!hofnun) {
      const lyklar = [latLykill(rod.latneskt_heiti), heitiLykill(heiti)].filter((k): k is string => !!k)
      const fyrriLina = lyklar.map((k) => sedar.get(k)).find((n) => n !== undefined)
      if (fyrriLina !== undefined) hofnun = { tegund: 'tvitekid', lina: fyrriLina }
      else lyklar.forEach((k) => sedar.set(k, lina))
    }
    if (hofnun) {
      ut.hafnadar.push({ lina, heiti, astaeda: hofnun })
      return
    }

    // Latneskt heiti ræður ef það er í röðinni; annars íslenska heitið.
    const latK = latLykill(rod.latneskt_heiti)
    const til = (latK ? eftirLykli.get(latK) : undefined) ?? (latK ? undefined : eftirLykli.get(heitiLykill(heiti)!))
    if (!til) {
      const slod = buaTilSlug(heiti)
      if (!slod || slodir.has(slod)) {
        ut.hafnadar.push({ lina, heiti, astaeda: { tegund: 'slodTekin', slod } })
        return
      }
      slodir.add(slod)
      ut.nyjar.push({ lina, gildi: rod })
      return
    }

    const breytingar: Breyting[] = []
    for (const d of dalkar) {
      if (d === 'nytjar') {
        if (rod.nytjar && rod.nytjar.join(',') !== til.nytjar.join(',')) {
          breytingar.push({ dalkur: d, gamalt: heitiNytja(til.nytjar), nytt: heitiNytja(rod.nytjar) })
        }
      } else {
        const nytt = rod[d]
        const gamalt = (til[d] ?? '') as string
        if (nytt !== undefined && nytt !== gamalt) breytingar.push({ dalkur: d, gamalt, nytt })
      }
    }
    if (breytingar.length) {
      const leit = leitarreitur({
        heiti: rod.heiti ?? til.heiti,
        latneskt_heiti: rod.latneskt_heiti ?? til.latneskt_heiti,
        onnur_heiti: rod.onnur_heiti ?? til.onnur_heiti,
      })
      ut.breyttar.push({ lina, id: til.id, heiti: til.heiti, breytingar, gildi: rod, leit })
    }
    else ut.obreyttar++
  })
  return ut
}

export function heitiNytja(lyklar: string[]): string {
  return lyklar.map((k) => valkostir.nytjar[k as keyof typeof valkostir.nytjar] ?? k).join(', ')
}

/** `tegundir.leit`: heiti, latneskt heiti og önnur heiti án sérstafa (sama og í efni.ts). */
const leitarreitur = (r: { heiti?: string | null; latneskt_heiti?: string | null; onnur_heiti?: string | null }) =>
  leitartexti([r.heiti, r.latneskt_heiti, r.onnur_heiti].filter(Boolean).join(' '))

const nuna = () => new Date().toISOString().replace(/\.\d{3}Z$/, 'Z')

/** Vistar áætlunina í einni færslu. Skilar fjölda nýrra og breyttra. */
export async function framkvaema(db: D1Database, a: Aetlun): Promise<{ nyjar: number; breyttar: number }> {
  const skipanir: D1PreparedStatement[] = []

  for (const { gildi } of a.nyjar) {
    const slug = buaTilSlug(gildi.heiti!)
    skipanir.push(
      db
        .prepare(
          `INSERT INTO tegundir (slug, riki, heiti, latneskt_heiti, onnur_heiti, aett, stutt_lysing, leit, stada, sida)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'drog', 0)`,
        )
        .bind(slug, gildi.riki ?? 'jurt', gildi.heiti!, gildi.latneskt_heiti ?? null, gildi.onnur_heiti ?? null, gildi.aett ?? null, gildi.stutt_lysing ?? null, leitarreitur(gildi)),
    )
    for (const n of gildi.nytjar ?? []) {
      skipanir.push(db.prepare('INSERT INTO nytjar (tegund_id, nytjar) SELECT id, ? FROM tegundir WHERE slug = ?').bind(n, slug))
    }
  }

  for (const { id, breytingar, gildi, leit } of a.breyttar) {
    const textar = breytingar.filter((b) => b.dalkur !== 'nytjar').map((b) => b.dalkur as Textadalkur)
    if (textar.length) {
      skipanir.push(
        db
          .prepare(`UPDATE tegundir SET ${textar.map((d) => `${d} = ?`).join(', ')}, leit = ?, updated_at = ? WHERE id = ?`)
          .bind(...textar.map((d) => gildi[d]!), leit, nuna(), id),
      )
    }
    if (breytingar.some((b) => b.dalkur === 'nytjar')) {
      skipanir.push(db.prepare('DELETE FROM nytjar WHERE tegund_id = ?').bind(id))
      for (const n of gildi.nytjar ?? []) skipanir.push(db.prepare('INSERT INTO nytjar (tegund_id, nytjar) VALUES (?, ?)').bind(id, n))
    }
  }
  // Ein færsla: annaðhvort vistast allt eða ekkert.
  if (skipanir.length) await db.batch(skipanir)
  return { nyjar: a.nyjar.length, breyttar: a.breyttar.length }
}
