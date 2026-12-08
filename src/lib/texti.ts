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
