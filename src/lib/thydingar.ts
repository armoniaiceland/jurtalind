// Enskar þýðingar tegunda (SPEC.md 4a). Þýðingarnar eru í src/data/tegundir-en.json, lyklaðar
// eftir slug, og fylgja kóðanum: þær kosta engin skrif í D1. Á enska vefnum birtast aðeins
// tegundir sem eru þýddar; á íslenska vefnum breytir þetta engu.

import EN from '../data/tegundir-en.json'
import SPIL from '../data/spil-en.json'
import GREINAR from '../data/greinar-en.json'
import UPPSKRIFTIR from '../data/uppskriftir-en.json'
import { enska } from '../i18n'

export type EnTegund = {
  heiti: string
  onnur_heiti?: string
  stutt_lysing?: string
  inngangur_md?: string
  einkenni_md?: string
  busvaedi_md?: string
  varast_md?: string
  frodleikur_md?: string
  raektun_md?: string
}

const THYDINGAR = EN as Record<string, EnTegund>

export const erThydd = (slug: string) => slug in THYDINGAR

/** Ættin á ensku: latneska heitið innan sviga, t.d. „Varablómaætt (Lamiaceae)“ → „Lamiaceae“. */
export const enAett = (aett: string) => aett.match(/\(([^)]+)\)/)?.[1] ?? aett

/** Leggur ensku reitina yfir röð. Á íslensku er röðin óbreytt; á ensku null ef hún er óþýdd. */
export function thydaEina<T extends { slug?: unknown }>(r: T): T | null
export function thydaEina<T extends { slug?: unknown }>(r: T | null | undefined): T | null | undefined
export function thydaEina<T extends { slug?: unknown }>(r: T | null | undefined): T | null | undefined {
  if (!r || !enska()) return r
  const e = THYDINGAR[String(r.slug)]
  if (!e) return null
  const ny: Record<string, unknown> = { ...r }
  for (const [k, v] of Object.entries(e)) if (k in ny || k === 'heiti') ny[k] = v
  if (typeof ny.aett === 'string') ny.aett = enAett(ny.aett)
  // Ræktunarráð sem eru ekki þýdd birtast ekki á íslensku á enska vefnum.
  if ('raektun_md' in ny && !e.raektun_md) ny.raektun_md = null
  // Íslensku heitin eru gagnleg á ensku sem „önnur heiti“: þannig finnast þau líka.
  if ('onnur_heiti' in ny) ny.onnur_heiti = [(r as Record<string, unknown>).heiti as string, e.onnur_heiti].filter(Boolean).join(', ')
  return ny as T
}

/** Sama fyrir lista: óþýddar tegundir detta út á ensku. */
export function thyda<T extends { slug?: unknown }>(radir: T[]): T[] {
  if (!enska()) return radir
  return radir.flatMap((r) => {
    const t = thydaEina(r)
    return t ? [t] : []
  })
}

// --- Grasavís-spilin -----------------------------------------------------------------

type EnSpil = { thema: string; sjon: string; heilraedi: string; spurning: string }
const SPIL_EN = SPIL as Record<string, EnSpil>

/** Spil er til á ensku ef bæði það og tegundin þess eru þýdd. */
export const erThyttSpil = (slug: string, tegund: string) => slug in SPIL_EN && tegund in THYDINGAR

/** Leggur enska textann og enska heiti jurtarinnar yfir spil; null á ensku ef það er óþýtt. */
export function thydaSpil<T extends { slug?: unknown; tegund_slug?: unknown }>(s: T | null | undefined): T | null | undefined {
  if (!s || !enska()) return s
  const e = SPIL_EN[String(s.slug)]
  const teg = THYDINGAR[String(s.tegund_slug)]
  if (!e || !teg) return null
  return { ...s, ...e, heiti: teg.heiti }
}

// --- Greinar og uppskriftir ---------------------------------------------------------

type EnEfni = Record<string, string>
const EFNI: Record<'greinar' | 'uppskriftir', Record<string, EnEfni>> = {
  greinar: GREINAR as Record<string, EnEfni>,
  uppskriftir: UPPSKRIFTIR as Record<string, EnEfni>,
}

export const erThyttEfni = (gerd: 'greinar' | 'uppskriftir', slug: string) => slug in EFNI[gerd]

/** Leggur enska titilinn og textann yfir grein eða uppskrift; null á ensku ef hún er óþýdd. */
export function thydaEfni<T extends { slug?: unknown }>(gerd: 'greinar' | 'uppskriftir', r: T | null | undefined): T | null | undefined {
  if (!r || !enska()) return r
  const e = EFNI[gerd][String(r.slug)]
  if (!e) return null
  const ny: Record<string, unknown> = { ...r }
  for (const [k, v] of Object.entries(e)) ny[k] = v
  // Vinnubókin er aðeins á íslensku.
  if ('vinnubok_md' in ny && !('vinnubok_md' in e)) ny.vinnubok_md = null
  return ny as T
}

export function thydaEfnislista<T extends { slug?: unknown }>(gerd: 'greinar' | 'uppskriftir', radir: T[]): T[] {
  if (!enska()) return radir
  return radir.flatMap((r) => {
    const t = thydaEfni(gerd, r)
    return t ? [t] : []
  })
}
