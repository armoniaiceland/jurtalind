// Mánaðarkaflinn á forsíðunni: stór mánaðartala, hringmerki, jurtir í tínslu og ræma yfir árið.
// Forsmekkur að tínsludagatalinu (/dagatal, SPEC 6g). Allt í HTML og CSS, án JavaScript.

import { fornirManudir, manudir, manudirStutt, vefur } from '../i18n/is'
import { iBili } from '../lib/tinsla'
import type { Textar } from '../lib/vefur'

/** Jurt með öllum tínslubilum sínum (allir hlutar), sjá src/lib/tinsla.ts. */
export type TinsluJurt = {
  slug: string
  heiti: string
  latneskt_heiti: string | null
  bil: { fra: number; til: number }[]
}

const erITinslu = (j: TinsluJurt, m: number) => j.bil.some((b) => iBili(b.fra, b.til, m))
/** Mánuðir frá `m` þar til næsta bil jurtarinnar hefst (0 ef það hefst í `m`). */
const tilByrjunar = (j: TinsluJurt, m: number) => Math.min(...j.bil.map((b) => (b.fra - m + 12) % 12))
/** Bilið sem sýnt er: það sem nær yfir `m`, annars það sem hefst næst. */
function synilegtBil(j: TinsluJurt, m: number) {
  return j.bil.find((b) => iBili(b.fra, b.til, m)) ?? [...j.bil].sort((a, b) => ((a.fra - m + 12) % 12) - ((b.fra - m + 12) % 12))[0]
}

const d = vefur.dagatal
const MEST = 6

/** Raðar jurtum svo þær sem byrja í mánuðinum `m` komi fyrst; annars helst röðin (eftir heiti). */
function nyjarFyrst(jurtir: TinsluJurt[], m: number) {
  const byrjar = (j: TinsluJurt) => Number(j.bil.some((b) => b.fra === m))
  return [...jurtir].sort((a, b) => byrjar(b) - byrjar(a))
}

/** Fyrsti mánuður eftir `m` (í hring) þar sem einhver jurt er í tínslu, eða null. */
function naestiTinslumanudur(jurtir: TinsluJurt[], m: number) {
  for (let i = 1; i <= 12; i++) {
    const n = ((m - 1 + i) % 12) + 1
    if (jurtir.some((j) => erITinslu(j, n))) return n
  }
  return null
}

/**
 * Tólf mánaða röð þar sem hver mánuður er tengill. Mánuðir með tínslu eru gulir og valinn
 * mánuður fylltur. Notuð á forsíðunni og efst í tínsludagatalinu.
 */
export function Manadaraemur(props: { tinslumanudir: Set<number>; valinn?: number | null; slod: (manudur: number) => string }) {
  return (
    <ol class="manadaraemur" aria-label={d.ar}>
      {manudir.map((n, i) => (
        <li class={[props.tinslumanudir.has(i + 1) ? 'ja' : '', i + 1 === props.valinn ? 'nu' : ''].join(' ').trim() || undefined}>
          <a href={props.slod(i + 1)} aria-current={i + 1 === props.valinn ? 'page' : undefined} title={n}>
            <span aria-hidden="true">{n.slice(0, 1)}</span>
            <span class="visually-hidden">{n}</span>
          </a>
        </li>
      ))}
    </ol>
  )
}

export function Manadarkafli(props: { jurtir: TinsluJurt[]; t: Textar; manudur?: number; tinslusida?: boolean; slod?: (manudur: number) => string }) {
  const { jurtir, t } = props
  const m = props.manudur ?? new Date().getMonth() + 1
  const heiti = manudir[m - 1]
  const iTinslu = nyjarFyrst(jurtir.filter((j) => erITinslu(j, m)), m)
  const naesti = iTinslu.length === 0 ? naestiTinslumanudur(jurtir, m) : null
  const listi = iTinslu.length > 0
    ? iTinslu
    : jurtir
        .filter((j) => j.bil.length > 0)
        // Þær sem byrja fyrst eftir mánuðinn `m` koma fyrst.
        .sort((a, b) => tilByrjunar(a, m) - tilByrjunar(b, m))
  const tinslumanudir = new Set(
    Array.from({ length: 12 }, (_, i) => i + 1).filter((n) => jurtir.some((j) => erITinslu(j, n))),
  )

  return (
    <section class="flotur dokkt korn manudur" id="manudur">
      <div class="innri manudur-grind">
        <div class="manudur-vinstri">
          <div class="manudur-toppur">
            <p class="manudur-tala" aria-hidden="true">{String(m).padStart(2, '0')}</p>
            <svg class="hringmerki" viewBox="0 0 200 200" aria-hidden="true">
              <defs>
                <path id="hringur" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
              </defs>
              <g class="hringmerki-texti">
                <text textLength="485" lengthAdjust="spacing">
                  <textPath href="#hringur">{d.hringur(heiti, fornirManudir[m - 1]).toUpperCase()}</textPath>
                </text>
              </g>
              <path class="hringmerki-dropi" d="M100 80C100 80 88 96 88 105a12 12 0 0 0 24 0C112 96 100 80 100 80Z" />
            </svg>
          </div>
          <p class="midi">{iTinslu.length > 0 ? d.haegt(heiti) : d.hvild(heiti)}</p>
          <h2 class="manudur-fyrirsogn">
            {iTinslu.length > 0
              ? d.fyrirsogn(iTinslu[0].heiti, iTinslu.length - 1)
              : naesti
                ? d.naestaTinsla(manudir[naesti - 1])
                : vefur.ekkertEnn}
          </h2>
          <p class="aukatexti vidmot">{d.undirtitill}</p>
          <Manadaraemur tinslumanudir={tinslumanudir} valinn={m} slod={props.slod ?? ((n) => `/dagatal/${n}`)} />
        </div>
        <div class="manudur-haegri">
          {listi.length > 0 && (
            <>
              <p class="aukatexti vidmot">
                {iTinslu.length > 0 ? d.nr(m, t('forsida.jurtir_titill')) : d.nr(naesti!, d.fyrstar)}
              </p>
              <ul class="manudur-listi">
                {listi.slice(0, MEST).map((j) => (
                  <li>
                    <a href={`/jurtir/${j.slug}`}>
                      <span>
                        {j.heiti}
                        {j.latneskt_heiti && <> · <i class="latina">{j.latneskt_heiti}</i></>}
                      </span>
                      <span class="vidmot manudur-bil">
                        {((b) => d.bil(manudirStutt[b.fra - 1], manudirStutt[b.til - 1]))(synilegtBil(j, m))}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
          <p class="manudur-virding">{t('forsida.tinsla_virding')}</p>
          {props.tinslusida && (
            <p>
              <a class="tengill vidmot" href="/s/tinsla">{`${vefur.upplysingar.tinsla} →`}</a>
            </p>
          )}
          <p>
            <a class="tengill vidmot" href={`/dagatal/${m}`}>{`${d.sjaDagatal} →`}</a>
          </p>
        </div>
      </div>
    </section>
  )
}

/** Tólf mánaða ræma: merktir mánuðir eru í tínslu, núverandi mánuður sker sig úr. */
export function TinsluRaema(props: { manudir: Set<number>; nu?: number; merki: string }) {
  const nu = props.nu ?? new Date().getMonth() + 1
  return (
    <div class="tinsla" role="img" aria-label={props.merki}>
      {manudirStutt.map((n, i) => (
        <span class={props.manudir.has(i + 1) ? (i + 1 === nu ? 'ja nu' : 'ja') : undefined}>{n.slice(0, 1).toUpperCase()}</span>
      ))}
    </div>
  )
}
