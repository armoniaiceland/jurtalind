// Orðaskipti í Grasnytjum sem grasakonan hefur valið (data/baekur/profarkalestur/ordaskipti.json).
// Heil orð eingöngu; hástafur í byrjun orðs helst. d og ð jafngilda í samanburðinum,
// svo listinn virki bæði á undan og á eftir d → ð (scripts/eth.mjs).
import { readFileSync } from 'node:fs'

const lykill = (s) => s.toLowerCase().replace(/ð/g, 'd')

export const ORDASKIPTI = Object.fromEntries(
  Object.entries(JSON.parse(readFileSync('data/baekur/profarkalestur/ordaskipti.json', 'utf8'))).map(([k, v]) => [lykill(k), v]),
)

const regla = new RegExp(`(?<!\\p{L})(${Object.keys(ORDASKIPTI).map((k) => k.replace(/d/g, '[dð]')).join('|')})(?!\\p{L})`, 'giu')

export function skiptaOrdum(texti) {
  return texti.replace(regla, (ord) => {
    const nytt = ORDASKIPTI[lykill(ord)]
    return ord[0] !== ord[0].toLowerCase() ? nytt[0].toUpperCase() + nytt.slice(1) : nytt
  })
}
