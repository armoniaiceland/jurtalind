// Tínslutími eftir hlutum tegundar (tínsludagatalið, SPEC 6g).
// Raðir í `tinsla` gilda ef tegundin hefur þær; annars tinsla_fra/tinsla_til í `tegundir`,
// skráð sem hlutinn „heil“ (jurtir) eða „sveppur“ (sveppir).

import { tinsluhlutar, type Tinsluhluti } from '../i18n/is'

export const HLUTAR = Object.keys(tinsluhlutar) as Tinsluhluti[]

export type Tinslubil = {
  tegund_id: number
  hluti: Tinsluhluti
  fra: number
  til: number
  athugasemd: string | null
}

/** Er mánuðurinn `m` innan bilsins? Bil getur farið yfir áramót (fra 10, til 3). */
export function iBili(fra: number, til: number, m: number) {
  return fra <= til ? m >= fra && m <= til : m >= fra || m <= til
}

/** Mánuðir (1–12) sem eitthvert bil nær yfir. */
export function manudirIBilum(bil: { fra: number; til: number }[]) {
  return new Set(Array.from({ length: 12 }, (_, i) => i + 1).filter((m) => bil.some((b) => iBili(b.fra, b.til, m))))
}

const SQL = `
SELECT ti.tegund_id, ti.hluti, ti.fra, ti.til, ti.athugasemd
FROM tinsla ti JOIN tegundir t ON t.id = ti.tegund_id
WHERE t.stada = 'birt' __SIA__
UNION ALL
SELECT t.id, CASE t.riki WHEN 'sveppur' THEN 'sveppur' ELSE 'heil' END, t.tinsla_fra, t.tinsla_til, NULL
FROM tegundir t
WHERE t.stada = 'birt' AND t.tinsla_fra IS NOT NULL AND t.tinsla_til IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM tinsla x WHERE x.tegund_id = t.id) __SIA__`

/** Öll tínslubil birtra tegunda, eða bara einnar tegundar. Raðað eftir hlutum. */
export async function saekjaTinslu(db: D1Database, tegundId?: number): Promise<Tinslubil[]> {
  const sql = SQL.replaceAll('__SIA__', tegundId === undefined ? '' : 'AND t.id = ?1')
  const st = db.prepare(sql)
  const { results } = await (tegundId === undefined ? st : st.bind(tegundId)).all<Tinslubil>()
  return results.sort((a, b) => HLUTAR.indexOf(a.hluti) - HLUTAR.indexOf(b.hluti))
}

/** Raðir sem tegundin hefur sjálf í `tinsla` (fyrir formið í admin). */
export async function saekjaTinsluradir(db: D1Database, tegundId: number) {
  const { results } = await db.prepare('SELECT hluti, fra, til, athugasemd FROM tinsla WHERE tegund_id = ?').bind(tegundId).all<Omit<Tinslubil, 'tegund_id'>>()
  return results
}
