// Orðaskipti í Grasnytjum sem grasakonan hefur valið (data/baekur/profarkalestur/ordaskipti.json).
// Heil orð eingöngu; hástafur í byrjun orðs helst.
import { readFileSync } from 'node:fs'

export const ORDASKIPTI = JSON.parse(readFileSync('data/baekur/profarkalestur/ordaskipti.json', 'utf8'))

const regla = new RegExp(`(?<!\\p{L})(${Object.keys(ORDASKIPTI).join('|')})(?!\\p{L})`, 'giu')

export function skiptaOrdum(texti) {
  return texti.replace(regla, (ord) => {
    const nytt = ORDASKIPTI[ord.toLowerCase()]
    return ord[0] !== ord[0].toLowerCase() ? nytt[0].toUpperCase() + nytt.slice(1) : nytt
  })
}
