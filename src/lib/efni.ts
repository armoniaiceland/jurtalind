// Efnisgerðir sem admin getur búið til og breytt. Ein skilgreining á hverja töflu
// stýrir bæði forminu, staðfestingunni (zod) og SQL-inu. Töflu- og dálkaheiti koma
// eingöngu héðan, aldrei frá notanda, svo óhætt er að setja þau inn í SQL.

import { z } from 'zod'
import { eiginleikaSvid, tinsluhlutar, valkostir, type Tinsluhluti, type Valkostir } from '../i18n'
import { buaTilSlug, leitartexti } from './texti'

export type Gerd =
  | 'texti' // ein lína
  | 'langur' // venjulegur texti, margar línur
  | 'md' // Markdown
  | 'slug'
  | 'val' // fellilisti úr `valkostir`
  | 'manudur' // 1–12
  | 'minutur' // heil tala, mínútur (0–100.000)
  | 'dags' // YYYY-MM-DD
  | 'mynd' // mynd_id
  | 'tegund' // tegund_id
  | 'stada' // drög/birt
  | 'jaNei' // 0/1
  | 'slod' // https:// slóð

export type Reitur = {
  nafn: string
  gerd: Gerd
  skylda?: boolean
  valkostir?: Valkostir
  hamark?: number
  sjalfgefid?: () => string
}

export type Efnisgerd = {
  lykill: 'greinar' | 'tegundir' | 'uppskriftir' | 'dagbok' | 'spil' | 'sidur' | 'notkun'
  tafla: string
  /** Dálkur sem er notaður sem heiti í listum. */
  titill: string
  /** Úr hvaða reit slug er búið til ef það er tómt. */
  slugUr?: string
  reitir: Reitur[]
  /** Tengitafla við tegundir (margval). */
  tegundaTengsl?: { tafla: string; dalkur: string }
  nytjar?: boolean
  /** Leitarhæf einkenni í `eiginleikar` (greining, SPEC 6b). */
  eiginleikar?: boolean
  /** Tínslutími eftir hlutum í `tinsla` (tínsludagatalið, SPEC 6g). */
  tinsla?: boolean
  hefurUpdatedAt: boolean
  hefurBirtAt: boolean
  rodun: string
  opinberSlod?: (rod: Record<string, unknown>) => string | null
}

const idag = () => new Date().toISOString().slice(0, 10)

export const efnisgerdir: Record<Efnisgerd['lykill'], Efnisgerd> = {
  greinar: {
    lykill: 'greinar',
    tafla: 'greinar',
    titill: 'titill',
    slugUr: 'titill',
    reitir: [
      { nafn: 'titill', gerd: 'texti', skylda: true, hamark: 200 },
      { nafn: 'slug', gerd: 'slug' },
      { nafn: 'flokkur', gerd: 'val', valkostir: 'flokkur', skylda: true },
      { nafn: 'forsidumynd_id', gerd: 'mynd' },
      { nafn: 'inngangur_md', gerd: 'md' },
      { nafn: 'meginmal_md', gerd: 'md' },
      { nafn: 'heimildir_md', gerd: 'md' },
      { nafn: 'stada', gerd: 'stada' },
    ],
    tegundaTengsl: { tafla: 'grein_tegund', dalkur: 'grein_id' },
    hefurUpdatedAt: true,
    hefurBirtAt: true,
    rodun: 'updated_at DESC',
    opinberSlod: (r) => `/greinar/${r.slug}`,
  },
  tegundir: {
    lykill: 'tegundir',
    tafla: 'tegundir',
    titill: 'heiti',
    slugUr: 'heiti',
    reitir: [
      { nafn: 'heiti', gerd: 'texti', skylda: true, hamark: 120 },
      { nafn: 'latneskt_heiti', gerd: 'texti', hamark: 200 },
      { nafn: 'slug', gerd: 'slug' },
      { nafn: 'riki', gerd: 'val', valkostir: 'riki', skylda: true },
      { nafn: 'hopur', gerd: 'val', valkostir: 'hopur' },
      { nafn: 'onnur_heiti', gerd: 'texti', hamark: 500 },
      { nafn: 'aett', gerd: 'texti', hamark: 200 },
      { nafn: 'stutt_lysing', gerd: 'langur', hamark: 600 },
      { nafn: 'forsidumynd_id', gerd: 'mynd' },
      { nafn: 'tinsla_fra', gerd: 'manudur' },
      { nafn: 'tinsla_til', gerd: 'manudur' },
      { nafn: 'sida', gerd: 'jaNei' },
      { nafn: 'fela_a_korti', gerd: 'jaNei' },
      { nafn: 'raektud', gerd: 'jaNei' },
      // Ræktun: á aðeins við ræktaðar jurtir (SPEC.md 6b). Uppskera er tínslutíminn.
      { nafn: 'saning_inni_fra', gerd: 'manudur' },
      { nafn: 'saning_inni_til', gerd: 'manudur' },
      { nafn: 'saning_uti_fra', gerd: 'manudur' },
      { nafn: 'saning_uti_til', gerd: 'manudur' },
      { nafn: 'utplontun_fra', gerd: 'manudur' },
      { nafn: 'utplontun_til', gerd: 'manudur' },
      { nafn: 'sol', gerd: 'val', valkostir: 'sol' },
      { nafn: 'vetrarthol', gerd: 'val', valkostir: 'vetrarthol' },
      { nafn: 'raektun_md', gerd: 'md' },
      { nafn: 'inngangur_md', gerd: 'md' },
      { nafn: 'einkenni_md', gerd: 'md' },
      { nafn: 'busvaedi_md', gerd: 'md' },
      { nafn: 'varast_md', gerd: 'md' },
      { nafn: 'frodleikur_md', gerd: 'md' },
      { nafn: 'stada', gerd: 'stada' },
    ],
    nytjar: true,
    eiginleikar: true,
    tinsla: true,
    hefurUpdatedAt: true,
    hefurBirtAt: true,
    rodun: 'heiti COLLATE NOCASE',
    opinberSlod: (r) => `/jurtir/${r.slug}`,
  },
  uppskriftir: {
    lykill: 'uppskriftir',
    tafla: 'uppskriftir',
    titill: 'titill',
    slugUr: 'titill',
    reitir: [
      { nafn: 'titill', gerd: 'texti', skylda: true, hamark: 200 },
      { nafn: 'slug', gerd: 'slug' },
      { nafn: 'tegund', gerd: 'val', valkostir: 'uppskriftartegund', skylda: true },
      { nafn: 'forsidumynd_id', gerd: 'mynd' },
      { nafn: 'inngangur_md', gerd: 'md' },
      { nafn: 'hraefni_md', gerd: 'md' },
      { nafn: 'adferd_md', gerd: 'md' },
      { nafn: 'vinnubok_md', gerd: 'md' },
      { nafn: 'undirbuningur_min', gerd: 'minutur' },
      { nafn: 'eldun_min', gerd: 'minutur' },
      { nafn: 'stada', gerd: 'stada' },
    ],
    tegundaTengsl: { tafla: 'uppskrift_tegund', dalkur: 'uppskrift_id' },
    hefurUpdatedAt: true,
    hefurBirtAt: true,
    rodun: 'updated_at DESC',
    opinberSlod: (r) => `/uppskriftir/${r.slug}`,
  },
  dagbok: {
    lykill: 'dagbok',
    tafla: 'dagbok',
    titill: 'dags',
    reitir: [
      { nafn: 'mynd_id', gerd: 'mynd' },
      { nafn: 'dags', gerd: 'dags', skylda: true, sjalfgefid: idag },
      { nafn: 'stadur', gerd: 'texti', hamark: 120 },
      { nafn: 'texti_md', gerd: 'md' },
      { nafn: 'tegund_id', gerd: 'tegund' },
      { nafn: 'stada', gerd: 'stada', sjalfgefid: () => 'birt' },
    ],
    hefurUpdatedAt: false,
    hefurBirtAt: false,
    rodun: 'dags DESC, id DESC',
    opinberSlod: () => '/grasakarfan',
  },
  spil: {
    lykill: 'spil',
    tafla: 'spil',
    titill: 'thema',
    slugUr: 'thema',
    reitir: [
      { nafn: 'tegund_id', gerd: 'tegund', skylda: true },
      { nafn: 'thema', gerd: 'texti', skylda: true, hamark: 80 },
      { nafn: 'slug', gerd: 'slug' },
      { nafn: 'sjon', gerd: 'langur', skylda: true, hamark: 400 },
      { nafn: 'heilraedi', gerd: 'langur', skylda: true, hamark: 400 },
      { nafn: 'spurning', gerd: 'langur', skylda: true, hamark: 300 },
      { nafn: 'mynd_id', gerd: 'mynd' },
      { nafn: 'stada', gerd: 'stada' },
    ],
    hefurUpdatedAt: true,
    hefurBirtAt: false,
    rodun: 'updated_at DESC',
    opinberSlod: (r) => `/grasavis/${r.slug}`,
  },
  // Upplýsingasíður (SPEC.md, verk 15). Slóðirnar tinsla, sveppir-varud og fyrirvari eru
  // notaðar annars staðar á vefnum, svo þeim ætti ekki að breyta.
  sidur: {
    lykill: 'sidur',
    tafla: 'sidur',
    titill: 'titill',
    slugUr: 'titill',
    reitir: [
      { nafn: 'titill', gerd: 'texti', skylda: true, hamark: 200 },
      { nafn: 'slug', gerd: 'slug' },
      { nafn: 'meginmal_md', gerd: 'md' },
      { nafn: 'stada', gerd: 'stada' },
    ],
    hefurUpdatedAt: true,
    hefurBirtAt: false,
    rodun: 'rod, titill COLLATE NOCASE',
    opinberSlod: (r) => `/s/${r.slug}`,
  },
  // Hefðbundin notkun (SPEC.md 6c, verk 17). Varúð og heimild eru skylda.
  notkun: {
    lykill: 'notkun',
    tafla: 'notkun',
    titill: 'kvilli',
    reitir: [
      { nafn: 'tegund_id', gerd: 'tegund', skylda: true },
      { nafn: 'kvilli', gerd: 'texti', skylda: true, hamark: 80 },
      { nafn: 'lysing_md', gerd: 'md', skylda: true, hamark: 10_000 },
      { nafn: 'varud_md', gerd: 'md', skylda: true, hamark: 10_000 },
      { nafn: 'heimild', gerd: 'langur', skylda: true, hamark: 2000 },
      { nafn: 'grunnur', gerd: 'val', valkostir: 'grunnur', skylda: true },
      { nafn: 'ema_slod', gerd: 'slod' },
      { nafn: 'stada', gerd: 'stada' },
    ],
    hefurUpdatedAt: true,
    hefurBirtAt: false,
    rodun: 'kvilli COLLATE NOCASE',
    opinberSlod: (r) => `/notkun?q=${encodeURIComponent(String(r.kvilli))}`,
  },
}

export function finnaGerd(lykill: string): Efnisgerd | undefined {
  return Object.hasOwn(efnisgerdir, lykill) ? efnisgerdir[lykill as Efnisgerd['lykill']] : undefined
}

// --- Staðfesting ---------------------------------------------------------

const tomtSemNull = (v: unknown) => (v === undefined || (typeof v === 'string' && v.trim() === '') ? null : v)

function reitaSkema(r: Reitur): z.ZodTypeAny {
  const strengur = (hamark: number) => z.string().trim().max(hamark, 'ofLangt')
  switch (r.gerd) {
    case 'texti':
    case 'langur':
    case 'md': {
      const s = strengur(r.hamark ?? (r.gerd === 'md' ? 50_000 : 2000))
      return r.skylda ? s.min(1, 'skylda') : z.preprocess(tomtSemNull, s.nullable())
    }
    case 'slug':
      return z.preprocess(tomtSemNull, z.string().trim().max(100, 'ofLangt').regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'ogilt').nullable())
    case 'val': {
      const lyklar = Object.keys(valkostir[r.valkostir!]) as [string, ...string[]]
      const s = z.enum(lyklar, { error: r.skylda ? 'skylda' : 'ogilt' })
      return r.skylda ? s : z.preprocess(tomtSemNull, s.nullable())
    }
    case 'minutur':
      return z.preprocess(tomtSemNull, z.coerce.number({ error: 'ogilt' }).int('ogilt').min(0, 'ogilt').max(100_000, 'ogilt').nullable())
    case 'manudur':
      return z.preprocess(tomtSemNull, z.coerce.number({ error: 'ogilt' }).int('ogilt').min(1, 'ogilt').max(12, 'ogilt').nullable())
    case 'dags': {
      const s = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'ogilt')
      return r.skylda ? z.preprocess((v) => (v === undefined || v === '' ? 'x' : v), s.refine((v) => v !== 'x', 'skylda')) : z.preprocess(tomtSemNull, s.nullable())
    }
    case 'mynd':
    case 'tegund': {
      const s = z.coerce.number({ error: 'ogilt' }).int('ogilt').positive('ogilt')
      return r.skylda ? z.preprocess((v) => (v === '' || v === undefined ? undefined : v), s.optional().refine((v) => v !== undefined, 'skylda')) : z.preprocess(tomtSemNull, s.nullable())
    }
    case 'slod':
      return z.preprocess(tomtSemNull, z.string().trim().max(500, 'ofLangt').regex(/^https:\/\/[^\s]+$/, 'ogilt').nullable())
    case 'stada':
      return z.enum(['drog', 'birt']).catch('drog')
    case 'jaNei':
      return z.preprocess((v) => (v === '1' || v === 'on' || v === 1 ? 1 : 0), z.number())
  }
}

export type Formgogn = Record<string, string | string[] | undefined>

export type Nidurstada =
  | { ok: true; gildi: Record<string, string | number | null>; tegundir: number[]; nytjar: string[]; eiginleikar: [string, string][]; tinsla: Tinslurod[] }
  | { ok: false; villur: Record<string, string> }

export function stadfesta(gerd: Efnisgerd, gogn: Formgogn): Nidurstada {
  const skema = z.object(Object.fromEntries(gerd.reitir.map((r) => [r.nafn, reitaSkema(r)])))
  const inn: Record<string, unknown> = {}
  for (const r of gerd.reitir) {
    const v = gogn[r.nafn]
    inn[r.nafn] = Array.isArray(v) ? v[v.length - 1] : v
  }
  const p = skema.safeParse(inn)
  if (!p.success) {
    const villur: Record<string, string> = {}
    for (const i of p.error.issues) {
      const k = String(i.path[0])
      villur[k] ??= ['skylda', 'ofLangt', 'ogilt'].includes(i.message) ? i.message : 'ogilt'
    }
    return { ok: false, villur }
  }
  const gildi = p.data as Record<string, string | number | null>
  if (gerd.slugUr && !gildi.slug) gildi.slug = buaTilSlug(String(gildi[gerd.slugUr] ?? '')) || null

  const listi = (k: string) => {
    const v = gogn[k]
    return v === undefined ? [] : Array.isArray(v) ? v : [v]
  }
  const tegundir = gerd.tegundaTengsl ? [...new Set(listi('tegundir').map(Number).filter((n) => Number.isInteger(n) && n > 0))] : []
  const leyfdarNytjar = Object.keys(valkostir.nytjar)
  const nytjar = gerd.nytjar ? [...new Set(listi('nytjar').filter((n) => leyfdarNytjar.includes(n)))] : []
  const eiginleikar = gerd.eiginleikar ? lesaEiginleika(listi('eiginleikar')) : []
  const tinsla = gerd.tinsla ? lesaTinslu(gogn) : []
  if (tinsla === null) return { ok: false, villur: { tinsla: 'ogilt' } }
  return { ok: true, gildi, tegundir, nytjar, eiginleikar, tinsla }
}

export type Tinslurod = { hluti: Tinsluhluti; fra: number; til: number; athugasemd: string | null }

/** Nafn reits í tínsluhluta formsins, t.d. `tinsla_blod_fra`. */
export const tinsluReitur = (hluti: string, k: 'fra' | 'til' | 'ath') => `tinsla_${hluti}_${k}`

/**
 * Les tínslu eftir hlutum úr forminu. Hluti án mánaða er hunsaður; ef aðeins annar
 * mánuðurinn er valinn er það villa (null), svo ekkert vistist hálft.
 */
export function lesaTinslu(gogn: Formgogn): Tinslurod[] | null {
  const ein = (k: string) => {
    const v = gogn[k]
    return String((Array.isArray(v) ? v[v.length - 1] : v) ?? '').trim()
  }
  const ut: Tinslurod[] = []
  for (const hluti of Object.keys(tinsluhlutar) as Tinsluhluti[]) {
    const fra = Number(ein(tinsluReitur(hluti, 'fra')) || NaN)
    const til = Number(ein(tinsluReitur(hluti, 'til')) || NaN)
    const gild = (m: number) => Number.isInteger(m) && m >= 1 && m <= 12
    if (!gild(fra) && !gild(til)) continue
    if (!gild(fra) || !gild(til)) return null
    const ath = ein(tinsluReitur(hluti, 'ath')).slice(0, 200)
    ut.push({ hluti, fra, til, athugasemd: ath || null })
  }
  return ut
}

/** Gildi úr formi á sniðinu `svid:gildi`; aðeins þekkt svið og gildi, hvert einu sinni. */
export function lesaEiginleika(gildi: string[]): [string, string][] {
  const ut = new Map<string, [string, string]>()
  for (const v of gildi) {
    const [svid, g] = v.split(':')
    const s = eiginleikaSvid[svid as keyof typeof eiginleikaSvid]
    if (s && g && Object.hasOwn(s.gildi, g)) ut.set(`${svid}:${g}`, [svid, g])
  }
  return [...ut.values()]
}

// --- Gagnagrunnur ---------------------------------------------------------

const nuna = () => new Date().toISOString().replace(/\.\d{3}Z$/, 'Z')

export async function saekjaRod(db: D1Database, gerd: Efnisgerd, id: number) {
  return db.prepare(`SELECT * FROM ${gerd.tafla} WHERE id = ?`).bind(id).first<Record<string, unknown>>()
}

export async function saekjaTengsl(db: D1Database, gerd: Efnisgerd, id: number) {
  const tegundir = gerd.tegundaTengsl
    ? (await db.prepare(`SELECT tegund_id FROM ${gerd.tegundaTengsl.tafla} WHERE ${gerd.tegundaTengsl.dalkur} = ?`).bind(id).all<{ tegund_id: number }>()).results.map((r) => r.tegund_id)
    : []
  const nytjar = gerd.nytjar
    ? (await db.prepare('SELECT nytjar FROM nytjar WHERE tegund_id = ?').bind(id).all<{ nytjar: string }>()).results.map((r) => r.nytjar)
    : []
  const eiginleikar = gerd.eiginleikar
    ? (await db.prepare('SELECT svid, gildi FROM eiginleikar WHERE tegund_id = ?').bind(id).all<{ svid: string; gildi: string }>()).results.map((r) => `${r.svid}:${r.gildi}`)
    : []
  const tinsla: Record<string, string> = {}
  if (gerd.tinsla) {
    const { results } = await db.prepare('SELECT hluti, fra, til, athugasemd FROM tinsla WHERE tegund_id = ?').bind(id).all<Tinslurod>()
    for (const r of results) {
      tinsla[tinsluReitur(r.hluti, 'fra')] = String(r.fra)
      tinsla[tinsluReitur(r.hluti, 'til')] = String(r.til)
      if (r.athugasemd) tinsla[tinsluReitur(r.hluti, 'ath')] = r.athugasemd
    }
  }
  return { tegundir, nytjar, eiginleikar, tinsla }
}

export async function slugLaust(db: D1Database, gerd: Efnisgerd, slug: string, id: number | null) {
  const r = await db.prepare(`SELECT id FROM ${gerd.tafla} WHERE slug = ? AND id IS NOT ?`).bind(slug, id).first()
  return !r
}

/** Vistar röð (ný ef id er null) og tengsl hennar. Skilar id. */
export async function vista(
  db: D1Database,
  gerd: Efnisgerd,
  id: number | null,
  n: Extract<Nidurstada, { ok: true }>,
): Promise<number> {
  const gildi: Record<string, string | number | null> = { ...n.gildi }
  if (gerd.lykill === 'tegundir') {
    gildi.leit = leitartexti([gildi.heiti, gildi.latneskt_heiti, gildi.onnur_heiti].filter(Boolean).join(' '))
  }
  if (gerd.lykill === 'tegundir' && !gildi.hopur) gildi.hopur = 'jurt'
  if (gerd.lykill === 'notkun') gildi.kvilli_leit = leitartexti(String(gildi.kvilli ?? ''))
  if (gerd.hefurUpdatedAt) gildi.updated_at = nuna()
  if (gerd.hefurBirtAt && gildi.stada === 'birt') {
    const fyrra = id ? await db.prepare(`SELECT birt_at FROM ${gerd.tafla} WHERE id = ?`).bind(id).first<{ birt_at: string | null }>() : null
    gildi.birt_at = fyrra?.birt_at ?? nuna()
  }
  const dalkar = Object.keys(gildi)
  let rodId: number
  if (id === null) {
    const r = await db
      .prepare(`INSERT INTO ${gerd.tafla} (${dalkar.join(', ')}) VALUES (${dalkar.map(() => '?').join(', ')}) RETURNING id`)
      .bind(...dalkar.map((d) => gildi[d]))
      .first<{ id: number }>()
    rodId = r!.id
  } else {
    await db
      .prepare(`UPDATE ${gerd.tafla} SET ${dalkar.map((d) => `${d} = ?`).join(', ')} WHERE id = ?`)
      .bind(...dalkar.map((d) => gildi[d]), id)
      .run()
    rodId = id
  }
  const skipanir: D1PreparedStatement[] = []
  if (gerd.tegundaTengsl) {
    const { tafla, dalkur } = gerd.tegundaTengsl
    skipanir.push(db.prepare(`DELETE FROM ${tafla} WHERE ${dalkur} = ?`).bind(rodId))
    for (const t of n.tegundir) {
      skipanir.push(db.prepare(`INSERT OR IGNORE INTO ${tafla} (${dalkur}, tegund_id) SELECT ?, id FROM tegundir WHERE id = ?`).bind(rodId, t))
    }
  }
  if (gerd.nytjar) {
    skipanir.push(db.prepare('DELETE FROM nytjar WHERE tegund_id = ?').bind(rodId))
    for (const ny of n.nytjar) skipanir.push(db.prepare('INSERT INTO nytjar (tegund_id, nytjar) VALUES (?, ?)').bind(rodId, ny))
  }
  if (gerd.eiginleikar) {
    skipanir.push(db.prepare('DELETE FROM eiginleikar WHERE tegund_id = ?').bind(rodId))
    for (const [svid, g] of n.eiginleikar) skipanir.push(db.prepare('INSERT INTO eiginleikar (tegund_id, svid, gildi) VALUES (?, ?, ?)').bind(rodId, svid, g))
  }
  if (gerd.tinsla) {
    skipanir.push(db.prepare('DELETE FROM tinsla WHERE tegund_id = ?').bind(rodId))
    for (const r of n.tinsla) {
      skipanir.push(db.prepare('INSERT INTO tinsla (tegund_id, hluti, fra, til, athugasemd) VALUES (?, ?, ?, ?, ?)').bind(rodId, r.hluti, r.fra, r.til, r.athugasemd))
    }
  }
  if (skipanir.length) await db.batch(skipanir)
  return rodId
}

const ATHUGASEMDAEFNI: Record<string, string> = { greinar: 'grein', uppskriftir: 'uppskrift', tegundir: 'tegund' }

export async function eyda(db: D1Database, gerd: Efnisgerd, id: number): Promise<boolean> {
  try {
    await db.prepare(`DELETE FROM ${gerd.tafla} WHERE id = ?`).bind(id).run()
    // Athugasemdir hafa ekki erlendan lykil (efni_id vísar í þrjár töflur), svo þeim er eytt hér.
    const efni = ATHUGASEMDAEFNI[gerd.tafla]
    if (efni) await db.prepare('DELETE FROM athugasemdir WHERE efni = ? AND efni_id = ?').bind(efni, id).run()
    return true
  } catch (e) {
    if (String(e).includes('FOREIGN KEY')) return false
    throw e
  }
}
