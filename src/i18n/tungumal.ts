// Tungumál beiðninnar (SPEC.md 4a). Slóðir sem byrja á /en eru afgreiddar á ensku: index.ts
// tekur /en af slóðinni og merkir beiðnina, og þessi eining les merkið úr samhenginu.

import { getContext } from 'hono/context-storage'

export type Tungumal = 'is' | 'en'

export function tungumal(): Tungumal {
  try {
    return (getContext() as unknown as { get(k: string): unknown }).get('tungumal') === 'en' ? 'en' : 'is'
  } catch {
    return 'is'
  }
}

export const enska = () => tungumal() === 'en'

/** Síður sem eru til á ensku. Aðrar /en-slóðir vísa á íslensku síðuna. */
export const ENSKAR_SLODIR = /^\/(jurtir(\/[a-z0-9-]+)?|dagatal(\/\d{1,2}(\/listi)?)?|raektun(\/\d{1,2})?|greina|leikur|um|grasalaeknir|nytjajurtir|eitradar-plontur|fridadar-plontur|skra|boka(\/takk)?|personuvernd|myndaheimildir|leit|leikir|grasavis(\/[a-z0-9-]+){0,4}|greinar(\/[a-z0-9-]+)?|uppskriftir\/[a-z0-9-]+)?$/

/** Slóð á hinu tungumálinu, eða null ef síðan er ekki til á ensku. */
export function onnurSlod(slod: string, nuna: Tungumal): string | null {
  if (nuna === 'en') return slod
  return ENSKAR_SLODIR.test(slod) ? (slod === '/' ? '/en' : `/en${slod}`) : null
}
