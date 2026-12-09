// Kortið (SPEC.md 6d): 10 km reitir, ofanvarp á eigin SVG-kort og landshlutar.
// Nákvæm hnit eru aldrei vistuð: smellur á kortið verður strax að reit.

import { KORT, UTLINA } from './islandsutlina'
import type { Landshluti } from '../i18n/is'

export { KORT, UTLINA }

// Sama ofanvarp og í scripts/bua-til-islandskort.mjs.
const LON0 = -24.6, LON1 = -13.4, LAT0 = 63.25, LAT1 = 66.6
const KVARDI = Math.cos((65 * Math.PI) / 180)
const K = KORT.breidd / ((LON1 - LON0) * KVARDI)

export const xy = (lat: number, lon: number): [number, number] => [(lon - LON0) * KVARDI * K, (LAT1 - lat) * K]
export const latlon = (x: number, y: number): [number, number] => [LAT1 - y / K, x / (KVARDI * K) + LON0]

/** Birt stærð kortsins í innsendingarforminu (CSS-pixlar). Fast, svo smellurinn reiknist rétt. */
export const SMELLIKORT = { breidd: 340, haed: Math.round((340 * KORT.haed) / KORT.breidd) } as const

// --- Reitir: 0,1° breidd × 0,2° lengd (um 11 × 9,5 km við 65°N) ---------------------

const REITUR = /^(\d{3})_(-\d{2,3})$/

export function reiturUr(lat: number, lon: number) {
  return `${Math.floor(lat * 10)}_${Math.floor(lon * 5)}`
}

/** Hornpunktar reits í kortaeiningum: [x, y, breidd, hæð], eða null ef ógildur. */
export function reitHorn(reitur: string): [number, number, number, number] | null {
  const m = REITUR.exec(reitur)
  if (!m) return null
  const lat = Number(m[1]) / 10
  const lon = Number(m[2]) / 5
  if (lat < LAT0 || lat > LAT1 || lon < LON0 - 0.2 || lon > LON1) return null
  const [x0, y0] = xy(lat + 0.1, lon)
  const [x1, y1] = xy(lat, lon + 0.2)
  return [x0, y0, x1 - x0, y1 - y0]
}

/** Miðja reits sem [breidd, lengd]. */
export function reitMidja(reitur: string): [number, number] | null {
  const m = REITUR.exec(reitur)
  return m ? [Number(m[1]) / 10 + 0.05, Number(m[2]) / 5 + 0.1] : null
}

// --- Útlínan: til að sjá hvort smellt var á land --------------------------------------

let hringir: [number, number][][] | null = null
function utlinuhringir() {
  hringir ??= UTLINA.split('Z')
    .filter(Boolean)
    .map((h) => h.replace('M', '').split('L').map((p) => p.split(',').map(Number) as [number, number]))
  return hringir
}

function innan(x: number, y: number, hringur: [number, number][]) {
  let inni = false
  for (let i = 0, j = hringur.length - 1; i < hringur.length; j = i++) {
    const [xi, yi] = hringur[i]
    const [xj, yj] = hringur[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inni = !inni
  }
  return inni
}

/** Er punkturinn (í kortaeiningum) á landi, eða nógu nálægt strönd til að reitur hans snerti land? */
export function aLandi(x: number, y: number) {
  const vik = 6 // um 4 km, svo smellur á ströndina telst með
  return [[0, 0], [vik, 0], [-vik, 0], [0, vik], [0, -vik]].some(([dx, dy]) => utlinuhringir().some((h) => innan(x + dx, y + dy, h)))
}

/** Smellur á smellikortið (CSS-pixlar) → reitur, eða null ef smellt var í sjó eða utan korts. */
export function reiturUrSmelli(px: number, py: number) {
  if (!Number.isFinite(px) || !Number.isFinite(py) || px < 0 || py < 0 || px > SMELLIKORT.breidd || py > SMELLIKORT.haed) return null
  const x = (px * KORT.breidd) / SMELLIKORT.breidd
  const y = (py * KORT.haed) / SMELLIKORT.haed
  if (!aLandi(x, y)) return null
  const [lat, lon] = latlon(x, y)
  return reiturUr(lat, lon)
}

// --- Landshlutar ----------------------------------------------------------------------

/**
 * Grófur landshluti út frá breidd og lengd. Mörkin eru einfaldaðar línur, ekki
 * sveitarfélagamörk; nóg fyrir yfirlit eftir landshlutum.
 */
export function landshlutiUr(lat: number, lon: number): Landshluti {
  if (lat >= 65.35 && lon <= -21.1) return 'vestfirdir'
  if (lat < 64.3 && lon < -22.05) return 'sudurnes'
  if (lat >= 63.95 && lat < 64.3 && lon >= -22.05 && lon <= -21.35) return 'hofudborgarsvaedi'
  if (lat >= 64.3 && lon <= -20.6) return 'vesturland'
  if (lat >= 66.0 && lon > -18.75) return 'nordurland_eystra'
  if (lat >= 64.95) return lon <= -18.75 ? 'nordurland_vestra' : lon <= -15.0 ? 'nordurland_eystra' : 'austurland'
  if (lon > -16.3) return 'austurland'
  if (lat >= 64.3) return 'halendi'
  return 'sudurland'
}

export function landshlutiReits(reitur: string): Landshluti | null {
  const m = reitMidja(reitur)
  return m ? landshlutiUr(m[0], m[1]) : null
}
