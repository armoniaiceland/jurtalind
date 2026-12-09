// Kortið (SPEC.md 6d): Ísland sem SVG með 10 km reitum. Teiknað á þjóninum, án JavaScript.

import { vefur } from '../i18n/is'
import { KORT, reitHorn, UTLINA, xy } from '../lib/kort'

const K = vefur.kort

/** Styrkleiki reits eftir fjölda funda: 1, 2–4 eða 5+. */
const stig = (n: number) => (n >= 5 ? 3 : n >= 2 ? 2 : 1)

/** Kortið á /kort: reitir með fundum, hver reitur tengill á lista funda í honum. */
export function Islandskort(props: { reitir: Map<string, number>; valinn?: string | null; slod: (reitur: string) => string }) {
  return (
    <svg class="islandskort" viewBox={`0 0 ${KORT.breidd} ${KORT.haed}`} role="img" aria-labelledby="kort-titill">
      <title id="kort-titill">{K.kortTitill(props.reitir.size)}</title>
      <path class="kort-land" d={UTLINA} />
      {[...props.reitir].map(([reitur, n]) => {
        const h = reitHorn(reitur)
        if (!h) return null
        return (
          <a href={props.slod(reitur)} aria-label={K.reiturMerki(n)}>
            <rect class={`kort-reitur stig-${stig(n)}${reitur === props.valinn ? ' valinn' : ''}`} x={h[0].toFixed(1)} y={h[1].toFixed(1)} width={h[2].toFixed(1)} height={h[3].toFixed(1)}>
              <title>{K.reiturMerki(n)}</title>
            </rect>
          </a>
        )
      })}
    </svg>
  )
}

// Sjálfstæða SVG-skráin (/kort.svg) er notuð sem <input type="image"> í innsendingarforminu.
// Hún getur ekki lesið CSS vefsins, svo litirnir eru hér, sömu gildi og í DESIGN.md.
const LITIR = { mosi: '#1A4D2E', krem: '#F2EADA', strik: '#D9CDB2', sitrona: '#C8D400', blek: '#1C1612' } as const

/** Smellikortið: Ísland með fínu reitaneti og völdum reit merktum. */
export function smellikortSvg(valinn: string | null) {
  const h = valinn ? reitHorn(valinn) : null
  // Daufar línur á hverri heilli breiddargráðu og annarri hverri lengdargráðu, til að átta sig.
  const net = [
    ...[64, 65, 66].map((lat) => xy(lat, -20)[1]).map((y) => `<line x1="0" x2="${KORT.breidd}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}"/>`),
    ...[-24, -22, -20, -18, -16, -14].map((lon) => xy(65, lon)[0]).map((x) => `<line y1="0" y2="${KORT.haed}" x1="${x.toFixed(1)}" x2="${x.toFixed(1)}"/>`),
  ]
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${KORT.breidd} ${KORT.haed}">
<rect width="${KORT.breidd}" height="${KORT.haed}" fill="${LITIR.krem}"/>
<g stroke="${LITIR.strik}" stroke-width="1">${net.join('')}</g>
<path d="${UTLINA}" fill="${LITIR.mosi}" stroke="${LITIR.mosi}" stroke-width="1"/>
${h ? `<rect x="${h[0].toFixed(1)}" y="${h[1].toFixed(1)}" width="${h[2].toFixed(1)}" height="${h[3].toFixed(1)}" fill="${LITIR.sitrona}" stroke="${LITIR.blek}" stroke-width="2"/>` : ''}
</svg>`
}
