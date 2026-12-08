// Lagfærir algengar villur í ljóslesnum texta gömlu bókanna (data/baekur/*.json).
//
// Bækurnar sjálfar eru orðabókin: orð sem ljóslesturinn las rétt á öðrum stöðum segja til
// um hvaða mynd orðs er rétt. Orði er aðeins breytt ef leiðrétta myndin er mun algengari.
//
//   node scripts/lagfaera-baekur.mjs            sýnir tölfræði og dæmi, breytir engu
//   node scripts/lagfaera-baekur.mjs --vista    skrifar leiðrétta textann í data/baekur/
//
// Reglur:
//   1. Stafir sem eru ekki í íslensku: î ê û ô â (og með broddi niður) verða í í é ú ó á; ﬀ → ff.
//   2. Tvöfalt bandstrik gotneska letursins (=) inni í orði er bandstrik eða orðskipting.
//   3. Langa s-ið (ſ) les ljóslesturinn oft sem f: feinna → seinna, ftúngið → stúngið.
//   4. Þ og þ eru ekki til í þýska gotneska letrinu sem líkanið þekkir, svo það les P, p, J eða D:
//      Pessi → Þessi, paͤ → þá. Þ-myndin er tekin ef hún finnst og er algengari.
//   4b. Æ les það sem oe eða e: boedi → bædi, eti → æti.
//   5. Ruslstafir inni í orðum (< > | $ # @ { } \ ° _) eru skipt út fyrir líklegan staf eða fjarlægðir.
// Gamla stafsetningin heldur sér (siálf, urt, optaz); aðeins lestrarvillur eru lagaðar.

import { readFileSync, writeFileSync } from 'node:fs'

const BAEKUR = ['grasnytjar', 'islenzk-grasafraedi']
const vista = process.argv.includes('--vista')
const skra = (b) => new URL(`../data/baekur/${b}.json`, import.meta.url)
const baekur = Object.fromEntries(BAEKUR.map((b) => [b, JSON.parse(readFileSync(skra(b), 'utf8'))]))

const STAFIR = { 'î': 'í', 'ê': 'é', 'û': 'ú', 'ô': 'ó', 'â': 'á', 'ì': 'í', 'è': 'é', 'ù': 'ú', 'ò': 'ó', 'à': 'á', 'Î': 'Í', 'Ê': 'É', 'Û': 'Ú', 'Ô': 'Ó', 'Â': 'Á', 'ﬀ': 'ff', 'ﬁ': 'fi', 'ﬂ': 'fl' }
const RUSL = { '>': ['k', 'c', 'ck', 'h', 'b', ''], '<': ['k', 'c', ''], '|': ['l', 'í', 'i', 't', ''], '$': ['s', ''], '#': [''], '@': ['a', ''], '{': [''], '}': [''], '\\': [''], '°': [''], '_': [''] }
const STAFUR = /[\p{L}]/u

function grunnhreinsun(t) {
  t = t.replace(/[îêûôâìèùòàÎÊÛÔÂﬀﬁﬂ]/g, (c) => STAFIR[c])
  // orð= orð (skipt milli lína með tvöföldu bandstriki) og orð=orð
  t = t.replace(/(\p{L})\s?=\s(\p{Ll})/gu, '$1$2').replace(/(\p{L})=(\p{L})/gu, '$1-$2')
  return t
}

// --- Orðtíðni úr báðum bókum ---------------------------------------------------
const kjarni = (ord) => ord.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, '')
let tidni = new Map()
function telja() {
  tidni = new Map()
  for (const b of BAEKUR)
    for (const s of baekur[b])
      for (const o of s.split(/\s+/)) {
        const k = lykill(kjarni(o))
        if (k && /^\p{L}+$/u.test(k)) tidni.set(k, (tidni.get(k) ?? 0) + 1)
      }
}
// ð og d eru jöfn í samanburði: Grasnytjar (1783) rita d þar sem Íslenzk grasafræði (1830) ritar ð.
const lykill = (o) => o.toLowerCase().replace(/ð/g, 'd')
const f = (o) => tidni.get(lykill(o)) ?? 0

/** Betri mynd orðsins ef hún er nógu miklu algengari, annars null. */
function betra(ord, kandidatar, hlutfall = 4, lagmark = 2) {
  const nu = f(ord)
  let best = null
  let bestF = 0
  for (const k of kandidatar) {
    const n = f(k)
    if (n > bestF) [best, bestF] = [k, n]
  }
  return best && best !== ord && bestF >= lagmark && bestF >= hlutfall * nu + 1 ? best : null
}

function fs(ord) {
  const stadir = [...ord].map((c, i) => (c === 'f' ? i : -1)).filter((i) => i >= 0).slice(0, 5)
  const ut = []
  for (let m = 1; m < 1 << stadir.length; m++) {
    const a = [...ord]
    stadir.forEach((i, j) => { if (m & (1 << j)) a[i] = 's' })
    ut.push(a.join(''))
  }
  return ut
}

function ae(ord) {
  const ut = []
  if (ord.includes('oe')) ut.push(ord.replace('oe', 'æ'))
  ;[...ord].forEach((c, i) => { if (c === 'e' && i < 3) ut.push(ord.slice(0, i) + 'æ' + ord.slice(i + 1)) })
  if (/^E\p{Ll}/u.test(ord)) ut.push('Æ' + ord.slice(1))
  return ut
}

const thorn = (ord) => (/^[PJD]\p{Ll}/u.test(ord) ? ['Þ' + ord.slice(1)] : /^p\p{Ll}/u.test(ord) ? ['þ' + ord.slice(1)] : [])

function rusl(ord) {
  const i = [...ord].findIndex((c) => c in RUSL)
  if (i < 0) return [ord]
  const a = [...ord]
  return RUSL[a[i]].flatMap((r) => rusl([...a.slice(0, i), r, ...a.slice(i + 1)].join('')))
}

const breytingar = new Map()
function lagaOrd(tok) {
  const m = /^([^\p{L}]*)(.*?)([^\p{L}]*)$/su.exec(tok)
  let [, fyrir, ord, eftir] = m
  if (!ord || !STAFUR.test(ord)) return tok
  const upph = ord
  // ruslstafir inni í orði
  if ([...ord].some((c) => c in RUSL)) {
    const k = rusl(ord).filter(Boolean)
    ord = betra(ord, k) ?? k[k.length - 1]
  }
  // Þ: vægari kröfur, því P í byrjun íslensks orðs er nær alltaf Þ í þessum lestri.
  ord = betra(ord, thorn(ord), 1, 1) ?? ord
  if (ord.includes('f')) ord = betra(ord, fs(ord)) ?? ord
  if (/[eE]/.test(ord)) ord = betra(ord, ae(ord)) ?? ord
  // Þ og s saman (Pefsi → Þessi)
  if (/^[PJD]/.test(ord) && ord.includes('f')) ord = betra(ord, thorn(ord).flatMap((t) => [t, ...fs(t)])) ?? ord
  if (ord !== upph) breytingar.set(`${upph} → ${ord}`, (breytingar.get(`${upph} → ${ord}`) ?? 0) + 1)
  return fyrir + ord + eftir
}

for (const b of BAEKUR) baekur[b] = baekur[b].map(grunnhreinsun)
// Tvær umferðir: leiðrétt orð styrkja tíðnina í seinni umferð.
for (let umferd = 0; umferd < 2; umferd++) {
  telja()
  for (const b of BAEKUR) baekur[b] = baekur[b].map((s) => s.split(/(\s+)/).map((t) => (/\s/.test(t) ? t : lagaOrd(t))).join(''))
}

const alls = [...breytingar.values()].reduce((a, n) => a + n, 0)
console.log(`${alls} leiðréttingar, ${breytingar.size} ólíkar`)
for (const [k, n] of [...breytingar].sort((a, b) => b[1] - a[1]).slice(0, Number(process.env.SYNA ?? 60))) console.log(String(n).padStart(5), k)

if (vista) {
  for (const b of BAEKUR) writeFileSync(skra(b), JSON.stringify(baekur[b], null, 0).replace(/^\[/, '[\n').replace(/\]$/, '\n]') + '\n')
  console.log('Vistað í data/baekur/.')
}
