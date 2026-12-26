// d → ð í Grasnytjum (1783), þar sem prentið notar d fyrir hvort tveggja.
// Reglur: ð á eftir sérhljóða, r, g, f eða v, en ekki fremst í orði, ekki í dd, nd eða ld.
// Erlend heiti (málsgreinar sem byrja á Nor., Dan., Þydsk. o.s.frv.), latneskar
// málsgreinar (engir íslenskir stafir) og latnesk orð með stórum staf sleppa.

const ERLENT = /^(Norm?|Nor|Ror|Mor|Dan|[PÞ]yd\w*|Þag|Sv\w*|Engl?|Lat|Syr)\.$/
const ISL = /[áéíóúýþæöð]/i
const LATNESKT = /(us|um|is|ae|ia|ii|orum|ensis|ense|ata|atum|osa|osum|ica|icum|ina|inum)$/

const UNDAN = /[aeiouyáéíóúýæöørgfv]/i

function ordEth(ord) {
  if (!/d/i.test(ord.slice(1))) return ord
  if (/^\p{Lu}/u.test(ord) && !ISL.test(ord) && LATNESKT.test(ord.toLowerCase())) return ord
  if (/dria|dynam|delph|dium|odon|^edik|^[þp]yd/i.test(ord)) return ord

  let ut = ord[0]
  for (let i = 1; i < ord.length; i++) {
    const c = ord[i]
    if (c === 'd' && UNDAN.test(ord[i - 1]) && ord[i + 1] !== 'd' && ord[i - 1] !== 'd') ut += 'ð'
    else ut += c
  }
  return ut
}

function malsgrein(mg) {
  const ord = mg.split(/\s+/)
  if (ord.some((o) => ERLENT.test(o))) {
    // Íslenskur texti á undan erlenda heitinu breytist, ekki það sem á eftir kemur.
    const i = ord.findIndex((o) => ERLENT.test(o))
    const [fyrir] = splitAt(mg, i)
    return fyrir === null ? mg : malsgrein(fyrir) + mg.slice(fyrir.length)
  }
  if (!ISL.test(mg)) return mg
  return mg.replace(/\p{L}+/gu, ordEth)
}

// Skilar textanum fram að i-ta orðinu (eða null ef það er fyrsta orðið).
function splitAt(mg, i) {
  if (i === 0) return [null]
  const re = /\S+/g
  let m, n = 0
  while ((m = re.exec(mg))) { if (n === i) return [mg.slice(0, m.index)]; n++ }
  return [null]
}

export function dIEth(sida) {
  return sida.split('\n\n').map(malsgrein).join('\n\n')
}

// Broddar sem ljóslesturinn missti: ef sama orð með broddi (á fyrir a o.s.frv.) er minnst
// þrisvar sinnum algengara í bókinni, og kemur fyrir minnst fimm sinnum, er sú mynd notuð.
const BRODDUR = { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú', y: 'ý' }

function afbrigdi(ord) {
  const ut = []
  for (let i = 0; i < ord.length; i++) {
    const b = BRODDUR[ord[i]]
    if (b) ut.push(ord.slice(0, i) + b + ord.slice(i + 1))
  }
  return ut
}

export function dIEthBok(sidur) {
  const nyjar = sidur.map(dIEth)
  const tidni = new Map()
  for (const s of nyjar) for (const o of s.toLowerCase().match(/\p{L}+/gu) ?? []) tidni.set(o, (tidni.get(o) ?? 0) + 1)
  const lagad = new Map()
  const laga = (ord) => {
    if (!/ð/.test(ord)) return ord
    const lag = ord.toLowerCase()
    if (!lagad.has(lag)) {
      const n = tidni.get(lag) ?? 0
      let best = null
      for (const a of afbrigdi(lag)) {
        const m = tidni.get(a) ?? 0
        if (m >= 4 && m >= 1.5 * n && (!best || m > tidni.get(best))) best = a
      }
      lagad.set(lag, best)
    }
    const b = lagad.get(lag)
    if (!b) return ord
    return ord[0] !== lag[0] ? b[0].toUpperCase() + b.slice(1) : b
  }
  return nyjar.map((s) => s.replace(/\p{L}+/gu, laga))
}
