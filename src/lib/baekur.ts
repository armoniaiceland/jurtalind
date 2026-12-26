// Gamlar jurtabækur: Grasnytjar (1783), Íslenzk grasafræði (1830), Flóra Íslands (1901) og
// Bygging og líf plantna (1906–1907), auk Um íslenzkar drykkurtir (1860).
// PDF-skrárnar eru í R2 undir vefur/skjol/ (ekki í git, of stórar) og textinn í D1 (bokasidur).

import { leitartexti } from './texti'
import { leitarord, utdrattur, type Hluti } from './leit'

export type Bok = {
  slug: string
  pdf: string
  /** Stærð PDF-skrárinnar í MB, sýnd við niðurhalshnappinn. */
  mb: number
  sidur: number
  titilsida: { slod: string; breidd: number; haed: number; sida: number }
  /** Hvar skönnunin er hýst: slóð og merki (`vefur.baekur.uppruni`). Ekki fyrir fræðirit. */
  uppruni?: { slod: string; merki: 'baekurIs' | 'archive' }
  /** Fræðirit og ritgerðir eru leitanleg eins og gömlu bækurnar en í eigin flipa Bókahillunnar. */
  flokkur?: 'fraedirit'
}

export const baekur = [
  {
    slug: 'grasnytjar',
    pdf: '/skjol/grasnytjar-1783.pdf',
    mb: 91,
    sidur: 305,
    titilsida: { slod: '/myndir/titilsida-grasnytjar.webp', breidd: 629, haed: 944, sida: 6 },
    uppruni: { slod: 'https://baekur.is/bok/5a8eb85a-396f-4a31-90c0-0ba113c2c581/0/4/Grasnytjar', merki: 'baekurIs' },
  },
  {
    slug: 'islenzk-grasafraedi',
    pdf: '/skjol/islenzk-grasafraedi-1830.pdf',
    mb: 130,
    sidur: 391,
    titilsida: { slod: '/myndir/titilsida-islenzk-grasafraedi.webp', breidd: 627, haed: 1162, sida: 8 },
    uppruni: { slod: 'https://baekur.is/bok/b9c7166a-7f9a-4ab8-8a17-2b6114c8372c/0/6/Islensk', merki: 'baekurIs' },
  },
  {
    slug: 'um-islenzkar-drykkurtir',
    pdf: '/skjol/um-islenzkar-drykkurtir-1860.pdf',
    mb: 2,
    sidur: 80,
    titilsida: { slod: '/myndir/titilsida-um-islenzkar-drykkurtir.webp', breidd: 629, haed: 951, sida: 7 },
    uppruni: { slod: 'https://baekur.is/bok/f73ac993-3f91-44f4-8bb2-658f47ef32dc/0/24/Um_islenzkar_drykkurtir', merki: 'baekurIs' },
  },
  {
    slug: 'flora-islands',
    pdf: '/skjol/flora-islands-1901.pdf',
    mb: 18,
    sidur: 316,
    titilsida: { slod: '/myndir/titilsida-flora-islands.webp', breidd: 629, haed: 991, sida: 11 },
    // Skönnun Wellcome Collection (Wellcome Library), hýst á archive.org.
    uppruni: { slod: 'https://archive.org/details/b28093033', merki: 'archive' },
  },
  {
    slug: 'bygging-og-lif-plantna',
    pdf: '/skjol/bygging-og-lif-plantna-1906.pdf',
    mb: 40,
    sidur: 314,
    titilsida: { slod: '/myndir/titilsida-bygging-og-lif-plantna.webp', breidd: 629, haed: 1040, sida: 5 },
    // Skönnun University of Toronto (Gerstein), hýst á archive.org.
    uppruni: { slod: 'https://archive.org/details/byggingoglfplant00jnss', merki: 'archive' },
  },
  {
    slug: 'raetur-thekkingar',
    pdf: '/skjol/raetur-thekkingar.pdf',
    mb: 7,
    sidur: 160,
    titilsida: { slod: '/myndir/kapa-raetur-thekkingar.webp', breidd: 300, haed: 424, sida: 1 },
    flokkur: 'fraedirit',
  },
  {
    slug: 'the-armonia-method',
    pdf: '/skjol/the-armonia-method.pdf',
    mb: 3,
    sidur: 122,
    titilsida: { slod: '/myndir/kapa-armonia-method.webp', breidd: 300, haed: 424, sida: 1 },
    flokkur: 'fraedirit',
  },
] as const satisfies readonly Bok[]

/** Gömlu bækurnar (án fræðirita). */
export const gamlarBaekur = baekur.filter((b) => !('flokkur' in b))

export type BokSlug = (typeof baekur)[number]['slug']

export function finnaBok(slug: string) {
  return baekur.find((b) => b.slug === slug)
}

/**
 * Leitartexti gamalla bóka: eins og í öðrum leitum, en z verður s („íslenzk“ = „íslensk“),
 * j verður i (Grasnytjar rita „siálf“ og „miög“), bandstrik inni í orði hverfa („fóðr-urt“ = „fóðrurt“)
 * og langa s-ið (ſ) úr fraktúrletri verður venjulegt s.
 */
export function bokaleitartexti(s: string): string {
  return leitartexti(s.replace(/ſ/g, 's').replace(/(\p{L})-(?=\p{L})/gu, '$1')).replace(/z/g, 's').replace(/j/g, 'i')
}

/** Leitarorð gamalla bóka, normaliseruð eins og `leit`-dálkurinn. */
export function bokaleitarord(q: string): string[] {
  return [...new Set(leitarord(q).map((o) => bokaleitartexti(o)).filter((o) => o.length >= 2))].slice(0, 6)
}

/** Texti einnar síðu, eða null ef síðan er ekki til. */
export async function saekjaBokarsidu(db: D1Database, bok: BokSlug, sida: number): Promise<string | null> {
  const r = await db.prepare('SELECT texti FROM bokasidur WHERE bok = ? AND sida = ?').bind(bok, sida).first<{ texti: string }>()
  return r?.texti ?? null
}

/** Allar síður bókarinnar í röð. */
export async function saekjaBokartexta(db: D1Database, bok: BokSlug): Promise<{ sida: number; texti: string }[]> {
  const { results } = await db.prepare('SELECT sida, texti FROM bokasidur WHERE bok = ? ORDER BY sida').bind(bok).all<{ sida: number; texti: string }>()
  return results
}

export type BokarNidurstada = { bok: BokSlug; sida: number; utdrattur: Hluti[] }

/** Síður sem innihalda öll leitarorðin, í blaðsíðuröð. `bok` takmarkar leitina við eina bók. */
export async function leitaIBokum(db: D1Database, q: string, bok?: BokSlug, mest = 100): Promise<{ ord: string[]; nidurstodur: BokarNidurstada[]; fleiri: boolean }> {
  const ord = bokaleitarord(q)
  if (!ord.length) return { ord, nidurstodur: [], fleiri: false }
  const skilyrdi = ord.map(() => 'leit LIKE ?').join(' AND ')
  const breytur: (string | number)[] = ord.map((o) => `%${o}%`)
  let sql = `SELECT bok, sida, texti FROM bokasidur WHERE ${skilyrdi}`
  if (bok) {
    sql += ' AND bok = ?'
    breytur.push(bok)
  }
  sql += ' ORDER BY bok, sida LIMIT ?'
  breytur.push(mest + 1)
  const { results } = await db.prepare(sql).bind(...breytur).all<{ bok: BokSlug; sida: number; texti: string }>()
  const nidurstodur = results.slice(0, mest).map((r) => ({
    bok: r.bok,
    sida: r.sida,
    utdrattur: utdrattur(r.texti.replace(/ſ/g, 's').replace(/\s+/g, ' '), ord, 40, bokaleitartexti),
  }))
  return { ord, nidurstodur, fleiri: results.length > mest }
}
