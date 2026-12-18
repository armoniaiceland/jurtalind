import { vefur } from '../i18n'

const V = vefur.verkfaeri

/** Lítil línutákn (24×24) fyrir verkfæraspjöldin. Liturinn kemur úr `currentColor`. */
const takn = {
  skra: 'M5 4h14v16H5zM8 8h8M8 12h8M8 16h5',
  nytjajurtir: 'M5 19c0-8 5-13 14-14-1 9-6 14-14 14zM5 19l7-7',
  greina: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5 20 20M10.5 8v3M10.5 13.5v.5',
  dagatal: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2',
  raektun: 'M12 21v-9M12 14c-4 0-7-3-7-8 4 0 7 3 7 8zM12 12c4 0 7-3 7-8-4 0-7 3-7 8zM4 21h16',
  notkun: 'M9 3h6M10 3v5l-5 10a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-10V3M7.5 15h9',
  kort: 'M12 21s-6-6-6-11a6 6 0 0 1 12 0c0 5-6 11-6 11zM12 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
  leikur: 'M4 5h16v14H4zM8 9h.01M16 15h.01M12 12h.01M8 15h.01M16 9h.01',
  grasavis: 'M7 4h10v16H7zM4 6l3-1M20 6l-3-1M12 9c-2 2-2 4 0 6 2-2 2-4 0-6z',
  spurdu: 'M4 5h16v11H9l-5 4zM10 9a2 2 0 1 1 3 1.7c-.6.4-1 .8-1 1.3M12 14h.01',
  segduFra: 'M5 4h10l4 4v12H5zM14 4v5h5M8 13h8M8 16h6',
} as const

export type Verkfaeri = keyof typeof takn

export const slodir: Record<Verkfaeri, string> = {
  skra: '/skra', nytjajurtir: '/nytjajurtir', greina: '/greina', dagatal: '/dagatal', raektun: '/raektun', notkun: '/notkun', kort: '/kort', leikur: '/leikur', grasavis: '/grasavis',
  spurdu: '/spurningar', segduFra: '/innsending',
}

export const jurtabokarVerkfaeri: Verkfaeri[] = ['skra', 'nytjajurtir', 'greina', 'dagatal', 'raektun', 'notkun', 'kort']
export const leikjaVerkfaeri: Verkfaeri[] = ['leikur', 'grasavis']
export const thatttakaVerkfaeri: Verkfaeri[] = ['spurdu', 'segduFra', 'kort']

export function Takn(props: { k: Verkfaeri }) {
  return (
    <svg class="verkfaeri-takn" viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
      <path d={takn[props.k]} />
    </svg>
  )
}

/** Spjöld sem vísa á verkfæri vefsins. `merki` er aria-label listans. */
export function Verkfaerispjold(props: { atridi: Verkfaeri[]; merki: string; dokkt?: boolean }) {
  return (
    <ul class={`verkfaeri ${props.dokkt ? 'dokkt' : ''}`} aria-label={props.merki}>
      {props.atridi.map((k) => (
        <li>
          <a class="verkfaeri-spjald" href={slodir[k]}>
            <Takn k={k} />
            <span class="verkfaeri-titill">{V[k].titill}</span>
            <span class="verkfaeri-lysing">{V[k].lysing}</span>
            <span class="verkfaeri-or" aria-hidden="true">→</span>
          </a>
        </li>
      ))}
    </ul>
  )
}
