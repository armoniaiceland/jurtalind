// Textar viðmótsins á tungumáli beiðninnar (SPEC.md 4a). Íslenskan (is.ts) er aðaltextinn;
// enska (en.ts) yfirskrifar það sem hefur verið þýtt og annars gildir íslenskan.
//
// Útflutningarnir hér eru Proxy-hlutir sem lesa tungumálið við hverja notkun, svo
// `const T = vefur.timabokun` efst í einingu virkar líka á ensku.

import * as en from './en'
import * as is from './is'
import { tungumal } from './tungumal'

type Rot = Record<string, unknown>
const RAETUR = { is: is as unknown as Rot, en: en as unknown as Rot }

function ganga(rot: unknown, slod: readonly PropertyKey[]): unknown {
  let v = rot
  for (const k of slod) {
    if (v === null || v === undefined) return undefined
    v = (v as Record<PropertyKey, unknown>)[k]
  }
  return v
}

const finna = (slod: readonly PropertyKey[]) => {
  if (tungumal() === 'en') {
    const v = ganga(RAETUR.en, slod)
    if (v !== undefined) return v
  }
  return ganga(RAETUR.is, slod)
}

const minni = new Map<string, unknown>()

function proxy<T extends object>(slod: readonly PropertyKey[], mark: T): T {
  const lykill = slod.join('\u0000')
  const til = minni.get(lykill)
  if (til) return til as T
  const p = Array.isArray(mark)
    ? new Proxy(mark, {
        get: (_t, k) => {
          const a = finna(slod) as unknown[]
          return Reflect.get(a, k, a)
        },
        has: (_t, k) => Reflect.has(finna(slod) as object, k),
      })
    : new Proxy(mark, {
        get: (t, k) => {
          if (typeof k === 'symbol') return Reflect.get(t, k)
          const v = finna([...slod, k])
          const m = (t as Record<string, unknown>)[k]
          if (v !== null && typeof v === 'object' && m !== null && typeof m === 'object') return proxy([...slod, k], m as object)
          return v
        },
      })
  minni.set(lykill, p)
  return p as T
}

export const manudir = proxy(['manudir'], is.manudir)
export const fornirManudir = proxy(['fornirManudir'], is.fornirManudir)
export const manudirStutt = proxy(['manudirStutt'], is.manudirStutt)
export const tinsluhlutar = proxy(['tinsluhlutar'], is.tinsluhlutar)
export const landshlutar = proxy(['landshlutar'], is.landshlutar)
export const valkostir = proxy(['valkostir'], is.valkostir)
export const eiginleikaSvid = proxy(['eiginleikaSvid'], is.eiginleikaSvid)
export const vefur = proxy(['vefur'], is.vefur)
export const sjalfgefinUmMynd = proxy(['sjalfgefinUmMynd'], is.sjalfgefinUmMynd)
// Admin og stillingar eru aðeins á íslensku.
export { admin, breytanlegirTextar, vefmyndaRaufar, sjalfgefidMyndband, sjalfgefinBakhlid } from './is'
export type { Tinsluhluti, Landshluti, Valkostir, EiginleikaSvid, TextaLykill, VefmyndaLykill } from './is'
export { leitarvelarSidur as leitarvelarSidurIs } from './is'
export { leitarvelarSidur as leitarvelarSidurEn } from './en'
export { enska, tungumal, onnurSlod, ENSKAR_SLODIR, type Tungumal } from './tungumal'
