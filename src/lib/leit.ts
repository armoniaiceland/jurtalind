// Leit á öllum opinbera vefnum (SPEC.md, 6b): jurtir, uppskriftir, greinar og Grasakarfan.
// Allt birt efni er sótt og borið saman við leitarorðin eftir sömu normaliseringu og
// `tegundir.leit` (lágstafir án sérstafa). Efnið er lítið enn; ef það stækkar mikið er
// skipt yfir í FTS5 með sama normaliseraða texta.

import { leitartexti } from './texti'

export type LeitarFlokkur = 'jurtir' | 'uppskriftir' | 'greinar' | 'grasakarfan'

/** Eitt skjal sem má leita í. `titill` vegur mest, `auka` (latnesk og önnur heiti) næst, `texti` minnst. */
export type Skjal = {
  flokkur: LeitarFlokkur
  slod: string
  titill: string
  auka?: string
  texti: string
  mynd_id?: number | null
}

export type Hluti = { texti: string; merkt: boolean }

export type Nidurstada = Skjal & { stig: number; utdrattur: Hluti[] }

export const MEST_LEITARORD = 100

/** Leitarorðin, normaliseruð. Eins stafs orð eru hunsuð. */
export function leitarord(q: string): string[] {
  return [...new Set(leitartexti(q.slice(0, MEST_LEITARORD)).split(' ').filter((o) => o.length >= 2))]
}

/** Markdown í hreinan texta: slóðir tengla og tákn fjarlægð. */
export function hreinnTexti(md: string | null | undefined): string {
  if (!md) return ''
  return md
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\]\([^)]*\)/g, ']')
    .replace(/[*_#>`|[\]\\]/g, ' ')
    .replace(/^\s*-{3,}\s*$/gm, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function fjoldi(hey: string, ord: string): number {
  let n = 0
  for (let i = hey.indexOf(ord); i !== -1 && n < 5; i = hey.indexOf(ord, i + ord.length)) n++
  return n
}

/** Stutt brot úr textanum í kringum fyrsta leitarorðið sem finnst, með orðin merkt. */
export function utdrattur(texti: string, ord: string[], lengd = 32, normalisera: (s: string) => string = leitartexti): Hluti[] {
  const ordin = texti.split(' ').filter(Boolean)
  if (!ordin.length) return []
  const norm = ordin.map((o) => normalisera(o).replace(/ /g, ''))
  const passar = (i: number) => ord.some((o) => norm[i].includes(o))
  const fyrsta = Math.max(0, norm.findIndex((_, i) => passar(i)))
  const byrjun = Math.max(0, fyrsta - 8)
  const endir = Math.min(ordin.length, byrjun + lengd)
  const hlutar: Hluti[] = []
  if (byrjun > 0) hlutar.push({ texti: '… ', merkt: false })
  for (let i = byrjun; i < endir; i++) {
    const bil = i < endir - 1 ? ' ' : ''
    if (passar(i)) {
      const [, fyrir, ord_, eftir] = /^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/u.exec(ordin[i])!
      hlutar.push({ texti: fyrir, merkt: false }, { texti: ord_, merkt: true }, { texti: eftir + bil, merkt: false })
    }
    else hlutar.push({ texti: ordin[i] + bil, merkt: false })
  }
  if (endir < ordin.length) hlutar.push({ texti: ' …', merkt: false })
  // sameina samliggjandi ómerkta hluta
  return hlutar.reduce<Hluti[]>((a, h) => {
    const s = a[a.length - 1]
    if (s && !s.merkt && !h.merkt) s.texti += h.texti
    else if (h.texti) a.push({ ...h })
    return a
  }, [])
}

/** Allur textinn í hlutum, með hvert orð sem inniheldur leitarorð merkt. Bil og línuskil haldast. */
export function merkja(texti: string, ord: string[], normalisera: (s: string) => string = leitartexti): Hluti[] {
  if (!ord.length) return texti ? [{ texti, merkt: false }] : []
  const hlutar: Hluti[] = []
  const baeta = (t: string, merkt: boolean) => {
    if (!t) return
    const s = hlutar[hlutar.length - 1]
    if (s && s.merkt === merkt && !merkt) s.texti += t
    else hlutar.push({ texti: t, merkt })
  }
  for (const bitur of texti.split(/(\s+)/)) {
    const n = normalisera(bitur).replace(/ /g, '')
    if (n && ord.some((o) => n.includes(o))) {
      const [, fyrir, ord_, eftir] = /^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/su.exec(bitur)!
      baeta(fyrir, false)
      baeta(ord_, true)
      baeta(eftir, false)
    } else baeta(bitur, false)
  }
  return hlutar
}

/** Raðar skjölum eftir vægi. Öll leitarorðin verða að finnast einhvers staðar í skjalinu. */
export function leita(skjol: Skjal[], q: string, mest = 60): Nidurstada[] {
  const ord = leitarord(q)
  if (!ord.length) return []
  const ut: Nidurstada[] = []
  for (const s of skjol) {
    const t = leitartexti(s.titill)
    const a = leitartexti(s.auka ?? '')
    const x = leitartexti(s.texti)
    let stig = 0
    let oll = true
    for (const o of ord) {
      let st = 0
      if (t.includes(o)) st += 10 + (t.startsWith(o) || t.includes(' ' + o) ? 4 : 0)
      if (a.includes(o)) st += 6
      const n = fjoldi(x, o)
      if (n) st += 1 + n * 0.3
      if (!st) {
        oll = false
        break
      }
      stig += st
    }
    if (!oll) continue
    if (t === ord.join(' ')) stig += 20
    ut.push({ ...s, stig, utdrattur: utdrattur(s.texti, ord) })
  }
  return ut.sort((p, q2) => q2.stig - p.stig || p.titill.localeCompare(q2.titill, 'is')).slice(0, mest)
}
