// Textar og myndir vefsins sem hægt er að breyta í admin.

import { breytanlegirTextar, enska, type TextaLykill, type VefmyndaLykill } from '../i18n'
import { textar as enTextar } from '../i18n/en'

export type Textar = (lykill: TextaLykill) => string

export async function saekjaTexta(db: D1Database): Promise<Textar> {
  const { results } = await db.prepare('SELECT lykill, gildi FROM textar').all<{ lykill: string; gildi: string }>()
  const yfir = new Map(results.map((r) => [r.lykill, r.gildi]))
  const sjalfgefid = new Map<string, string>(breytanlegirTextar.map((t) => [t.lykill, t.sjalfgefid]))
  // Á ensku gilda ensku textarnir; breytingar Guðnýjar í admin eiga við íslenska vefinn.
  if (enska()) return (lykill) => (enTextar as Record<string, string | undefined>)[lykill] ?? yfir.get(lykill) ?? sjalfgefid.get(lykill) ?? ''
  return (lykill) => yfir.get(lykill) ?? sjalfgefid.get(lykill) ?? ''
}

export type Mynd = {
  id: number
  r2_key: string
  r2_key_litil: string | null
  alt: string
  breidd: number | null
  haed: number | null
  hofundur?: string | null
  leyfi?: string | null
  leyfi_slod?: string | null
  heimild_slod?: string | null
}

export const myndSlod = (key: string) => `/m/${key}`

export async function saekjaVefmyndir(db: D1Database): Promise<Map<VefmyndaLykill, Mynd>> {
  const { results } = await db
    .prepare('SELECT v.lykill, m.* FROM vefmyndir v JOIN myndir m ON m.id = v.mynd_id')
    .all<Mynd & { lykill: VefmyndaLykill }>()
  return new Map(results.map((r) => [r.lykill, r]))
}
