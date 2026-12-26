// Hjálparföll fyrir enska vefinn undir /en (SPEC.md 4a).

import { ENSKAR_SLODIR } from '../i18n'

/** Innri haus sem merkir beiðni sem enska. Fjarlægður af öllum beiðnum utan frá. */
export const TUNGUMALSHAUS = 'x-jurtalind-tungumal'

/** Innri slóð á enska vefnum: /en fyrir framan síður sem eru til á ensku, annars óbreytt. */
export function enSlod(slod: string): string {
  if (!slod.startsWith('/') || slod.startsWith('//')) return slod
  const [leid, ...afgangur] = slod.split(/(?=[?#])/)
  if (leid.startsWith('/en/') || leid === '/en') return slod
  if (!ENSKAR_SLODIR.test(leid)) return slod
  return (leid === '/' ? '/en' : `/en${leid}`) + afgangur.join('')
}
