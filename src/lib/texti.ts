// Hjálparföll fyrir texta: slóðir (slug) og leitartexti (sjá SPEC.md, 6b).

const umritun: Record<string, string> = {
  á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u', ý: 'y', ö: 'o', ø: 'o', æ: 'ae', þ: 'th', ð: 'd',
}

/** Lágstafir án íslenskra sérstafa: „Blóðberg“ → „blodberg“. */
export function anSerstafa(s: string): string {
  return s
    .toLowerCase()
    .replace(/[áéíóúýöøæþð]/g, (c) => umritun[c])
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
}

export function buaTilSlug(s: string): string {
  return anSerstafa(s)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/, '')
}

export function leitartexti(s: string): string {
  return anSerstafa(s).replace(/[^a-z0-9]+/g, ' ').trim()
}

// Íslensk stafrófsröð. Workers hefur ekki íslensk röðunargögn (Intl.Collator('is') setur Æ fremst),
// svo röðin er skilgreind hér: a á b c d ð e é f g h i í j k l m n o ó p q r s t u ú v w x y ý z þ æ ö.
const STAFROF = 'aábcdðeéfghiíjklmnoópqrstuúvwxyýzþæö'
const STAFASAETI = new Map([...STAFROF].map((c, i) => [c, i]))

function rodunarlykill(s: string): number[] {
  const ut: number[] = []
  for (const c of s.toLowerCase()) {
    const i = STAFASAETI.get(c)
    if (i !== undefined) ut.push(100 + i)
    else if (/[0-9]/.test(c)) ut.push(50 + Number(c))
    else if (/\s/.test(c)) ut.push(1)
    else {
      // Aðrir stafir með kommu (ä, ø, ü …) raðast með grunnstafnum; tákn fremst.
      const grunnur = c.normalize('NFD')[0]
      const j = STAFASAETI.get(grunnur)
      ut.push(j !== undefined ? 100 + j : 2)
    }
  }
  return ut
}

/** Ber saman tvö heiti í íslenskri stafrófsröð. */
export function islenskRod(a: string, b: string): number {
  const x = rodunarlykill(a)
  const y = rodunarlykill(b)
  for (let i = 0; i < Math.min(x.length, y.length); i++) if (x[i] !== y[i]) return x[i] - y[i]
  return x.length - y.length || (a < b ? -1 : a > b ? 1 : 0)
}
